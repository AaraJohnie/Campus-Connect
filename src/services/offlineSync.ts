import { OfflineSyncQueueItem } from '../types';

const STORAGE_KEY_QUEUE = 'campus_connect_offline_queue_v1';
const STORAGE_KEY_CONFLICTS = 'campus_connect_sync_conflicts_v1';

export class OfflineSyncEngine {
  private static listeners: Array<(isOnline: boolean) => void> = [];

  public static isOnline(): boolean {
    if (typeof localStorage !== 'undefined') {
      const forcedOffline = localStorage.getItem('campus_connect_force_offline');
      if (forcedOffline === 'true') return false;
    }
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }

  public static setForceOffline(offline: boolean) {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('campus_connect_force_offline', offline ? 'true' : 'false');
    }
    OfflineSyncEngine.notifyListeners();
  }

  public static subscribeOnlineStatus(callback: (isOnline: boolean) => void) {
    OfflineSyncEngine.listeners.push(callback);
    return () => {
      OfflineSyncEngine.listeners = OfflineSyncEngine.listeners.filter((l) => l !== callback);
    };
  }

  private static notifyListeners() {
    const status = OfflineSyncEngine.isOnline();
    OfflineSyncEngine.listeners.forEach((listener) => listener(status));
  }

  public static getQueue(): OfflineSyncQueueItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_QUEUE);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  public static addToQueue(item: Omit<OfflineSyncQueueItem, 'id' | 'createdAt'>): OfflineSyncQueueItem {
    const queue = OfflineSyncEngine.getQueue();
    const newItem: OfflineSyncQueueItem = {
      ...item,
      id: `queue_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      createdAt: new Date().toISOString(),
      conflictStatus: 'NO_CONFLICT',
    };

    // Check if there is an overlapping update for automated conflict resolution simulation
    const duplicate = queue.find(
      (q) => q.entityType === item.entityType && q.payload?.id && q.payload?.id === item.payload?.id
    );

    if (duplicate) {
      newItem.conflictStatus = 'OVERLAPPING_EDIT';
      newItem.serverVersion = {
        ...duplicate.payload,
        content: `[CAP Server Version] ${duplicate.payload.content || duplicate.payload.description || 'Updated by another faculty'}`,
        lastModifiedBy: 'CAP Portal Sync Engine (Automated Conflict)',
      };
    }

    queue.push(newItem);
    localStorage.setItem(STORAGE_KEY_QUEUE, JSON.stringify(queue));
    return newItem;
  }

  public static clearQueue() {
    localStorage.removeItem(STORAGE_KEY_QUEUE);
  }

  public static removeFromQueue(id: string) {
    const queue = OfflineSyncEngine.getQueue().filter((q) => q.id !== id);
    localStorage.setItem(STORAGE_KEY_QUEUE, JSON.stringify(queue));
  }

  public static resolveConflict(id: string, resolutionChoice: 'USE_CLIENT' | 'USE_SERVER' | 'AUTO_MERGE') {
    const queue = OfflineSyncEngine.getQueue();
    const itemIndex = queue.findIndex((q) => q.id === id);
    if (itemIndex !== -1) {
      const item = queue[itemIndex];
      if (resolutionChoice === 'AUTO_MERGE' && item.serverVersion) {
        // Auto-merge CRDT style
        item.payload = {
          ...item.payload,
          content: `${item.payload.content} \n[Merged CAP Note: ${item.serverVersion.content}]`,
        };
      } else if (resolutionChoice === 'USE_SERVER' && item.serverVersion) {
        item.payload = item.serverVersion;
      }
      item.conflictStatus = 'RESOLVED';
      localStorage.setItem(STORAGE_KEY_QUEUE, JSON.stringify(queue));
    }
  }
}
