import React from 'react';
import { motion } from 'framer-motion';

/**
 * Shared frosted glass player card shell used across Cassette, Walkman, Radio, and Speaker themes.
 */
export function GlassPlayerShell({
  playerColor = '#e11d74',
  accentColor = '#f472b6',
  cassette,
  isSaved,
  onSaveToggle,
  children,
}) {
  return (
    <motion.div
      className="relative w-[340px] sm:w-[410px] rounded-[28px] select-none"
      style={{
        background: `linear-gradient(135deg, ${playerColor}66 0%, ${playerColor}28 38%, rgba(16, 14, 20, 0.58) 72%, rgba(12, 10, 16, 0.72) 100%)`,
        backdropFilter: 'blur(24px) saturate(160%)',
        WebkitBackdropFilter: 'blur(24px) saturate(160%)',
        border: '1px solid rgba(255, 255, 255, 0.22)',
        boxShadow: `
          0 25px 50px -12px rgba(0, 0, 0, 0.65),
          0 0 40px -10px ${playerColor}55,
          inset 0 1px 1px rgba(255, 255, 255, 0.42),
          inset 0 -1px 1px rgba(255, 255, 255, 0.08)
        `,
      }}
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      {/* Subtle top-left glass specular sheen */}
      <div
        className="absolute inset-0 rounded-[28px] pointer-events-none"
        style={{
          background:
            'radial-gradient(120% 80% at 10% 0%, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 40%, transparent 70%)',
        }}
      />

      

      {/* Inner Content */}
      <div className="relative z-10 p-5 sm:p-6 flex flex-col gap-3.5">
        {/* Header: Track Title, Artist & Favorite Heart */}
        <div className="flex items-start justify-between gap-3 px-1">
          <div className="flex-1 min-w-0">
            <h2 className="text-white text-lg sm:text-xl font-bold tracking-tight leading-tight truncate drop-shadow-sm">
              {cassette?.title || 'No Cassette'}
            </h2>
            <p className="text-white/65 text-xs sm:text-sm font-normal truncate mt-0.5">
              {cassette?.artist || 'Insert a cassette to begin'}
            </p>
          </div>

          {cassette && (
            <motion.button
              onClick={onSaveToggle}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              className={`p-1.5 rounded-full transition-colors flex-shrink-0 ${
                isSaved ? 'text-rose-500' : 'text-white/60 hover:text-rose-400'
              }`}
              aria-label={isSaved ? 'Remove from saved' : 'Save track'}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 drop-shadow"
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

        {children}
      </div>
    </motion.div>
  );
}
