import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function CSSCassetteTape({
  label = 'Untitled',
  artist = 'Unknown',
  onClick,
  isPlaying = false,
  layoutId,
  isSaved = false,
  onSaveToggle,
  playerColor = '#6366f1',
  accentColor = '#ffffff',
  onLabelChange,
  showSaveButton = true
}) {
  const [animatingHeart, setAnimatingHeart] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedLabel, setEditedLabel] = useState(label);

  useEffect(() => {
    setEditedLabel(label);
  }, [label]);

  const handleEditSubmit = () => {
    setIsEditing(false);
    if (editedLabel.trim() && editedLabel !== label) {
      onLabelChange?.(editedLabel.trim());
    }
  };

  const handleSaveClick = (e) => {
    e.stopPropagation();
    setAnimatingHeart(true);
    onSaveToggle?.(e);
    setTimeout(() => setAnimatingHeart(false), 750);
  };

  const renderReel = (direction) => (
    <motion.div
      className="w-8 h-8 rounded-full relative flex items-center justify-center flex-shrink-0"
      style={{
        background: 'rgba(15, 12, 20, 0.65)',
        border: '2px solid rgba(255, 255, 255, 0.88)',
        boxShadow: 'inset 0 0 6px rgba(0,0,0,0.8), 0 0 6px rgba(255,255,255,0.2)',
      }}
      animate={isPlaying ? { rotate: direction * 360 } : {}}
      transition={
        isPlaying
          ? { rotate: { duration: 3.5, repeat: Infinity, ease: 'linear' } }
          : {}
      }
    >
      {/* 6 inner teeth/spokes */}
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="absolute w-[3px] h-[3px] bg-white/90 rounded-[1px]"
          style={{
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) rotate(${i * 60}deg) translateY(-9px)`,
          }}
        />
      ))}
      {/* Center transparent hole */}
      <div
        className="w-3.5 h-3.5 rounded-full border border-white/50"
        style={{ background: 'rgba(0, 0, 0, 0.55)' }}
      />
    </motion.div>
  );

  return (
    <motion.div
      layoutId={layoutId}
      onClick={onClick}
      className="relative w-48 h-32 rounded-[10px] cursor-pointer transform-gpu group select-none"
      style={{
        background: `linear-gradient(155deg, ${playerColor}cc 0%, ${playerColor}88 45%, ${playerColor}aa 100%)`,
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        border: '1px solid rgba(255, 255, 255, 0.32)',
        boxShadow: `
          0 10px 24px rgba(0, 0, 0, 0.45),
          0 0 18px ${playerColor}45,
          inset 0 1px 1px rgba(255, 255, 255, 0.55),
          inset 0 -2px 4px rgba(0, 0, 0, 0.28)
        `,
      }}
      layout
      initial={false}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 30,
      }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
    >
      {/* Save button (for shelf view) */}
      {showSaveButton && (
        <div className="absolute -right-2 -top-2 z-30">
          <motion.button
            className="relative p-1.5 bg-gray-900/75 backdrop-blur-md border border-white/20 rounded-full shadow-lg"
            onClick={handleSaveClick}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            animate={
              animatingHeart
                ? { scale: [1, 1.2, 1], rotate: [0, -10, 10, 0] }
                : {}
            }
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            aria-label={isSaved ? 'Remove from saved' : 'Save track'}
          >
            <AnimatePresence mode="wait">
              {isSaved ? (
                <motion.div
                  key="filled"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-rose-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                  </svg>
                </motion.div>
              ) : (
                <motion.div
                  key="outline"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white/75 hover:text-rose-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      )}

      {/* Translucent Shell Inner Container */}
      <div className="relative w-full h-full rounded-[9px] overflow-hidden">
        {/* Internal Tape Spools visible through translucent shell */}
        <div
          className="absolute -left-2 top-3 w-24 h-24 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, transparent 28%, rgba(12, 8, 18, 0.42) 30%, rgba(12, 8, 18, 0.5) 66%, transparent 68%)',
          }}
        />
        <div
          className="absolute -right-2 top-3 w-24 h-24 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, transparent 28%, rgba(12, 8, 18, 0.42) 30%, rgba(12, 8, 18, 0.5) 66%, transparent 68%)',
          }}
        />

        {/* 4 Corner Screws */}
        {[
          'top-1.5 left-1.5',
          'top-1.5 right-1.5',
          'bottom-1.5 left-1.5',
          'bottom-1.5 right-1.5',
        ].map((pos, idx) => (
          <div
            key={idx}
            className={`absolute ${pos} w-2 h-2 rounded-full bg-black/55 border border-white/25 flex items-center justify-center z-20 pointer-events-none`}
          >
            <div className="w-1 h-[1px] bg-white/40 rotate-45" />
          </div>
        ))}

        {/* Inner Label Card (rounded upper section) */}
        <div
          className="absolute left-3.5 right-3.5 top-2.5 bottom-7 rounded-md overflow-hidden flex flex-col justify-between"
          style={{
            background: `linear-gradient(180deg, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0.42) 28%, ${playerColor}44 29%, ${playerColor}66 74%, rgba(255,255,255,0.45) 75%, rgba(255,255,255,0.28) 100%)`,
            border: '1px solid rgba(255, 255, 255, 0.35)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5)',
          }}
        >
          {/* Top Frosted Label Band: Side 'A' Badge + Editable Title */}
          <div
            className="flex items-center gap-1.5 px-2 py-1 z-20 cursor-text group/label"
            onClick={(e) => {
              e.stopPropagation();
              setIsEditing(true);
            }}
          >
            <span className="px-1 py-[1px] rounded-[3px] bg-black/65 text-white text-[8px] font-bold leading-none tracking-wider flex-shrink-0">
              A
            </span>
            {isEditing ? (
              <input
                type="text"
                value={editedLabel}
                onChange={(e) => setEditedLabel(e.target.value)}
                onBlur={handleEditSubmit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleEditSubmit();
                  if (e.key === 'Escape') {
                    setEditedLabel(label);
                    setIsEditing(false);
                  }
                }}
                autoFocus
                className="w-full text-gray-900 text-[10px] font-semibold bg-white/50 rounded px-1 focus:outline-none"
              />
            ) : (
              <span
                className="text-gray-900/90 text-[10px] font-semibold truncate flex-1 leading-tight"
                title={`${label} — ${artist}`}
              >
                {label}
              </span>
            )}
          </div>

          {/* Center Cutout Window with Spinning Reels */}
          <div className="relative flex items-center justify-center px-2 pb-2">
            {/* Left micro diamond emblem */}
            <div className="w-1.5 h-1.5 rotate-45 bg-white/75 rounded-[1px] mr-1.5 flex-shrink-0 shadow-sm" />

            {/* Dark Recessed Window */}
            <div
              className="flex-1 h-10 rounded-full flex items-center justify-between px-1.5 relative overflow-hidden"
              style={{
                background: 'rgba(10, 8, 16, 0.72)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                boxShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.85)',
              }}
            >
              {renderReel(-1)}
              {/* Center tape bridge */}
              <div className="flex-1 h-4 mx-1 rounded-sm bg-black/50 border-y border-white/10 flex items-center justify-center">
                <div className="w-full h-[1px] bg-white/15" />
              </div>
              {renderReel(1)}
            </div>

            {/* Right micro waveform emblem */}
            <div className="flex items-center gap-[1.5px] ml-1.5 flex-shrink-0">
              <span className="w-[1.5px] h-1.5 bg-white/80 rounded-full" />
              <span className="w-[1.5px] h-3 bg-white/85 rounded-full" />
              <span className="w-[1.5px] h-2 bg-white/80 rounded-full" />
              <span className="w-[1.5px] h-2.5 bg-white/85 rounded-full" />
              <span className="w-[1.5px] h-1 bg-white/75 rounded-full" />
            </div>
          </div>
        </div>

        {/* Bottom Trapezoid Bridge */}
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[62%] h-6 flex items-center justify-center gap-5"
          style={{
            background: `linear-gradient(180deg, rgba(255,255,255,0.28) 0%, ${playerColor}99 40%, ${playerColor}cc 100%)`,
            clipPath: 'polygon(8% 0%, 92% 0%, 100% 100%, 0% 100%)',
            borderTop: '1px solid rgba(255, 255, 255, 0.4)',
            boxShadow: 'inset 0 1px 2px rgba(255, 255, 255, 0.35)',
          }}
        >
          {/* Capstan / alignment holes */}
          <div className="w-2 h-2 rounded-full bg-black/45 border border-white/25 shadow-inner" />
          <div className="w-1.5 h-1.5 rounded-full bg-black/40 border border-white/20" />
          <div className="w-1.5 h-1.5 rounded-full bg-black/40 border border-white/20" />
          <div className="w-2 h-2 rounded-full bg-black/45 border border-white/25 shadow-inner" />
        </div>

        {/* Glossy diagonal plastic reflection */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(125deg, rgba(255,255,255,0.22) 0%, transparent 38%, transparent 68%, rgba(255,255,255,0.08) 100%)',
          }}
        />
      </div>
    </motion.div>
  );
}
