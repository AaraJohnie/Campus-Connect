import React, { useState } from 'react';
import { 
  Navigation, 
  MapPin, 
  Wifi, 
  Search, 
  Layers, 
  Compass, 
  UserCheck, 
  Clock, 
  Building, 
  ArrowRight,
  Maximize2,
  Box,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { CampusBlock, FacultyLocationData, UserProfile } from '../types';

interface Campus3DMapProps {
  blocks: CampusBlock[];
  facultyLocations: FacultyLocationData[];
  currentUser: UserProfile;
  onSendPingToFaculty: (facultyName: string, message: string) => void;
}

export const Campus3DMap: React.FC<Campus3DMapProps> = ({
  blocks,
  facultyLocations,
  currentUser,
  onSendPingToFaculty,
}) => {
  const [selectedBlockId, setSelectedBlockId] = useState<string>('blk_b');
  const [selectedFloor, setSelectedFloor] = useState<number>(2);
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyLocationData | null>(facultyLocations[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [navigationRoute, setNavigationRoute] = useState<string[] | null>(null);
  const [pingMessage, setPingMessage] = useState('');
  const [showPingModal, setShowPingModal] = useState(false);
  const [pingSentSuccess, setPingSentSuccess] = useState(false);

  const activeBlock = blocks.find((b) => b.id === selectedBlockId) || blocks[1];
  const activeFloorRooms = activeBlock.rooms.filter((r) => r.floor === selectedFloor);

  const filteredFaculty = facultyLocations.filter(
    (f) =>
      f.facultyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.roomName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleStartNavigation = (faculty: FacultyLocationData) => {
    setSelectedFaculty(faculty);
    // Find matching block
    const matchingBlock = blocks.find((b) => b.name.toLowerCase().includes('block b')) || blocks[1];
    setSelectedBlockId(matchingBlock.id);
    setSelectedFloor(faculty.floor);

    // Simulate 3D AutoCAD path step calculation
    setNavigationRoute([
      `Start at ${currentUser.currentLocation?.blockName || 'Academic Block B'}, Floor 2 Main Entrance`,
      `Take Corridor B-West Elevator to Floor ${faculty.floor}`,
      `Walk 25 meters past AI HPC Research Lab`,
      `Arrive at Destination: ${faculty.roomName} (${faculty.roomNumber})`,
    ]);
  };

  const handleSendPing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFaculty || !pingMessage.trim()) return;

    onSendPingToFaculty(
      selectedFaculty.facultyName,
      `[AutoCAD Navigation Ping] ${currentUser.name} is navigating to your cabin (${selectedFaculty.roomNumber}). Note: ${pingMessage}`
    );
    setPingSentSuccess(true);
    setTimeout(() => {
      setPingSentSuccess(false);
      setShowPingModal(false);
      setPingMessage('');
    }, 1500);
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)] bg-slate-950 text-slate-100 overflow-hidden">
      
      {/* Left Sidebar - Faculty Wi-Fi GPS Directory & Search */}
      <div className="w-full lg:w-80 bg-slate-900 border-r border-slate-800 flex flex-col flex-shrink-0">
        
        {/* Header & Wi-Fi Status Indicator */}
        <div className="p-4 border-b border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Compass className="w-5 h-5 text-sky-400" />
              <h2 className="font-bold text-sm text-white">Campus 3D GPS Navigator</h2>
            </div>
            <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full flex items-center space-x-1">
              <Wifi className="w-2.5 h-2.5 animate-pulse" />
              <span>Campus Wi-Fi Active</span>
            </span>
          </div>

          <p className="text-[11px] text-slate-400">
            Real-time campus Wi-Fi telemetry tracks faculty locations inside AutoCAD 3D digital twin.
          </p>

          {/* Search Bar */}
          <div className="relative pt-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search faculty name, cabin, floor..."
              className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Faculty List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1">
            Faculty Directory ({filteredFaculty.length} Online)
          </div>

          {filteredFaculty.map((f) => {
            const isSelected = selectedFaculty?.facultyId === f.facultyId;
            return (
              <div
                key={f.facultyId}
                onClick={() => setSelectedFaculty(f)}
                className={`p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-sky-950/60 border-sky-500/80 shadow-lg'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start space-x-2.5">
                  <img
                    src={f.avatar}
                    alt={f.facultyName}
                    className="w-9 h-9 rounded-full border border-slate-700 object-cover mt-0.5"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-white truncate">{f.facultyName}</p>
                      <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded ${
                        f.status === 'Office Hours'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : f.status === 'In Class'
                          ? 'bg-blue-950 text-blue-300 border border-blue-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}>
                        {f.status}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 truncate">{f.department}</p>

                    <div className="mt-2 flex items-center justify-between text-[10px] text-slate-300 font-mono">
                      <span className="flex items-center text-sky-400">
                        <MapPin className="w-3 h-3 mr-0.5" />
                        Floor {f.floor}, Rm {f.roomNumber}
                      </span>
                      <span className="text-slate-500">{f.lastUpdated}</span>
                    </div>

                    {/* Navigation trigger */}
                    <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartNavigation(f);
                        }}
                        className="flex items-center space-x-1 text-sky-400 hover:text-sky-300 font-semibold text-[11px]"
                      >
                        <Navigation className="w-3 h-3" />
                        <span>Route 3D AutoCAD Map</span>
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFaculty(f);
                          setShowPingModal(true);
                        }}
                        className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-0.5 rounded border border-slate-700"
                      >
                        Ping Faculty
                      </button>
                    </div>

                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Main 3D Isometric AutoCAD View Canvas */}
      <div className="flex-1 flex flex-col bg-slate-950 relative overflow-hidden">
        
        {/* Canvas Toolbar Controls */}
        <div className="p-3 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 z-10">
          
          {/* Block Selection */}
          <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
            {blocks.map((b) => (
              <button
                key={b.id}
                onClick={() => {
                  setSelectedBlockId(b.id);
                  setSelectedFloor(1);
                }}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                  selectedBlockId === b.id
                    ? 'bg-sky-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {b.code}
              </button>
            ))}
          </div>

          {/* Floor Elevation Selector */}
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400 font-mono">3D Floor Elevation:</span>
            <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
              {Array.from({ length: activeBlock.floors }).map((_, idx) => {
                const fl = idx + 1;
                return (
                  <button
                    key={fl}
                    onClick={() => setSelectedFloor(fl)}
                    className={`w-7 h-7 text-xs font-bold font-mono rounded-md transition-colors ${
                      selectedFloor === fl
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    F{fl}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Render Mode Badge */}
          <div className="flex items-center space-x-2 text-xs text-slate-400 font-mono">
            <Box className="w-4 h-4 text-sky-400" />
            <span>AutoCAD Wireframe Isometric View</span>
          </div>
        </div>

        {/* Isometric 3D AutoCAD Map Renderer Canvas */}
        <div className="flex-1 p-6 overflow-auto flex items-center justify-center bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]">
          
          <div className="relative w-full max-w-3xl bg-slate-900/90 border border-slate-700/80 rounded-2xl p-6 shadow-2xl backdrop-blur">
            
            {/* Architectural Grid Header */}
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800 font-mono text-xs text-slate-400">
              <div className="flex items-center space-x-2">
                <Building className="w-4 h-4 text-sky-400" />
                <span className="text-slate-200 font-bold">{activeBlock.name}</span>
                <span>• Floor Level {selectedFloor}</span>
              </div>
              <div className="text-[10px] text-sky-300 bg-sky-950 px-2 py-0.5 rounded border border-sky-800">
                SCALE 1:100 AUTOCAD MODEL
              </div>
            </div>

            {/* 3D Blueprint Isometric Grid Representation */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 min-h-[300px]">
              {activeFloorRooms.map((rm) => {
                const isFacultyHere = selectedFaculty?.roomNumber === rm.number;

                return (
                  <div
                    key={rm.id}
                    className={`relative p-4 rounded-xl border transition-all flex flex-col justify-between ${
                      isFacultyHere
                        ? 'bg-sky-950/80 border-sky-400 ring-2 ring-sky-500/50 shadow-xl scale-[1.02]'
                        : 'bg-slate-950/80 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs font-mono mb-1">
                        <span className="font-bold text-sky-300">RM {rm.number}</span>
                        <span className="text-[10px] bg-slate-800 px-1.5 py-0.2 rounded text-slate-400">
                          {rm.type}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-200">{rm.name}</p>
                    </div>

                    {/* Faculty Pin Banner if present in room */}
                    {isFacultyHere && (
                      <div className="mt-3 p-2 bg-indigo-950 border border-indigo-700 rounded-lg text-xs space-y-1 animate-bounce">
                        <div className="flex items-center space-x-1.5 text-emerald-400 font-bold">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>{selectedFaculty?.facultyName} HERE</span>
                        </div>
                        <p className="text-[10px] text-slate-300">
                          Wi-Fi Signal: {selectedFaculty?.signalStrength} ({selectedFaculty?.wifiSsid})
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Simulated 3D Route Step Guidance overlay */}
            {navigationRoute && (
              <div className="mt-6 p-4 bg-sky-950/90 border border-sky-500/80 rounded-xl text-xs space-y-2">
                <div className="flex items-center justify-between border-b border-sky-800/80 pb-2">
                  <span className="font-bold text-white flex items-center space-x-1.5">
                    <Navigation className="w-4 h-4 text-sky-400" />
                    <span>3D AutoCAD Pathfinder Route to {selectedFaculty?.facultyName}</span>
                  </span>
                  <button onClick={() => setNavigationRoute(null)} className="text-slate-400 hover:text-white text-xs">
                    Clear Route
                  </button>
                </div>
                <div className="space-y-1.5 text-slate-200 font-mono text-[11px]">
                  {navigationRoute.map((step, idx) => (
                    <div key={idx} className="flex items-start space-x-2">
                      <span className="w-4 h-4 bg-sky-800 text-sky-200 rounded-full flex items-center justify-center text-[10px] font-bold">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

      {/* Ping / Appointment Modal */}
      {showPingModal && selectedFaculty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-5 text-slate-100 shadow-2xl relative">
            <button
              onClick={() => setShowPingModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              ✕
            </button>

            <h3 className="text-base font-bold text-white mb-1">Ping Faculty Member</h3>
            <p className="text-xs text-slate-400 mb-4">
              Send direct alert ping to {selectedFaculty.facultyName} ({selectedFaculty.roomName})
            </p>

            {pingSentSuccess ? (
              <div className="p-4 bg-emerald-950 border border-emerald-800 rounded-xl text-xs text-emerald-300 text-center font-bold">
                ✓ Alert Ping Sent via CAP Bridge!
              </div>
            ) : (
              <form onSubmit={handleSendPing} className="space-y-3">
                <textarea
                  rows={3}
                  value={pingMessage}
                  onChange={(e) => setPingMessage(e.target.value)}
                  placeholder="State reason for visit (e.g. Seeking approval for lab report or capstone project)..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-sky-500 rounded-xl p-3 text-xs text-slate-100 focus:outline-none"
                />

                <div className="flex items-center justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowPingModal(false)}
                    className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold px-4 py-1.5 rounded-lg shadow"
                  >
                    Send Navigation Ping
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
