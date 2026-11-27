import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocalStorage } from '../hooks/useLocalStorage';

// Predefined color themes including exclusive emotion & mood themes
const colorThemes = [
  // --- Emotion & Mood Exclusive Themes ---
  { name: 'Sad Melancholy 🌧️', player: '#334155', accent: '#94a3b8' },
  { name: 'Heartbreak 💔', player: '#450a0a', accent: '#f87171' },
  { name: 'Pure Happiness ☀️', player: '#ca8a04', accent: '#fef08a' },
  { name: 'Euphoria ✨', player: '#c026d3', accent: '#f0abfc' },
  { name: 'Deep Love ❤️', player: '#991b1b', accent: '#f43f5e' },
  { name: 'Sweet Romance 💕', player: '#db2777', accent: '#fbcfe8' },
  { name: 'Nostalgia 🍂', player: '#4a3b32', accent: '#d97706' },
  { name: 'Morning Coffee ☕', player: '#78350f', accent: '#fde68a' },
  { name: 'Sunrise Glow 🌅', player: '#ea580c', accent: '#fef08a' },
  { name: 'Golden Hour 🌇', player: '#b45309', accent: '#fef3c7' },
  { name: 'Midnight Rain 🌌', player: '#0f172a', accent: '#38bdf8' },
  { name: 'Starlight Night 🌟', player: '#1e1b4b', accent: '#c084fc' },
  { name: 'Chill Lo-Fi 🎧', player: '#581c87', accent: '#fdba74' },
  { name: 'Serenity Calm 🧘', player: '#0f766e', accent: '#99f6e4' },
  { name: 'Dreamy Sky ☁️', player: '#4338ca', accent: '#f472b6' },
  { name: 'Anger / Fire 🔥', player: '#7f1d1d', accent: '#ef4444' },
  { name: 'Hope & Joy 🌱', player: '#15803d', accent: '#86efac' },

  // --- Classic & Preset Themes ---
  { name: 'Classic Purple', player: '#6366f1', accent: '#ffffff' },
  { name: 'Midnight Blue', player: '#1e3a8a', accent: '#60a5fa' },
  { name: 'Forest Green', player: '#064e3b', accent: '#34d399' },
  { name: 'Dark Rose', player: '#9f1239', accent: '#fb7185' },
  { name: 'Ocean', player: '#0c4a6e', accent: '#38bdf8' },
  { name: 'Sunset', player: '#7c2d12', accent: '#fb923c' },
  { name: 'Neon', player: '#4c1d95', accent: '#a78bfa' },
  { name: 'Retro Gold', player: '#854d0e', accent: '#fbbf24' },
  { name: 'Vapor Wave', player: '#86198f', accent: '#22d3ee' },
  { name: 'Matrix', player: '#064e3b', accent: '#4ade80' },
  { name: 'Cherry Blossom', player: '#831843', accent: '#f9a8d4' },
  { name: 'Arctic', player: '#1e293b', accent: '#e2e8f0' },
  { name: 'Cyberpunk', player: '#581c87', accent: '#fbbf24' },
  { name: 'Blood Moon', player: '#7f1d1d', accent: '#fca5a5' },
  { name: 'Deep Space', player: '#020617', accent: '#818cf8' },
  // new vivid themes below ---
  { name: 'Lime Pop', player: '#65a30d', accent: '#d9f99d' },
  { name: 'Bubblegum', player: '#f472b6', accent: '#f9a8d4' },
  { name: 'Aqua Dream', player: '#06b6d4', accent: '#a7f3d0' },
  { name: 'Citrus Punch', player: '#f59e42', accent: '#fef08a' },
  { name: 'Royal Velvet', player: '#312e81', accent: '#a5b4fc' },
  { name: 'Emerald Isle', player: '#059669', accent: '#6ee7b7' },
  { name: 'Pink Lemonade', player: '#f43f5e', accent: '#fde68a' },
  { name: 'Skyline', player: '#0ea5e9', accent: '#f472b6' },
  { name: 'Tangerine', player: '#ea580c', accent: '#fdba74' },
  { name: 'Minty Fresh', player: '#2dd4bf', accent: '#bbf7d0' },
  { name: 'Golden Hour', player: '#fbbf24', accent: '#fef3c7' },
  { name: 'Lavender Fields', player: '#a78bfa', accent: '#f3e8ff' },
  { name: 'Peachy Keen', player: '#fb7185', accent: '#fcd34d' },
  { name: 'Blueberry', player: '#2563eb', accent: '#a5b4fc' },
  { name: 'Dragonfruit', player: '#be185d', accent: '#f472b6' },
  { name: 'Cobalt', player: '#1e40af', accent: '#60a5fa' },
  { name: 'Lava Lamp', player: '#f43f5e', accent: '#fbbf24' },
  { name: 'Frostbite', player: '#0ea5e9', accent: '#e0e7ff' },
  { name: 'Jade', player: '#10b981', accent: '#d1fae5' },
  { name: 'Coral Reef', player: '#fb7185', accent: '#fca5a5' },
  { name: 'Sunrise', player: '#f59e42', accent: '#fbbf24' },
  { name: 'Plum', player: '#6d28d9', accent: '#f472b6' },
  { name: 'Candy Apple', player: '#dc2626', accent: '#fca5a5' },
  { name: 'Turquoise', player: '#14b8a6', accent: '#99f6e4' },
  { name: 'Lemonade', player: '#fde047', accent: '#fbbf24' },
  { name: 'Rose Quartz', player: '#f472b6', accent: '#fbcfe8' },
  { name: 'Sapphire', player: '#2563eb', accent: '#a5b4fc' },
  { name: 'Mango Tango', player: '#f59e42', accent: '#fbbf24' },
  { name: 'Electric Blue', player: '#0ea5e9', accent: '#818cf8' },
  { name: 'Grape Soda', player: '#7c3aed', accent: '#a78bfa' },
  { name: 'Papaya', player: '#fbbf24', accent: '#fca5a5' },
  { name: 'Mint Mojito', player: '#34d399', accent: '#a7f3d0' },
  { name: 'Firefly', player: '#f59e42', accent: '#fef08a' },
  { name: 'Blue Lagoon', player: '#2563eb', accent: '#38bdf8' },
  { name: 'Pink Sky', player: '#f472b6', accent: '#f9a8d4' },
  { name: 'Cranberry', player: '#be185d', accent: '#fca5a5' },
  { name: 'Cactus', player: '#166534', accent: '#bbf7d0' },
  { name: 'Orchid', player: '#a21caf', accent: '#f472b6' },
  { name: 'Sunburst', player: '#fbbf24', accent: '#f59e42' },
  { name: 'Lagoon', player: '#06b6d4', accent: '#a7f3d0' },
  { name: 'Berry Smoothie', player: '#a21caf', accent: '#f472b6' },
  { name: 'Cocoa', player: '#7c2d12', accent: '#fbbf24' },
  { name: 'Fuchsia', player: '#d946ef', accent: '#f9a8d4' },
  { name: 'Cyan Dream', player: '#22d3ee', accent: '#818cf8' },
  { name: 'Limeade', player: '#84cc16', accent: '#fef08a' },
  { name: 'Twilight', player: '#312e81', accent: '#818cf8' },
  { name: 'Bubble Blue', player: '#38bdf8', accent: '#a5b4fc' },
  { name: 'Peach Fuzz', player: '#fb923c', accent: '#fcd34d' },
  { name: 'Citrus Zest', player: '#fbbf24', accent: '#f59e42' },
  { name: 'Lollipop', player: '#f472b6', accent: '#a78bfa' },
  { name: 'Seafoam', player: '#2dd4bf', accent: '#a7f3d0' },
  { name: 'Royal Pink', player: '#be185d', accent: '#f472b6' },
  { name: 'Lime Splash', player: '#a3e635', accent: '#fef08a' },
  { name: 'Cobalt Mint', player: '#2563eb', accent: '#34d399' }
];

export function ColorPicker({ playerColor, accentColor, onPlayerColorChange, onAccentColorChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredButton, setHoveredButton] = useState(null);
  const [customMode, setCustomMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [favoriteThemes, setFavoriteThemes] = useLocalStorage('favoriteThemes', []);
  const menuRef = useRef(null);
  const hasEditedCustomRef = useRef(false);

  const isSameTheme = (a, b) =>
    a.player.toLowerCase() === b.player.toLowerCase() &&
    a.accent.toLowerCase() === b.accent.toLowerCase();

  const saveCurrentCustomIfNew = () => {
    if (!hasEditedCustomRef.current) return;
    hasEditedCustomRef.current = false;
    const current = { player: playerColor, accent: accentColor };
    const existsInPresets = colorThemes.some(t => isSameTheme(t, current));
    const existsInFavs = favoriteThemes.some(t => isSameTheme(t, current));
    if (!existsInPresets && !existsInFavs) {
      setFavoriteThemes(prev => [
        {
          name: `Custom (${playerColor.toUpperCase()})`,
          player: playerColor,
          accent: accentColor,
          isCustom: true,
        },
        ...prev,
      ]);
    }
  };

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        if (customMode) {
          saveCurrentCustomIfNew();
          setCustomMode(false);
        }
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, customMode, playerColor, accentColor, favoriteThemes]);

  // Find the current theme name
  const currentTheme = [...favoriteThemes, ...colorThemes].find(t =>
    isSameTheme(t, { player: playerColor, accent: accentColor })
  );
  const currentThemeName = currentTheme ? currentTheme.name : 'Custom';

  const applyTheme = (theme) => {
    onPlayerColorChange(theme.player);
    onAccentColorChange(theme.accent);
    setIsOpen(false);
  };

  const toggleFavorite = (theme, e) => {
    e.stopPropagation();
    setFavoriteThemes(prev => {
      const exists = prev.some(fav => isSameTheme(fav, theme));
      if (exists) {
        return prev.filter(fav => !isSameTheme(fav, theme));
      }
      return [{ name: theme.name, player: theme.player, accent: theme.accent, isCustom: Boolean(theme.isCustom) }, ...prev];
    });
  };

  const applyRandomTheme = () => {
    const candidates = colorThemes.filter(
      t => !isSameTheme(t, { player: playerColor, accent: accentColor })
    );
    const pool = candidates.length > 0 ? candidates : colorThemes;
    const randomTheme = pool[Math.floor(Math.random() * pool.length)];
    onPlayerColorChange(randomTheme.player);
    onAccentColorChange(randomTheme.accent);
    if (customMode) setCustomMode(false);
  };

  const filteredFavorites = favoriteThemes.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredThemes = colorThemes.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderThemeRow = (theme, keyPrefix) => {
    const isSelected = isSameTheme(theme, { player: playerColor, accent: accentColor });
    const isFav = favoriteThemes.some(fav => isSameTheme(fav, theme));

    return (
      <div
        key={`${keyPrefix}-${theme.name}-${theme.player}-${theme.accent}`}
        onClick={() => applyTheme(theme)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            applyTheme(theme);
          }
        }}
        className={`w-full flex items-center gap-2.5 py-1.5 px-2.5 text-left text-white rounded-lg transition-all duration-150 transform-gpu cursor-pointer group ${
          isSelected
            ? 'bg-white/25 font-bold shadow-sm border border-white/20'
            : 'hover:bg-white/15 hover:translate-x-1'
        }`}
      >
        <div
          className="w-4 h-4 rounded-full flex-shrink-0 border border-white/30 shadow-sm transition-transform group-hover:scale-110"
          style={{
            background: `linear-gradient(135deg, ${theme.player}, ${theme.accent})`
          }}
        />
        <span className="text-xs truncate flex-1 font-medium">{theme.name}</span>

        {isSelected && (
          <svg className="w-3.5 h-3.5 text-white flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        )}

        <button
          type="button"
          onClick={(e) => toggleFavorite(theme, e)}
          aria-label={isFav ? `Remove ${theme.name} from favourites` : `Save ${theme.name} to favourites`}
          title={isFav ? 'Remove from favourites' : 'Add to favourites'}
          className={`p-0.5 rounded-full transition-all flex-shrink-0 cursor-pointer ${
            isFav
              ? 'text-rose-400 hover:text-rose-300 opacity-100'
              : 'text-white/40 hover:text-rose-400 opacity-60 group-hover:opacity-100'
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-3.5 h-3.5"
            viewBox="0 0 24 24"
            fill={isFav ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </button>
      </div>
    );
  };

  return (
    <div ref={menuRef} className="fixed bottom-24 right-4 z-50">
      <div className="relative">
        {/* Color Theme Toggle Button */}
        <motion.button
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all backdrop-blur-md shadow-xl text-white focus:outline-none"
          style={
            isOpen 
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
          onClick={() => setIsOpen(!isOpen)}
          onMouseEnter={() => setHoveredButton('color')}
          onMouseLeave={() => setHoveredButton(null)}
          aria-label="Color Theme Customizer"
          title="Color Theme Customizer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5 text-white drop-shadow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
          </svg>
        </motion.button>

        <AnimatePresence>
          {hoveredButton === 'color' && !isOpen && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="absolute right-full top-1/2 -translate-y-1/2 mr-3 bg-black/80 backdrop-blur-md border border-white/10 text-white text-xs py-1 px-2.5 rounded-lg whitespace-nowrap z-50 shadow-xl"
            >
              Theme: {currentThemeName}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Color Theme Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, x: -10 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.95, x: -10 }}
            className="absolute bottom-0 right-full mr-3 w-64 border border-white/15 rounded-xl shadow-2xl overflow-hidden z-50 transform-gpu"
            style={{
              background: `linear-gradient(135deg, ${playerColor}F2, ${accentColor}E6)`,
              backdropFilter: 'blur(20px)',
            }}
          >
            {/* Content Container */}
            <div className="flex flex-col">
              {/* Search input for themes */}
              {!customMode && (
                <div className="p-2 border-b border-white/10">
                  <input
                    type="text"
                    placeholder="Search themes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-black/40 border border-white/15 rounded-lg px-2.5 py-1 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white transition-colors"
                  />
                </div>
              )}

              {/* Themes List */}
              <div className={`${customMode ? 'hidden' : ''}`}>
                <div className="p-1.5 space-y-0.5 overflow-y-auto custom-scrollbar max-h-[42vh] transform-gpu">
                  {filteredFavorites.length > 0 && (
                    <div className="mb-1.5 pb-1.5 border-b border-white/15">
                      <div className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white/75">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 text-rose-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                        </svg>
                        Favourites
                      </div>
                      <div className="space-y-0.5">
                        {filteredFavorites.map((fav) => renderThemeRow(fav, 'fav'))}
                      </div>
                    </div>
                  )}

                  {filteredThemes.length === 0 && filteredFavorites.length === 0 ? (
                    <div className="text-xs text-white/50 text-center py-3 italic">No matching themes</div>
                  ) : (
                    filteredThemes.map((theme) => renderThemeRow(theme, 'preset'))
                  )}
                </div>
              </div>

              {/* Custom Color Picker */}
              <div className={`${!customMode ? 'hidden' : ''}`}>
                <div className="p-3 space-y-3">
                  {/* Player Color */}
                  <div>
                    <label className="text-white text-xs mb-1 block font-medium">Player Color</label>
                    <div className="flex gap-2 items-center">
                      <input 
                        type="color" 
                        value={playerColor}
                        onChange={(e) => {
                          hasEditedCustomRef.current = true;
                          onPlayerColorChange(e.target.value);
                        }}
                        className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                      />
                      <input 
                        type="text" 
                        value={playerColor}
                        onChange={(e) => {
                          hasEditedCustomRef.current = true;
                          onPlayerColorChange(e.target.value);
                        }}
                        className="flex-1 bg-black/40 border border-white/15 text-white text-xs px-2 py-1 rounded"
                      />
                    </div>
                  </div>

                  {/* Accent Color */}
                  <div>
                    <label className="text-white text-xs mb-1 block font-medium">Accent Color</label>
                    <div className="flex gap-2 items-center">
                      <input 
                        type="color" 
                        value={accentColor}
                        onChange={(e) => {
                          hasEditedCustomRef.current = true;
                          onAccentColorChange(e.target.value);
                        }}
                        className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                      />
                      <input 
                        type="text" 
                        value={accentColor}
                        onChange={(e) => {
                          hasEditedCustomRef.current = true;
                          onAccentColorChange(e.target.value);
                        }}
                        className="flex-1 bg-black/40 border border-white/15 text-white text-xs px-2 py-1 rounded"
                      />
                    </div>
                  </div>

                  {/* Preview */}
                  <div 
                    className="h-12 rounded-md border border-white/15 shadow-inner"
                    style={{
                      background: `linear-gradient(135deg, ${playerColor}, ${accentColor})`
                    }}
                  />
                  <p className="text-[10px] text-white/60 text-center">
                    Custom colors are automatically saved to Favourites
                  </p>
                </div>
              </div>

              {/* Footer Actions: Random Theme + Custom Colors */}
              <div className="flex items-stretch border-t border-white/10 divide-x divide-white/10">
                <button
                  type="button"
                  onClick={applyRandomTheme}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 text-white text-xs hover:bg-white/15 active:bg-white/20 transition-colors font-semibold cursor-pointer"
                  title="Pick a random theme"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Random
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (customMode) {
                      saveCurrentCustomIfNew();
                    }
                    setCustomMode(!customMode);
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 text-white text-xs hover:bg-white/15 active:bg-white/20 transition-colors font-semibold cursor-pointer"
                >
                  {customMode ? (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      Themes
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                      </svg>
                      Custom
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
