/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { TRACKS } from './constants';
import { Cpu, Zap, Activity } from 'lucide-react';

export default function App() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const currentTrack = TRACKS[currentTrackIndex];

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-cyan-400 selection:text-black font-mono grid-bg relative overflow-hidden">
      {/* Visual Overlays */}
      <div className="scanlines fixed inset-0 z-50 pointer-events-none opacity-30" />
      
      <div className="relative z-10 container mx-auto p-6 md:p-12 flex flex-col min-h-screen">
        {/* Header */}
        <motion.header 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex flex-col md:flex-row justify-between items-end mb-12 border-b border-white/5 pb-8"
        >
          <div className="flex flex-col">
             <span className="text-[10px] tracking-[0.4em] text-cyan-400 opacity-70 mb-2 uppercase font-bold">OS v2.04 NEON-ENGINE</span>
             <h1 className="text-5xl md:text-7xl font-bold tracking-tighter neon-text">
               NEON<span className="text-white">PULSE</span>
             </h1>
          </div>

          <div className="flex gap-8 md:gap-16 items-end mt-6 md:mt-0">
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-fuchsia-500 uppercase font-bold tracking-[0.3em]">Game Score</span>
              <div className="text-5xl md:text-6xl font-bold leading-none neon-text-pink tracking-tighter">
                {/* Score will be synced via state if I pass a callback, but for now let's keep it in the game component or lift it */}
                SYNC_LIVE
              </div>
            </div>
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-[10px] text-cyan-400 uppercase font-bold tracking-[0.3em]">Neural Link</span>
              <div className="text-5xl md:text-6xl font-bold leading-none neon-text tracking-tighter text-cyan-400 animate-pulse italic">
                STABLE
              </div>
            </div>
          </div>
        </motion.header>

        <main className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 min-h-0">
          {/* Side Info */}
          <aside className="hidden lg:flex lg:col-span-3 flex-col gap-6">
            <div className="flex-1 neon-border bg-black/40 p-5 rounded-sm flex flex-col">
              <h2 className="text-[10px] text-cyan-400 uppercase font-bold mb-4 border-b border-cyan-400/20 pb-2 tracking-widest">System Diagnostics</h2>
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] text-white/40 uppercase mb-1">Processor Load</p>
                  <div className="flex items-end gap-1 h-12">
                    {[0.4, 0.7, 0.5, 0.9, 0.6, 0.3].map((h, i) => (
                      <motion.div 
                        key={i}
                        animate={{ height: [`${h*100}%`, `${h*120}%`, `${h*100}%`] }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.1 }}
                        className="flex-1 border-t border-x border-fuchsia-500/40 bg-fuchsia-500/10" 
                      />
                    ))}
                  </div>
                </div>
                <div className="p-4 bg-white/5 border border-white/5 rounded">
                  <p className="text-[10px] text-cyan-400 font-bold mb-1 uppercase">Memory Buffer</p>
                  <p className="text-xs leading-relaxed text-gray-400">Sector 7G active. Cache cleared. Snake process prioritized.</p>
                </div>
              </div>
            </div>

            <div className="h-40 flex flex-col justify-between p-5 bg-fuchsia-600 text-black font-bold uppercase italic tracking-tighter text-3xl leading-none">
              <span>High</span>
              <span>Efficiency</span>
              <span>Input</span>
            </div>
          </aside>

          {/* Game Center */}
          <section className="col-span-1 md:col-span-12 lg:col-span-6 flex flex-col">
            <div className="flex-1 flex items-center justify-center">
              <SnakeGame accentColor={currentTrack.color} />
            </div>
          </section>

          {/* Player Side */}
          <aside className="col-span-1 md:col-span-12 lg:col-span-3 flex flex-col gap-6">
            <MusicPlayer 
              tracks={TRACKS} 
              currentTrackIndex={currentTrackIndex}
              onTrackChange={setCurrentTrackIndex}
            />
          </aside>
        </main>

        <footer className="mt-12 py-4 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
           <div className="flex items-center gap-4">
             <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f3ff] animate-ping" />
             <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-cyan-400/60">Live Feed Protocol Active</span>
           </div>
           <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">
             Unauthorized access will result in immediate neural disconnect
           </p>
        </footer>
      </div>
    </div>
  );
}

