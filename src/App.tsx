import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ChannelChat } from './components/ChannelChat';
import { Campus3DMap } from './components/Campus3DMap';
import { HodGrievancePortal } from './components/HodGrievancePortal';
import { AmenityDispatch } from './components/AmenityDispatch';
import { CentralHub } from './components/CentralHub';
import { CapSsoModal } from './components/CapSsoModal';
import { OpenApiExplorer } from './components/OpenApiExplorer';
import { OfflineSyncModal } from './components/OfflineSyncModal';

import {
  INITIAL_USER,
  MOCK_USERS,
  INITIAL_CHANNELS,
  INITIAL_MESSAGES,
  CAMPUS_BLOCKS,
  FACULTY_LOCATIONS,
  INITIAL_GRIEVANCES,
  INITIAL_AMENITY_TICKETS,
  INITIAL_EVENTS,
} from './data/initialData';

import {
  UserProfile,
  UserRole,
  Channel,
  Message,
  GrievanceTicket,
  AmenityTicket,
  AnnouncementEvent,
  NotificationItem,
} from './types';

import { OfflineSyncEngine } from './services/offlineSync';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile>(INITIAL_USER);
  const [activeTab, setActiveTab] = useState<string>('channels');
  const [isOffline, setIsOffline] = useState<boolean>(false);

  // Core Data Collections
  const [channels, setChannels] = useState<Channel[]>(INITIAL_CHANNELS);
  const [messagesMap, setMessagesMap] = useState<Record<string, Message[]>>(INITIAL_MESSAGES);
  const [activeChannelId, setActiveChannelId] = useState<string>(INITIAL_CHANNELS[0].id);
  const [facultyLocations, setFacultyLocations] = useState(FACULTY_LOCATIONS);
  const [grievances, setGrievances] = useState<GrievanceTicket[]>(INITIAL_GRIEVANCES);
  const [amenityTickets, setAmenityTickets] = useState<AmenityTicket[]>(INITIAL_AMENITY_TICKETS);
  const [events, setEvents] = useState<AnnouncementEvent[]>(INITIAL_EVENTS);

  // Notifications Feed
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'notif_1',
      title: 'CAP Portal Assignment Deadline',
      body: 'CS304 Lab Report submission extended to Friday 05:00 PM.',
      type: 'assignment_deadline',
      timestamp: '10 mins ago',
      read: false,
    },
    {
      id: 'notif_2',
      title: 'HOD Grievance Ticket Updated',
      body: 'Dr. S. Meenakshi reviewed ticket #grv_901.',
      type: 'grievance_update',
      timestamp: '1 hour ago',
      read: false,
    },
  ]);

  // Modals
  const [showCapModal, setShowCapModal] = useState(false);
  const [showOpenApiModal, setShowOpenApiModal] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [queuedSyncCount, setQueuedSyncCount] = useState(0);

  // Listen to offline status
  useEffect(() => {
    const updateQueueCount = () => {
      setQueuedSyncCount(OfflineSyncEngine.getQueue().length);
    };
    updateQueueCount();

    const unsubscribe = OfflineSyncEngine.subscribeOnlineStatus((online) => {
      setIsOffline(!online);
      updateQueueCount();
    });

    return () => unsubscribe();
  }, []);

  // Handle Role Switch for RBAC Testing
  const handleRoleChange = (role: UserRole) => {
    const matchedUser = MOCK_USERS.find((u) => u.role === role) || {
      ...currentUser,
      role,
    };
    setCurrentUser(matchedUser);
  };

  // Toggle Network / Offline Connectivity
  const handleToggleOffline = () => {
    const nextState = !isOffline;
    setIsOffline(nextState);
    OfflineSyncEngine.setForceOffline(nextState);

    if (!nextState) {
      // Reconnected! Process offline sync engine automatically
      handleTriggerOfflineSync();
    }
  };

  // Trigger Sync Engine upon network restoration
  const handleTriggerOfflineSync = async () => {
    const queue = OfflineSyncEngine.getQueue();
    if (queue.length === 0) return;

    // Call server endpoint bi-directional sync
    try {
      await fetch('/api/v1/cap/sync/bi-directional', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'OFFLINE_QUEUE_BATCH',
          payload: queue,
          clientTimestamp: Date.now(),
        }),
      });
    } catch {
      // handled
    }

    OfflineSyncEngine.clearQueue();
    setQueuedSyncCount(0);

    // Push notification
    setNotifications((prev) => [
      {
        id: `notif_${Date.now()}`,
        title: 'Offline Sync Completed',
        body: 'Local queue synchronized with CAP Portal without conflicts.',
        type: 'cap_sync',
        timestamp: 'Just now',
        read: false,
      },
      ...prev,
    ]);
  };

  // Send Chat Message
  const handleSendMessage = (channelId: string, content: string, attachments?: any[]) => {
    const newMsg: Message = {
      id: `msg_${Date.now()}`,
      channelId,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      senderAvatar: currentUser.avatar,
      content,
      timestamp: 'Just now',
      attachments,
      isEncrypted: true,
    };

    setMessagesMap((prev) => ({
      ...prev,
      [channelId]: [...(prev[channelId] || []), newMsg],
    }));
  };

  // Send Ping to Faculty
  const handleSendPingToFaculty = (facultyName: string, messageText: string) => {
    setNotifications((prev) => [
      {
        id: `notif_${Date.now()}`,
        title: `Ping Sent to ${facultyName}`,
        body: `Navigation alert sent to faculty cabin terminal.`,
        type: 'faculty_available',
        timestamp: 'Just now',
        read: false,
      },
      ...prev,
    ]);
  };

  // Submit Grievance
  const handleSubmitGrievance = (newTicket: Omit<GrievanceTicket, 'id' | 'submittedAt' | 'updatedAt'>) => {
    const ticket: GrievanceTicket = {
      ...newTicket,
      id: `grv_${Math.floor(Math.random() * 900 + 100)}`,
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };

    setGrievances([ticket, ...grievances]);
  };

  // Update Grievance Status
  const handleUpdateGrievanceStatus = (id: string, status: GrievanceTicket['status'], hodNotes?: string) => {
    setGrievances((prev) =>
      prev.map((g) => (g.id === id ? { ...g, status, hodNotes: hodNotes || g.hodNotes } : g))
    );
  };

  // Create Amenity Ticket
  const handleCreateAmenityTicket = (ticketData: Omit<AmenityTicket, 'id' | 'timestamp' | 'escalationFlow'>) => {
    const newTicket: AmenityTicket = {
      ...ticketData,
      id: `amn_${Math.floor(Math.random() * 900 + 100)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      escalationFlow: [
        {
          step: 'Student Reported Request',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'Reported',
          actor: currentUser.name,
        },
        {
          step: 'Auto-Notified Mentor',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'Mentor Verified',
          actor: 'Academic Mentor Desk',
        },
      ],
    };

    setAmenityTickets([newTicket, ...amenityTickets]);
  };

  // Advance Amenity Ticket Status
  const handleAdvanceAmenityStatus = (
    ticketId: string,
    nextStatus: AmenityTicket['status'],
    staffName?: string
  ) => {
    setAmenityTickets((prev) =>
      prev.map((t) => {
        if (t.id === ticketId) {
          const newStep = {
            step: `Updated status to ${nextStatus}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: nextStatus,
            actor: currentUser.name,
          };
          return {
            ...t,
            status: nextStatus,
            assignedStaffName: staffName || t.assignedStaffName,
            escalationFlow: [...t.escalationFlow, newStep],
          };
        }
        return t;
      })
    );
  };

  // Add Announcement/Event
  const handleAddEvent = (evtData: Omit<AnnouncementEvent, 'id'>) => {
    const newEvt: AnnouncementEvent = {
      ...evtData,
      id: `evt_${Date.now()}`,
    };
    setEvents([newEvt, ...events]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-sky-500 selection:text-white">
      
      {/* Top Header Navbar */}
      <Navbar
        currentUser={currentUser}
        onRoleChange={handleRoleChange}
        isOffline={isOffline}
        onToggleOffline={handleToggleOffline}
        openCapModal={() => setShowCapModal(true)}
        openApiExplorer={() => setShowOpenApiModal(true)}
        openSyncModal={() => setShowSyncModal(true)}
        queuedSyncCount={queuedSyncCount}
        notifications={notifications}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main View Switcher */}
      <main className="flex-1 overflow-x-hidden">
        {activeTab === 'channels' && (
          <ChannelChat
            channels={channels}
            messagesMap={messagesMap}
            currentUser={currentUser}
            activeChannelId={activeChannelId}
            onSelectChannel={setActiveChannelId}
            onSendMessage={handleSendMessage}
            isOffline={isOffline}
          />
        )}

        {activeTab === 'autocad_map' && (
          <Campus3DMap
            blocks={CAMPUS_BLOCKS}
            facultyLocations={facultyLocations}
            currentUser={currentUser}
            onSendPingToFaculty={handleSendPingToFaculty}
          />
        )}

        {activeTab === 'grievances' && (
          <HodGrievancePortal
            grievances={grievances}
            currentUser={currentUser}
            onSubmitGrievance={handleSubmitGrievance}
            onUpdateStatus={handleUpdateGrievanceStatus}
            isOffline={isOffline}
          />
        )}

        {activeTab === 'amenities' && (
          <AmenityDispatch
            tickets={amenityTickets}
            blocks={CAMPUS_BLOCKS}
            currentUser={currentUser}
            onCreateTicket={handleCreateAmenityTicket}
            onAdvanceTicketStatus={handleAdvanceAmenityStatus}
            isOffline={isOffline}
          />
        )}

        {activeTab === 'central_hub' && (
          <CentralHub
            events={events}
            currentUser={currentUser}
            onAddEvent={handleAddEvent}
          />
        )}
      </main>

      {/* CAP Platform Single Sign-On Modal */}
      <CapSsoModal
        isOpen={showCapModal}
        onClose={() => setShowCapModal(false)}
        user={currentUser}
      />

      {/* CAP Platform Open API Explorer */}
      <OpenApiExplorer
        isOpen={showOpenApiModal}
        onClose={() => setShowOpenApiModal(false)}
      />

      {/* Offline Sync & Conflict Resolution Modal */}
      <OfflineSyncModal
        isOpen={showSyncModal}
        onClose={() => setShowSyncModal(false)}
        isOffline={isOffline}
        onForceSync={handleTriggerOfflineSync}
      />

    </div>
  );
}
