import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { moodStickers } from './AudioPostcardModal';

export function ReceivedPostcardModal({ 
  isOpen, 
  postcardData, 
  onPlayPostcard, 
  onClose 
}) {
  if (!isOpen || !postcardData) return null;

  const { title, artist, note, albumArt, color = '#dc2626', accent = '#2563eb', badge } = postcardData;
  const activeSticker = moodStickers.find(s => s.id === badge);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ scale: 0.85, y: 30 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.85, y: 30 }}
          className="w-full max-w-md bg-[#f4efe6] rounded-2xl shadow-2xl overflow-hidden border-2 border-amber-900/20 text-slate-800 relative flex flex-col my-auto"
        >
          {/* Top Banner */}
          <div className="bg-gradient-to-r from-amber-800 to-amber-950 px-5 py-3.5 text-white flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl animate-bounce">💌</span>
              <div>
                <h3 className="font-bold text-sm sm:text-base tracking-wide text-amber-100">You Received an Audio Postcard!</h3>
                <p className="text-[11px] text-amber-200/80">Someone shared a song with you on Rewindly</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-white/10 text-amber-200 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Postcard Body (Screenshot Layout) */}
          <div className="p-5 space-y-5">
            <div className="bg-[#faf7f2] border-2 border-[#e2d9cc] rounded-xl p-5 shadow-inner relative overflow-hidden flex flex-col space-y-4">
              {/* Airmail top/bottom edge stripe accent */}
              <div 
                className="absolute top-0 left-0 right-0 h-2.5"
                style={{
                  background: `repeating-linear-gradient(45deg, ${color} 0 12px, #ffffff 12px 24px, ${accent} 24px 36px, #ffffff 36px 48px)`
                }}
              />
              <div 
                className="absolute bottom-0 left-0 right-0 h-2.5"
                style={{
                  background: `repeating-linear-gradient(45deg, ${accent} 0 12px, #ffffff 12px 24px, ${color} 24px 36px, #ffffff 36px 48px)`
                }}
              />

              {/* 1. Centered Album Art */}
              <div className="flex justify-center pt-2">
                <div className="w-44 h-44 sm:w-48 sm:h-48 rounded-xl overflow-hidden shadow-xl border border-black/10 bg-slate-800 relative">
                  {albumArt ? (
                    <img 
                      src={albumArt} 
                      alt={title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white font-bold text-base bg-indigo-600">
                      🎵 {title}
                    </div>
                  )}

                  {/* Circular Postmark Stamp */}
                  <div 
                    className="absolute -bottom-3 -right-3 w-22 h-22 rounded-full border-2 flex flex-col items-center justify-center text-[9px] font-mono rotate-[-12deg] bg-white/30 backdrop-blur-[1px] pointer-events-none select-none shadow-sm"
                    style={{ borderColor: color, color: color }}
                  >
                    <span className="font-bold">REWINDLY</span>
                    <span className="text-[7px] tracking-tight">AIRMAIL SERVICE</span>
                    <span className="font-bold mt-0.5">SEP 1988</span>
                  </div>
                </div>
              </div>

              {/* 2. Track Info & Postage Stamp */}
              <div className="flex items-start justify-between gap-4 pt-1">
                <div className="space-y-0.5 min-w-0 flex-1">
                  <h4 className="text-lg font-bold font-serif text-slate-900 truncate">{title}</h4>
                  <p className="text-xs font-serif italic text-slate-600 truncate">by {artist}</p>
                </div>

                {/* Postage Stamp */}
                <div 
                  className="w-16 h-20 border-2 border-dashed rounded-md flex flex-col items-center justify-center shadow-sm shrink-0 pointer-events-none"
                  style={{
                    backgroundColor: `${color}15`,
                    borderColor: color,
                    color: color
                  }}
                >
                  <span className="text-2xl">🎵</span>
                  <span className="text-[9px] font-bold mt-1 tracking-tighter">25¢ AIRMAIL</span>
                </div>
              </div>

              {/* Mood Sticker Badge (if sent) */}
              {activeSticker && activeSticker.id !== 'none' && (
                <div 
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide shadow-md border self-start pointer-events-none select-none rotate-[-4deg]"
                  style={{
                    backgroundColor: activeSticker.bg,
                    borderColor: activeSticker.border,
                    color: activeSticker.color
                  }}
                >
                  <span className="text-sm">{activeSticker.icon}</span>
                  <span className="font-mono text-[10px] uppercase tracking-wider">{activeSticker.text}</span>
                </div>
              )}

              {/* 3. Note Box */}
              {note && (
                <div className="bg-amber-50/80 border border-amber-900/15 rounded-lg p-3 shadow-inner">
                  <p className="text-xs font-serif italic text-blue-950 leading-relaxed">
                    "{note}"
                  </p>
                </div>
              )}
            </div>

            {/* Play Button */}
            <div className="flex items-center justify-center pt-1">
              <button
                onClick={onPlayPostcard}
                className="w-full py-3 px-6 rounded-xl text-xs font-bold text-white shadow-xl flex items-center justify-center gap-2 transition-all active:scale-95 hover:brightness-110"
                style={{
                  background: `linear-gradient(135deg, ${color}, ${accent})`
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                </svg>
                Play Song & Open Rewindly
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
