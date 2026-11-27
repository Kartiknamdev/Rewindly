import React from 'react';
import { motion } from 'framer-motion';

export function WalkmanPlayer({
  cassette,
  playerColor = '#e11d74',
  accentColor = '#f472b6',
  isPlaying = false,
  isSaved,
  onSaveToggle,
}) {
  const renderReel = (direction) => (
    <motion.div
      className="w-12 h-12 rounded-full relative flex items-center justify-center flex-shrink-0"
      style={{
        background: 'rgba(12, 10, 18, 0.75)',
        border: '2px solid rgba(255, 255, 255, 0.9)',
        boxShadow: 'inset 0 0 10px rgba(0,0,0,0.85), 0 0 10px rgba(255,255,255,0.2)',
      }}
      animate={isPlaying ? { rotate: direction * 360 } : {}}
      transition={
        isPlaying
          ? { rotate: { duration: 3.5, repeat: Infinity, ease: 'linear' } }
          : {}
      }
    >
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="absolute w-1 h-1 bg-white/95 rounded-[1px]"
          style={{
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) rotate(${i * 60}deg) translateY(-13px)`,
          }}
        />
      ))}
      <div
        className="w-4.5 h-4.5 rounded-full border border-white/50"
        style={{ width: 18, height: 18, background: 'rgba(0, 0, 0, 0.65)' }}
      />
    </motion.div>
  );

  return (
    <div className="relative flex items-center justify-center select-none pt-4">
      {/* Headphone Jack & Curved Cord emerging from top-right */}
      <svg
        className="absolute -top-3 right-5 w-24 h-52 pointer-events-none z-0 overflow-visible"
        viewBox="0 0 100 200"
        fill="none"
      >
        <rect x="26" y="10" width="7" height="14" rx="1.5" fill="rgba(225,225,235,0.9)" />
        <rect x="28" y="4" width="3" height="7" rx="1" fill="rgba(255,255,255,0.95)" />
        <path
          d="M 29.5 10 C 29.5 -10, 88 -8, 88 42 C 88 106, 86 154, 76 180 C 70 194, 58 196, 44 192"
          stroke="rgba(235, 235, 245, 0.68)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M 29.5 10 C 29.5 -10, 88 -8, 88 42 C 88 106, 86 154, 76 180 C 70 194, 58 196, 44 192"
          stroke="rgba(18, 14, 24, 0.45)"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </svg>

      {/* Left-edge tactile Walkman side switches */}
      <div className="absolute -left-[6px] top-20 flex flex-col gap-2.5 z-0 pointer-events-none">
        <div
          className="w-[8px] h-9 rounded-l-md"
          style={{
            background: `linear-gradient(180deg, rgba(255,255,255,0.85), ${accentColor}cc)`,
            boxShadow: `0 0 10px ${accentColor}66`,
          }}
        />
        <div className="w-[6px] h-6 rounded-l-md bg-white/35 border border-white/30 ml-[2px]" />
      </div>

      {/* Standalone Translucent Frosted-Glass Walkman Body */}
      <motion.div
        className="relative z-10 w-[300px] sm:w-[336px] rounded-[26px] overflow-hidden"
        style={{
          background: `linear-gradient(150deg, ${playerColor}88 0%, ${playerColor}44 42%, rgba(16, 14, 22, 0.68) 78%, rgba(10, 8, 16, 0.8) 100%)`,
          backdropFilter: 'blur(24px) saturate(165%)',
          WebkitBackdropFilter: 'blur(24px) saturate(165%)',
          border: '1px solid rgba(255, 255, 255, 0.28)',
          boxShadow: `
            0 25px 50px -12px rgba(0, 0, 0, 0.7),
            0 0 40px -8px ${playerColor}66,
            inset 0 1px 1px rgba(255, 255, 255, 0.5),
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
              'radial-gradient(120% 80% at 10% 0%, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.04) 42%, transparent 72%)',
          }}
        />

        {/* Metallic Right Accent Spine */}
        <div
          className="absolute right-0 top-0 bottom-0 w-2.5 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.28) 100%)',
            borderLeft: '1px solid rgba(255,255,255,0.2)',
          }}
        />

        <div className="relative z-10 p-5 pr-6 flex flex-col gap-3.5">
          {/* Top Brand & Save Heart Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-white/95 text-xs font-black tracking-[0.22em] uppercase drop-shadow-sm">
                WALKMAN
              </span>
              <span className="px-1.5 py-[1px] rounded text-[8px] font-bold tracking-wider bg-white/15 text-white/85 border border-white/20">
                STEREO
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5 text-white/90 font-black text-xs">
                <span>W</span>
                <span className="w-1 h-1 rounded-full bg-white/90 inline-block mt-1" />
              </div>
              {cassette && (
                <motion.button
                  onClick={onSaveToggle}
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.9 }}
                  className={`p-1 rounded-full transition-colors ${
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
          </div>

          {/* Dark Frosted LCD Track Display */}
          <div
            className="rounded-xl px-3.5 py-2.5 relative overflow-hidden"
            style={{
              background: 'rgba(10, 8, 16, 0.62)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.65)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="text-white text-sm sm:text-base font-bold truncate leading-tight">
                  {cassette?.title || 'No Cassette'}
                </div>
                <div className="text-white/60 text-xs truncate mt-0.5">
                  {cassette?.artist || 'Insert a cassette to begin'}
                </div>
              </div>
              <motion.div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{
                  backgroundColor: isPlaying ? accentColor : 'rgba(255,255,255,0.25)',
                  boxShadow: isPlaying ? `0 0 8px ${accentColor}` : 'none',
                }}
                animate={isPlaying ? { opacity: [0.5, 1, 0.5] } : { opacity: 0.4 }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            </div>
          </div>

          {/* Transparent Cassette Door Window */}
          <div
            className="relative rounded-2xl p-3 flex flex-col gap-2.5 overflow-hidden"
            style={{
              background: `linear-gradient(160deg, rgba(255,255,255,0.12) 0%, rgba(12, 10, 18, 0.55) 100%)`,
              border: '1px solid rgba(255, 255, 255, 0.26)',
              boxShadow: 'inset 0 2px 14px rgba(0, 0, 0, 0.55), 0 1px 0 rgba(255,255,255,0.15)',
            }}
          >
            {/* 4 Door Corner Screws */}
            {[
              'top-1.5 left-1.5',
              'top-1.5 right-1.5',
              'bottom-1.5 left-1.5',
              'bottom-1.5 right-1.5',
            ].map((pos, i) => (
              <div
                key={i}
                className={`absolute ${pos} w-1.5 h-1.5 rounded-full bg-black/60 border border-white/30`}
              />
            ))}

            {/* Recessed Reel Window */}
            <div
              className="relative h-20 rounded-xl flex items-center justify-between px-3.5 overflow-hidden"
              style={{
                background: 'rgba(10, 8, 16, 0.78)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.9)',
              }}
            >
              <span className="text-white/75 text-xs mr-1">▸</span>
              {renderReel(-1)}
              <div className="flex-1 h-8 mx-2.5 rounded bg-black/50 border border-white/15 flex items-center justify-center">
                <motion.div
                  className="w-full h-[2px]"
                  style={{ background: `${accentColor}99` }}
                  animate={isPlaying ? { opacity: [0.35, 0.95, 0.35] } : { opacity: 0.25 }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                />
              </div>
              {renderReel(1)}
            </div>

            {/* Handwritten Tape Label Strip */}
            <div className="mx-3 h-6 rounded-sm bg-white/85 backdrop-blur-sm border border-white/50 flex items-center justify-center px-2 shadow-inner">
              <span
                className="text-gray-900 text-xs font-bold truncate"
                style={{ fontFamily: "'Gochi Hand', 'Caveat', cursive" }}
              >
                {cassette?.title || 'Side A · 60 min'}
              </span>
            </div>
          </div>

          {/* Bottom Hardware Micro-Badges */}
          <div className="flex items-center justify-between px-1 text-[9px] font-semibold tracking-widest text-white/50 uppercase">
            <span>AUTO REVERSE</span>
            <span>MEGA BASS</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
