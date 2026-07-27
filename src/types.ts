export type UserRole = 'student' | 'faculty' | 'hod' | 'staff' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  avatar: string;
  rollNumber?: string;
  designation?: string;
  capSsoToken?: string;
  isWifiConnected: boolean;
  currentLocation?: {
    blockId: string;
    blockName: string;
    floor: number;
    roomNumber: string;
    coordinates: { x: number; y: number; z: number };
    lastSeen: string;
    status: 'In Class' | 'Office Hours' | 'In Meeting' | 'Away' | 'On Leave';
  };
}

export interface Channel {
  id: string;
  name: string;
  type: 'department' | 'class' | 'technical_body' | 'direct_message';
  description: string;
  unreadCount: number;
  membersCount: number;
  department?: string;
  isPrivate?: boolean;
}

export interface MessageAttachment {
  id: string;
  name: string;
  url: string;
  type: 'pdf' | 'image' | 'doc' | 'code' | 'zip';
  size: string;
}

export interface Message {
  id: string;
  channelId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  senderAvatar: string;
  content: string;
  timestamp: string;
  attachments?: MessageAttachment[];
  isEncrypted: boolean;
  reactions?: { emoji: string; count: number; users: string[] }[];
}

export interface CampusBlock {
  id: string;
  name: string;
  code: string;
  floors: number;
  description: string;
  rooms: {
    id: string;
    number: string;
    floor: number;
    name: string;
    type: 'Classroom' | 'Faculty Office' | 'Lab' | 'Auditorium' | 'Restroom' | 'Janitor Station';
    coordinates: { x: number; y: number; z: number };
  }[];
}

export interface FacultyLocationData {
  facultyId: string;
  facultyName: string;
  department: string;
  avatar: string;
  status: 'In Class' | 'Office Hours' | 'In Meeting' | 'Away' | 'On Leave';
  currentBlock: string;
  floor: number;
  roomNumber: string;
  roomName: string;
  wifiSsid: string;
  signalStrength: 'Strong' | 'Medium' | 'Weak';
  coordinates: { x: number; y: number; z: number };
  lastUpdated: string;
  availableForAppointment: boolean;
}

export interface GrievanceTicket {
  id: string;
  title: string;
  category: 'Mentor Unresponsiveness' | 'Academic Dispute' | 'Lab Infrastructure' | 'Harassment/Safety' | 'General Policy';
  description: string;
  isAnonymous: boolean;
  studentId?: string;
  studentName?: string;
  mentorId?: string;
  mentorName?: string;
  department: string;
  status: 'Submitted' | 'Mentor Escalated' | 'Under HOD Review' | 'In Progress' | 'Resolved';
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  submittedAt: string;
  updatedAt: string;
  hodNotes?: string;
  resolutionSummary?: string;
  isE2eEncrypted: boolean;
}

export interface AmenityTicket {
  id: string;
  amenityType: 'Restroom Sanitation' | 'Water Dispenser Refill' | 'Lab AC/Ventilation' | 'Projector/Audio Fault' | 'Electrical Emergency';
  blockId: string;
  blockName: string;
  floor: number;
  roomOrArea: string;
  description: string;
  reportedByRole: UserRole;
  reportedByName: string;
  status: 'Reported' | 'Mentor Verified' | 'HOD Escalated' | 'Janitor Dispatched' | 'Completed';
  priority: 'Normal' | 'Urgent' | 'Critical Event Rush';
  timestamp: string;
  assignedStaffName?: string;
  estimatedResolutionMinutes: number;
  escalationFlow: { step: string; timestamp: string; status: string; actor: string }[];
}

export interface AnnouncementEvent {
  id: string;
  title: string;
  type: 'Event' | 'Magazine' | 'Official Notice' | 'Assignment Deadline';
  department: string;
  publisher: string;
  publisherRole: UserRole;
  date: string;
  content: string;
  coverImage?: string;
  pdfUrl?: string;
  tags: string[];
  isPinned: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  type: 'assignment_deadline' | 'grievance_update' | 'amenity_dispatch' | 'faculty_available' | 'cap_sync';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

export interface OfflineSyncQueueItem {
  id: string;
  action: 'CREATE_MESSAGE' | 'SUBMIT_GRIEVANCE' | 'CREATE_AMENITY_TICKET' | 'CAP_FIELD_UPDATE';
  entityType: 'message' | 'grievance' | 'amenity' | 'cap_profile';
  payload: any;
  createdAt: string;
  conflictStatus?: 'NO_CONFLICT' | 'OVERLAPPING_EDIT' | 'RESOLVED';
  serverVersion?: any;
}

export interface CapApiEndpoint {
  method: 'GET' | 'POST' | 'PUT';
  path: string;
  title: string;
  description: string;
  parameters: string;
  sampleResponse: object;
}
