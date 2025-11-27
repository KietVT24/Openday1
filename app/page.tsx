'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [playerName, setPlayerName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedName = localStorage.getItem('playerName');
        if (savedName) {
          router.replace('/game');
          return;
        }
      } catch (error) {
        console.error('Error accessing localStorage:', error);
      }
      // Defer setLoading to avoid synchronous state updates in useEffect
      const timeoutId = setTimeout(() => setLoading(false), 0);
      return () => clearTimeout(timeoutId);
    }
  }, [router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = playerName.trim();
    if (name) {
      try {
        localStorage.setItem('playerName', name);
      } catch (error) {
        console.error('Error saving to localStorage:', error);
      }
      router.push('/game');
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-white flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-yellow-50 via-orange-50 to-pink-50 flex flex-col items-center justify-center p-4 z-50 min-h-screen">
      <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 w-full max-w-sm border border-yellow-200/50">
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-black text-black mb-4 drop-shadow-lg">
            🍕 Nutrition Pizza Game
          </h1>
          <p className="text-lg text-black font-semibold">Build a healthy meal!</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name"
              className="w-full p-5 border-2 border-gray-300 rounded-2xl text-xl text-black text-center focus:outline-none focus:border-yellow-500 focus:ring-4 focus:ring-yellow-100/50 transition-all shadow-sm bg-white/80 hover:shadow-md"
              required
              maxLength={20}
              autoFocus
            />
          </div>
          <button
            type="submit"
            disabled={!playerName.trim()}
            className="w-full bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 text-black py-5 rounded-2xl text-xl font-bold shadow-xl hover:shadow-2xl hover:from-yellow-600 hover:via-orange-600 hover:to-red-600 focus:outline-none focus:ring-4 focus:ring-yellow-200/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-black drop-shadow-lg"
          >
            Start Building Your Meals 🍕
          </button>
        </form>
      </div>
    </div>
  );
}
