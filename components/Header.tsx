// components/Header.tsx
'use client';

import { motion } from 'framer-motion';

interface HeaderProps {
  playerName: string;
  timeLeft: number;
  gameOver: boolean;
  setPlayerName: (name: string) => void;
  showUsernameModal: boolean;
  setShowUsernameModal: (show: boolean) => void;
}
export default function Header({ playerName, timeLeft, gameOver, setPlayerName, showUsernameModal, setShowUsernameModal }: HeaderProps) {
  return (
    <header suppressHydrationWarning className="sticky top-0 z-50 bg-gradient-to-r from-blue-500/95 via-purple-500/95 to-pink-500/95 backdrop-blur-2xl border-b-4 border-yellow-400/60 shadow-2xl px-6 py-6">
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-3xl md:text-4xl font-black bg-gradient-to-r from-yellow-400 via-pink-400 to-green-400 bg-clip-text text-transparent drop-shadow-2xl animate-pulse">
          👋 Hi, {playerName || 'Player'}!
        </div>
        <div className="flex items-center gap-4">
          <motion.div
            className={`text-2xl font-black px-6 py-3 rounded-3xl shadow-2xl backdrop-blur-xl border-4 ${
              gameOver
                ? 'bg-red-400/80 border-red-500/80 text-white shadow-red-500/50'
                : 'bg-gradient-to-r from-green-400/80 to-blue-400/80 border-green-500/80 shadow-green-500/50 text-white'
            }`}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            {gameOver ? '00' : Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{(timeLeft % 60).toString().padStart(2, '0')}
          </motion.div>
          <motion.button
            onClick={() => setShowUsernameModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-pink-500 text-white font-black text-lg rounded-3xl shadow-2xl hover:shadow-[0_0_30px_rgba(255,192,203,0.8)] hover:scale-105 border-4 border-yellow-400/50 active:scale-95 transition-all duration-200 backdrop-blur-xl"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
          >
            Change Name ✨
          </motion.button>
        </div>
      </div>
    </header>
  );
}
