'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface LyricLine {
  time: number;
  label: string;
  text: string;
  chord: number[];
}

interface DemoTrack {
  id: string;
  title: string;
  artist: string;
  region: string;
  duration: number;
  lyrics: readonly LyricLine[];
}

interface StageMood {
  id: 'aurora' | 'midnight' | 'amber';
  label: string;
  glow: string;
  accentText: string;
}

const STAGE_MOODS: readonly StageMood[] = [
  {
    id: 'aurora',
    label: 'Auto Mood',
    glow: 'radial-gradient(120% 85% at 50% -12%, rgba(45, 140, 102, 0.72) 0%, rgba(22, 74, 57, 0.34) 44%, rgba(11, 13, 12, 0) 78%)',
    accentText: 'text-[#adfa1d]',
  },
  {
    id: 'midnight',
    label: 'Midnight',
    glow: 'radial-gradient(120% 85% at 50% -12%, rgba(56, 102, 168, 0.72) 0%, rgba(26, 48, 84, 0.34) 44%, rgba(11, 13, 12, 0) 78%)',
    accentText: 'text-sky-300',
  },
  {
    id: 'amber',
    label: 'Amber Dusk',
    glow: 'radial-gradient(120% 85% at 50% -12%, rgba(168, 102, 48, 0.68) 0%, rgba(84, 48, 22, 0.32) 44%, rgba(11, 13, 12, 0) 78%)',
    accentText: 'text-amber-300',
  },
];

const DEMO_TRACKS: readonly DemoTrack[] = [
  {
    id: 'midnight-deploy',
    title: 'Midnight Deploy',
    artist: 'Z Music Synth',
    region: 'ID · Demo',
    duration: 24,
    lyrics: [
      {
        time: 0,
        label: '00:00',
        text: 'every song holds a line that stays longer than the rest.',
        chord: [174.61, 220.0, 261.63, 329.63], // Fmaj7
      },
      {
        time: 4,
        label: '00:04',
        text: 'quiet screen at midnight, green lights across the room.',
        chord: [164.81, 196.0, 246.94, 293.66], // Em7
      },
      {
        time: 8,
        label: '00:08',
        text: 'soft chords drifting slow while the city falls asleep.',
        chord: [146.83, 174.61, 220.0, 261.63], // Dm7
      },
      {
        time: 12,
        label: '00:12',
        text: 'timed words locking in on every quiet second.',
        chord: [130.81, 164.81, 196.0, 246.94], // Cmaj7
      },
      {
        time: 16,
        label: '00:16',
        text: 'aurora fading gently through the glass tonight.',
        chord: [174.61, 220.0, 261.63, 329.63], // Fmaj7
      },
      {
        time: 20,
        label: '00:20',
        text: 'one more chorus before the morning takes the stage.',
        chord: [130.81, 164.81, 196.0, 246.94], // Cmaj7
      },
    ],
  },
  {
    id: 'bandung-rain',
    title: 'After Rain in Bandung',
    artist: 'Listening Room',
    region: 'SG · Demo',
    duration: 24,
    lyrics: [
      {
        time: 0,
        label: '00:00',
        text: 'streetlights turning silver on the wet asphalt road.',
        chord: [146.83, 174.61, 220.0, 261.63], // Dm7
      },
      {
        time: 4,
        label: '00:04',
        text: 'warm coffee by the window, headphones on the desk.',
        chord: [196.0, 246.94, 293.66, 349.23], // G7
      },
      {
        time: 8,
        label: '00:08',
        text: 'every verse arrives right before the thunder clears.',
        chord: [130.81, 164.81, 196.0, 246.94], // Cmaj7
      },
      {
        time: 12,
        label: '00:12',
        text: 'low hum in the stereo keeping pace with the rain.',
        chord: [220.0, 261.63, 329.63, 392.0], // Am7
      },
      {
        time: 16,
        label: '00:16',
        text: 'holding onto melodies that outlast the storm.',
        chord: [174.61, 220.0, 261.63, 329.63], // Fmaj7
      },
      {
        time: 20,
        label: '00:20',
        text: 'calm skies opening when the final chord rings out.',
        chord: [130.81, 164.81, 196.0, 246.94], // Cmaj7
      },
    ],
  },
  {
    id: 'edge-lullaby',
    title: 'Edge Cache Lullaby',
    artist: 'Open Stage',
    region: 'JP · Demo',
    duration: 24,
    lyrics: [
      {
        time: 0,
        label: '00:00',
        text: 'signals crossing oceans in nineteen milliseconds flat.',
        chord: [164.81, 196.0, 246.94, 293.66], // Em7
      },
      {
        time: 4,
        label: '00:04',
        text: 'no stutter in the rhythm, no static in the stream.',
        chord: [220.0, 261.63, 329.63, 392.0], // Am7
      },
      {
        time: 8,
        label: '00:08',
        text: 'search any quiet track and let the lyrics lead.',
        chord: [146.83, 174.61, 220.0, 261.63], // Dm7
      },
      {
        time: 12,
        label: '00:12',
        text: 'clean type glowing bright against the midnight dark.',
        chord: [196.0, 246.94, 293.66, 349.23], // G7
      },
      {
        time: 16,
        label: '00:16',
        text: 'built for late-night focus and songs you replay twice.',
        chord: [174.61, 220.0, 261.63, 329.63], // Fmaj7
      },
      {
        time: 20,
        label: '00:20',
        text: 'press play again whenever you need a quiet room.',
        chord: [130.81, 164.81, 196.0, 246.94], // Cmaj7
      },
    ],
  },
];

function formatTime(seconds: number, duration: number): string {
  const clamped = Math.max(0, Math.min(duration, Math.floor(seconds)));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getActiveLyricIndex(lyrics: readonly LyricLine[], timeSec: number): number {
  let active = 0;
  for (let i = 0; i < lyrics.length; i += 1) {
    if (timeSec >= lyrics[i].time) {
      active = i;
    } else {
      break;
    }
  }
  return active;
}

export function ZMusicWidget() {
  const [trackIdx, setTrackIdx] = useState(0);
  const [moodIdx, setMoodIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCharts, setShowCharts] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const lastChordIdxRef = useRef<number>(-1);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const activeTrack = DEMO_TRACKS[trackIdx] ?? DEMO_TRACKS[0];
  const activeMood = STAGE_MOODS[moodIdx] ?? STAGE_MOODS[0];
  const activeLyricIdx = getActiveLyricIndex(activeTrack.lyrics, currentTime);
  const activeLyric = activeTrack.lyrics[activeLyricIdx] ?? activeTrack.lyrics[0];
  const nextLyric = activeTrack.lyrics[activeLyricIdx + 1];

  const filteredTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return DEMO_TRACKS;
    return DEMO_TRACKS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.region.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const showTrackDrawer = showCharts || searchQuery.trim().length > 0;

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!audioCtxRef.current) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = isMuted ? 0 : 0.14;
      master.connect(ctx.destination);
      audioCtxRef.current = ctx;
      masterGainRef.current = master;
    }

    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }

    return audioCtxRef.current;
  }, [isMuted]);

  const playChord = useCallback(
    (frequencies: number[]) => {
      if (isMuted) return;
      const ctx = ensureAudioContext();
      const master = masterGainRef.current;
      if (!ctx || !master) return;

      const now = ctx.currentTime;
      frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        const peak = idx === 0 ? 0.34 : 0.16;
        const startOffset = idx * 0.04;
        env.gain.setValueAtTime(0.0001, now + startOffset);
        env.gain.linearRampToValueAtTime(peak, now + startOffset + 0.25);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 3.85);

        osc.connect(env);
        env.connect(master);
        osc.start(now + startOffset);
        osc.stop(now + 3.9);
      });
    },
    [ensureAudioContext, isMuted]
  );

  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(
        isMuted ? 0 : 0.14,
        audioCtxRef.current.currentTime,
        0.04
      );
    }
  }, [isMuted]);

  useEffect(() => {
    if (!isPlaying) {
      lastChordIdxRef.current = -1;
      return;
    }

    const chordIdx = Math.min(
      activeTrack.lyrics.length - 1,
      Math.max(0, Math.floor(currentTime / 4))
    );

    if (chordIdx !== lastChordIdxRef.current) {
      lastChordIdxRef.current = chordIdx;
      playChord(activeTrack.lyrics[chordIdx].chord);
    }
  }, [isPlaying, currentTime, activeTrack, playChord]);

  useEffect(() => {
    if (!isPlaying) return;

    let rafId = 0;
    let lastTick = performance.now();

    const step = (now: number) => {
      const deltaSec = (now - lastTick) / 1000;
      lastTick = now;

      setCurrentTime((prev) => {
        const next = prev + deltaSec;
        if (next >= activeTrack.duration) {
          setIsPlaying(false);
          return activeTrack.duration;
        }
        return next;
      });

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, activeTrack.duration]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
        masterGainRef.current = null;
      }
    };
  }, []);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    ensureAudioContext();
    if (currentTime >= activeTrack.duration) {
      setCurrentTime(0);
    }
    setHasStarted(true);
    lastChordIdxRef.current = -1;
    setIsPlaying(true);
  };

  const handleSelectTrack = (idx: number) => {
    ensureAudioContext();
    setTrackIdx(idx);
    setCurrentTime(0);
    setHasStarted(true);
    setSearchQuery('');
    setShowCharts(false);
    lastChordIdxRef.current = -1;
    setIsPlaying(true);
  };

  const handleRestart = () => {
    setCurrentTime(0);
    lastChordIdxRef.current = -1;
    if (isPlaying) {
      playChord(activeTrack.lyrics[0].chord);
    }
  };

  const handleSeek = (nextTime: number) => {
    const clamped = Math.max(0, Math.min(activeTrack.duration, nextTime));
    setCurrentTime(clamped);
    setHasStarted(true);
    lastChordIdxRef.current = -1;
  };

  const handleCycleMood = () => {
    setMoodIdx((prev) => (prev + 1) % STAGE_MOODS.length);
  };

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-5 md:col-span-2">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-normal text-[var(--p-muted)]">
            Z Music · Listening Room
          </span>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-normal text-emerald-700 dark:border-[#adfa1d]/30 dark:bg-[#adfa1d]/10 dark:text-[#adfa1d]">
            LRCLIB · WEB AUDIO
          </span>
        </div>

        {/* Z Music Listening Room Stage */}
        <div className="relative mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#0b0d0c] px-5 py-6 text-white sm:px-8 sm:py-8">
          {/* Atmospheric Aurora Top Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{ backgroundImage: activeMood.glow }}
          />

          <div className="relative z-10 flex flex-col">
            {/* Stage Top Bar (controls only — avoids duplicating outer card title) */}
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-pressed={isPlaying}
                className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[11px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-h-[36px] sm:py-1 ${
                  isPlaying
                    ? 'border-white/40 bg-white/15 text-white'
                    : 'border-white/15 bg-white/[0.04] text-white/75 hover:border-white/30 hover:text-white'
                }`}
              >
                {isPlaying ? (
                  <Pause className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Play className="h-3 w-3" aria-hidden="true" />
                )}
                <span>Auto Preview</span>
              </button>

              <button
                type="button"
                onClick={handleCycleMood}
                aria-label={`Change stage mood, current: ${activeMood.label}`}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/[0.06] px-3.5 py-1.5 font-mono text-[11px] text-white/90 transition-colors hover:border-white/45 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-h-[36px] sm:py-1"
              >
                <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                <span>{activeMood.label}</span>
              </button>
            </div>

            {/* Center Stage: Large Synchronized Lyric Display */}
            <div className="mx-auto mt-8 flex min-h-[136px] max-w-2xl flex-col items-center justify-center text-center sm:mt-10">
              {hasStarted && (
                <div className="mb-2.5 inline-flex items-center gap-2 font-mono text-[11px] text-white/65">
                  <span className={activeMood.accentText}>[{activeLyric.label}]</span>
                  <span>
                    {activeTrack.title} · {activeTrack.artist}
                  </span>
                </div>
              )}

              <p
                aria-live="polite"
                className="text-[clamp(22px,3.2vw,36px)] font-semibold leading-[1.16] tracking-[-0.03em] text-white transition-all duration-300"
              >
                {hasStarted
                  ? activeLyric.text
                  : 'every song holds a line that stays longer than the rest.'}
              </p>

              <p className="mt-3 text-[13.5px] leading-[1.5] text-white/55">
                {hasStarted
                  ? nextLyric
                    ? `next: ${nextLyric.text}`
                    : 'end of preview · press play or pick another track below.'
                  : 'search any track and listen in full with timed lyrics.'}
              </p>
            </div>

            {/* Interactive Search Pill */}
            <div className="mx-auto mt-6 w-full max-w-md">
              <div className="relative flex items-center rounded-full border border-white/15 bg-black/40 px-4 py-1 transition-colors focus-within:border-white/35">
                <Search className="h-4 w-4 shrink-0 text-white/50" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  id="zmusic-track-search"
                  name="zmusicTrackSearch"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setShowCharts(true)}
                  placeholder="Search tracks..."
                  aria-label="Search demo tracks"
                  className="min-h-[44px] w-full bg-transparent px-3 text-[13.5px] text-white placeholder:text-white/50 focus:outline-none"
                />
                <kbd className="hidden shrink-0 rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-white/55 sm:inline-flex">
                  ⌘K
                </kbd>
              </div>

              {/* Inline Track Picker Drawer */}
              {showTrackDrawer && (
                <div className="mt-2.5 overflow-hidden rounded-xl border border-white/12 bg-[#121514]/95 p-1.5">
                  {filteredTracks.length === 0 ? (
                    <p className="px-3 py-2.5 text-center font-mono text-[11.5px] text-white/55">
                      No matching demo track. Try &quot;Midnight&quot;, &quot;Bandung&quot;, or &quot;Edge&quot;.
                    </p>
                  ) : (
                    filteredTracks.map((track) => {
                      const idx = DEMO_TRACKS.findIndex((t) => t.id === track.id);
                      const isCurrent = idx === trackIdx && hasStarted;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          onClick={() => handleSelectTrack(idx)}
                          className={`flex w-full min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:min-h-0 ${
                            isCurrent
                              ? 'bg-white/12 text-white'
                              : 'text-white/80 hover:bg-white/[0.07] hover:text-white'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="truncate text-[13px] font-medium">
                              {track.title}
                            </div>
                            <div className="truncate font-mono text-[10.5px] text-white/50">
                              {track.artist}
                            </div>
                          </div>
                          <span
                            className={`shrink-0 font-mono text-[10.5px] ${
                              isCurrent ? activeMood.accentText : 'text-white/50'
                            }`}
                          >
                            {isCurrent && isPlaying ? 'Playing' : track.region}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Bottom Action Links */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[12px]">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 text-white transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-h-[32px]"
              >
                {isPlaying ? (
                  <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                )}
                <span>{isPlaying ? 'Pause' : 'Play something'}</span>
              </button>

              <span aria-hidden="true" className="text-white/25">
                ·
              </span>

              <button
                type="button"
                onClick={() => setShowCharts((prev) => !prev)}
                aria-expanded={showCharts}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 text-white/65 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-h-[32px]"
              >
                <span>Browse charts</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Slim Scrubber & Utility Bar (stacked cleanly on mobile so slider is full-width) */}
            <div className="mx-auto mt-5 flex w-full max-w-xl flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center">
              <div className="flex w-full items-center gap-3">
                <span className="w-10 shrink-0 font-mono text-[10.5px] tabular-nums text-white/55">
                  {formatTime(currentTime, activeTrack.duration)}
                </span>
                <input
                  id="zmusic-seek-slider"
                  name="zmusicSeekPosition"
                  type="range"
                  min={0}
                  max={activeTrack.duration}
                  step={0.1}
                  value={currentTime}
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  aria-label="Seek track position"
                  className="min-h-[44px] w-full flex-1 cursor-pointer appearance-none bg-transparent accent-[#adfa1d] [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-white/20 [&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-h-[24px]"
                />
                <span className="w-10 shrink-0 text-right font-mono text-[10.5px] tabular-nums text-white/55">
                  {formatTime(activeTrack.duration, activeTrack.duration)}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 sm:shrink-0">
                <button
                  type="button"
                  onClick={handleRestart}
                  aria-label="Restart track"
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white/65 transition-colors hover:border-white/35 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:min-h-[36px] sm:min-w-[36px]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                  aria-pressed={isMuted}
                  className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 text-white/65 transition-colors hover:border-white/35 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:min-h-[36px] sm:min-w-[36px]"
                >
                  {isMuted ? (
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-[13.5px] leading-[1.55] text-[var(--p-muted)]">
        Interactive Z Music listening room preview with real-time synchronized lyrics, mood lighting, track search, and Web Audio playback.
      </p>
    </div>
  );
}
