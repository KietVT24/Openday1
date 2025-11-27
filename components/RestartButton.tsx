'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';

interface RestartButtonProps {
  onRestart: () => void;
  disabled?: boolean;
}

export default function RestartButton({ onRestart, disabled = false }: RestartButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleRestart = () => {
    if (disabled) return;
    setShowConfirm(true);
  };

  const confirmRestart = () => {
    setShowConfirm(false);
    // Play sound effect
    const audio = new Audio('/finished.mp3');
    audio.volume = 0.5;
    audio.play().catch(console.error);
    onRestart();
  };

  return (
    <>
      <motion.button
        onClick={onRestart}
        disabled={disabled}
        className="relative overflow-hidden bg-gradient-to-r from-red-500 via-orange-500 to-red-600 text-white py-6 px-8 rounded-3xl text-2xl font-black shadow-2xl hover:shadow-[0_0_40px_rgba(255,69,0,0.8)] border-4 border-red-400/60 transition-all duration-300 backdrop-blur-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 min-w-[50px] min-h-[50px] touch-manipulation"
        whileHover={{
          scale: disabled ? 1 : 1.05,
          boxShadow: disabled ? "none" : "0 0 40px rgba(255,69,0,0.8)"
        }}
        whileTap={{ scale: disabled ? 1 : 0.98 }}
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", bounce: 0.4, duration: 0.6 }}
      >
        {/* Animated background gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-green-500 via-emerald-500 to-blue-500 opacity-0 hover:opacity-100 transition-opacity duration-300" />
        
        {/* Refresh icon with continuous rotation */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ 
            duration: 2, 
            repeat: Infinity, 
            ease: "linear"
          }}
          className="relative z-10"
        >
          <RefreshCw className="w-8 h-8" />
        </motion.div>
        
        {/* Button text */}
        <span className="relative z-10">Bắt đầu lại</span>
        
        {/* Shimmer effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12"
          animate={{ x: ['-100%', '200%'] }}
          transition={{ 
            duration: 2, 
            repeat: Infinity, 
            ease: "linear",
            repeatDelay: 1
          }}
        />
      </motion.button>
    </>
  );
}