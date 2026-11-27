import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function isMobile() {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768;
}

export function PlaylistManager({ 
  savedTracks = [], 
  onRemoveFromPlaylist, 
  onPlayTrack, 
  currentTrack, 
  onClose, 
  playerColor = '#598cb7',
  accentColor = '#10b981',
  toggleRef,
  mixtapes = [],
  onCreateMixtape,
  onDeleteMixtape,
  onAddToMixtape,
  onRemoveFromMixtape,
  onSaveMixtapeTracks,
  onLoadMixtapeToShelf,
  cassettes = [],
  onOpenPostcard
}) {
  const containerRef = useRef(null);
  const [activeTab, setActiveTab] = useState('library'); // 'library' | 'mixtapes'
  const [expandedMixtapeId, setExpandedMixtapeId] = useState(null);
  const [newTapeName, setNewTapeName] = useState('');
  const [newTapeColor, setNewTapeColor] = useState('#818cf8');
  
  // State for Multi-Select Song Modal for Mixtape
  const [selectingMixtape, setSelectingMixtape] = useState(null);
  const [tempSelectedTracks, setTempSelectedTracks] = useState([]);

  // State for single track -> mixtape target picker modal
  const [targetLibraryTrack, setTargetLibraryTrack] = useState(null);

  // Close playlist when clicking outside on mobile
  useEffect(() => {
    if (!isMobile()) return;
    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target) &&
        !(toggleRef && toggleRef.current && toggleRef.current.contains(event.target))
      ) {
        onClose?.();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose, toggleRef]);

  // Open Multi-Select Modal for a specific mixtape
  const handleOpenSongSelector = (mixtape) => {
    setSelectingMixtape(mixtape);
    setTempSelectedTracks([...mixtape.tracks]);
  };

  // Save selected tracks to mixtape
  const handleSaveSelectedTracks = () => {
    if (!selectingMixtape) return;
    onSaveMixtapeTracks?.(selectingMixtape.id, tempSelectedTracks);
    setSelectingMixtape(null);
  };

  // Toggle track selection inside multi-select modal
  const handleToggleTrackSelection = (track) => {
    const isSelected = tempSelectedTracks.some(t => t.id === track.id);
    if (isSelected) {
      setTempSelectedTracks(prev => prev.filter(t => t.id !== track.id));
    } else {
      if (tempSelectedTracks.length >= 8) {
        return; // Max 8 tracks reached
      }
      setTempSelectedTracks(prev => [...prev, track]);
    }
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!newTapeName.trim()) return;
    onCreateMixtape?.(newTapeName.trim(), newTapeColor);
    setNewTapeName('');
  };

  // Combine Library tracks and Shelf cassettes for available songs list (deduplicated by id)
  const allAvailableTracks = Array.from(
    new Map([...savedTracks, ...cassettes].map(track => [track.id, track])).values()
  );

  const colors = [
    { value: '#f472b6', name: 'Pink' },
    { value: '#fb923c', name: 'Orange' },
    { value: '#38bdf8', name: 'Blue' },
    { value: '#34d399', name: 'Green' },
    { value: '#fde047', name: 'Yellow' },
    { value: '#818cf8', name: 'Indigo' }
  ];

  return (
    <>
      <motion.div 
        ref={containerRef}
        className="fixed left-0 top-0 h-full w-full sm:w-80 shadow-2xl z-40 flex flex-col border-r border-white/10"
        style={{
          background: `linear-gradient(135deg, ${playerColor}45, ${accentColor}30)`,
          backdropFilter: 'blur(16px)',
        }}
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -100, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 pb-2 pt-20">
          <h2 className="text-white text-xl font-bold tracking-wide flex items-center gap-2 drop-shadow">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ color: accentColor }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
            </svg>
            Music Locker
          </h2>
          <button 
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white transition-colors rounded-full hover:bg-white/10 active:bg-white/20"
            title="Close Music Locker"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="px-4">
          <div className="flex bg-black/30 rounded-lg p-0.5 mb-4 border border-white/10">
            <button
              onClick={() => setActiveTab('library')}
              className={`flex-1 text-center py-1.5 text-xs rounded-md transition-all ${
                activeTab === 'library' 
                  ? 'text-white font-bold shadow-md' 
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              }`}
              style={
                activeTab === 'library' 
                  ? { 
                      background: `linear-gradient(135deg, ${accentColor}44, ${playerColor}44)`,
                      border: `1px solid ${accentColor}80`,
                      boxShadow: `0 0 10px ${accentColor}40`,
                    } 
                  : {}
              }
            >
              Library ({savedTracks.length})
            </button>
            <button
              onClick={() => setActiveTab('mixtapes')}
              className={`flex-1 text-center py-1.5 text-xs rounded-md transition-all ${
                activeTab === 'mixtapes' 
                  ? 'text-white font-bold shadow-md' 
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              }`}
              style={
                activeTab === 'mixtapes' 
                  ? { 
                      background: `linear-gradient(135deg, ${accentColor}44, ${playerColor}44)`,
                      border: `1px solid ${accentColor}80`,
                      boxShadow: `0 0 10px ${accentColor}40`,
                    } 
                  : {}
              }
            >
              Mixtapes ({mixtapes.length})
            </button>
          </div>
        </div>

        {/* Scrollable Content Container */}
        <div 
          className="flex-1 overflow-y-auto px-4 pb-24 custom-scrollbar"
          style={{
            '--scrollbar-color': `${accentColor}60`,
            '--scrollbar-hover-color': `${accentColor}80`
          }}
        >
          <AnimatePresence mode="wait">
            {activeTab === 'library' ? (
              <motion.div
                key="library"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="space-y-3"
              >
                {savedTracks.map((track) => {
                  const isCurrent = currentTrack?.id === track.id;
                  return (
                    <div
                      key={track.id}
                      className={`p-3 rounded-xl border transition-all group relative ${
                        isCurrent
                          ? 'bg-white/20 border-white/30 shadow-lg'
                          : 'bg-black/20 border-white/10 hover:bg-white/10'
                      }`}
                      style={isCurrent ? { boxShadow: `0 0 12px ${accentColor}40` } : {}}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex-1 min-w-0 flex items-center gap-3 cursor-pointer" onClick={() => onPlayTrack(track)}>
                          {isCurrent ? (
                            <motion.div
                              className="flex-shrink-0"
                              style={{ color: accentColor }}
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ repeat: Infinity, duration: 1.5 }}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                              </svg>
                            </motion.div>
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white/60 flex-shrink-0 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                            </svg>
                          )}
                          <div className="min-w-0">
                            <div className="text-white text-xs font-semibold truncate leading-snug">{track.title}</div>
                            <div className="text-white/60 text-[10px] truncate">{track.artist}</div>
                          </div>
                        </div>
                        
                        {/* Actions panel */}
                        <div className="flex items-center gap-1">
                          {/* Share Audio Postcard */}
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenPostcard?.(track);
                            }}
                            className="text-white/60 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            title="Share Audio Postcard 📮"
                          >
                            <span className="text-sm">📮</span>
                          </motion.button>

                          {/* Add to Mixtape Button */}
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              setTargetLibraryTrack(track);
                            }}
                            className="text-white/70 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            title="Add to Mixtape"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </motion.button>

                          {/* Remove from Library */}
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemoveFromPlaylist(track);
                            }}
                            className="text-white/60 hover:text-red-300 p-1 rounded-full hover:bg-white/10 opacity-0 group-hover:opacity-100 transition-all"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            title="Remove from Library"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {savedTracks.length === 0 && (
                  <div className="text-white/70 text-center mt-6 p-4 border border-white/10 rounded-2xl bg-black/20">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto mb-2 opacity-60 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                    </svg>
                    <p className="text-sm font-semibold text-white">No saved tracks yet</p>
                    <p className="text-[10px] mt-1.5 text-white/60">Tap the heart/save icon on any cassette shelf item to start building your library</p>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="mixtapes"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="space-y-4"
              >
                {/* Creator Form */}
                <form onSubmit={handleCreateSubmit} className="bg-black/20 p-3 rounded-xl border border-white/10 space-y-3">
                  <div className="text-[10px] text-white/70 font-bold uppercase tracking-wider">Create a Mixtape</div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="E.g., Chill Mix, Rock Side A..."
                      value={newTapeName}
                      onChange={(e) => setNewTapeName(e.target.value)}
                      className="flex-1 bg-black/40 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white transition-colors"
                      maxLength={24}
                    />
                    <button
                      type="submit"
                      disabled={!newTapeName.trim()}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all shadow disabled:opacity-40"
                      style={{
                        background: `linear-gradient(135deg, ${accentColor}aa, ${playerColor}aa)`,
                        border: `1px solid ${accentColor}aa`
                      }}
                    >
                      Create
                    </button>
                  </div>

                  {/* Tape Spine Color selector */}
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[10px] text-white/60 font-medium">Tape Spine Color:</span>
                    <div className="flex items-center gap-1.5 flex-1 justify-end">
                      {colors.map(c => (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() => setNewTapeColor(c.value)}
                          className={`w-4 h-4 rounded-full transition-transform ${
                            newTapeColor === c.value ? 'scale-125 ring-2 ring-white shadow-md' : 'hover:scale-110 opacity-70'
                          }`}
                          style={{ backgroundColor: c.value }}
                          title={c.name}
                        />
                      ))}
                    </div>
                  </div>
                </form>

                {/* Mixtapes folders list */}
                <div className="space-y-2">
                  {mixtapes.map((mixtape) => {
                    const isExpanded = expandedMixtapeId === mixtape.id;
                    return (
                      <div
                        key={mixtape.id}
                        className="bg-black/20 border border-white/10 rounded-xl overflow-hidden shadow-sm"
                      >
                        {/* Mixtape spine/folder header */}
                        <div
                          onClick={() => setExpandedMixtapeId(isExpanded ? null : mixtape.id)}
                          className="flex items-center justify-between p-3 cursor-pointer hover:bg-white/10 transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {/* Simulated tape spine color */}
                            <div className="w-1.5 h-8 rounded-full flex-shrink-0" style={{ backgroundColor: mixtape.color }} />
                            <div className="min-w-0">
                              <div className="text-white text-sm font-semibold truncate leading-tight">{mixtape.name}</div>
                              <div className="text-white/60 text-[10px] mt-0.5">{mixtape.tracks.length} / 8 tracks</div>
                            </div>
                          </div>

                          {/* Chevron */}
                          <svg 
                            xmlns="http://www.w3.org/2000/svg" 
                            className={`h-4 w-4 text-white/60 transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
                            fill="none" 
                            viewBox="0 0 24 24" 
                            stroke="currentColor"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>

                        {/* Expanded mixtape details */}
                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0 }}
                              animate={{ height: "auto" }}
                              exit={{ height: 0 }}
                              className="overflow-hidden bg-black/30 border-t border-white/10"
                            >
                              <div className="p-3 space-y-2">
                                {/* Button to open multi-select song picker modal */}
                                <button
                                  onClick={() => handleOpenSongSelector(mixtape)}
                                  className="w-full py-1.5 px-3 rounded-lg text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center gap-2 transition-all shadow-sm active:scale-98"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  {mixtape.tracks.length === 0 ? 'Select Songs (up to 8)' : 'Add / Edit Songs'}
                                </button>

                                {/* Tracks List inside mixtape */}
                                {mixtape.tracks.length === 0 ? (
                                  <div className="text-xs text-white/50 italic text-center py-3">No tracks in mixtape yet. Tap button above to select up to 8 songs!</div>
                                ) : (
                                  <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar pr-1.5">
                                    {mixtape.tracks.map((t) => (
                                      <div 
                                        key={t.id}
                                        className="flex justify-between items-center bg-black/40 p-2 rounded-lg border border-white/5 text-xs"
                                      >
                                        <div className="min-w-0 flex-1">
                                          <div className="text-white truncate font-medium">{t.title}</div>
                                          <div className="text-white/60 text-[9px] truncate">{t.artist}</div>
                                        </div>
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            onRemoveFromMixtape?.(mixtape.id, t.id);
                                          }}
                                          className="text-white/60 hover:text-red-300 p-0.5 rounded ml-2 transition-colors"
                                          title="Remove Track"
                                        >
                                          <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                          </svg>
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Footer Action buttons */}
                                <div className="flex items-center gap-2 pt-2 border-t border-white/10 justify-between">
                                  <button
                                    onClick={() => onDeleteMixtape?.(mixtape.id)}
                                    className="text-white/60 hover:text-red-300 p-1.5 rounded-lg hover:bg-white/10 text-xs flex items-center gap-1 font-semibold transition-colors"
                                    title="Delete Mixtape Folder"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    Delete
                                  </button>

                                  {mixtape.tracks.length > 0 && (
                                    <button
                                      onClick={() => {
                                        onLoadMixtapeToShelf?.(mixtape.id);
                                        onClose?.(); // Close the locker panel
                                      }}
                                      className="text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow hover:brightness-110 active:scale-95"
                                      style={{
                                        background: `linear-gradient(135deg, ${accentColor}88, ${playerColor}88)`,
                                        border: `1px solid ${accentColor}aa`,
                                        boxShadow: `0 2px 8px ${accentColor}30`
                                      }}
                                    >
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 fill-current" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                                      </svg>
                                      Load & Play
                                    </button>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}

                  {mixtapes.length === 0 && (
                    <div className="text-white/70 text-center mt-6 p-4 border border-white/10 rounded-2xl bg-black/20">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto mb-2 opacity-60 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9l-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      <p className="text-sm font-semibold text-white">No mixtapes created yet</p>
                      <p className="text-[10px] mt-1.5 text-white/60">Name a mix above, choose a tape spine color, and create custom folders for your moods!</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* --- MULTI-SELECT SONG MODAL FOR MIXTAPE --- */}
      <AnimatePresence>
        {selectingMixtape && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4"
            onClick={() => setSelectingMixtape(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md border border-white/20 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
              style={{
                background: `linear-gradient(135deg, ${playerColor}F2, ${accentColor}E6)`,
                backdropFilter: 'blur(20px)'
              }}
            >
              {/* Modal Header */}
              <div className="p-4 border-b border-white/15 flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: selectingMixtape.color }} />
                  <div>
                    <h3 className="text-white text-base font-bold truncate">Select Songs for "{selectingMixtape.name}"</h3>
                    <p className="text-white/70 text-xs">Select up to 8 songs for your mixtape</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectingMixtape(null)}
                  className="p-1 rounded-full text-white/70 hover:text-white hover:bg-white/10"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Counter Pill Bar */}
              <div className="px-4 py-2 bg-black/20 border-b border-white/10 flex justify-between items-center text-xs">
                <span className="text-white/80 font-medium">Selected Tracks:</span>
                <span className={`px-2 py-0.5 rounded-full font-bold text-xs ${
                  tempSelectedTracks.length === 8 ? 'bg-amber-500 text-black' : 'bg-white/20 text-white'
                }`}>
                  {tempSelectedTracks.length} / 8
                </span>
              </div>

              {/* Song List with Checkboxes */}
              <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
                {allAvailableTracks.length === 0 ? (
                  <div className="text-center py-8 text-white/70">
                    <p className="text-sm font-semibold">No songs found in Library or Shelf</p>
                    <p className="text-xs mt-1 text-white/50">Search for songs or play songs to add them to your collection first!</p>
                  </div>
                ) : (
                  allAvailableTracks.map((track) => {
                    const isChecked = tempSelectedTracks.some(t => t.id === track.id);
                    const isDisabled = !isChecked && tempSelectedTracks.length >= 8;

                    return (
                      <div
                        key={track.id}
                        onClick={() => !isDisabled && handleToggleTrackSelection(track)}
                        className={`flex items-center gap-3 p-2.5 rounded-xl border transition-all ${
                          isDisabled 
                            ? 'opacity-40 cursor-not-allowed border-white/5 bg-black/10' 
                            : isChecked 
                              ? 'bg-white/25 border-white/40 shadow-md cursor-pointer' 
                              : 'bg-black/20 border-white/10 hover:bg-white/10 cursor-pointer'
                        }`}
                      >
                        {/* Custom Checkbox */}
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all flex-shrink-0 ${
                          isChecked 
                            ? 'bg-white text-black border-white shadow-sm' 
                            : 'border-white/40 bg-black/30'
                        }`}>
                          {isChecked && (
                            <svg className="w-3.5 h-3.5 text-black" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          )}
                        </div>

                        {/* Song details */}
                        <div className="min-w-0 flex-1">
                          <div className="text-white text-xs font-semibold truncate">{track.title}</div>
                          <div className="text-white/60 text-[10px] truncate">{track.artist}</div>
                        </div>

                        {isDisabled && (
                          <span className="text-[9px] text-amber-300 font-medium px-1.5 py-0.5 rounded bg-amber-500/20">Max 8 reached</span>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-white/15 flex items-center justify-between bg-black/20 gap-3">
                <button
                  onClick={() => setSelectingMixtape(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveSelectedTracks}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white shadow-lg transition-all hover:brightness-110 active:scale-95"
                  style={{
                    background: `linear-gradient(135deg, ${accentColor}, ${playerColor})`,
                    border: `1px solid ${accentColor}`
                  }}
                >
                  Save to Mixtape ({tempSelectedTracks.length} tracks)
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- SINGLE LIBRARY TRACK -> MIXTAPE SELECTOR MODAL --- */}
      <AnimatePresence>
        {targetLibraryTrack && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4"
            onClick={() => setTargetLibraryTrack(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm border border-white/20 rounded-2xl shadow-2xl overflow-hidden p-4 space-y-4"
              style={{
                background: `linear-gradient(135deg, ${playerColor}F2, ${accentColor}E6)`,
                backdropFilter: 'blur(20px)'
              }}
            >
              <div className="flex justify-between items-center border-b border-white/15 pb-3">
                <div>
                  <h3 className="text-white text-sm font-bold truncate">Add to Mixtape</h3>
                  <p className="text-white/70 text-xs truncate">"{targetLibraryTrack.title}"</p>
                </div>
                <button
                  onClick={() => setTargetLibraryTrack(null)}
                  className="p-1 rounded-full text-white/70 hover:text-white hover:bg-white/10"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                {mixtapes.length === 0 ? (
                  <div className="text-center py-4 text-white/70 text-xs">
                    No mixtapes created yet. Go to the Mixtapes tab and create one first!
                  </div>
                ) : (
                  mixtapes.map(mixtape => {
                    const isFull = mixtape.tracks.length >= 8;
                    const alreadyHasTrack = mixtape.tracks.some(t => t.id === targetLibraryTrack.id);

                    return (
                      <button
                        key={mixtape.id}
                        disabled={isFull || alreadyHasTrack}
                        onClick={() => {
                          onAddToMixtape?.(mixtape.id, targetLibraryTrack);
                          setTargetLibraryTrack(null);
                        }}
                        className={`w-full p-3 rounded-xl border flex items-center justify-between text-left transition-all ${
                          isFull || alreadyHasTrack
                            ? 'opacity-40 border-white/5 bg-black/10 cursor-not-allowed'
                            : 'bg-black/20 border-white/15 hover:bg-white/20 cursor-pointer shadow-sm'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: mixtape.color }} />
                          <span className="text-white text-xs font-semibold truncate">{mixtape.name}</span>
                        </div>
                        <span className="text-[10px] text-white/70 font-medium">
                          {alreadyHasTrack ? 'Already Added' : isFull ? 'Full (8/8)' : `${mixtape.tracks.length}/8 tracks`}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
