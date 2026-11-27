import React, { useEffect, useRef, forwardRef } from 'react';

export const AudioPlayer = forwardRef(({ 
  currentTrack, 
  isPlaying, 
  onPlayingChange, 
  onTrackEnded,
  volume = 0.5,
  playerTheme = 'cassette',
  vintageFilterEnabled = true
}, ref) => {
  
  const onTrackEndedRef = useRef(onTrackEnded);
  useEffect(() => {
    onTrackEndedRef.current = onTrackEnded;
  }, [onTrackEnded]);
  
  const audioCtxRef = useRef(null);
  const sourceRef = useRef(null);
  
  // Audio Nodes
  const delayNodeRef = useRef(null);
  const wowOscRef = useRef(null);
  const wowGainRef = useRef(null);
  const flutterOscRef = useRef(null);
  const flutterGainRef = useRef(null);
  const filterNodeRef = useRef(null);
  
  // Noise Sources
  const crackleSourceRef = useRef(null);
  const crackleGainRef = useRef(null);
  const hissSourceRef = useRef(null);
  const hissGainRef = useRef(null);

  // Helper: Create a buffer filled with white noise and random high-amplitude pops (vinyl style)
  const createCrackleBuffer = (ctx) => {
    const sampleRate = ctx.sampleRate;
    const bufferSize = sampleRate * 3.5; // 3.5 second loop
    const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      // Extremely low background dust crackle
      let noise = (Math.random() * 2 - 1) * 0.0035;
      
      // Random sharp pop trigger
      if (Math.random() < 0.000075) {
        const popLen = Math.floor(Math.random() * 70) + 15;
        const polarity = Math.random() > 0.5 ? 1 : -1;
        const amplitude = Math.random() * 0.45 + 0.15;
        for (let j = 0; j < popLen && (i + j) < bufferSize; j++) {
          // Exponential decay shape for the pop sound
          data[i + j] += polarity * (1 - j / popLen) * amplitude * (Math.random() * 0.3 + 0.85);
        }
        i += popLen;
      } else {
        data[i] = noise;
      }
    }
    return buffer;
  };

  // Helper: Create a low-passed pinkish warm tape hiss buffer
  const createHissBuffer = (ctx) => {
    const sampleRate = ctx.sampleRate;
    const bufferSize = sampleRate * 2.0; // 2.0 second loop
    const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);
    
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Simple 1st-order low-pass recursive filter
      data[i] = (lastOut * 0.91 + white * 0.09) * 0.06;
      lastOut = data[i];
    }
    return buffer;
  };

  // Initialize Web Audio graph (must occur on user-interaction)
  const initWebAudio = () => {
    if (audioCtxRef.current) return;
    
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    
    const ctx = new AudioContextClass();
    audioCtxRef.current = ctx;
    
    const audioEl = ref.current;
    if (!audioEl) return;
    
    try {
      // 1. Create Media Element Source Node
      const source = ctx.createMediaElementSource(audioEl);
      sourceRef.current = source;
      
      // 2. Create Delay Node for Wow & Flutter Pitch Warp
      const delayNode = ctx.createDelay(1.0);
      delayNode.delayTime.value = 0.05; // 50ms baseline delay
      delayNodeRef.current = delayNode;
      
      // Wow (Low-frequency wobble LFO)
      const wowOsc = ctx.createOscillator();
      wowOsc.frequency.value = 0.75; // ~0.75 Hz wow
      const wowGain = ctx.createGain();
      wowGain.gain.value = 0; // Starts silent
      wowOsc.connect(wowGain);
      wowGain.connect(delayNode.delayTime);
      wowOsc.start();
      wowOscRef.current = wowOsc;
      wowGainRef.current = wowGain;
      
      // Flutter (Higher frequency motor rattle LFO)
      const flutterOsc = ctx.createOscillator();
      flutterOsc.frequency.value = 6.2; // ~6.2 Hz flutter
      const flutterGain = ctx.createGain();
      flutterGain.gain.value = 0; // Starts silent
      flutterOsc.connect(flutterGain);
      flutterGain.connect(delayNode.delayTime);
      flutterOsc.start();
      flutterOscRef.current = flutterOsc;
      flutterGainRef.current = flutterGain;
      
      // 3. Create BiquadFilterEQ node for sound signature shaping
      const filterNode = ctx.createBiquadFilter();
      filterNode.type = 'allpass'; // default flat filter
      filterNodeRef.current = filterNode;
      
      // 4. Create Vinyl Crackle loop node
      const crackleGain = ctx.createGain();
      crackleGain.gain.value = 0;
      crackleGainRef.current = crackleGain;
      
      const crackleBuffer = createCrackleBuffer(ctx);
      const crackleSource = ctx.createBufferSource();
      crackleSource.buffer = crackleBuffer;
      crackleSource.loop = true;
      crackleSource.connect(crackleGain);
      crackleGain.connect(ctx.destination);
      crackleSource.start();
      crackleSourceRef.current = crackleSource;
      
      // 5. Create Tape Hiss loop node
      const hissGain = ctx.createGain();
      hissGain.gain.value = 0;
      hissGainRef.current = hissGain;
      
      const hissBuffer = createHissBuffer(ctx);
      const hissSource = ctx.createBufferSource();
      hissSource.buffer = hissBuffer;
      hissSource.loop = true;
      hissSource.connect(hissGain);
      hissGain.connect(ctx.destination);
      hissSource.start();
      hissSourceRef.current = hissSource;
      
      // 6. Connect DSP Chain: Source -> Pitch Warp -> EQ shape -> Output
      source.connect(delayNode);
      delayNode.connect(filterNode);
      filterNode.connect(ctx.destination);
      
    } catch (e) {
      console.error("Web Audio Graph initialization failed:", e);
    }
  };

  // Set audio source and reset position when the track changes
  useEffect(() => {
    if (currentTrack?.preview) {
      ref.current.src = currentTrack.preview;
      ref.current.currentTime = 0; // Reset position for new track
      ref.current.volume = volume;
      ref.current.loop = false;
      
      if (isPlaying) {
        initWebAudio();
        ref.current.play().catch(error => {
          console.error('Audio playback failed:', error);
          onPlayingChange?.(false);
        });
      } else {
        ref.current.pause();
      }
    }
  }, [currentTrack]);

  // Handle Play/Pause triggers and lazy AudioContext initialization
  useEffect(() => {
    if (!ref.current) return;
    if (!currentTrack?.preview) return;
    
    if (isPlaying) {
      initWebAudio();
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      ref.current.play().catch(error => {
        console.error('Audio playback failed:', error);
        onPlayingChange?.(false);
      });
    } else {
      ref.current.pause();
    }
  }, [isPlaying]);

  // Web Audio DSP parameter updates based on active theme and toggles
  useEffect(() => {
    if (!audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    const now = ctx.currentTime;
    
    if (isPlaying && ctx.state === 'suspended') {
      ctx.resume();
    }
    
    // Default DSP targets (clean high-fidelity)
    let targetWow = 0;
    let targetFlutter = 0;
    let targetCrackle = 0;
    let targetHiss = 0;
    let filterType = 'allpass';
    let filterFreq = 1000;
    let filterQ = 1.0;
    let filterGainVal = 0;
    
    if (vintageFilterEnabled && isPlaying) {
      switch (playerTheme) {
        case 'vinyl':
          targetWow = 0.0016; // 1.6ms slow speed warp
          targetFlutter = 0.0004; // 0.4ms flutter wobble
          targetCrackle = 0.055; // Vinyl clicks and pops volume
          targetHiss = 0.006; // Soft dust crackle background
          filterType = 'peaking';
          filterFreq = 85; // Slight low-end bass bump
          filterQ = 0.75;
          filterGainVal = 2.0; 
          break;
        case 'walkman':
        case 'cassette':
          targetWow = 0.0009; // Warm tape tape wow
          targetFlutter = 0.00035; // Tape motor rumble flutter
          targetCrackle = 0;
          targetHiss = 0.024; // High frequency tape hiss
          filterType = 'peaking';
          filterFreq = 110; // Warm bass response
          filterQ = 0.8;
          filterGainVal = 2.8;
          break;
        case 'speaker':
          targetWow = 0;
          targetFlutter = 0;
          targetCrackle = 0;
          targetHiss = 0.0025; // Soft amp noise hiss
          filterType = 'peaking';
          filterFreq = 70; // Sub-bass punch boost
          filterQ = 1.1;
          filterGainVal = 4.2; // Extra heavy bass bump
          break;
        default:
          break;
      }
    }
    
    // Scale crackle and hiss volume by the user volume settings
    const finalCrackle = targetCrackle * volume;
    const finalHiss = targetHiss * volume;
    
    // Smoothly apply transitions to avoid pops/clicks
    if (wowGainRef.current) {
      wowGainRef.current.gain.setTargetAtTime(targetWow, now, 0.1);
    }
    if (flutterGainRef.current) {
      flutterGainRef.current.gain.setTargetAtTime(targetFlutter, now, 0.1);
    }
    if (crackleGainRef.current) {
      crackleGainRef.current.gain.setTargetAtTime(finalCrackle, now, 0.15);
    }
    if (hissGainRef.current) {
      hissGainRef.current.gain.setTargetAtTime(finalHiss, now, 0.15);
    }
    if (filterNodeRef.current) {
      filterNodeRef.current.type = filterType;
      filterNodeRef.current.frequency.setTargetAtTime(filterFreq, now, 0.1);
      filterNodeRef.current.Q.setTargetAtTime(filterQ, now, 0.1);
      filterNodeRef.current.gain.setTargetAtTime(filterGainVal, now, 0.1);
    }
    
  }, [playerTheme, vintageFilterEnabled, volume, isPlaying]);

  // Clean up Web Audio resources on unmount
  useEffect(() => {
    const handleEnded = () => {
      onPlayingChange?.(false);
      onTrackEndedRef.current?.();
    };

    const handlePlay = () => {
      onPlayingChange?.(true);
    };

    const handlePause = () => {
      onPlayingChange?.(false);
    };

    if (ref.current) {
      ref.current.addEventListener('ended', handleEnded);
      ref.current.addEventListener('play', handlePlay);
      ref.current.addEventListener('pause', handlePause);
    }

    return () => {
      if (ref.current) {
        ref.current.removeEventListener('ended', handleEnded);
        ref.current.removeEventListener('play', handlePlay);
        ref.current.removeEventListener('pause', handlePause);
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(err => console.error("Error closing AudioContext:", err));
      }
    };
  }, []);

  return (
    <audio ref={ref} preload="auto" crossOrigin="anonymous" />
  );
});

AudioPlayer.displayName = 'AudioPlayer';
