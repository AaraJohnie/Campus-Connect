import React, { useState } from 'react';
import { 
  ShieldAlert, 
  UserX, 
  UserCheck, 
  FileText, 
  Clock, 
  CheckCircle2, 
  Send, 
  Lock, 
  AlertTriangle,
  ChevronRight,
  MessageSquare,
  Sparkles
} from 'lucide-react';
import { GrievanceTicket, UserProfile } from '../types';
import { OfflineSyncEngine } from '../services/offlineSync';

interface HodGrievancePortalProps {
  grievances: GrievanceTicket[];
  currentUser: UserProfile;
  onSubmitGrievance: (ticket: Omit<GrievanceTicket, 'id' | 'submittedAt' | 'updatedAt'>) => void;
  onUpdateStatus: (id: string, status: GrievanceTicket['status'], hodNotes?: string) => void;
  isOffline: boolean;
}

export const HodGrievancePortal: React.FC<HodGrievancePortalProps> = ({
  grievances,
  currentUser,
  onSubmitGrievance,
  onUpdateStatus,
  isOffline,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GrievanceTicket['category']>('Mentor Unresponsiveness');
  const [description, setDescription] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<GrievanceTicket | null>(grievances[0] || null);
  const [hodNoteInput, setHodNoteInput] = useState('');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const newTicket: Omit<GrievanceTicket, 'id' | 'submittedAt' | 'updatedAt'> = {
      title,
      category,
      description,
      isAnonymous,
      studentId: isAnonymous ? undefined : currentUser.id,
      studentName: isAnonymous ? 'Confidential / Anonymous Student' : currentUser.name,
      department: currentUser.department || 'Computer Science & Engineering',
      status: 'Under HOD Review',
      priority: 'High',
      isE2eEncrypted: true,
    };

    if (isOffline) {
      OfflineSyncEngine.addToQueue({
        action: 'SUBMIT_GRIEVANCE',
        entityType: 'grievance',
        payload: newTicket,
      });
    }

    onSubmitGrievance(newTicket);
    setTitle('');
    setDescription('');
    setShowForm(false);
  };

  const handleStatusChange = (status: GrievanceTicket['status']) => {
    if (!selectedTicket) return;
    onUpdateStatus(selectedTicket.id, status, hodNoteInput);
    setHodNoteInput('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-slate-100 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 rounded-xl bg-purple-950 border border-purple-700/60 flex items-center justify-center flex-shrink-0">
              <ShieldAlert className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-bold text-white">HOD Grievances & Escalation Portal</h1>
                <span className="text-[10px] font-mono bg-purple-950 text-purple-300 border border-purple-800 px-2 py-0.5 rounded-full">
                  Confidential Vault
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                Direct channel to HOD Dr. S. Meenakshi. If mentors or department staff leave your academic queries or infrastructure issues unaddressed, lodge a secure grievance either anonymously or with your student ID.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow transition-all flex items-center space-x-2"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Lodge Confidential Grievance</span>
          </button>
        </div>
      </div>

      {/* Submission Form Modal / Drawer */}
      {showForm && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Lock className="w-4 h-4 text-emerald-400" />
              <span>Submit Secure Grievance to HOD Desk</span>
            </h3>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white text-xs">
              ✕
            </button>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Grievance Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl p-2.5 text-xs text-slate-100"
                >
                  <option value="Mentor Unresponsiveness">Mentor Unresponsiveness / Delay</option>
                  <option value="Academic Dispute">Academic Evaluation Dispute</option>
                  <option value="Lab Infrastructure">Lab Equipment / AC Infrastructure Fault</option>
                  <option value="Harassment/Safety">Campus Safety & Ethics Issue</option>
                  <option value="General Policy">General Administrative Grievance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Identity Confidentiality</label>
                <div className="flex items-center space-x-4 pt-1">
                  <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="anon"
                      checked={!isAnonymous}
                      onChange={() => setIsAnonymous(false)}
                      className="text-purple-600 focus:ring-purple-500"
                    />
                    <span className="flex items-center space-x-1">
                      <UserCheck className="w-3.5 h-3.5 text-sky-400" />
                      <span>Include My Student Roll ID</span>
                    </span>
                  </label>

                  <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="anon"
                      checked={isAnonymous}
                      onChange={() => setIsAnonymous(true)}
                      className="text-purple-600 focus:ring-purple-500"
                    />
                    <span className="flex items-center space-x-1">
                      <UserX className="w-3.5 h-3.5 text-purple-400" />
                      <span>Strictly Anonymous</span>
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Issue Headline / Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Mentor did not approve lab report before CAP portal submission deadline..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl p-2.5 text-xs text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Detailed Explanation & Timeline</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide specific dates, mentor names, or lab details..."
                className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl p-3 text-xs text-slate-100"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[10px] text-emerald-400 font-mono flex items-center space-x-1">
                <Lock className="w-3 h-3" />
                <span>Protected by E2EE Vault & CAP SSO Security</span>
              </span>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs px-5 py-2 rounded-xl shadow"
                >
                  Submit to HOD
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Main Grid - Grievances List & HOD Resolution Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column - Tickets List */}
        <div className="lg:col-span-1 space-y-3">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
            Grievances Record ({grievances.length})
          </div>

          <div className="space-y-3">
            {grievances.map((g) => {
              const isSelected = selectedTicket?.id === g.id;
              return (
                <div
                  key={g.id}
                  onClick={() => setSelectedTicket(g)}
                  className={`p-4 rounded-xl border text-xs cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-purple-950/60 border-purple-500/80 shadow-lg ring-1 ring-purple-500/30'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-[10px] text-slate-400">{g.id}</span>
                    <span className={`text-[9px] uppercase font-bold font-mono px-2 py-0.5 rounded ${
                      g.status === 'Resolved'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        : 'bg-purple-950 text-purple-300 border border-purple-800'
                    }`}>
                      {g.status}
                    </span>
                  </div>

                  <h4 className="font-bold text-white text-xs leading-snug line-clamp-2">{g.title}</h4>

                  <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                    <span>{g.category}</span>
                    <span>{g.submittedAt}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column - Detail & HOD Action Panel */}
        <div className="lg:col-span-2">
          {selectedTicket ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
              
              {/* Ticket Top Meta */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs text-purple-400 font-bold">{selectedTicket.id}</span>
                    <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                      {selectedTicket.category}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-white mt-1">{selectedTicket.title}</h2>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 block">Current Status</span>
                  <span className="text-xs font-bold text-purple-300 font-mono">{selectedTicket.status}</span>
                </div>
              </div>

              {/* Student Details & Encrypted Badge */}
              <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
                <div className="flex items-center space-x-2">
                  {selectedTicket.isAnonymous ? (
                    <UserX className="w-4 h-4 text-purple-400" />
                  ) : (
                    <UserCheck className="w-4 h-4 text-sky-400" />
                  )}
                  <span className="text-slate-200 font-semibold">{selectedTicket.studentName}</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 flex items-center space-x-1">
                  <Lock className="w-3 h-3" />
                  <span>E2EE Vault Encrypted</span>
                </span>
              </div>

              {/* Description Body */}
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Statement of Grievance</span>
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800 whitespace-pre-wrap">
                  {selectedTicket.description}
                </p>
              </div>

              {/* HOD Notes / Resolution History */}
              {selectedTicket.hodNotes && (
                <div className="bg-purple-950/40 border border-purple-800/60 rounded-xl p-4 text-xs space-y-1">
                  <div className="flex items-center space-x-2 font-bold text-purple-300">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    <span>HOD Resolution Note (Dr. S. Meenakshi)</span>
                  </div>
                  <p className="text-slate-200 pt-1">{selectedTicket.hodNotes}</p>
                </div>
              )}

              {/* HOD Role Actions (Visible to HOD / Admin) */}
              {(currentUser.role === 'hod' || currentUser.role === 'admin' || currentUser.role === 'faculty') && (
                <div className="pt-4 border-t border-slate-800 space-y-3">
                  <span className="text-xs font-bold text-purple-300 uppercase tracking-wider block">
                    HOD Administrative Desk Actions
                  </span>

                  <textarea
                    rows={2}
                    value={hodNoteInput}
                    onChange={(e) => setHodNoteInput(e.target.value)}
                    placeholder="Enter HOD directive / instructions for mentor..."
                    className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-xl p-2.5 text-xs text-slate-100"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleStatusChange('Under HOD Review')}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs px-3 py-1.5 rounded-lg border border-slate-700"
                    >
                      Mark Under Review
                    </button>
                    <button
                      onClick={() => handleStatusChange('In Progress')}
                      className="bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 font-semibold text-xs px-3 py-1.5 rounded-lg border border-indigo-700"
                    >
                      Escalate to Mentor
                    </button>
                    <button
                      onClick={() => handleStatusChange('Resolved')}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-1.5 rounded-lg shadow"
                    >
                      Mark Resolved & Close
                    </button>
                  </div>
                </div>
              )}

            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-xs">
              Select a grievance ticket from the left panel to inspect details.
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
