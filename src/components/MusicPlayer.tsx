import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Track } from '../types';
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Volume2, 
  Music,
  Waves
} from 'lucide-react';

interface MusicPlayerProps {
  tracks: Track[];
  onTrackChange: (index: number) => void;
  currentTrackIndex: number;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({ 
  tracks, 
  onTrackChange, 
  currentTrackIndex 
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = tracks[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    const nextIndex = (currentTrackIndex + 1) % tracks.length;
    onTrackChange(nextIndex);
  };

  const prevTrack = () => {
    const prevIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
    onTrackChange(prevIndex);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  return (
    <div className="w-full flex flex-col gap-6">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={nextTrack}
      />
      
      {/* Spectrum Visualizer Box */}
      <div className="neon-border bg-black/40 p-5 rounded-sm flex flex-col h-48">
        <h2 className="text-[10px] text-cyan-400 uppercase font-bold mb-4 border-b border-cyan-400/20 pb-2 tracking-widest">Acoustic Spectrum</h2>
        <div className="flex-1 flex items-center justify-center gap-1.5 h-full">
          {[0.2, 0.4, 0.7, 0.9, 0.6, 0.3, 0.5, 0.8, 0.4].map((h, i) => (
            <motion.div
              key={i}
              animate={{ 
                height: isPlaying ? [`${h*60}%`, `${h*100}%`, `${h*60}%`] : '10%'
              }}
              transition={{ 
                duration: 0.4 + (i * 0.05), 
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="w-2 rounded-t-sm"
              style={{ 
                backgroundColor: i > 3 && i < 6 ? '#ff00ea' : '#00f3ff',
                boxShadow: `0 0 10px ${i > 3 && i < 6 ? '#ff00ea' : '#00f3ff'}33`
              }}
            />
          ))}
        </div>
      </div>

      {/* Playlist Box */}
      <div className="flex-1 neon-border bg-black/40 p-5 rounded-sm flex flex-col">
        <h2 className="text-[10px] text-cyan-400 uppercase font-bold mb-5 border-b border-cyan-400/20 pb-2 tracking-widest">Neural Streams</h2>
        <div className="space-y-6">
          {tracks.map((track, i) => (
            <button 
              key={track.id}
              onClick={() => onTrackChange(i)}
              className={`w-full text-left group flex flex-col gap-1 transition-all ${i === currentTrackIndex ? 'opacity-100' : 'opacity-40 hover:opacity-70'}`}
            >
              <div className="flex justify-between text-[10px] font-bold">
                <span className={i === currentTrackIndex ? 'text-fuchsia-500' : 'text-cyan-400'}>{String(i + 1).padStart(2, '0')}</span>
                <span className="opacity-50">SYNC_ACTIVE</span>
              </div>
              <div className={`text-sm font-bold tracking-tight ${i === currentTrackIndex ? 'text-white underline decoration-fuchsia-500 underline-offset-4' : 'text-cyan-100'}`}>
                {track.title}
              </div>
              <div className="text-[9px] uppercase tracking-widest opacity-70">
                {track.artist}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Quick Controls */}
      <div className="neon-border bg-black p-4 flex items-center justify-between rounded-sm">
        <button onClick={prevTrack} className="text-cyan-400 hover:text-white transition-colors">
          <SkipBack className="w-5 h-5 fill-current" />
        </button>
        <button 
          onClick={togglePlay}
          className="w-10 h-10 rounded-full border border-fuchsia-500 flex items-center justify-center text-fuchsia-500 shadow-[0_0_8px_#ff00ea] hover:bg-fuchsia-500 hover:text-black transition-all"
        >
          {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
        </button>
        <button onClick={nextTrack} className="text-cyan-400 hover:text-white transition-colors">
          <SkipForward className="w-5 h-5 fill-current" />
        </button>
      </div>
    </div>
  );
};
