import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Color themes for the Postcard
const postcardThemes = [
  {
    id: 'default',
    name: 'Default Vintage 📮',
    stripe1: '#dc2626',
    stripe2: '#2563eb',
    cardBg: '#faf7f2',
    stampBg: '#fee2e2',
    stampBorder: '#f87171',
    stampText: '#dc2626',
    noteBg: '#fffbeb',
    noteBorder: '#fef08a',
    postmarkColor: '#b91c1c',
    btnGradient: 'linear-gradient(135deg, #d97706, #b45309)'
  },
  {
    id: 'activeTheme',
    name: 'Player Theme 🎨',
    stripe1: 'DYNAMIC_PLAYER',
    stripe2: 'DYNAMIC_ACCENT',
    cardBg: '#ffffff',
    stampBg: 'DYNAMIC_STAMP_BG',
    stampBorder: 'DYNAMIC_PLAYER',
    stampText: 'DYNAMIC_PLAYER',
    noteBg: 'DYNAMIC_NOTE_BG',
    noteBorder: 'DYNAMIC_NOTE_BORDER',
    postmarkColor: 'DYNAMIC_PLAYER',
    btnGradient: 'DYNAMIC_BTN'
  },
  {
    id: 'romance',
    name: 'Soft Romance 🌸',
    stripe1: '#db2777',
    stripe2: '#f472b6',
    cardBg: '#fff5f7',
    stampBg: '#fbcfe8',
    stampBorder: '#f472b6',
    stampText: '#be185d',
    noteBg: '#fdf2f8',
    noteBorder: '#fbcfe8',
    postmarkColor: '#be185d',
    btnGradient: 'linear-gradient(135deg, #db2777, #be185d)'
  },
  {
    id: 'midnight',
    name: 'Midnight 🌌',
    stripe1: '#0f172a',
    stripe2: '#38bdf8',
    cardBg: '#f8fafc',
    stampBg: '#e0f2fe',
    stampBorder: '#38bdf8',
    stampText: '#0284c7',
    noteBg: '#f0f9ff',
    noteBorder: '#bae6fd',
    postmarkColor: '#0369a1',
    btnGradient: 'linear-gradient(135deg, #0f172a, #0284c7)'
  },
  {
    id: 'golden',
    name: 'Golden Hour ✨',
    stripe1: '#b45309',
    stripe2: '#f59e0b',
    cardBg: '#fffbf0',
    stampBg: '#fef3c7',
    stampBorder: '#f59e0b',
    stampText: '#b45309',
    noteBg: '#fffbeb',
    noteBorder: '#fde68a',
    postmarkColor: '#92400e',
    btnGradient: 'linear-gradient(135deg, #d97706, #92400e)'
  },
  {
    id: 'mint',
    name: 'Fresh Mint 🌱',
    stripe1: '#059669',
    stripe2: '#34d399',
    cardBg: '#f0fdf4',
    stampBg: '#d1fae5',
    stampBorder: '#34d399',
    stampText: '#047857',
    noteBg: '#ecfdf5',
    noteBorder: '#a7f3d0',
    postmarkColor: '#047857',
    btnGradient: 'linear-gradient(135deg, #059669, #047857)'
  }
];

// Interactive Mood Stickers / Retro Badges
export const moodStickers = [
  { id: 'love', label: '❤️ Sent with Love', icon: '❤️', text: 'SENT WITH LOVE', bg: '#fee2e2', border: '#f87171', color: '#991b1b' },
  { id: 'fav', label: '⭐ Favorite Track', icon: '⭐', text: 'FAVORITE TRACK', bg: '#fef3c7', border: '#f59e0b', color: '#92400e' },
  { id: 'vibes', label: '🎧 Late Night Vibes', icon: '🎧', text: 'LATE NIGHT VIBES', bg: '#e0e7ff', border: '#818cf8', color: '#3730a3' },
  { id: 'banger', label: '🔥 Absolute Banger', icon: '🔥', text: 'ABSOLUTE BANGER', bg: '#ffedd5', border: '#fb923c', color: '#9a3412' },
  { id: 'chill', label: '☕ Chill Sunday', icon: '☕', text: 'CHILL SUNDAY', bg: '#fef08a', border: '#eab308', color: '#713f12' },
  { id: 'nostalgia', label: '✨ Nostalgic Feels', icon: '✨', text: 'NOSTALGIC FEELS', bg: '#f3e8ff', border: '#c084fc', color: '#6b21a8' },
  { id: 'rain', label: '🌧️ Rainy Day Mood', icon: '🌧️', text: 'RAINY DAY MOOD', bg: '#e0f2fe', border: '#38bdf8', color: '#075985' },
  { id: 'none', label: '🚫 No Stamp', icon: '', text: 'ADD MOOD STAMP', bg: '#f1f5f9', border: '#cbd5e1', color: '#64748b' }
];

export function AudioPostcardModal({ 
  isOpen, 
  onClose, 
  track, 
  playerColor = '#6366f1', 
  accentColor = '#ffffff',
  onToast 
}) {
  const [personalNote, setPersonalNote] = useState("Thought of you when I heard this track ✨");
  const [selectedThemeId, setSelectedThemeId] = useState('default');
  const [selectedStickerId, setSelectedStickerId] = useState('love');
  const [isStickerMenuOpen, setIsStickerMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const cardRef = useRef(null);
  const stickerMenuRef = useRef(null);

  // Close sticker popover on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (stickerMenuRef.current && !stickerMenuRef.current.contains(e.target)) {
        setIsStickerMenuOpen(false);
      }
    };
    if (isStickerMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isStickerMenuOpen]);

  if (!isOpen || !track) return null;

  // Resolve active theme colors
  const activePreset = postcardThemes.find(t => t.id === selectedThemeId) || postcardThemes[0];
  const activeSticker = moodStickers.find(s => s.id === selectedStickerId) || moodStickers[0];
  
  const resolvedStripe1 = activePreset.stripe1 === 'DYNAMIC_PLAYER' ? playerColor : activePreset.stripe1;
  const resolvedStripe2 = activePreset.stripe2 === 'DYNAMIC_ACCENT' ? (accentColor === '#ffffff' ? '#3b82f6' : accentColor) : activePreset.stripe2;
  const resolvedCardBg = activePreset.cardBg;
  const resolvedStampBg = activePreset.stampBg === 'DYNAMIC_STAMP_BG' ? `${playerColor}18` : activePreset.stampBg;
  const resolvedStampBorder = activePreset.stampBorder === 'DYNAMIC_PLAYER' ? playerColor : activePreset.stampBorder;
  const resolvedStampText = activePreset.stampText === 'DYNAMIC_PLAYER' ? playerColor : activePreset.stampText;
  const resolvedNoteBg = activePreset.noteBg === 'DYNAMIC_NOTE_BG' ? `${playerColor}10` : activePreset.noteBg;
  const resolvedNoteBorder = activePreset.noteBorder === 'DYNAMIC_NOTE_BORDER' ? `${playerColor}30` : activePreset.noteBorder;
  const resolvedPostmark = activePreset.postmarkColor === 'DYNAMIC_PLAYER' ? playerColor : activePreset.postmarkColor;
  const resolvedBtn = activePreset.btnGradient === 'DYNAMIC_BTN' ? `linear-gradient(135deg, ${playerColor}, ${playerColor}dd)` : activePreset.btnGradient;

  // Generate shareable URL with encoded postcard parameters
  const generateShareUrl = () => {
    const params = new URLSearchParams();
    params.set('title', track.title || 'Untitled');
    params.set('artist', track.artist || 'Unknown Artist');
    if (track.preview) params.set('preview', track.preview);
    if (track.albumArt) params.set('art', track.albumArt);
    if (track.id) params.set('id', track.id);
    if (personalNote.trim()) params.set('note', personalNote.trim());
    params.set('color', resolvedStripe1);
    params.set('accent', resolvedStripe2);
    params.set('themeId', selectedThemeId);
    if (selectedStickerId && selectedStickerId !== 'none') {
      params.set('badge', selectedStickerId);
    }

    const baseUrl = window.location.origin + window.location.pathname;
    return `${baseUrl}#postcard?${params.toString()}`;
  };

  const handleCopyLink = async () => {
    const link = generateShareUrl();
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      onToast?.({ message: 'Postcard link copied to clipboard! 📋', type: 'success' });
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  const handleDownloadImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 1180;
    const ctx = canvas.getContext('2d');

    // 1. Background Parchment
    ctx.fillStyle = '#f4efe6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Airmail Pattern Border (Top & Bottom)
    const borderThickness = 28;
    const stripeWidth = 44;
    
    // Top border airmail stripes
    for (let x = 0; x < canvas.width; x += stripeWidth * 2) {
      ctx.fillStyle = resolvedStripe1;
      ctx.fillRect(x, 0, stripeWidth, borderThickness);
      ctx.fillStyle = resolvedStripe2;
      ctx.fillRect(x + stripeWidth, 0, stripeWidth, borderThickness);
    }
    
    // Bottom border airmail stripes
    for (let x = 0; x < canvas.width; x += stripeWidth * 2) {
      ctx.fillStyle = resolvedStripe2;
      ctx.fillRect(x, canvas.height - borderThickness, stripeWidth, borderThickness);
      ctx.fillStyle = resolvedStripe1;
      ctx.fillRect(x + stripeWidth, canvas.height - borderThickness, stripeWidth, borderThickness);
    }

    // 3. Card Outer Frame Line
    ctx.strokeStyle = '#d6cebf';
    ctx.lineWidth = 3;
    ctx.strokeRect(50, 50, canvas.width - 100, canvas.height - 100);

    // Inner Card Background
    ctx.fillStyle = resolvedCardBg;
    ctx.fillRect(55, 55, canvas.width - 110, canvas.height - 110);

    // 4. Centered Album Art
    const artSize = 380;
    const artX = (canvas.width - artSize) / 2;
    const artY = 120;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      // Art shadow
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 12;
      ctx.drawImage(img, artX, artY, artSize, artSize);
      ctx.shadowColor = 'transparent';

      // Circular Postmark Stamp Overlay on Art
      ctx.save();
      ctx.strokeStyle = resolvedPostmark;
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(artX + artSize - 30, artY + artSize - 30, 85, 0, Math.PI * 2);
      ctx.stroke();
      
      ctx.font = 'bold 18px monospace';
      ctx.fillStyle = resolvedPostmark;
      ctx.fillText('REWINDLY SOUNDS', artX + artSize - 105, artY + artSize - 35);
      ctx.font = '14px monospace';
      ctx.fillText('AIRMAIL • SEP 1988', artX + artSize - 105, artY + artSize - 10);
      ctx.restore();

      drawContent();
    };

    img.onerror = () => {
      ctx.fillStyle = resolvedStripe1;
      ctx.fillRect(artX, artY, artSize, artSize);
      drawContent();
    };

    if (track.albumArt) {
      img.src = track.albumArt;
    } else {
      img.onerror();
    }

    function drawContent() {
      // Track Title & Artist
      const textX = 100;
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 44px Georgia, serif';
      ctx.fillText(track.title || 'Untitled Track', textX, 570, 520);

      ctx.fillStyle = '#64748b';
      ctx.font = 'italic 28px Georgia, serif';
      ctx.fillText(`by ${track.artist || 'Unknown Artist'}`, textX, 615, 520);

      // Vintage Postage Stamp Top Right
      const stampW = 120;
      const stampH = 140;
      const stampX = canvas.width - 100 - stampW;
      const stampY = 545;

      ctx.fillStyle = resolvedStampBg;
      ctx.fillRect(stampX, stampY, stampW, stampH);
      ctx.strokeStyle = resolvedStampBorder;
      ctx.lineWidth = 3;
      ctx.strokeRect(stampX + 5, stampY + 5, stampW - 10, stampH - 10);

      ctx.font = 'bold 36px sans-serif';
      ctx.fillStyle = resolvedStampText;
      ctx.fillText('🎵', stampX + 38, stampY + 60);
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('25¢ AIRMAIL', stampX + 14, stampY + 105);

      // Render Sticker Badge (if selected)
      let noteYOffset = 0;
      if (activeSticker && activeSticker.id !== 'none') {
        const badgeX = 100;
        const badgeY = 665;
        ctx.save();
        ctx.translate(badgeX, badgeY);
        ctx.rotate(-0.06);

        ctx.fillStyle = activeSticker.bg;
        ctx.strokeStyle = activeSticker.border;
        ctx.lineWidth = 2.5;
        
        const bW = 260;
        const bH = 46;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(0, 0, bW, bH, 23);
        } else {
          ctx.rect(0, 0, bW, bH);
        }
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = activeSticker.color;
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(`${activeSticker.icon} ${activeSticker.text}`, 18, 30);
        ctx.restore();

        noteYOffset = 45;
      }

      // Note Box Header
      ctx.fillStyle = '#92400e';
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText('PERSONAL NOTE:', textX, 715 + noteYOffset);

      // Note Box Background
      const noteX = 100;
      const noteY = 735 + noteYOffset;
      const noteW = canvas.width - 200;
      const noteH = 210;

      ctx.fillStyle = resolvedNoteBg;
      ctx.fillRect(noteX, noteY, noteW, noteH);
      ctx.strokeStyle = resolvedNoteBorder;
      ctx.lineWidth = 2;
      ctx.strokeRect(noteX, noteY, noteW, noteH);

      // Render Note Text
      ctx.fillStyle = '#1e3a8a';
      ctx.font = 'italic 30px Georgia, serif';

      const words = (personalNote || '').split(' ');
      let line = '';
      let lineY = noteY + 55;
      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > noteW - 50 && n > 0) {
          ctx.fillText(line, noteX + 25, lineY);
          line = words[n] + ' ';
          lineY += 45;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, noteX + 25, lineY);

      // Footer Branding
      ctx.fillStyle = '#94a3b8';
      ctx.font = '16px monospace';
      ctx.fillText('POSTCARD BY REWINDLY RETRO MUSIC PLAYER', 100, canvas.height - 70);

      // Trigger Download
      const link = document.createElement('a');
      link.download = `Rewindly_Audio_Postcard_${(track.title || 'song').replace(/\s+/g, '_')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      onToast?.({ message: 'Downloaded Audio Postcard image! 🖼️', type: 'success' });
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg bg-[#f4efe6] rounded-2xl shadow-2xl overflow-hidden border-2 border-amber-900/20 text-slate-800 relative flex flex-col my-auto"
        >
          {/* Header Controls Bar */}
          <div className="bg-[#eee8dc] px-5 py-3 border-b border-amber-900/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">📮</span>
              <h3 className="font-bold text-amber-950 text-base tracking-wide">Audio Postcard</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-amber-900/10 text-amber-900 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Color Theme Selector Pills (Clean Hidden Scrollbar) */}
          <div className="px-5 py-3 flex items-center gap-2 overflow-x-auto border-b border-amber-900/10 bg-[#f9f6f0] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <span className="text-[10px] font-bold text-amber-900/60 uppercase tracking-wider shrink-0">Color Theme:</span>
            {postcardThemes.map((t) => {
              const isSelected = selectedThemeId === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setSelectedThemeId(t.id)}
                  className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 ${
                    isSelected 
                      ? 'bg-amber-900 text-amber-50 shadow-sm font-bold scale-105' 
                      : 'bg-amber-200/50 hover:bg-amber-200 text-amber-950 border border-amber-900/10'
                  }`}
                >
                  {t.name}
                </button>
              );
            })}
          </div>

          {/* Postcard Main Body Card */}
          <div className="p-5 sm:p-6 space-y-4">
            <div 
              ref={cardRef}
              className="border-2 border-[#e2d9cc] rounded-xl p-5 sm:p-6 shadow-inner relative flex flex-col space-y-4"
              style={{ backgroundColor: resolvedCardBg }}
            >
              {/* Airmail top/bottom edge stripe accent */}
              <div 
                className="absolute top-0 left-0 right-0 h-2.5 rounded-t-lg"
                style={{
                  background: `repeating-linear-gradient(45deg, ${resolvedStripe1} 0 12px, #ffffff 12px 24px, ${resolvedStripe2} 24px 36px, #ffffff 36px 48px)`
                }}
              />
              <div 
                className="absolute bottom-0 left-0 right-0 h-2.5 rounded-b-lg"
                style={{
                  background: `repeating-linear-gradient(45deg, ${resolvedStripe2} 0 12px, #ffffff 12px 24px, ${resolvedStripe1} 24px 36px, #ffffff 36px 48px)`
                }}
              />

              {/* 1. Album Art with Overlapping Circular Postmark */}
              <div className="flex justify-center pt-2">
                <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-xl overflow-hidden shadow-xl border border-black/10 bg-slate-800 relative group">
                  {track.albumArt ? (
                    <img 
                      src={track.albumArt} 
                      alt={track.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div 
                      className="w-full h-full flex items-center justify-center text-white font-bold text-lg"
                      style={{ background: resolvedStripe1 }}
                    >
                      🎵 {track.title}
                    </div>
                  )}

                  {/* Circular Red Postmark Stamp Overlay */}
                  <div 
                    className="absolute -bottom-3 -right-3 w-24 h-24 rounded-full border-2 flex flex-col items-center justify-center text-[9px] font-mono rotate-[-12deg] bg-white/30 backdrop-blur-[1px] pointer-events-none select-none shadow-sm"
                    style={{ borderColor: resolvedPostmark, color: resolvedPostmark }}
                  >
                    <span className="font-bold">REWINDLY</span>
                    <span className="text-[7px] tracking-tight">AIRMAIL SERVICE</span>
                    <span className="font-bold mt-0.5">SEP 1988</span>
                  </div>
                </div>
              </div>

              {/* 2. Details Row: Track Title/Artist on Left + Vintage Postage Stamp on Right */}
              <div className="flex items-start justify-between gap-4 pt-1">
                <div className="space-y-0.5 min-w-0 flex-1">
                  <h4 className="text-lg sm:text-xl font-bold font-serif text-slate-900 leading-snug truncate">
                    {track.title}
                  </h4>
                  <p className="text-xs font-serif italic text-slate-600 truncate">
                    by {track.artist}
                  </p>
                </div>

                {/* Postage Stamp Top Right */}
                <div 
                  className="w-16 h-20 border-2 border-dashed rounded-md flex flex-col items-center justify-center shadow-sm shrink-0 pointer-events-none"
                  style={{
                    backgroundColor: resolvedStampBg,
                    borderColor: resolvedStampBorder,
                    color: resolvedStampText
                  }}
                >
                  <span className="text-2xl">🎵</span>
                  <span className="text-[9px] font-bold mt-1 tracking-tighter">25¢ AIRMAIL</span>
                </div>
              </div>

              {/* 3. Interactive Tappable Mood Badge on the Postcard */}
              <div className="relative inline-block self-start" ref={stickerMenuRef}>
                <button
                  onClick={() => setIsStickerMenuOpen(!isStickerMenuOpen)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide shadow-md border hover:scale-105 active:scale-95 transition-all select-none cursor-pointer rotate-[-4deg] group"
                  style={{
                    backgroundColor: activeSticker.bg,
                    borderColor: activeSticker.border,
                    color: activeSticker.color
                  }}
                  title="Click to change Mood Stamp"
                >
                  <span className="text-sm">{activeSticker.icon || '🏷️'}</span>
                  <span className="font-mono text-[10px] uppercase tracking-wider">
                    {activeSticker.text}
                  </span>
                  <span className="text-[10px] opacity-60 group-hover:opacity-100 transition-opacity ml-1">✏️</span>
                </button>

                {/* Interactive Popover Dropdown Menu */}
                <AnimatePresence>
                  {isStickerMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      className="absolute left-0 top-full mt-2 z-40 bg-[#faf7f2] border-2 border-amber-900/20 rounded-xl p-2 shadow-2xl w-60 space-y-1 backdrop-blur-md"
                    >
                      <div className="text-[9px] font-bold text-amber-900/70 uppercase tracking-wider px-2 py-1 border-b border-amber-900/10 flex items-center justify-between">
                        <span>Select Mood Stamp:</span>
                        <span className="text-[8px] text-amber-900/50">Click to apply</span>
                      </div>
                      <div className="max-h-52 overflow-y-auto space-y-0.5 pr-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                        {moodStickers.map((s) => (
                          <button
                            key={s.id}
                            onClick={() => {
                              setSelectedStickerId(s.id);
                              setIsStickerMenuOpen(false);
                            }}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-all ${
                              selectedStickerId === s.id 
                                ? 'bg-amber-900 text-amber-50 font-bold shadow-sm' 
                                : 'hover:bg-amber-900/10 text-slate-800'
                            }`}
                          >
                            <span className="flex items-center gap-1.5">
                              <span>{s.icon || '🏷️'}</span>
                              <span>{s.label}</span>
                            </span>
                            {selectedStickerId === s.id && <span className="text-xs">✓</span>}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 4. Editable Personal Note Section */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-amber-900/70 uppercase tracking-wider block">
                  Personal Note (Click to edit):
                </label>
                <div 
                  className="rounded-lg p-3 border shadow-inner transition-all"
                  style={{ backgroundColor: resolvedNoteBg, borderColor: resolvedNoteBorder }}
                >
                  <textarea
                    value={personalNote}
                    onChange={(e) => setPersonalNote(e.target.value)}
                    placeholder="Write a personal note..."
                    rows={2}
                    maxLength={140}
                    className="w-full bg-transparent text-sm font-serif italic text-blue-950 placeholder-slate-400 focus:outline-none resize-none"
                  />
                  <div className="text-[9px] text-slate-400 text-right">{personalNote.length}/140 chars</div>
                </div>
              </div>
            </div>

            {/* Action Bar (Download Pill Button + Share Link Button) */}
            <div className="flex flex-col space-y-2.5 pt-1">
              <button
                onClick={handleDownloadImage}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-amber-950 bg-[#fde047] hover:bg-[#facc15] border border-amber-300 flex items-center justify-center gap-2 transition-all shadow-sm active:scale-95"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download Image
              </button>

              <button
                onClick={handleCopyLink}
                className="w-full py-3 px-6 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 transition-all shadow-md active:scale-95"
                style={{
                  background: resolvedBtn,
                  boxShadow: `0 4px 14px ${resolvedStripe1}40`
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 100-2.684 3 3 0 000 2.684zm0 9a3 3 0 100-2.684 3 3 0 000 2.684z" />
                </svg>
                {copied ? 'Link Copied! 📋' : 'Share Postcard Link 📮'}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
