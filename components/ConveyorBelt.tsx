// components/ConveyorBelt.tsx
'use client';

import { motion } from 'framer-motion';
import FoodCard from './FoodCard';
import { Food } from '@/types/food';

interface ConveyorBeltProps {
  foods: Food[];
  gameOver: boolean;
}

export default function ConveyorBelt({ foods, gameOver }: ConveyorBeltProps) {
  return (
    <div className="w-full h-48 md:h-56 bg-gradient-to-b from-slate-50 to-white/80 rounded-3xl p-6 shadow-2xl border border-slate-200/50 backdrop-blur-sm overflow-hidden relative">
      {/* Conveyor belt texture */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(148,163,184,0.1),transparent),radial-gradient(circle_at_80%_80%,rgba(99,102,241,0.05),transparent)]" />
      <div className="absolute bottom-0 left-0 w-full h-2 bg-gradient-to-r from-slate-300 via-slate-400 to-slate-300 shadow-inner" />
      
      {/* Moving belt pattern */}
      <motion.div 
        className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(156,163,175,0.3),rgba(156,163,175,0.3)_2px,transparent_2px,transparent_4px)]"
        animate={{ x: [-4, 4] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      />
      
      <div className="relative z-10 flex items-center justify-end h-full gap-6">
        {foods.map((food, index) => (
          <motion.div
            key={`${food.id}-${index}`}
            className="w-28 h-36 md:w-32 md:h-40 flex-shrink-0"
            initial={{ x: '120%', scale: 0.8, opacity: 0 }}
            animate={{ 
              x: '-140%', 
              scale: 1, 
              opacity: 1 
            }}
            exit={{ 
              x: '-150%', 
              scale: 0.8, 
              opacity: 0 
            }}
            transition={{ 
              duration: 18 - index * 0.5, 
              ease: 'linear',
              opacity: { duration: 0.5 }
            }}
          >
            <FoodCard 
              food={food} 
              id={food.id} 
              draggable={!gameOver}
            />
          </motion.div>
        ))}
      </div>
      
      {/* Empty state */}
      {!foods.length && !gameOver && (
        <motion.div 
          className="absolute inset-0 flex flex-col items-center justify-center text-center text-gray-500"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="text-4xl mb-4 animate-pulse">🍽️</div>
          <p className="text-lg font-medium">Waiting for foods...</p>
        </motion.div>
      )}
    </div>
  );
}