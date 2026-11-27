import React, { useState, useEffect, useRef, Suspense } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { CSSCassetteTape } from './components/CSSCassetteTape';
import { CSSCassettePlayer } from './components/CSSCassettePlayer';
import { WalkmanPlayer } from './components/players/WalkmanPlayer';
import { RadioPlayer } from './components/players/RadioPlayer';
import { SpeakerPlayer } from './components/players/SpeakerPlayer';
import { VinylPlayer } from './components/players/VinylPlayer';
import { AudioPlayer } from './components/AudioPlayer';
import { SearchModal } from './components/SearchModal';
import { PlaylistManager } from './components/PlaylistManager';
import { CassetteShelf } from './components/CassetteShelfNew';
import { ThemeSelector } from './components/themes/NewThemeSelector';
import { useLocalStorage } from './hooks/useLocalStorage';
import { PlayerControls } from './components/PlayerControls';
import { ToastContainer } from './components/Toast';
import { useToast } from './hooks/useToast';
import { ColorPicker } from './components/ColorPicker';
import { AboutModal } from './components/AboutModal';
import { AudioPostcardModal } from './components/AudioPostcardModal';
import { ReceivedPostcardModal } from './components/ReceivedPostcardModal';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-full items-center justify-center bg-gray-900 text-white">
          <div className="text-center">
            <h1 className="text-2xl font-bold">Something went wrong</h1>
            <p className="mt-2 text-gray-400">{this.state.error?.message}</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ColorControl({ label, color, onChange }) {
  return (
    <div className="flex items-center gap-3">
      <label className="text-white text-sm">{label}</label>
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-purple-500/20 rounded-lg blur opacity-75 group-hover:opacity-100 transition" />
        <input 
          type="color" 
          value={color}
          onChange={onChange}
          className="w-10 h-10 cursor-pointer rounded bg-transparent relative"
        />
      </div>
    </div>
  );
}

function App() {
  const [savedTracks, setSavedTracks] = useLocalStorage('savedTracks', []);
  const [cassettes, setCassettes] = useState([]);
  const [playerTheme, setPlayerTheme] = useLocalStorage('playerTheme', 'cassette');
  const [playerColor, setPlayerColor] = useLocalStorage('playerColor', '#6366f1');
  const [accentColor, setAccentColor] = useLocalStorage('accentColor', '#ffffff');
  const [vintageFilterEnabled, setVintageFilterEnabled] = useLocalStorage('vintageFilterEnabled', true);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useLocalStorage('volume', 0.5);
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [selectedCassette, setSelectedCassette] = useState(null)
  const [isPlaylistOpen, setIsPlaylistOpen] = useState(false);
  const [isShelfOpen, setIsShelfOpen] = useState(window.innerWidth >= 1024); // Open by default on desktop
  const [viewportWidth, setViewportWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [showTutorial, setShowTutorial] = useState(true);
  const [backgroundMode, setBackgroundMode] = useState('albumArt'); // 'albumArt' or 'gradient'
  const audioRef = useRef(null);
  const { toasts, addToast, removeToast } = useToast();
  const [hoveredButton, setHoveredButton] = useState(null);
  const playlistToggleRef = useRef(null);

  // Audio Postcard States
  const [postcardTrack, setPostcardTrack] = useState(null);
  const [isPostcardModalOpen, setIsPostcardModalOpen] = useState(false);
  const [receivedPostcard, setReceivedPostcard] = useState(null);
  const [isReceivedPostcardOpen, setIsReceivedPostcardOpen] = useState(false);

  // Check URL hash on load for shared audio postcards
  useEffect(() => {
    if (window.location.hash.startsWith('#postcard?')) {
      try {
        const queryStr = window.location.hash.replace('#postcard?', '');
        const params = new URLSearchParams(queryStr);
        const title = params.get('title');
        const artist = params.get('artist');
        const preview = params.get('preview');
        const art = params.get('art');
        const id = params.get('id') || `postcard-${Date.now()}`;
        const note = params.get('note') || '';
        const color = params.get('color');
        const accent = params.get('accent');
        const badge = params.get('badge') || '';

        if (title && artist) {
          const postcardData = {
            id,
            title,
            artist,
            preview,
            albumArt: art,
            note,
            color,
            accent,
            badge
          };
          setReceivedPostcard(postcardData);
          setIsReceivedPostcardOpen(true);

          if (color) setPlayerColor(color);
          if (accent) setAccentColor(accent);
        }
      } catch (e) {
        console.error('Failed to parse postcard URL hash:', e);
      }
    }
  }, []);

  const handleTrackSelect = (track) => {
    setCassettes(prev => {
      if (prev.length >= 6) {
        return [...prev.slice(1), track];
      }
      return [...prev, track];
    });
    // Set the selected track as current and start playing
    setSelectedCassette(track);
    setCurrentTrack(track);
    setIsPlaying(true);
    setIsSearchOpen(false);
  };

  const handleOpenPostcard = (trackToShare) => {
    const target = trackToShare || currentTrack;
    if (!target) {
      addToast({
        message: 'Play or select a track first to create an Audio Postcard! 📮',
        type: 'info',
        duration: 2500
      });
      return;
    }
    setPostcardTrack(target);
    setIsPostcardModalOpen(true);
  };

  const handlePlayReceivedPostcard = () => {
    if (!receivedPostcard) return;
    handleTrackSelect(receivedPostcard);
    setIsReceivedPostcardOpen(false);
    addToast({
      message: `Playing "${receivedPostcard.title}" from Audio Postcard! 🎵`,
      type: 'success',
      duration: 3000
    });
  };

  const themeLabels = {
    cassette: 'Cassette',
    walkman: 'Walkman',
    radio: 'Radio',
    speaker: 'Speaker'
  };

  const buttonTooltip = {
    playlist: 'Playlist',
    search: 'Search',
    cassettes: 'Your Cassettes'
  };



  const handleCassetteClick = (cassette) => {
    if (currentTrack?.id === cassette.id) {
      // If clicking the same cassette, toggle play/pause
      setIsPlaying(!isPlaying);
    } else {
      // If clicking a different cassette, select and play it
      setSelectedCassette(cassette);
      setCurrentTrack(cassette);
      setIsPlaying(true);
    }
  };

  const handlePlayPause = () => {
    if (currentTrack) {
      setIsPlaying(!isPlaying);
    }
  };

  const handlePrevious = () => {
    if (!currentTrack || cassettes.length === 0) return;
    const currentIndex = cassettes.findIndex(c => c.id === currentTrack.id);
    if (currentIndex > 0) {
      const previousTrack = cassettes[currentIndex - 1];
      setSelectedCassette(previousTrack);
      setCurrentTrack(previousTrack);
      setIsPlaying(true);
    } else if (cassettes.length > 0) {
      const lastTrack = cassettes[cassettes.length - 1];
      setSelectedCassette(lastTrack);
      setCurrentTrack(lastTrack);
      setIsPlaying(true);
    }
  };

  const handleNext = () => {
    if (!currentTrack || cassettes.length === 0) return;
    const currentIndex = cassettes.findIndex(c => c.id === currentTrack.id);
    if (currentIndex !== -1 && currentIndex < cassettes.length - 1) {
      const nextTrack = cassettes[currentIndex + 1];
      setSelectedCassette(nextTrack);
      setCurrentTrack(nextTrack);
      setIsPlaying(true);
    } else if (cassettes.length > 0) {
      const firstTrack = cassettes[0];
      setSelectedCassette(firstTrack);
      setCurrentTrack(firstTrack);
      setIsPlaying(true);
    }
  };

  const handleTrackEnded = () => {
    handleNext();
  };

  const handleVolumeChange = (newVolume) => {
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const handlePlaylistTrackClick = (track) => {
    // If the track is already in cassettes, just play it
    const existingCassette = cassettes.find(c => c.id === track.id);
    if (existingCassette) {
      handleCassetteClick(existingCassette);
    } else {
      // Add to cassettes and play
      handleTrackSelect(track);
      setTimeout(() => {
        handleCassetteClick(track);
      }, 100);
    }
  };

  const toggleSaveTrack = (track) => {
    setSavedTracks(prev => {
      const isAlreadySaved = prev.some(t => t.id === track.id);
      if (isAlreadySaved) {
        addToast({ 
          message: `Removed ${track.title} from playlist`, 
          type: 'info',
          duration: 2000
        });
        return prev.filter(t => t.id !== track.id);
      } else {
        addToast({ 
          message: `Added ${track.title} to playlist`, 
          type: 'success',
          duration: 2000
        });
        return [...prev, track];
      }
    });
  };

  const handleUpdateTrackLabel = (trackId, newTitle) => {
    // Update cassettes queue
    setCassettes(prev => prev.map(c => c.id === trackId ? { ...c, title: newTitle } : c));
    
    // Update saved tracks (mixtapes)
    setSavedTracks(prev => prev.map(t => t.id === trackId ? { ...t, title: newTitle } : t));
    
    // Update current playing track states
    if (currentTrack?.id === trackId) {
      setCurrentTrack(prev => prev ? { ...prev, title: newTitle } : null);
    }
    if (selectedCassette?.id === trackId) {
      setSelectedCassette(prev => prev ? { ...prev, title: newTitle } : null);
    }
  };

  const [mixtapes, setMixtapes] = useLocalStorage('mixtapes', []);

  const handleCreateMixtape = (name, color) => {
    const newMixtape = {
      id: `mixtape-${Date.now()}`,
      name: name,
      color: color,
      tracks: []
    };
    setMixtapes(prev => [...prev, newMixtape]);
    addToast({
      message: `Created mixtape "${name}"`,
      type: 'success',
      duration: 2000
    });
  };

  const handleDeleteMixtape = (mixtapeId) => {
    setMixtapes(prev => {
      const target = prev.find(m => m.id === mixtapeId);
      const name = target ? target.name : 'Mixtape';
      addToast({
        message: `Deleted mixtape "${name}"`,
        type: 'info',
        duration: 2000
      });
      return prev.filter(m => m.id !== mixtapeId);
    });
  };

  const handleAddToMixtape = (mixtapeId, track) => {
    let success = false;
    setMixtapes(prev => prev.map(m => {
      if (m.id === mixtapeId) {
        if (m.tracks.length >= 8) {
          addToast({
            message: 'Mixtapes are limited to 8 tracks max to fit the tape side!',
            type: 'error',
            duration: 3000
          });
          return m;
        }
        if (m.tracks.some(t => t.id === track.id)) {
          addToast({
            message: `"${track.title}" is already in this mixtape`,
            type: 'info',
            duration: 2000
          });
          return m;
        }
        success = true;
        addToast({
          message: `Added "${track.title}" to mixtape "${m.name}"`,
          type: 'success',
          duration: 2000
        });
        return { ...m, tracks: [...m.tracks, track] };
      }
      return m;
    }));
    return success;
  };

  const handleSaveMixtapeTracks = (mixtapeId, newTracks) => {
    if (newTracks.length > 8) {
      addToast({
        message: 'Mixtapes are limited to 8 tracks max to fit the tape side!',
        type: 'error',
        duration: 3000
      });
      return;
    }
    setMixtapes(prev => prev.map(m => {
      if (m.id === mixtapeId) {
        addToast({
          message: `Updated "${m.name}" (${newTracks.length}/8 tracks)`,
          type: 'success',
          duration: 2000
        });
        return { ...m, tracks: newTracks };
      }
      return m;
    }));
  };

  const handleRemoveFromMixtape = (mixtapeId, trackId) => {
    setMixtapes(prev => prev.map(m => {
      if (m.id === mixtapeId) {
        const targetTrack = m.tracks.find(t => t.id === trackId);
        const name = targetTrack ? targetTrack.title : 'Track';
        addToast({
          message: `Removed "${name}" from "${m.name}"`,
          type: 'info',
          duration: 2000
        });
        return { ...m, tracks: m.tracks.filter(t => t.id !== trackId) };
      }
      return m;
    }));
  };

  const handleLoadMixtapeToShelf = (mixtapeId) => {
    const mixtape = mixtapes.find(m => m.id === mixtapeId);
    if (!mixtape || mixtape.tracks.length === 0) {
      addToast({
        message: 'Mixtape is empty! Add tracks first.',
        type: 'error',
        duration: 2000
      });
      return;
    }
    
    // Replace cassettes on the shelf with mixtape tracks
    setCassettes(mixtape.tracks);
    
    // Load and play the first track
    const firstTrack = mixtape.tracks[0];
    setSelectedCassette(firstTrack);
    setCurrentTrack(firstTrack);
    setIsPlaying(true);
    
    addToast({
      message: `Loaded mixtape "${mixtape.name}" onto your shelf!`,
      type: 'success',
      duration: 2000
    });
  };

  const handleThemeChange = (newTheme) => {
    setPlayerTheme(newTheme);
    addToast({ 
      message: `Theme changed to ${newTheme}`, 
      type: 'info',
      duration: 1500
    });
  };

  const isTrackSaved = (track) => {
    return savedTracks.some(t => t.id === track.id);
  };

  const renderPlayer = () => {
    if (!selectedCassette) {
      if (!showTutorial) return null;
      return (
        <div className="flex flex-col items-center justify-center w-full h-full min-h-[24rem]">
          <div
            className="bg-gray-900/80 rounded-2xl shadow-2xl p-8 max-w-lg text-center border border-white/10"
            style={{backdropFilter: 'blur(8px)'}}
          >
            <h2 className="text-2xl font-bold mb-4 text-white" style={{color: accentColor}}>Welcome to Rewindly!</h2>
            <p className="text-gray-200 mb-3">Your retro-inspired music player. Here’s how to get started:</p>
            <ul className="text-left text-gray-300 mb-4 space-y-2">
              <li><b>🔍 Search:</b> Click the <b>search</b> icon (top left) to find and add tracks.</li>
              <li><b>💾 Playlist:</b> Save your favorite cassettes to your playlist for quick access.</li>
              <li><b>📼 Cassettes:</b> Your searched tracks appear as cassettes. Click a cassette to play it.</li>
              <li><b>🎨 Themes:</b> Switch player themes and colors using the bottom right controls.</li>
              <li><b>🔊 Controls:</b> Use the bottom bar to play, pause, skip, and adjust volume.</li>
               <li><b>Note :</b> The songs played are preview songs</li>
            </ul>
            <button
              className="mt-2 px-6 py-2 rounded-lg font-semibold text-white shadow bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 hover:brightness-110 transition"
              style={{background: `linear-gradient(90deg, ${playerColor}, ${accentColor})`}}
              onClick={() => setShowTutorial(false)}
            >
              Got it!
            </button>
          </div>
        </div>
      );
    }

    const props = {
      cassette: selectedCassette,
      playerColor,
      accentColor,
      isPlaying: isPlaying && currentTrack?.id === selectedCassette.id,
      onPlayPause: handlePlayPause,
      onPrevious: handlePrevious,
      onNext: handleNext,
      volume,
      onVolumeChange: handleVolumeChange,
      isSaved: isTrackSaved(selectedCassette),
      onSaveToggle: () => toggleSaveTrack(selectedCassette),
      onLabelChange: (newTitle) => selectedCassette && handleUpdateTrackLabel(selectedCassette.id, newTitle)
    };

    const isDesktop = viewportWidth >= 1024;
    const bothClosed = !isPlaylistOpen && !isShelfOpen;
    const oneClosed = !isPlaylistOpen || !isShelfOpen;
    const desktopScale = !isDesktop
      ? 1
      : bothClosed
      ? 1.32
      : oneClosed
      ? 1.15
      : viewportWidth >= 1280
      ? 1.08
      : 1;

    const wrapWithScale = (node) => (
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: desktopScale, opacity: 1 }}
        transition={{
          scale: { type: 'spring', stiffness: 260, damping: 24 },
          opacity: { duration: 0.3 }
        }}
      >
        {node}
      </motion.div>
    );

    switch (playerTheme) {
      case 'walkman':
        return wrapWithScale(<WalkmanPlayer {...props} />);
      case 'radio':
        return wrapWithScale(<RadioPlayer {...props} />);
      case 'speaker':
        return wrapWithScale(<SpeakerPlayer {...props} />);
      case 'vinyl':
        return <VinylPlayer {...props} />;
      default:
        // Cassette player theme
        return (
          <div className="relative">
            {wrapWithScale(
              <CSSCassettePlayer {...props}>
                <AnimatePresence>
                  {selectedCassette && (
                    <motion.div
                      key={selectedCassette.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <CSSCassetteTape
                        layoutId={`cassette-${selectedCassette.id}`}
                        label={selectedCassette.title}
                        artist={selectedCassette.artist}
                        isPlaying={currentTrack?.id === selectedCassette.id}
                        playerColor={playerColor}
                        accentColor={accentColor}
                        isSaved={isTrackSaved(selectedCassette)}
                        showSaveButton={false}
                        onSaveToggle={(e) => {
                          e.stopPropagation();
                          toggleSaveTrack(selectedCassette);
                        }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </CSSCassettePlayer>
            )}
          </div>
        );
    }
  };

  const themeIcons = {
    cassette: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <rect x="2" y="6" width="20" height="12" rx="2" strokeWidth="2"/>
        <circle cx="8" cy="12" r="2" strokeWidth="2"/>
        <circle cx="16" cy="12" r="2" strokeWidth="2"/>
        <line x1="8" y1="12" x2="16" y2="12" strokeWidth="2"/>
      </svg>
    ),
    walkman: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <rect x="4" y="2" width="16" height="20" rx="2" strokeWidth="2"/>
        <circle cx="12" cy="14" r="3" strokeWidth="2"/>
        <line x1="8" y1="7" x2="16" y2="7" strokeWidth="2"/>
      </svg>
    ),
    radio: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <rect x="2" y="6" width="20" height="12" rx="2" strokeWidth="2"/>
        <circle cx="6" cy="12" r="2" strokeWidth="2"/>
        <path d="M12 9v6M16 9v6" strokeWidth="2"/>
      </svg>
    ),
    speaker: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path d="M12 6v12m0-12c2 1 4 1 6 0m-6 12c2-1 4-1 6 0M6 6c2 1 4 1 6 0M6 18c2-1 4-1 6 0" strokeWidth="2"/>
      </svg>
    ),
    vinyl: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <circle cx="12" cy="12" r="9" strokeWidth="2" />
        <circle cx="12" cy="12" r="3" strokeWidth="2" />
        <path d="M17 12a5 5 0 00-5-5" strokeWidth="2" />
        <path d="M12 18V9" strokeWidth="2" />
        <path d="M12 9l3-2" strokeWidth="2" />
      </svg>
    )
  };

  const handleThemeClick = () => {
    const themes = ['cassette','walkman', 'radio', 'speaker', 'vinyl'];
    const currentIndex = themes.indexOf(playerTheme);
    const nextIndex = (currentIndex + 1) % themes.length;
    handleThemeChange(themes[nextIndex]);
  };

  return (
    <ErrorBoundary>
      <LayoutGroup>
        <motion.div 
          className="min-h-screen overflow-hidden relative"
          initial={{ opacity: 0 }}
          animate={{ 
            opacity: 1,
            background: backgroundMode === 'gradient' 
              ? `radial-gradient(ellipse at 50% 30%, ${playerColor}45 0%, ${accentColor}25 45%, #080c14 100%)`
              : `radial-gradient(circle at center, ${playerColor}20, rgba(17, 24, 39, 1))`
          }}
          transition={{ 
            opacity: { duration: 0.5 },
            background: { duration: 0.8 }
          }}
        >
          {/* Album Art Glassmorphic Background (toggle) */}
          {backgroundMode === 'albumArt' && currentTrack?.albumArt && (
            <div
              className="fixed inset-0 w-full h-full z-0 pointer-events-none select-none"
              aria-hidden="true"
            >
              <img
                src={currentTrack.albumArt}
                alt="Album Art Background"
                className="w-full h-full object-cover blur-2xl opacity-60 scale-110"
                style={{ filter: 'blur(8px) brightness(0.7)', objectPosition: 'center' }}
                draggable="false"
              />
              <div className="absolute inset-0 bg-black/55" />
            </div>
          )}

          {/* Animated Vibrant Fluid Music Waves & Glowing Mesh Aurora (Gradient Mode) */}
          {backgroundMode === 'gradient' && (
            <div 
              className="fixed inset-0 w-full h-full z-0 pointer-events-none select-none overflow-hidden"
              aria-hidden="true"
            >
              {/* Vibrant Ambient Mesh Orbs */}
              <motion.div 
                className="absolute -top-[250px] -left-[200px] w-[900px] h-[900px] rounded-full opacity-75 blur-[90px]"
                style={{
                  background: `radial-gradient(circle, ${playerColor}cc 0%, ${accentColor}66 50%, transparent 80%)`
                }}
                animate={{
                  x: isPlaying ? [0, 90, -60, 0] : 0,
                  y: isPlaying ? [0, -70, 50, 0] : 0,
                  scale: isPlaying ? [1, 1.25, 0.9, 1] : 1,
                }}
                transition={{
                  duration: 14,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />

              <motion.div 
                className="absolute -bottom-[250px] -right-[200px] w-[950px] h-[950px] rounded-full opacity-70 blur-[100px]"
                style={{
                  background: `radial-gradient(circle, ${accentColor}bb 0%, ${playerColor}55 55%, transparent 85%)`
                }}
                animate={{
                  x: isPlaying ? [0, -80, 70, 0] : 0,
                  y: isPlaying ? [0, 80, -50, 0] : 0,
                  scale: isPlaying ? [1, 1.3, 0.85, 1] : 1,
                }}
                transition={{
                  duration: 18,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 2
                }}
              />

              <motion.div 
                className="absolute top-[20%] left-[20%] w-[700px] h-[700px] rounded-full opacity-55 blur-[80px]"
                style={{
                  background: `radial-gradient(circle, ${playerColor}aa 0%, ${accentColor}44 60%, transparent 85%)`
                }}
                animate={{
                  x: isPlaying ? [0, 50, -40, 0] : 0,
                  y: isPlaying ? [0, 40, -60, 0] : 0,
                  scale: isPlaying ? [0.95, 1.15, 0.9, 0.95] : 0.95,
                }}
                transition={{
                  duration: 16,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 1
                }}
              />

              {/* Full-Viewport Animated Fluid Music Waves */}
              <div className="absolute inset-0 w-full h-full opacity-50 filter blur-[2px]">
                <svg className="w-full h-full" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
                  <defs>
                    <linearGradient id="fullWaveGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={playerColor} stopOpacity="0.75" />
                      <stop offset="50%" stopColor={accentColor} stopOpacity="0.85" />
                      <stop offset="100%" stopColor={playerColor} stopOpacity="0.6" />
                    </linearGradient>
                    <linearGradient id="fullWaveGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={accentColor} stopOpacity="0.8" />
                      <stop offset="50%" stopColor={playerColor} stopOpacity="0.65" />
                      <stop offset="100%" stopColor={accentColor} stopOpacity="0.75" />
                    </linearGradient>
                    <linearGradient id="waveLineGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor={playerColor} stopOpacity="0.9" />
                      <stop offset="50%" stopColor={accentColor} stopOpacity="1" />
                      <stop offset="100%" stopColor="#ffffff" stopOpacity="0.9" />
                    </linearGradient>
                    <linearGradient id="waveLineGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
                      <stop offset="50%" stopColor={playerColor} stopOpacity="0.95" />
                      <stop offset="100%" stopColor={accentColor} stopOpacity="0.9" />
                    </linearGradient>
                  </defs>

                  {/* Wave Ribbon 1 (Upper Fluid Layer) */}
                  <motion.path 
                    d="M0,320 C320,160 540,480 880,240 C1160,100 1340,360 1440,280 L1440,900 L0,900 Z"
                    fill="url(#fullWaveGrad1)"
                    animate={{
                      d: isPlaying ? [
                        "M0,320 C320,160 540,480 880,240 C1160,100 1340,360 1440,280 L1440,900 L0,900 Z",
                        "M0,240 C360,400 600,180 920,360 C1200,200 1380,120 1440,220 L1440,900 L0,900 Z",
                        "M0,320 C320,160 540,480 880,240 C1160,100 1340,360 1440,280 L1440,900 L0,900 Z"
                      ] : "M0,280 C340,240 580,320 900,280 C1180,260 1360,300 1440,260 L1440,900 L0,900 Z"
                    }}
                    transition={{
                      duration: 9,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />

                  {/* Wave Ribbon 2 (Lower Fluid Swell) */}
                  <motion.path 
                    d="M0,520 C380,720 620,380 940,640 C1220,440 1360,680 1440,580 L1440,900 L0,900 Z"
                    fill="url(#fullWaveGrad2)"
                    animate={{
                      d: isPlaying ? [
                        "M0,520 C380,720 620,380 940,640 C1220,440 1360,680 1440,580 L1440,900 L0,900 Z",
                        "M0,640 C320,440 680,680 900,480 C1240,700 1380,500 1440,620 L1440,900 L0,900 Z",
                        "M0,520 C380,720 620,380 940,640 C1220,440 1360,680 1440,580 L1440,900 L0,900 Z"
                      ] : "M0,580 C350,620 650,540 920,600 C1200,560 1350,620 1440,580 L1440,900 L0,900 Z"
                    }}
                    transition={{
                      duration: 12,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: 1.5
                    }}
                  />

                  {/* Glowing Harmonic Audio Sine Wave Line 1 */}
                  <motion.path
                    d="M0,350 Q360,180 720,350 T1440,350"
                    stroke="url(#waveLineGrad1)"
                    strokeWidth="3.5"
                    fill="none"
                    animate={{
                      d: isPlaying ? [
                        "M0,350 Q360,180 720,350 T1440,350",
                        "M0,320 Q360,460 720,300 T1440,380",
                        "M0,380 Q360,200 720,400 T1440,320",
                        "M0,350 Q360,180 720,350 T1440,350"
                      ] : "M0,350 Q360,340 720,350 T1440,350"
                    }}
                    transition={{
                      duration: 5,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />

                  {/* Glowing Harmonic Audio Sine Wave Line 2 */}
                  <motion.path
                    d="M0,580 Q360,720 720,550 T1440,600"
                    stroke="url(#waveLineGrad2)"
                    strokeWidth="3"
                    fill="none"
                    animate={{
                      d: isPlaying ? [
                        "M0,580 Q360,720 720,550 T1440,600",
                        "M0,620 Q360,480 720,640 T1440,530",
                        "M0,550 Q360,690 720,520 T1440,620",
                        "M0,580 Q360,720 720,550 T1440,600"
                      ] : "M0,580 Q360,570 720,580 T1440,570"
                    }}
                    transition={{
                      duration: 6.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: 0.8
                    }}
                  />
                </svg>
              </div>

              {/* Dynamic Atmospheric Tint */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/35 pointer-events-none" />
            </div>
          )}

          <Suspense fallback={<div className="text-white">Loading...</div>}>
            {/* Top Navigation Bar */}
            <div className="fixed top-0 left-0 right-0 p-2.5 sm:p-4 pt-8 sm:pt-6 flex items-center justify-between z-50">
              {/* Left Side - Unified Glass Pill Bar Capsule */}
              <div 
                className="flex items-center p-0.5 sm:p-1 rounded-full border border-white/15 shadow-xl backdrop-blur-md transition-all duration-300 relative"
                style={{
                  background: `linear-gradient(135deg, ${playerColor}30, ${accentColor}20)`,
                  boxShadow: `0 8px 32px 0 rgba(0, 0, 0, 0.3), inset 0 0 0 1px rgba(255, 255, 255, 0.1)`,
                }}
              >
                {/* Playlist / Library Button */}
                <div className="relative">
                  <motion.button
                    ref={playlistToggleRef}
                    className={`p-1.5 sm:p-2 px-2.5 sm:px-3 rounded-full flex items-center gap-1 sm:gap-1.5 transition-all relative ${
                      isPlaylistOpen 
                        ? 'text-white font-bold shadow-md' 
                        : 'text-white/80 hover:text-white hover:bg-white/10'
                    }`}
                    style={
                      isPlaylistOpen 
                        ? { 
                            background: `linear-gradient(135deg, ${accentColor}44, ${playerColor}44)`,
                            border: `1px solid ${accentColor}80`,
                            boxShadow: `0 0 12px ${accentColor}50, inset 0 0 8px ${accentColor}30`,
                          } 
                        : {}
                    }
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsPlaylistOpen(!isPlaylistOpen)}
                    onMouseEnter={() => setHoveredButton('playlist')}
                    onMouseLeave={() => setHoveredButton(null)}
                  >
                    <motion.div
                      animate={isPlaylistOpen ? { rotate: 360 } : { rotate: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                      </svg>
                    </motion.div>
                    {savedTracks.length > 0 && (
                      <span className="px-1 py-0.2 sm:px-1.5 sm:py-0.5 text-[9px] sm:text-[10px] font-bold rounded-full border border-white/20 bg-black/40 text-white shadow-sm">
                        {savedTracks.length}
                      </span>
                    )}
                  </motion.button>
                  <AnimatePresence>
                    {hoveredButton === 'playlist' && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 
                                 bg-black/80 backdrop-blur-md border border-white/10 text-white text-xs py-1 px-2.5 rounded-lg whitespace-nowrap z-50 shadow-xl"
                      >
                        {buttonTooltip.playlist}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Vertical Capsule Divider */}
                <div className="w-[1px] h-3.5 sm:h-4 bg-white/15 mx-0.5" />

                {/* Search Button */}
                <div className="relative">
                  <motion.button
                    className="p-1.5 sm:p-2 px-2.5 sm:px-3 rounded-full flex items-center gap-1 sm:gap-1.5 text-white/80 hover:text-white hover:bg-white/10 transition-all relative"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsSearchOpen(true)}
                    onMouseEnter={() => setHoveredButton('search')}
                    onMouseLeave={() => setHoveredButton(null)}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </motion.button>
                  <AnimatePresence>
                    {hoveredButton === 'search' && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 
                                 bg-black/80 backdrop-blur-md border border-white/10 text-white text-xs py-1 px-2.5 rounded-lg whitespace-nowrap z-50 shadow-xl"
                      >
                        {buttonTooltip.search}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Center - Title */}
              <motion.h1
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-2xl font-bold text-white tracking-wider cursor-pointer hover:scale-105 transition-transform"
                style={{
                  textShadow: '0 0 10px rgba(255,255,255,0.5)',
                  fontFamily: "'Arial', sans-serif"
                }}
                onClick={() => setIsAboutOpen(true)}
              >
                REWINDLY
              </motion.h1>

              {/* Right Side - Unified Glass Pill Bar Capsule */}
              <div 
                className="flex items-center p-0.5 sm:p-1 rounded-full border border-white/15 shadow-xl backdrop-blur-md transition-all duration-300 relative"
                style={{
                  background: `linear-gradient(135deg, ${playerColor}30, ${accentColor}20)`,
                  boxShadow: `0 8px 32px 0 rgba(0, 0, 0, 0.3), inset 0 0 0 1px rgba(255, 255, 255, 0.1)`,
                }}
              >
                {/* Cassettes / Shelf Button */}
                <div className="relative">
                  <motion.button
                    className={`p-1.5 sm:p-2 px-2.5 sm:px-3 rounded-full flex items-center gap-1 sm:gap-1.5 transition-all relative ${
                      isShelfOpen 
                        ? 'text-white font-bold shadow-md' 
                        : 'text-white/80 hover:text-white hover:bg-white/10'
                    }`}
                    style={
                      isShelfOpen 
                        ? { 
                            background: `linear-gradient(135deg, ${accentColor}44, ${playerColor}44)`,
                            border: `1px solid ${accentColor}80`,
                            boxShadow: `0 0 12px ${accentColor}50, inset 0 0 8px ${accentColor}30`,
                          } 
                        : {}
                    }
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsShelfOpen(!isShelfOpen)}
                    onMouseEnter={() => setHoveredButton('cassettes')}
                    onMouseLeave={() => setHoveredButton(null)}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    {cassettes.length > 0 && (
                      <span className="px-1 py-0.2 sm:px-1.5 sm:py-0.5 text-[9px] sm:text-[10px] font-bold rounded-full border border-white/20 bg-black/40 text-white shadow-sm">
                        {cassettes.length}
                      </span>
                    )}
                  </motion.button>
                  <AnimatePresence>
                    {hoveredButton === 'cassettes' && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute top-full right-0 mt-2 bg-black/80 backdrop-blur-md border border-white/10 text-white text-xs py-1 px-2.5 rounded-lg whitespace-nowrap z-50 shadow-xl"
                      >
                        {buttonTooltip.cassettes}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Vertical Capsule Divider */}
                <div className="w-[1px] h-3.5 sm:h-4 bg-white/15 mx-0.5" />

                {/* Theme Selector Button */}
                <div className="relative">
                  <motion.button
                    className="p-1.5 sm:p-2 px-2.5 sm:px-3 rounded-full flex items-center gap-1 sm:gap-1.5 text-white/80 hover:text-white hover:bg-white/10 transition-all relative"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleThemeClick}
                    onMouseEnter={() => setHoveredButton('theme')}
                    onMouseLeave={() => setHoveredButton(null)}
                  >
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </motion.div>
                  </motion.button>
                  <AnimatePresence>
                    {hoveredButton === 'theme' && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute top-full right-0 mt-2 bg-black/80 backdrop-blur-md border border-white/10 text-white text-xs py-1 px-2.5 rounded-lg whitespace-nowrap z-50 shadow-xl"
                      >
                        Change Theme
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Main content - adjusted padding for mobile */}
            <motion.div 
              className="min-h-screen flex items-center justify-center px-4 pt-16 pb-24 sm:p-8"
              initial={false}
              animate={{ 
                background: `radial-gradient(circle at center, ${playerColor}20, transparent)` 
              }}
            >
              {renderPlayer()}
            </motion.div>

            {/* Cassette Shelf - now toggleable */}
            <CassetteShelf 
              cassettes={cassettes}
              onCassetteClick={handleCassetteClick}
              currentTrack={currentTrack}
              playerColor={playerColor}
              accentColor={accentColor}
              savedTracks={savedTracks}
              onSaveToggle={toggleSaveTrack}
              isOpen={isShelfOpen}
              onClose={() => setIsShelfOpen(false)}
              playerTheme={playerTheme}
              onLabelChange={handleUpdateTrackLabel}
            />

            {/* Audio Player */}
            <AudioPlayer 
              ref={audioRef}
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              onPlayingChange={setIsPlaying}
              onTrackEnded={handleTrackEnded}
              volume={volume}
              playerTheme={playerTheme}
              vintageFilterEnabled={vintageFilterEnabled}
            />

            {/* Player Controls - now with mobile optimizations */}
            <div className="fixed bottom-0 left-0 right-0 z-50">
              <PlayerControls 
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onPlayPause={handlePlayPause}
                onNext={handleNext}
                onPrevious={handlePrevious}
                onVolumeChange={handleVolumeChange}
                volume={volume}
                playerColor={playerColor}
                accentColor={accentColor}
                onOpenPostcard={handleOpenPostcard}
              />
            </div>

            {/* Audio Postcard Share Button */}
            <div className="fixed bottom-48 right-4 z-50">
              <div className="relative">
                <motion.button
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all backdrop-blur-md shadow-xl text-white focus:outline-none"
                  style={{
                    background: `linear-gradient(135deg, ${accentColor}44, ${playerColor}44)`,
                    border: `1px solid ${accentColor}80`,
                    boxShadow: `0 0 12px ${accentColor}50`,
                  }}
                  whileHover={{ scale: 1.13 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleOpenPostcard()}
                  onMouseEnter={() => setHoveredButton('postcard')}
                  onMouseLeave={() => setHoveredButton(null)}
                  aria-label="Share Audio Postcard"
                  title="Share Audio Postcard 📮"
                >
                  <span className="text-base sm:text-lg">📮</span>
                </motion.button>
                <AnimatePresence>
                  {hoveredButton === 'postcard' && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="absolute right-full top-1/2 -translate-y-1/2 mr-3 bg-black/80 backdrop-blur-md border border-white/10 text-white text-xs py-1 px-2.5 rounded-lg whitespace-nowrap z-50 shadow-xl"
                    >
                      Share Audio Postcard 📮
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Toggle for background mode (Album Art / Gradient) */}
            <div className="fixed bottom-36 right-4 z-50">
              <div className="relative">
                <motion.button
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all backdrop-blur-md shadow-xl text-white focus:outline-none"
                  style={
                    backgroundMode === 'albumArt' 
                      ? { 
                          background: `linear-gradient(135deg, ${accentColor}44, ${playerColor}44)`,
                          border: `1px solid ${accentColor}80`,
                          boxShadow: `0 0 12px ${accentColor}50`,
                        } 
                      : { 
                          background: 'rgba(0, 0, 0, 0.4)', 
                          border: '1px solid rgba(255, 255, 255, 0.15)' 
                        }
                  }
                  whileHover={{ scale: 1.13 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setBackgroundMode(backgroundMode === 'gradient' ? 'albumArt' : 'gradient')}
                  disabled={backgroundMode === 'gradient' ? !currentTrack?.albumArt : false}
                  onMouseEnter={() => setHoveredButton('bgMode')}
                  onMouseLeave={() => setHoveredButton(null)}
                  aria-label={backgroundMode === 'gradient' ? 'Switch to Album Art Background' : 'Switch to Gradient Background'}
                  title={backgroundMode === 'gradient' ? 'Switch to Album Art Background' : 'Switch to Gradient Background'}
                >
                  {backgroundMode === 'gradient' ? (
                    <svg className="h-4 w-4 sm:h-5 sm:w-5 text-white/80 drop-shadow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3C7.03 3 3 7.03 3 12c0 3.87 3.13 7 7 7h1a2 2 0 002-2v-1a2 2 0 012-2h1a2 2 0 002-2c0-4.97-4.03-9-9-9z" />
                      <circle cx="8.5" cy="10.5" r="1.5" fill="white" />
                      <circle cx="15.5" cy="10.5" r="1.5" fill="white" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4 sm:h-5 sm:w-5 text-white drop-shadow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <rect x="3" y="5" width="18" height="14" rx="3" strokeWidth={2} />
                      <circle cx="8.5" cy="10.5" r="1.5" fill="white" />
                      <path strokeWidth={2} d="M21 19l-5.5-7-4.5 6-3-4-4 5" />
                    </svg>
                  )}
                </motion.button>
                <AnimatePresence>
                  {hoveredButton === 'bgMode' && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="absolute right-full top-1/2 -translate-y-1/2 mr-3 bg-black/80 backdrop-blur-md border border-white/10 text-white text-xs py-1 px-2.5 rounded-lg whitespace-nowrap z-50 shadow-xl"
                    >
                      {backgroundMode === 'albumArt' ? 'Album Art Background' : 'Gradient Background'}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Color Theme Customizer */}
            <ColorPicker
              playerColor={playerColor}
              accentColor={accentColor}
              onPlayerColorChange={setPlayerColor}
              onAccentColorChange={setAccentColor}
            />

            {/* Search Modal */}
            <AnimatePresence>
              {isSearchOpen && (
                <SearchModal
                  onClose={() => setIsSearchOpen(false)}
                  onTrackSelect={handleTrackSelect}
                  playerColor={playerColor}
                  accentColor={accentColor}
                />
              )}
            </AnimatePresence>

            {/* Playlist */}
            <AnimatePresence>
              {isPlaylistOpen && (
                <PlaylistManager
                  savedTracks={savedTracks}
                  onRemoveFromPlaylist={toggleSaveTrack}
                  onPlayTrack={handlePlaylistTrackClick}
                  currentTrack={currentTrack}
                  onClose={() => setIsPlaylistOpen(false)}
                  playerColor={playerColor}
                  accentColor={accentColor}
                  toggleRef={playlistToggleRef}
                  mixtapes={mixtapes}
                  onCreateMixtape={handleCreateMixtape}
                  onDeleteMixtape={handleDeleteMixtape}
                  onAddToMixtape={handleAddToMixtape}
                  onRemoveFromMixtape={handleRemoveFromMixtape}
                  onSaveMixtapeTracks={handleSaveMixtapeTracks}
                  onLoadMixtapeToShelf={handleLoadMixtapeToShelf}
                  cassettes={cassettes}
                  onOpenPostcard={handleOpenPostcard}
                />
              )}
            </AnimatePresence>

            {/* About Modal */}
            <AboutModal 
              isOpen={isAboutOpen}
              onClose={() => setIsAboutOpen(false)}
              accentColor={accentColor}
            />

            {/* Audio Postcard Creator Modal */}
            <AudioPostcardModal
              isOpen={isPostcardModalOpen}
              onClose={() => setIsPostcardModalOpen(false)}
              track={postcardTrack}
              playerColor={playerColor}
              accentColor={accentColor}
              onToast={addToast}
            />

            {/* Received Postcard Overlay Modal */}
            <ReceivedPostcardModal
              isOpen={isReceivedPostcardOpen}
              postcardData={receivedPostcard}
              onPlayPostcard={handlePlayReceivedPostcard}
              onClose={() => setIsReceivedPostcardOpen(false)}
            />

            {/* Toast Container */}
            <ToastContainer toasts={toasts} removeToast={removeToast} accentColor={accentColor} />
          </Suspense>
        </motion.div>
      </LayoutGroup>
    </ErrorBoundary>
  );
}

export default App;
