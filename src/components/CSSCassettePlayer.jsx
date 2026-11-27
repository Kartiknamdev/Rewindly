import React from 'react';
import { motion } from 'framer-motion';
import { GlassPlayerShell } from './players/GlassPlayerShell';

const triggerHaptic = () => {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(12);
  }
};

export function CSSCassettePlayer({
  playerColor = '#e11d74',
  accentColor = '#f472b6',
  cassette,
  isPlaying = false,
  onPlayPause,
  onPrevious,
  onNext,
  isSaved,
  onSaveToggle,
  children
}) {
  const handleKeyPress = (action) => {
    triggerHaptic();
    action?.();
  };

  const keyStyle = (pressed) => ({
    background: pressed
      ? `linear-gradient(180deg, rgba(255,255,255,0.14) 0%, ${playerColor}44 55%, rgba(12,10,18,0.8) 100%)`
      : `linear-gradient(180deg, rgba(255,255,255,0.22) 0%, ${playerColor}4d 55%, rgba(18,14,24,0.72) 100%)`,
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255,255,255,0.2)',
    borderBottom: 'none',
    boxShadow: pressed
      ? 'inset 0 1px 3px rgba(0,0,0,0.5)'
      : 'inset 0 1px 0 rgba(255,255,255,0.32)',
  });

  return (
    <div className="relative pt-2.5 select-none">
      {/* Slim, Flush Top-Edge Mechanical Deck Keys */}
      <div className="relative z-0 flex items-end gap-1 px-8 -mb-[2px]">
        {/* Previous / Rewind Key */}
        <motion.button
          type="button"
          onClick={() => handleKeyPress(onPrevious)}
          whileTap={{ y: 2.5, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 550, damping: 30 }}
          aria-label="Previous track"
          className="group touch-manipulation relative min-w-[44px] h-[15px] sm:h-[17px] px-2.5 rounded-t-[5px] flex items-center justify-center text-white/35 hover:text-white/70 transition-colors cursor-pointer"
          style={keyStyle(false)}
        >
          <span className="absolute -top-3 inset-x-0 bottom-0" aria-hidden="true" />
          <svg xmlns="http://www.w3.org/2000/svg" className="h-2.5 w-2.5 drop-shadow-[0_-1px_0_rgba(0,0,0,0.45)]" viewBox="0 0 20 20" fill="currentColor">
            <path d="M8.445 14.832A1 1 0 0010 14v-2.798l5.445 3.63A1 1 0 0017 14V6a1 1 0 00-1.555-.832L10 8.798V6a1 1 0 00-1.555-.832l-6 4a1 1 0 000 1.664l6 4z" />
          </svg>
        </motion.button>

        {/* Play Key (latches flush when playing) */}
        <motion.button
          type="button"
          onClick={() => handleKeyPress(onPlayPause)}
          animate={{ y: isPlaying ? 2.5 : 0 }}
          whileTap={{ y: 3.5, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 550, damping: 30 }}
          aria-label="Play"
          className={`group touch-manipulation relative min-w-[52px] h-[17px] sm:h-[19px] px-3 rounded-t-[5px] flex items-center justify-center transition-colors cursor-pointer ${
            isPlaying ? 'text-white/50' : 'text-white/35 hover:text-white/70'
          }`}
          style={keyStyle(isPlaying)}
        >
          <span className="absolute -top-3 inset-x-0 bottom-0" aria-hidden="true" />
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 drop-shadow-[0_-1px_0_rgba(0,0,0,0.45)]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        </motion.button>

        {/* Pause Key (latches flush when paused with cassette loaded) */}
        <motion.button
          type="button"
          onClick={() => handleKeyPress(onPlayPause)}
          animate={{ y: !isPlaying && cassette ? 2 : 0 }}
          whileTap={{ y: 3.5, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 550, damping: 30 }}
          aria-label="Pause"
          className={`group touch-manipulation relative min-w-[46px] h-[15px] sm:h-[17px] px-2.5 rounded-t-[5px] flex items-center justify-center transition-colors cursor-pointer ${
            !isPlaying && cassette ? 'text-white/45' : 'text-white/35 hover:text-white/70'
          }`}
          style={keyStyle(!isPlaying && Boolean(cassette))}
        >
          <span className="absolute -top-3 inset-x-0 bottom-0" aria-hidden="true" />
          <svg xmlns="http://www.w3.org/2000/svg" className="h-2.5 w-2.5 drop-shadow-[0_-1px_0_rgba(0,0,0,0.45)]" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        </motion.button>

        {/* Next / Fast-Forward Key */}
        <motion.button
          type="button"
          onClick={() => handleKeyPress(onNext)}
          whileTap={{ y: 2.5, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 550, damping: 30 }}
          aria-label="Next track"
          className="group touch-manipulation relative min-w-[44px] h-[15px] sm:h-[17px] px-2.5 rounded-t-[5px] flex items-center justify-center text-white/35 hover:text-white/70 transition-colors cursor-pointer"
          style={keyStyle(false)}
        >
          <span className="absolute -top-3 inset-x-0 bottom-0" aria-hidden="true" />
          <svg xmlns="http://www.w3.org/2000/svg" className="h-2.5 w-2.5 drop-shadow-[0_-1px_0_rgba(0,0,0,0.45)]" viewBox="0 0 20 20" fill="currentColor">
            <path d="M4.555 5.168A1 1 0 003 6v8a1 1 0 001.555.832L10 11.202V14a1 1 0 001.555.832l6-4a1 1 0 000-1.664l-6-4A1 1 0 0010 6v2.798L4.555 5.168z" />
          </svg>
        </motion.button>
      </div>

      <div className="relative z-10">
        <GlassPlayerShell
          playerColor={playerColor}
          accentColor={accentColor}
          cassette={cassette}
          isSaved={isSaved}
          onSaveToggle={onSaveToggle}
        >
          {/* Recessed Translucent Cassette Bay */}
          <div
            className="relative h-40 sm:h-44 rounded-2xl overflow-hidden flex items-center justify-center"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${playerColor}28 0%, rgba(10, 8, 14, 0.48) 72%, rgba(8, 6, 12, 0.68) 100%)`,
              border: '1px solid rgba(255, 255, 255, 0.18)',
              boxShadow:
                'inset 0 2px 16px rgba(0, 0, 0, 0.45), 0 1px 0 rgba(255, 255, 255, 0.12)',
            }}
          >
            {/* Subtle circular optical ring behind cassette */}
            <div
              className="absolute w-52 h-52 rounded-full pointer-events-none opacity-25"
              style={{
                border: '1px solid rgba(255,255,255,0.22)',
                boxShadow: `0 0 30px ${playerColor}33 inset`,
              }}
            />

            {!cassette && (
              <motion.div
                className="text-white/45 text-sm pointer-events-none"
                initial={false}
                animate={{ opacity: 0.65 }}
              >
                Click a cassette to play
              </motion.div>
            )}

            {/* Cassette slot */}
            <div className="relative z-10 flex items-center justify-center sm:scale-[1.12] transition-transform">
              {children}
            </div>
          </div>
        </GlassPlayerShell>
      </div>
    </div>
  );
}
