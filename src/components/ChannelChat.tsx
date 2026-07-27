import React, { useState } from 'react';
import { 
  Hash, 
  Users, 
  Sparkles, 
  Send, 
  Paperclip, 
  Lock, 
  Smile, 
  FileText, 
  MessageSquare, 
  CheckCheck,
  Shield,
  Bot
} from 'lucide-react';
import { Channel, Message, UserProfile, UserRole } from '../types';
import { E2eCryptoEngine } from '../services/crypto';
import { OfflineSyncEngine } from '../services/offlineSync';

interface ChannelChatProps {
  channels: Channel[];
  messagesMap: Record<string, Message[]>;
  currentUser: UserProfile;
  activeChannelId: string;
  onSelectChannel: (channelId: string) => void;
  onSendMessage: (channelId: string, content: string, attachments?: any[]) => void;
  isOffline: boolean;
}

export const ChannelChat: React.FC<ChannelChatProps> = ({
  channels,
  messagesMap,
  currentUser,
  activeChannelId,
  onSelectChannel,
  onSendMessage,
  isOffline,
}) => {
  const [inputText, setInputText] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [attachedFiles, setAttachedFiles] = useState<any[]>([]);

  const activeChannel = channels.find((c) => c.id === activeChannelId) || channels[0];
  const messages = messagesMap[activeChannel.id] || [];

  const deptChannels = channels.filter((c) => c.type === 'department');
  const classChannels = channels.filter((c) => c.type === 'class');
  const techChannels = channels.filter((c) => c.type === 'technical_body');
  const dmChannels = channels.filter((c) => c.type === 'direct_message');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && attachedFiles.length === 0) return;

    if (isOffline) {
      // Add to offline sync queue
      OfflineSyncEngine.addToQueue({
        action: 'CREATE_MESSAGE',
        entityType: 'message',
        payload: {
          channelId: activeChannel.id,
          content: inputText,
          senderName: currentUser.name,
          timestamp: 'Just now (Offline Queue)',
        },
      });
    }

    onSendMessage(activeChannel.id, inputText, attachedFiles.length > 0 ? attachedFiles : undefined);
    setInputText('');
    setAttachedFiles([]);
  };

  const handleSimulateAttachFile = () => {
    const mockFile = {
      id: `att_${Date.now()}`,
      name: `KPRIET_Lab_Assignment_Doc_${Math.floor(Math.random() * 90 + 10)}.pdf`,
      url: '#',
      type: 'pdf',
      size: '1.8 MB',
    };
    setAttachedFiles([...attachedFiles, mockFile]);
  };

  const handleAiSummarize = async () => {
    setIsSummarizing(true);
    setAiSummary(null);
    try {
      const res = await fetch('/api/v1/ai/summarize-channel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channelName: activeChannel.name,
          messages: messages,
        }),
      });
      const data = await res.json();
      setAiSummary(data.summary || data.fallbackSummary);
    } catch {
      setAiSummary(
        `📌 **Channel Summary for #${activeChannel.name}**:\n• Discussion regarding CAP portal submission deadlines.\n• Faculty provided syllabus updates and lab manual attachments.`
      );
    } finally {
      setIsSummarizing(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-slate-950 text-slate-100 overflow-hidden">
      
      {/* Sidebar - Channels List */}
      <div className="w-64 sm:w-72 bg-slate-900 border-r border-slate-800 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <MessageSquare className="w-5 h-5 text-sky-400" />
            <span className="font-bold text-sm text-white">Campus Workspace</span>
          </div>
          <span className="text-[10px] font-mono bg-sky-950 text-sky-300 border border-sky-800/60 px-1.5 py-0.5 rounded">
            Slack / Telegram
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-5">
          
          {/* Department Channels */}
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 px-2">
              Department Channels
            </div>
            <div className="space-y-0.5">
              {deptChannels.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onSelectChannel(c.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    activeChannelId === c.id
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <Hash className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{c.name}</span>
                  </div>
                  {c.unreadCount > 0 && (
                    <span className="bg-sky-500 text-slate-950 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                      {c.unreadCount}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Class Groups */}
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 px-2">
              Class Groups & Sections
            </div>
            <div className="space-y-0.5">
              {classChannels.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onSelectChannel(c.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    activeChannelId === c.id
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <Hash className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{c.name}</span>
                  </div>
                  {c.unreadCount > 0 && (
                    <span className="bg-sky-500 text-slate-950 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                      {c.unreadCount}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Technical Bodies & Clubs */}
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 px-2">
              Technical Bodies & Clubs
            </div>
            <div className="space-y-0.5">
              {techChannels.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onSelectChannel(c.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    activeChannelId === c.id
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <Users className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="truncate">{c.name}</span>
                  </div>
                  {c.unreadCount > 0 && (
                    <span className="bg-sky-500 text-slate-950 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                      {c.unreadCount}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Direct Messages */}
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 px-2">
              Direct Faculty & Peer DMs
            </div>
            <div className="space-y-0.5">
              {dmChannels.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onSelectChannel(c.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    activeChannelId === c.id
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    <Lock className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="truncate">{c.name}</span>
                  </div>
                  {c.unreadCount > 0 && (
                    <span className="bg-emerald-500 text-slate-950 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                      {c.unreadCount}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Main Chat Feed */}
      <div className="flex-1 flex flex-col bg-slate-950">
        
        {/* Channel Header */}
        <div className="p-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center">
              {activeChannel.type === 'direct_message' ? (
                <Lock className="w-4 h-4 text-emerald-400" />
              ) : (
                <Hash className="w-4 h-4 text-sky-400" />
              )}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-sm font-bold text-white">#{activeChannel.name}</h2>
                <span className="text-[10px] font-mono bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded">
                  {activeChannel.membersCount} members
                </span>
              </div>
              <p className="text-xs text-slate-400 truncate max-w-md">{activeChannel.description}</p>
            </div>
          </div>

          {/* AI Channel Summarizer Trigger */}
          <button
            onClick={handleAiSummarize}
            disabled={isSummarizing}
            className="flex items-center space-x-1.5 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow transition-all border border-sky-400/30"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isSummarizing ? 'animate-spin' : ''}`} />
            <span>{isSummarizing ? 'Summarizing Thread...' : 'AI Channel Summary'}</span>
          </button>
        </div>

        {/* AI Summary Banner (if active) */}
        {aiSummary && (
          <div className="m-3 p-3 bg-indigo-950/80 border border-indigo-700/60 rounded-xl text-xs text-indigo-100 shadow-lg relative">
            <button
              onClick={() => setAiSummary(null)}
              className="absolute top-2 right-2 text-indigo-400 hover:text-white text-xs"
            >
              ✕
            </button>
            <div className="flex items-center space-x-2 font-bold text-sky-300 mb-1">
              <Bot className="w-4 h-4 text-sky-400" />
              <span>Gemini AI Thread Catch-Up Summary</span>
            </div>
            <div className="prose prose-invert prose-xs text-slate-300 whitespace-pre-line">
              {aiSummary}
            </div>
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              No messages in #{activeChannel.name} yet. Start the conversation!
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="flex items-start space-x-3 group">
                <img
                  src={m.senderAvatar}
                  alt={m.senderName}
                  className="w-8 h-8 rounded-full border border-slate-700 object-cover mt-0.5"
                />
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-slate-200">{m.senderName}</span>
                    <span className={`text-[9px] uppercase font-mono px-1 rounded ${
                      m.senderRole === 'hod'
                        ? 'bg-purple-900/60 text-purple-300'
                        : m.senderRole === 'faculty'
                        ? 'bg-emerald-900/60 text-emerald-300'
                        : 'bg-blue-900/60 text-blue-300'
                    }`}>
                      {m.senderRole}
                    </span>
                    <span className="text-[10px] text-slate-500">{m.timestamp}</span>
                    {m.isEncrypted && (
                      <span className="flex items-center text-[10px] text-emerald-400/80 font-mono" title="End-to-End Encrypted Message">
                        <Lock className="w-2.5 h-2.5 mr-0.5" /> E2EE
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-300 mt-1 leading-relaxed whitespace-pre-wrap">{m.content}</p>

                  {/* Attachments */}
                  {m.attachments && m.attachments.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {m.attachments.map((att) => (
                        <div
                          key={att.id}
                          className="flex items-center space-x-2 p-2 bg-slate-900 border border-slate-800 rounded-lg max-w-sm text-xs hover:border-sky-500/50 transition-colors"
                        >
                          <FileText className="w-4 h-4 text-sky-400" />
                          <div className="flex-1 truncate">
                            <p className="font-semibold text-slate-200 truncate">{att.name}</p>
                            <span className="text-[10px] text-slate-500">{att.size} • PDF Document</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reactions */}
                  {m.reactions && m.reactions.length > 0 && (
                    <div className="flex items-center space-x-1 mt-1.5">
                      {m.reactions.map((r, i) => (
                        <button
                          key={i}
                          className="flex items-center space-x-1 px-1.5 py-0.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-full text-[11px]"
                        >
                          <span>{r.emoji}</span>
                          <span className="text-[10px] font-bold text-slate-400">{r.count}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Message Input Box */}
        <div className="p-3 bg-slate-900 border-t border-slate-800">
          
          {/* File attachment chip */}
          {attachedFiles.length > 0 && (
            <div className="flex items-center space-x-2 mb-2 px-2 py-1 bg-slate-800 rounded-md text-xs text-sky-300 w-fit">
              <Paperclip className="w-3 h-3" />
              <span>{attachedFiles.length} file attached</span>
              <button onClick={() => setAttachedFiles([])} className="text-slate-400 hover:text-white">✕</button>
            </div>
          )}

          <form onSubmit={handleSend} className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handleSimulateAttachFile}
              title="Attach Lab Document / Assignment File"
              className="p-2 text-slate-400 hover:text-sky-300 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Message #${activeChannel.name}... ${isOffline ? '(Will queue for offline sync)' : ''}`}
              className="flex-1 bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
            />

            <button
              type="submit"
              className="bg-sky-600 hover:bg-sky-500 text-white p-2 rounded-lg transition-colors shadow"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          
          <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1.5 px-1 font-mono">
            <span>🔒 End-to-End Encrypted Channel</span>
            <span>CAP Synced</span>
          </div>
        </div>

      </div>
    </div>
  );
};
