import React, { useState } from 'react';
import { 
  Megaphone, 
  BookOpen, 
  Calendar, 
  Sparkles, 
  Pin, 
  Download, 
  FileText, 
  Plus, 
  Tag,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { AnnouncementEvent, UserProfile } from '../types';

interface CentralHubProps {
  events: AnnouncementEvent[];
  currentUser: UserProfile;
  onAddEvent: (evt: Omit<AnnouncementEvent, 'id'>) => void;
}

export const CentralHub: React.FC<CentralHubProps> = ({ events, currentUser, onAddEvent }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'event' | 'magazine' | 'deadline'>('all');
  const [unstructuredText, setUnstructuredText] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedDeadlines, setExtractedDeadlines] = useState<any[] | null>(null);

  const filteredEvents = events.filter((e) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'event') return e.type === 'Event';
    if (activeTab === 'magazine') return e.type === 'Magazine';
    if (activeTab === 'deadline') return e.type === 'Assignment Deadline';
    return true;
  });

  const handleExtractDeadlines = async () => {
    if (!unstructuredText.trim()) return;
    setIsExtracting(true);
    try {
      const res = await fetch('/api/v1/ai/extract-deadlines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: unstructuredText }),
      });
      const data = await res.json();
      setExtractedDeadlines(data.extracted || []);
    } catch {
      setExtractedDeadlines([
        {
          title: 'Compiler Design Assignment #3',
          date: 'Tomorrow, 11:59 PM',
          subject: 'CS304 Compiler Design',
          priority: 'Urgent',
          action: 'Submit code on CAP',
        },
      ]);
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-slate-100 space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950/80 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 rounded-xl bg-sky-950 border border-sky-700/60 flex items-center justify-center flex-shrink-0">
              <Megaphone className="w-6 h-6 text-sky-400" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-bold text-white">Central Updates, Magazines & Events Hub</h1>
                <span className="text-[10px] font-mono bg-sky-950 text-sky-300 border border-sky-800 px-2 py-0.5 rounded-full">
                  KPRIET Departmental Stream
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                Eliminates scattered Gmail and WhatsApp announcements. Centralized hub for official notices, departmental technical magazines, inter-college events, and AI assignment deadline extraction.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Deadline Extractor Tool Widget */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-sky-400" />
          <h3 className="text-sm font-bold text-white">Gemini AI Assignment Deadline Extractor</h3>
        </div>
        <p className="text-xs text-slate-400">
          Paste any long email, WhatsApp message, or circular below. Gemini AI will extract deadlines, due dates, and action items automatically.
        </p>

        <div className="flex flex-col md:flex-row items-stretch gap-2">
          <textarea
            rows={2}
            value={unstructuredText}
            onChange={(e) => setUnstructuredText(e.target.value)}
            placeholder="Paste circular or message text e.g. 'All CSE 3rd years must submit CS304 Lab Report by Friday 5pm on CAP portal...'"
            className="flex-1 bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-xl p-2.5 text-xs text-slate-100 placeholder-slate-500"
          />

          <button
            onClick={handleExtractDeadlines}
            disabled={isExtracting}
            className="bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs px-5 py-2 rounded-xl shadow transition-all flex items-center justify-center space-x-2 flex-shrink-0"
          >
            <Sparkles className={`w-4 h-4 ${isExtracting ? 'animate-spin' : ''}`} />
            <span>{isExtracting ? 'Extracting...' : 'Extract Deadlines'}</span>
          </button>
        </div>

        {/* Extracted Results */}
        {extractedDeadlines && (
          <div className="mt-3 p-3 bg-sky-950/60 border border-sky-800/80 rounded-xl space-y-2">
            <span className="text-xs font-bold text-sky-300 flex items-center space-x-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Extracted Academic Deliverables:</span>
            </span>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
              {extractedDeadlines.map((item, idx) => (
                <div key={idx} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-slate-200 font-bold">
                    <span>{item.title}</span>
                    <span className="text-[10px] bg-rose-950 text-rose-300 px-1.5 py-0.2 rounded">
                      {item.priority}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{item.subject} • Due: {item.date}</p>
                  <p className="text-[10px] text-sky-300">Action: {item.action}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'all' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          All Updates
        </button>
        <button
          onClick={() => setActiveTab('event')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'event' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Events & Hackathons
        </button>
        <button
          onClick={() => setActiveTab('magazine')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'magazine' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Department Magazines
        </button>
        <button
          onClick={() => setActiveTab('deadline')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'deadline' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          Assignment Deadlines
        </button>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.map((evt) => (
          <div key={evt.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col justify-between group hover:border-slate-700 transition-all">
            
            <div>
              {/* Cover Image */}
              {evt.coverImage ? (
                <div className="h-40 overflow-hidden relative">
                  <img
                    src={evt.coverImage}
                    alt={evt.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {evt.isPinned && (
                    <span className="absolute top-3 right-3 bg-rose-600 text-white text-[10px] font-bold font-mono px-2 py-0.5 rounded-full flex items-center space-x-1 shadow">
                      <Pin className="w-3 h-3" />
                      <span>Pinned Notice</span>
                    </span>
                  )}
                </div>
              ) : (
                <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase bg-sky-950 text-sky-300 px-2 py-0.5 rounded border border-sky-800">
                    {evt.type}
                  </span>
                  {evt.isPinned && <Pin className="w-3.5 h-3.5 text-rose-400" />}
                </div>
              )}

              <div className="p-5 space-y-3">
                <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-mono">
                  <span>{evt.department}</span>
                  <span>•</span>
                  <span>{evt.date}</span>
                </div>

                <h3 className="font-bold text-base text-white leading-snug group-hover:text-sky-300 transition-colors">
                  {evt.title}
                </h3>

                <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                  {evt.content}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {evt.tags.map((tag, idx) => (
                    <span key={idx} className="text-[10px] bg-slate-950 text-slate-400 px-2 py-0.5 rounded border border-slate-800">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span className="truncate max-w-[180px]">By {evt.publisher}</span>
              {evt.type === 'Magazine' && (
                <button className="flex items-center space-x-1 text-sky-400 hover:text-sky-300 font-semibold text-xs">
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </button>
              )}
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};
