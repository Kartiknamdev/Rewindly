import React from 'react';
import { motion } from 'framer-motion';

export function RadioPlayer({
  cassette,
  playerColor = '#e11d74',
  accentColor = '#f472b6',
  isPlaying = false,
  volume = 0.5,
  onVolumeChange,
  isSaved,
  onSaveToggle,
}) {
  const knobAngle = volume * 270 - 135;

  return (
    <div className="relative flex items-center justify-center select-none pt-5">
      {/* Telescoping Silver Antenna */}
      <div
        className="absolute top-1.5 right-10 w-[165px] h-[3.5px] origin-right -rotate-[9deg] rounded-full z-0 pointer-events-none"
        style={{
          background: 'linear-gradient(90deg, rgba(255,255,255,0.95), rgba(185,185,200,0.85))',
          boxShadow: '0 2px 8px rgba(0,0,0,0.45)',
        }}
      >
        <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white/95 shadow-md" />
      </div>

      {/* Standalone Translucent Frosted-Glass FM Radio Body */}
      <motion.div
        className="relative z-10 w-[356px] sm:w-[432px] rounded-[28px] overflow-hidden"
        style={{
          background: `linear-gradient(155deg, ${playerColor}77 0%, ${playerColor}33 44%, rgba(18, 14, 22, 0.65) 78%, rgba(12, 10, 16, 0.78) 100%)`,
          backdropFilter: 'blur(24px) saturate(165%)',
          WebkitBackdropFilter: 'blur(24px) saturate(165%)',
          border: '1px solid rgba(255, 255, 255, 0.28)',
          boxShadow: `
            0 25px 50px -12px rgba(0, 0, 0, 0.68),
            0 0 40px -10px ${playerColor}55,
            inset 0 1px 1px rgba(255, 255, 255, 0.48),
            inset 0 -2px 6px rgba(0, 0, 0, 0.35)
          `,
        }}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        {/* Top-left glass specular sheen */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(120% 80% at 10% 0%, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 40%, transparent 70%)',
          }}
        />

        <div className="relative z-10 p-5 sm:p-6 flex flex-col gap-3.5">
          {/* Top Bezel: Track Info + FM Stereo Indicator + Heart */}
          <div className="flex items-start justify-between gap-3 px-0.5">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-white text-base sm:text-lg font-bold tracking-tight truncate drop-shadow-sm">
                  {cassette?.title || 'Tuning FM...'}
                </h2>
                <span className="px-1.5 py-[1px] rounded text-[8px] font-bold tracking-wider bg-white/15 text-white/85 border border-white/20 flex-shrink-0">
                  FM STEREO
                </span>
              </div>
              <p className="text-white/65 text-xs sm:text-sm truncate mt-0.5">
                {cassette?.artist || 'Select a track to tune in'}
              </p>
            </div>

            {cassette && (
              <motion.button
                onClick={onSaveToggle}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                className={`p-1.5 rounded-full transition-colors flex-shrink-0 ${
                  isSaved ? 'text-rose-500' : 'text-white/65 hover:text-rose-400'
                }`}
                aria-label={isSaved ? 'Remove from saved' : 'Save track'}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 drop-shadow"
                  viewBox="0 0 24 24"
                  fill={isSaved ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
              </motion.button>
            )}
          </div>

          {/* Wide Illuminated Frequency Dial Window */}
          <div
            className="relative h-20 rounded-2xl px-4 py-2.5 flex flex-col justify-between overflow-hidden"
            style={{
              background: 'rgba(12, 9, 16, 0.78)',
              border: '1px solid rgba(255, 255, 255, 0.22)',
              boxShadow: 'inset 0 2px 12px rgba(0, 0, 0, 0.85)',
            }}
          >
            {/* Frequency Numbers */}
            <div className="flex justify-between text-[11px] font-mono tracking-tight text-white/80 z-10">
              {['87.5', '92.0', '96.5', '101.0', '105.5'].map((freq) => (
                <span
                  key={freq}
                  className={freq === '101.0' && cassette ? 'text-white font-bold' : ''}
                >
                  {freq}
                </span>
              ))}
            </div>

            {/* Tick Marks + Glowing Tuning Needle */}
            <div className="relative h-6 flex items-center">
              <div className="w-full h-[1px] bg-white/30" />
              <div className="absolute inset-x-0 flex justify-between items-center pointer-events-none">
                {[...Array(33)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-[1px] ${i % 8 === 0 ? 'h-3.5 bg-white/60' : 'h-1.5 bg-white/30'}`}
                  />
                ))}
              </div>

              <motion.div
                className="absolute w-[3px] h-8 rounded-full"
                style={{
                  background: `linear-gradient(180deg, #fff, ${accentColor})`,
                  boxShadow: `0 0 14px 3px ${accentColor}`,
                  left: cassette ? '72%' : '18%',
                }}
                animate={
                  isPlaying
                    ? { opacity: [0.85, 1, 0.85], scaleY: [1, 1.06, 1] }
                    : cassette
                    ? {}
                    : { left: ['15%', '82%', '15%'] }
                }
                transition={
                  isPlaying
                    ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
                }
              />
            </div>
          </div>

          {/* Lower Control Deck: Speaker Grille + Branding + Rotary Volume Knob */}
          <div className="flex items-center justify-between gap-4 pt-1">
            {/* Wide Horizontal Speaker Grille */}
            <div
              className="flex-1 rounded-xl p-2.5 flex flex-col gap-[4.5px] relative overflow-hidden"
              style={{
                background: 'rgba(10, 8, 14, 0.42)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.45)',
              }}
            >
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="h-[3.5px] w-full rounded-full bg-black/55 border-b border-white/15"
                />
              ))}
            </div>

            {/* Center Rewindly Badge */}
            <div className="flex flex-col items-center gap-1 px-1">
              <span className="text-[10px] font-bold tracking-[0.22em] text-white/75">
                REWINDLY
              </span>
              <span className="text-[8px] tracking-widest text-white/45 uppercase">
                AM / FM
              </span>
            </div>

            {/* Brushed Metallic Rotary Volume Knob */}
            <div className="relative w-14 h-14 flex items-center justify-center flex-shrink-0">
              <div
                className="w-13 h-13 rounded-full relative flex items-center justify-center shadow-lg"
                style={{
                  width: 52,
                  height: 52,
                  background: 'conic-gradient(from 45deg, #e5e7eb, #9ca3af, #f3f4f6, #6b7280, #e5e7eb)',
                  border: '2px solid rgba(255,255,255,0.7)',
                  boxShadow: '0 6px 14px rgba(0,0,0,0.5), inset 0 1px 2px rgba(255,255,255,0.85)',
                }}
              >
                <div
                  className="w-[2.5px] h-4 bg-gray-800/85 rounded-full origin-bottom"
                  style={{
                    transform: `translateY(-5px) rotate(${knobAngle}deg)`,
                    transformOrigin: '50% 100%',
                  }}
                />
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => onVolumeChange?.(parseFloat(e.target.value))}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                aria-label="Volume"
              />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
