import React, { useState } from 'react';
import { 
  Building2, 
  ShieldCheck, 
  Wifi, 
  WifiOff, 
  Bell, 
  Code2, 
  RefreshCw, 
  UserCheck, 
  Layers,
  Sparkles,
  Lock
} from 'lucide-react';
import { UserRole, UserProfile, NotificationItem } from '../types';

interface NavbarProps {
  currentUser: UserProfile;
  onRoleChange: (role: UserRole) => void;
  isOffline: boolean;
  onToggleOffline: () => void;
  openCapModal: () => void;
  openApiExplorer: () => void;
  openSyncModal: () => void;
  queuedSyncCount: number;
  notifications: NotificationItem[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onRoleChange,
  isOffline,
  onToggleOffline,
  openCapModal,
  openApiExplorer,
  openSyncModal,
  queuedSyncCount,
  notifications,
  activeTab,
  setActiveTab,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadNotifications = notifications.filter((n) => !n.read);

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case 'student': return 'bg-blue-900/40 text-blue-300 border-blue-700/50';
      case 'faculty': return 'bg-emerald-900/40 text-emerald-300 border-emerald-700/50';
      case 'hod': return 'bg-purple-900/40 text-purple-300 border-purple-700/50';
      case 'staff': return 'bg-amber-900/40 text-amber-300 border-amber-700/50';
      case 'admin': return 'bg-rose-900/40 text-rose-300 border-rose-700/50';
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-800 text-slate-100 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Platform Badge */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('channels')}>
            <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-400 p-0.5 shadow-md flex items-center justify-center">
              <div className="w-full h-full bg-slate-900 rounded-[7px] flex items-center justify-center">
                <Building2 className="w-5 h-5 text-sky-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight text-white font-sans">
                  Campus <span className="text-sky-400">Connect</span>
                </span>
                <span className="text-[10px] uppercase tracking-wider font-mono px-1.5 py-0.5 bg-slate-800 text-sky-300 rounded border border-slate-700">
                  KPRIET CAP Hub
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Academic Collaboration Platform</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1">
            <button
              onClick={() => setActiveTab('channels')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                activeTab === 'channels'
                  ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Slack Channels & DMs
            </button>

            <button
              onClick={() => setActiveTab('autocad_map')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                activeTab === 'autocad_map'
                  ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              3D AutoCAD Campus Map & Faculty GPS
            </button>

            <button
              onClick={() => setActiveTab('grievances')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                activeTab === 'grievances'
                  ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              HOD Grievances
            </button>

            <button
              onClick={() => setActiveTab('amenities')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                activeTab === 'amenities'
                  ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Amenities Dispatch
            </button>

            <button
              onClick={() => setActiveTab('central_hub')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                activeTab === 'central_hub'
                  ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              Updates & Magazines
            </button>
          </nav>

          {/* Right Action Bar & Control Widgets */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* CAP SSO Bridge Button */}
            <button
              onClick={openCapModal}
              title="CAP Portal Single Sign-On Active"
              className="hidden sm:flex items-center space-x-1.5 text-xs bg-indigo-950/60 hover:bg-indigo-900/80 text-indigo-200 border border-indigo-700/50 px-2.5 py-1.5 rounded-lg transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-mono text-[11px] font-semibold">CAP SSO Verified</span>
            </button>

            {/* E2EE Vault Shield Badge */}
            <div className="hidden md:flex items-center space-x-1 text-[11px] bg-slate-800/80 text-slate-300 border border-slate-700 px-2 py-1 rounded-md" title="End-to-End Encrypted Storage Active">
              <Lock className="w-3 h-3 text-emerald-400" />
              <span className="font-mono text-[10px]">E2EE Vault</span>
            </div>

            {/* Offline Simulator Toggle */}
            <button
              onClick={onToggleOffline}
              title={isOffline ? 'Click to reconnect network' : 'Click to simulate offline connectivity outage'}
              className={`flex items-center space-x-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition-all ${
                isOffline
                  ? 'bg-amber-950/70 border-amber-600/80 text-amber-200 animate-pulse'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {isOffline ? (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-400" />
                  <span className="font-medium">Offline Mode</span>
                </>
              ) : (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden sm:inline font-medium text-slate-300">Online</span>
                </>
              )}
            </button>

            {/* Offline Sync Queue Inspector */}
            <button
              onClick={openSyncModal}
              title="View Local Cache & Conflict Resolution Queue"
              className="relative p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              {queuedSyncCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {queuedSyncCount}
                </span>
              )}
            </button>

            {/* Open API Explorer Button */}
            <button
              onClick={openApiExplorer}
              title="Open CAP Platform REST API Sandbox"
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-sky-300 rounded-lg border border-slate-700 transition-colors hidden sm:block"
            >
              <Code2 className="w-4 h-4" />
            </button>

            {/* Notifications Drawer */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-sky-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                    {unreadNotifications.length}
                  </span>
                )}
              </button>

              {/* Notification Popup */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl z-50 p-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <span className="text-xs font-bold text-slate-200">Campus Alerts & Deadlines</span>
                    <span className="text-[10px] text-sky-400 font-mono">{unreadNotifications.length} Unread</span>
                  </div>
                  <div className="mt-2 max-h-64 overflow-y-auto space-y-2 divide-y divide-slate-800/50">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-4">No recent notifications</p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="pt-2 text-xs">
                          <div className="flex items-center justify-between font-semibold text-slate-200">
                            <span>{n.title}</span>
                            <span className="text-[10px] text-slate-500">{n.timestamp}</span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">{n.body}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Role Switcher Dropdown */}
            <div className="flex items-center pl-1 border-l border-slate-800">
              <div className="relative flex items-center space-x-2">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-full border border-sky-500/50 object-cover"
                />
                <div className="hidden xl:block text-left">
                  <p className="text-xs font-semibold text-white leading-tight">{currentUser.name}</p>
                  <span className={`text-[10px] uppercase font-mono px-1 py-0.2 rounded border ${getRoleBadgeColor(currentUser.role)}`}>
                    {currentUser.role}
                  </span>
                </div>
                
                {/* Switch Role Quick Select */}
                <select
                  value={currentUser.role}
                  onChange={(e) => onRoleChange(e.target.value as UserRole)}
                  className="bg-slate-800 text-xs text-sky-300 font-medium border border-slate-700 rounded-md px-1.5 py-1 focus:outline-none cursor-pointer hover:bg-slate-700"
                  title="Switch Role View for Testing RBAC Permissions"
                >
                  <option value="student">Role: Student</option>
                  <option value="faculty">Role: Faculty/Mentor</option>
                  <option value="hod">Role: HOD (CSE)</option>
                  <option value="staff">Role: Staff / Janitor</option>
                  <option value="admin">Role: CAP Admin</option>
                </select>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Mobile Tab Navigation */}
      <div className="lg:hidden flex overflow-x-auto bg-slate-950/80 border-t border-slate-800 px-2 py-1 space-x-1 scrollbar-none">
        <button
          onClick={() => setActiveTab('channels')}
          className={`whitespace-nowrap px-2.5 py-1 text-[11px] font-medium rounded ${
            activeTab === 'channels' ? 'bg-sky-500/20 text-sky-400' : 'text-slate-400'
          }`}
        >
          Channels & Chat
        </button>
        <button
          onClick={() => setActiveTab('autocad_map')}
          className={`whitespace-nowrap px-2.5 py-1 text-[11px] font-medium rounded ${
            activeTab === 'autocad_map' ? 'bg-sky-500/20 text-sky-400' : 'text-slate-400'
          }`}
        >
          3D AutoCAD Map
        </button>
        <button
          onClick={() => setActiveTab('grievances')}
          className={`whitespace-nowrap px-2.5 py-1 text-[11px] font-medium rounded ${
            activeTab === 'grievances' ? 'bg-sky-500/20 text-sky-400' : 'text-slate-400'
          }`}
        >
          HOD Grievances
        </button>
        <button
          onClick={() => setActiveTab('amenities')}
          className={`whitespace-nowrap px-2.5 py-1 text-[11px] font-medium rounded ${
            activeTab === 'amenities' ? 'bg-sky-500/20 text-sky-400' : 'text-slate-400'
          }`}
        >
          Amenities
        </button>
        <button
          onClick={() => setActiveTab('central_hub')}
          className={`whitespace-nowrap px-2.5 py-1 text-[11px] font-medium rounded ${
            activeTab === 'central_hub' ? 'bg-sky-500/20 text-sky-400' : 'text-slate-400'
          }`}
        >
          Updates
        </button>
      </div>
    </header>
  );
};
