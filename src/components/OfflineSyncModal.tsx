import React, { useState, useEffect } from 'react';
import { RefreshCw, Wifi, WifiOff, AlertTriangle, CheckCircle2, ShieldCheck, Database, X } from 'lucide-react';
import { OfflineSyncEngine } from '../services/offlineSync';
import { OfflineSyncQueueItem } from '../types';

interface OfflineSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  isOffline: boolean;
  onForceSync: () => void;
}

export const OfflineSyncModal: React.FC<OfflineSyncModalProps> = ({
  isOpen,
  onClose,
  isOffline,
  onForceSync,
}) => {
  const [queue, setQueue] = useState<OfflineSyncQueueItem[]>([]);

  useEffect(() => {
    if (isOpen) {
      setQueue(OfflineSyncEngine.getQueue());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleResolve = (id: string, choice: 'USE_CLIENT' | 'USE_SERVER' | 'AUTO_MERGE') => {
    OfflineSyncEngine.resolveConflict(id, choice);
    setQueue(OfflineSyncEngine.getQueue());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 text-slate-100 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 pb-4 border-b border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-amber-950 border border-amber-700/60 flex items-center justify-center">
            <Database className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Offline Cache & Automated Conflict Resolution Engine</h3>
            <p className="text-xs text-slate-400">IndexedDB local queue synchronization with CAP Portal</p>
          </div>
        </div>

        <div className="mt-4 space-y-4">
          
          {/* Status Bar */}
          <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs font-mono">
            <div className="flex items-center space-x-2">
              {isOffline ? (
                <>
                  <WifiOff className="w-4 h-4 text-amber-400" />
                  <span className="text-amber-300">Offline Connectivity Mode</span>
                </>
              ) : (
                <>
                  <Wifi className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-300">Online CAP Sync Connected</span>
                </>
              )}
            </div>

            <span className="text-slate-400">{queue.length} Local Items Queued</span>
          </div>

          {/* Queue Items */}
          <div className="max-h-64 overflow-y-auto space-y-2">
            {queue.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500">
                All local data is fully synchronized with CAP servers. No conflicts pending.
              </div>
            ) : (
              queue.map((item) => (
                <div key={item.id} className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-2 font-mono">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sky-300">{item.action}</span>
                    <span className={`text-[10px] px-2 py-0.2 rounded font-bold ${
                      item.conflictStatus === 'OVERLAPPING_EDIT'
                        ? 'bg-rose-950 text-rose-300 border border-rose-800 animate-pulse'
                        : 'bg-emerald-950 text-emerald-300'
                    }`}>
                      {item.conflictStatus}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 truncate">
                    Payload: {JSON.stringify(item.payload)}
                  </p>

                  {item.conflictStatus === 'OVERLAPPING_EDIT' && (
                    <div className="p-2 bg-rose-950/40 border border-rose-800 rounded-lg text-[10px] space-y-1">
                      <p className="text-rose-200 font-bold">Overlapping Edit Detected on CAP Server!</p>
                      <div className="flex space-x-2 pt-1">
                        <button
                          onClick={() => handleResolve(item.id, 'AUTO_MERGE')}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-2 py-1 rounded"
                        >
                          CRDT Auto Merge
                        </button>
                        <button
                          onClick={() => handleResolve(item.id, 'USE_CLIENT')}
                          className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-2 py-1 rounded"
                        >
                          Keep Local
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-800">
            <span className="text-[10px] text-slate-500 font-mono">
              Conflict Strategy: Server Vector Clock Last-Write-Wins
            </span>

            <button
              onClick={onForceSync}
              className="bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow flex items-center space-x-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Trigger Sync Engine Now</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
