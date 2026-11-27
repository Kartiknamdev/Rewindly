import React from 'react';
import { motion } from 'framer-motion';
import { GlassPlayerShell } from './GlassPlayerShell';

const EQ_COLUMNS = [
  { bars: 8, speeds: [0.9, 1.3] },
  { bars: 5, speeds: [1.1, 0.8] },
  { bars: 3, speeds: [0.8, 1.2] },
  { bars: 2, speeds: [1.0, 1.4] },
];

export function SpeakerPlayer({
  cassette,
  playerColor = '#e11d74',
  accentColor = '#f472b6',
  isPlaying = false,
  isSaved,
  onSaveToggle,
}) {
  return (
    <GlassPlayerShell
      playerColor={playerColor}
      accentColor={accentColor}
      cassette={cassette}
      isSaved={isSaved}
      onSaveToggle={onSaveToggle}
    >
      {/* Speaker + Equalizer Stage */}
      <div className="relative h-64 sm:h-72 flex items-center justify-between px-2 sm:px-3 gap-3">
        {/* Left Vertical Segmented Equalizer */}
        <div className="flex items-end gap-2 h-44 pb-3">
          {EQ_COLUMNS.map((col, colIdx) => (
            <motion.div
              key={colIdx}
              className="flex flex-col-reverse gap-1"
              animate={
                isPlaying
                  ? { opacity: [0.65, 1, 0.75] }
                  : { opacity: 0.4 }
              }
              transition={{
                duration: col.speeds[0],
                repeat: Infinity,
                repeatType: 'reverse',
                delay: colIdx * 0.15,
              }}
            >
              {[...Array(col.bars)].map((_, barIdx) => (
                <motion.div
                  key={barIdx}
                  className="w-3 h-[5px] rounded-[1.5px]"
                  style={{
                    background:
                      barIdx > col.bars - 3
                        ? accentColor
                        : `linear-gradient(90deg, ${playerColor}, ${accentColor}cc)`,
                    boxShadow: isPlaying ? `0 0 6px ${accentColor}66` : 'none',
                  }}
                  animate={
                    isPlaying
                      ? {
                          opacity: [0.35, 1, 0.45],
                          scaleX: [0.92, 1, 0.95],
                        }
                      : { opacity: barIdx < 2 ? 0.5 : 0.2 }
                  }
                  transition={{
                    duration: 0.45 + barIdx * 0.08,
                    repeat: Infinity,
                    repeatType: 'reverse',
                    delay: (colIdx + barIdx) * 0.07,
                  }}
                />
              ))}
            </motion.div>
          ))}
        </div>

        {/* Center/Right Glowing Woofer Cone */}
        <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center flex-shrink-0">
          {/* Outer Luminous Neon Ring */}
          <motion.div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              border: '2px solid rgba(255, 255, 255, 0.75)',
              boxShadow: `0 0 22px 4px ${accentColor}88, inset 0 0 16px ${playerColor}66`,
            }}
            animate={
              isPlaying
                ? { scale: [1, 1.03, 1], opacity: [0.85, 1, 0.85] }
                : { scale: 1, opacity: 0.75 }
            }
            transition={{ duration: 0.6, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Dark Rubber Surround */}
          <div
            className="w-[88%] h-[88%] rounded-full flex items-center justify-center"
            style={{
              background: 'radial-gradient(circle, rgba(20,16,24,0.95) 55%, rgba(10,8,12,0.98) 100%)',
              boxShadow: 'inset 0 4px 14px rgba(0,0,0,0.9), 0 0 0 1px rgba(255,255,255,0.12)',
            }}
          >
            {/* Pulsing Translucent Speaker Cone */}
            <motion.div
              className="w-[78%] h-[78%] rounded-full flex items-center justify-center relative overflow-hidden"
              style={{
                background: `radial-gradient(circle at 38% 35%, ${accentColor}aa 0%, ${playerColor}aa 52%, rgba(20, 12, 22, 0.9) 100%)`,
                boxShadow: 'inset 0 3px 10px rgba(255,255,255,0.28), inset 0 -4px 12px rgba(0,0,0,0.6)',
                border: '1px solid rgba(255,255,255,0.2)',
              }}
              animate={
                isPlaying
                  ? { scale: [1, 1.05, 0.98, 1.03, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.55, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* Concentric cone grooves */}
              <div className="absolute inset-2 rounded-full border border-white/10 pointer-events-none" />
              <div className="absolute inset-5 rounded-full border border-black/20 pointer-events-none" />

              {/* Center Dust Cap */}
              <div
                className="w-8 h-8 rounded-full"
                style={{
                  background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.65) 0%, ${playerColor}cc 45%, rgba(15, 10, 18, 0.9) 100%)`,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.65), inset 0 1px 1px rgba(255,255,255,0.5)',
                  border: '1px solid rgba(255,255,255,0.25)',
                }}
              />
            </motion.div>
          </div>
        </div>
      </div>
    </GlassPlayerShell>
  );
}
