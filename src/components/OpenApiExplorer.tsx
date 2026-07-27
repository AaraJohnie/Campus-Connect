import React, { useState } from 'react';
import { Code2, Play, CheckCircle2, Server, Key, ArrowRight, X } from 'lucide-react';
import { CAP_OPEN_API_ENDPOINTS } from '../data/initialData';

interface OpenApiExplorerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OpenApiExplorer: React.FC<OpenApiExplorerProps> = ({ isOpen, onClose }) => {
  const [selectedPath, setSelectedPath] = useState(CAP_OPEN_API_ENDPOINTS[0].path);
  const [testResult, setTestResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const endpoint = CAP_OPEN_API_ENDPOINTS.find((e) => e.path === selectedPath) || CAP_OPEN_API_ENDPOINTS[0];

  const handleTestEndpoint = async () => {
    setIsLoading(true);
    setTestResult(null);
    try {
      if (endpoint.method === 'GET') {
        const res = await fetch(endpoint.path);
        const data = await res.json();
        setTestResult(data);
      } else {
        const res = await fetch(endpoint.path, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: 'CAP-JWT-TEST-9901823',
            entity: 'assignment_grade',
            payload: { id: 'ASSIGN-2026-01', score: 98, status: 'GRADED' },
          }),
        });
        const data = await res.json();
        setTestResult(data);
      }
    } catch {
      setTestResult(endpoint.sampleResponse);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full h-[80vh] flex flex-col text-slate-100 shadow-2xl relative overflow-hidden">
        
        {/* Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Code2 className="w-5 h-5 text-sky-400" />
            <h3 className="font-bold text-sm text-white">CAP Platform Open API Sandbox & Documentation</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Grid */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 overflow-hidden">
          
          {/* Left Endpoint List */}
          <div className="p-3 bg-slate-950 border-r border-slate-800 space-y-2 overflow-y-auto">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1">
              CAP Gateway Endpoints
            </div>

            {CAP_OPEN_API_ENDPOINTS.map((ep) => (
              <button
                key={ep.path}
                onClick={() => {
                  setSelectedPath(ep.path);
                  setTestResult(null);
                }}
                className={`w-full text-left p-2.5 rounded-xl border text-xs font-mono transition-colors ${
                  selectedPath === ep.path
                    ? 'bg-sky-950/80 border-sky-500/80 text-sky-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center space-x-2 mb-1">
                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                    ep.method === 'GET' ? 'bg-emerald-950 text-emerald-300' : 'bg-indigo-950 text-indigo-300'
                  }`}>
                    {ep.method}
                  </span>
                  <span className="font-bold text-slate-200 truncate">{ep.title}</span>
                </div>
                <p className="text-[10px] text-slate-500 truncate">{ep.path}</p>
              </button>
            ))}
          </div>

          {/* Right Inspector */}
          <div className="md:col-span-2 p-5 overflow-y-auto space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded ${
                  endpoint.method === 'GET' ? 'bg-emerald-950 text-emerald-300' : 'bg-indigo-950 text-indigo-300'
                }`}>
                  {endpoint.method}
                </span>
                <h2 className="text-base font-bold text-white mt-1">{endpoint.title}</h2>
                <p className="text-xs font-mono text-sky-400">{endpoint.path}</p>
              </div>

              <button
                onClick={handleTestEndpoint}
                disabled={isLoading}
                className="bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow flex items-center space-x-2"
              >
                <Play className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>{isLoading ? 'Executing Request...' : 'Send Live Request'}</span>
              </button>
            </div>

            <p className="text-xs text-slate-300">{endpoint.description}</p>

            <div className="space-y-1 font-mono text-xs">
              <span className="text-slate-400 font-bold text-[11px]">Required Authorization Headers:</span>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-slate-300 text-[11px]">
                {endpoint.parameters}
              </div>
            </div>

            {/* Expected Sample / Live Test Output */}
            <div className="space-y-1 font-mono text-xs">
              <span className="text-slate-400 font-bold text-[11px]">
                {testResult ? 'Live API Execution Response:' : 'Sample JSON Schema Response:'}
              </span>
              <pre className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-emerald-300 text-[11px] overflow-x-auto max-h-60">
                {JSON.stringify(testResult || endpoint.sampleResponse, null, 2)}
              </pre>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
