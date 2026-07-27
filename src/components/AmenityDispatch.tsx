import React, { useState } from 'react';
import { 
  Wrench, 
  Clock, 
  CheckCircle2, 
  Sparkles, 
  AlertCircle, 
  UserCheck, 
  Building, 
  Send, 
  Users,
  Flame,
  TrendingUp
} from 'lucide-react';
import { AmenityTicket, CampusBlock, UserRole, UserProfile } from '../types';
import { OfflineSyncEngine } from '../services/offlineSync';

interface AmenityDispatchProps {
  tickets: AmenityTicket[];
  blocks: CampusBlock[];
  currentUser: UserProfile;
  onCreateTicket: (ticket: Omit<AmenityTicket, 'id' | 'timestamp' | 'escalationFlow'>) => void;
  onAdvanceTicketStatus: (ticketId: string, nextStatus: AmenityTicket['status'], staffName?: string) => void;
  isOffline: boolean;
}

export const AmenityDispatch: React.FC<AmenityDispatchProps> = ({
  tickets,
  blocks,
  currentUser,
  onCreateTicket,
  onAdvanceTicketStatus,
  isOffline,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [amenityType, setAmenityType] = useState<AmenityTicket['amenityType']>('Restroom Sanitation');
  const [selectedBlockId, setSelectedBlockId] = useState('blk_b');
  const [floor, setFloor] = useState(2);
  const [roomOrArea, setRoomOrArea] = useState('Block B Central Restroom (2nd Floor)');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<AmenityTicket['priority']>('Critical Event Rush');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    const selectedBlock = blocks.find((b) => b.id === selectedBlockId) || blocks[1];

    const newTicket: Omit<AmenityTicket, 'id' | 'timestamp' | 'escalationFlow'> = {
      amenityType,
      blockId: selectedBlock.id,
      blockName: selectedBlock.name,
      floor,
      roomOrArea,
      description,
      reportedByRole: currentUser.role,
      reportedByName: `${currentUser.name} (${currentUser.role})`,
      status: 'Reported',
      priority,
      estimatedResolutionMinutes: 10,
    };

    if (isOffline) {
      OfflineSyncEngine.addToQueue({
        action: 'CREATE_AMENITY_TICKET',
        entityType: 'amenity',
        payload: newTicket,
      });
    }

    onCreateTicket(newTicket);
    setDescription('');
    setShowForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-slate-100 space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/80 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 rounded-xl bg-amber-950 border border-amber-700/60 flex items-center justify-center flex-shrink-0">
              <Wrench className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-bold text-white">Rapid Amenity Service Dispatcher</h1>
                <span className="text-[10px] font-mono bg-amber-950 text-amber-300 border border-amber-800 px-2 py-0.5 rounded-full">
                  Janitor & Estate Matrix
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                Immediate dispatch workflow for rush-hour restroom sanitation, water dispenser refills, or lab AC repairs. Automatically cascades: <strong>Student Request → Mentor Verification → HOD Escalation → Janitor Allocator Dispatch</strong>.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow transition-all flex items-center space-x-2"
          >
            <Flame className="w-4 h-4" />
            <span>Report Rapid Sanitation / Facility Issue</span>
          </button>
        </div>
      </div>

      {/* New Ticket Form Modal */}
      {showForm && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Wrench className="w-4 h-4 text-amber-400" />
              <span>Submit Urgent Facility / Sanitation Request</span>
            </h3>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white text-xs">✕</button>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Amenity Type</label>
                <select
                  value={amenityType}
                  onChange={(e) => setAmenityType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-2.5 text-xs text-slate-100"
                >
                  <option value="Restroom Sanitation">Restroom Sanitation & Soap Refill</option>
                  <option value="Water Dispenser Refill">Drinking Water Dispenser Empty</option>
                  <option value="Lab AC/Ventilation">Lab AC / Ventilation Tripped</option>
                  <option value="Projector/Audio Fault">Classroom Projector / Audio Fault</option>
                  <option value="Electrical Emergency">Electrical Equipment Emergency</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Campus Block</label>
                <select
                  value={selectedBlockId}
                  onChange={(e) => setSelectedBlockId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-2.5 text-xs text-slate-100"
                >
                  {blocks.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Priority Level</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-2.5 text-xs text-slate-100"
                >
                  <option value="Critical Event Rush">Critical Event Rush (Immediate Dispatch)</option>
                  <option value="Urgent">Urgent (&lt; 15 mins)</option>
                  <option value="Normal">Normal (&lt; 1 hour)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Floor Elevation</label>
                <input
                  type="number"
                  min={1}
                  max={4}
                  value={floor}
                  onChange={(e) => setFloor(parseInt(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-2.5 text-xs text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Specific Room / Area</label>
                <input
                  type="text"
                  value={roomOrArea}
                  onChange={(e) => setRoomOrArea(e.target.value)}
                  placeholder="e.g. Block B Central Restroom 2nd Floor..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-2.5 text-xs text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Issue Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="High event rush around 8:00 AM. Requires immediate janitorial cleaning..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl p-3 text-xs text-slate-100"
              />
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-xs text-slate-400 hover:text-white">
                Cancel
              </button>
              <button type="submit" className="bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs px-5 py-2 rounded-xl shadow">
                Dispatch Request
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tickets List with Escalation Flow Matrix */}
      <div className="space-y-4">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
          Active Sanitation & Facility Dispatch Queue ({tickets.length})
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {tickets.map((t) => (
            <div key={t.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl relative">
              
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs text-amber-400 font-bold">{t.id}</span>
                    <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded ${
                      t.priority === 'Critical Event Rush'
                        ? 'bg-rose-950 text-rose-300 border border-rose-800 animate-pulse'
                        : 'bg-amber-950 text-amber-300 border border-amber-800'
                    }`}>
                      {t.priority}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white mt-1">{t.amenityType}</h3>
                </div>

                <div className="text-right">
                  <span className={`text-[10px] font-bold font-mono px-2.5 py-1 rounded-full ${
                    t.status === 'Completed'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-amber-950 text-amber-300 border border-amber-800'
                  }`}>
                    {t.status}
                  </span>
                </div>
              </div>

              {/* Location & Details */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs space-y-1">
                <div className="flex items-center space-x-2 font-semibold text-slate-200">
                  <Building className="w-4 h-4 text-sky-400" />
                  <span>{t.blockName} • Floor {t.floor} ({t.roomOrArea})</span>
                </div>
                <p className="text-slate-400 text-[11px] pt-1">{t.description}</p>
              </div>

              {/* Multi-Tier Escalation Timeline Flow */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider block font-mono">
                  Automated Escalation Matrix (Student → Mentor → HOD → Janitor)
                </span>

                <div className="space-y-1.5 font-mono text-[11px]">
                  {t.escalationFlow.map((step, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                      <div className="flex items-center space-x-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-slate-200 font-medium">{step.step}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-[10px] text-slate-400">
                        <span>by {step.actor}</span>
                        <span className="text-slate-500">{step.timestamp}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Advance Dispatch Actions (Role Based) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                {t.assignedStaffName && (
                  <span className="text-[11px] font-mono text-emerald-300">
                    Assigned Janitor: <strong>{t.assignedStaffName}</strong>
                  </span>
                )}

                {t.status !== 'Completed' && (
                  <div className="flex items-center space-x-2 ml-auto">
                    {currentUser.role === 'student' && t.status === 'Reported' && (
                      <button
                        onClick={() => onAdvanceTicketStatus(t.id, 'Mentor Verified')}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-3 py-1 rounded-lg border border-slate-700"
                      >
                        Simulate Mentor Verification
                      </button>
                    )}

                    {(currentUser.role === 'faculty' || currentUser.role === 'hod' || currentUser.role === 'staff' || currentUser.role === 'admin') && (
                      <button
                        onClick={() => onAdvanceTicketStatus(t.id, 'Janitor Dispatched', 'M. Selvam (Senior Janitor Lead)')}
                        className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold px-3 py-1 rounded-lg shadow"
                      >
                        Dispatch Senior Janitor
                      </button>
                    )}

                    <button
                      onClick={() => onAdvanceTicketStatus(t.id, 'Completed')}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-1 rounded-lg shadow"
                    >
                      Mark Resolved
                    </button>
                  </div>
                )}
              </div>

            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
