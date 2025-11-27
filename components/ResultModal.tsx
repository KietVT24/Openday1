// components/ResultModal.tsx
'use client';

import { motion } from 'framer-motion';
import { Breakdown, getMessage } from '@/utils/scoring';
import { Food } from '@/types/food';
import { X } from 'lucide-react';

const getColorForCategory = (category: string) => {
  switch (category) {
    case 'carb': return '#ff6b6b'; // red-orange
    case 'protein': return '#4ecdc4'; // blue-green
    case 'veggie': return '#45b7d1'; // blue
    case 'fruit': return '#feca57'; // yellow
    case 'drink': return '#48dbfb'; // light blue
    case 'dairy': return '#ff9ff3'; // pink
    case 'sweet': return '#fd79a8'; // hot pink
    default: return '#a29bfe'; // purple
  }
};

interface ResultModalProps {
  breakdown: Breakdown;
  playerName: string;
  tray: Food[];
  isOpen: boolean;
  onClose: () => void;
  onNewGame: () => void;
}

export default function ResultModal({ breakdown, playerName, tray, isOpen, onClose, onNewGame }: ResultModalProps) {
  if (!isOpen) return null;

  const message = getMessage(breakdown.totalPercent);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.7 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.4, duration: 0.6 }}
        className="bg-white/20 backdrop-blur-xl rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border-4 border-white/30 shadow-[0_35px_70px_rgba(0,0,0,0.8)] scrollbar-thin scrollbar-thumb-white/50 scrollbar-track-transparent"
      >
        <div className="p-8 md:p-12">
          <div className="flex items-center justify-between mb-8">
            <motion.h2
              className="text-3xl md:text-4xl font-black bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent drop-shadow-2xl"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              Game Over! 🎉
            </motion.h2>
            <motion.button
              onClick={onClose}
              className="p-3 hover:bg-white/20 rounded-3xl transition-all backdrop-blur-xl shadow-xl hover:shadow-2xl hover:scale-110 active:scale-95"
              whileHover={{ rotate: 90 }}
              whileTap={{ scale: 0.95 }}
            >
              <X className="w-7 h-7 text-white drop-shadow-lg" />
            </motion.button>
          </div>

          <div className="text-center mb-12">
            <motion.div
              className="text-6xl md:text-8xl mb-6"
              animate={{ rotate: [-5, 5, -5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {message.emoji}
            </motion.div>
            <motion.div className="text-3xl md:text-4xl font-black uppercase tracking-wider bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent drop-shadow-2xl">
              {message.text}
            </motion.div>
            <p className="text-xl md:text-2xl font-bold text-yellow-900/90 mt-4 drop-shadow-lg">
              {playerName || 'Player'}, great pizza making!
            </p>
          </div>

          <div className="mb-8">
            <h3 className="text-xl font-bold text-white text-center mb-6 drop-shadow-lg">Danh sách món ăn của bạn:</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-white/50 scrollbar-track-transparent">
              {tray.map((food, index) => (
                <motion.div
                  key={index}
                  className="w-full h-24 rounded-2xl bg-white/90 backdrop-blur-xl shadow-xl border-2 border-white/50 flex flex-col items-center justify-center p-2"
                  initial={{ scale: 0, rotate: 180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: index * 0.1, type: "spring", bounce: 0.4 }}
                  style={{
                    background: food ? `linear-gradient(135deg, ${getColorForCategory(food.category)}, ${getColorForCategory(food.category)}dd)` : undefined
                  }}
                >
                  {food && (
                    <div className="text-center font-bold text-sm text-white drop-shadow-md">
                      <div className="text-lg mb-1 truncate">{food.name}</div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-bold text-white text-center mb-4 drop-shadow-lg">Nutrition Breakdown:</h3>
            <div className="space-y-3">
              {[
                { label: 'Energy (Calories)', percent: breakdown.energyPercent, color: 'bg-orange-500' },
                { label: 'Protein', percent: breakdown.proteinPercent, color: 'bg-red-500' },
                { label: 'Calcium', percent: breakdown.calciumPercent, color: 'bg-blue-500' },
                { label: 'Vitamin', percent: breakdown.vitaminPercent, color: 'bg-yellow-500' },
              ].map((nutrient) => (
                <div key={nutrient.label}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-bold text-white drop-shadow-lg">{nutrient.label}</span>
                    <span className="text-sm font-bold text-white drop-shadow-lg">{nutrient.percent}%</span>
                  </div>
                  <div className="w-full h-4 bg-white/30 rounded-full overflow-hidden shadow-inner">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(nutrient.percent, 100)}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className={`h-full ${nutrient.color} shadow-lg shadow-black/30`}
                    />
                  </div>
                </div>
              ))}
              <div className="pt-4 border-t border-white/30 mt-6">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-black text-white drop-shadow-lg">Overall Score</span>
                  <span className="text-3xl font-black bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent drop-shadow-lg">{breakdown.totalPercent}%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <motion.button
              onClick={onNewGame}
              className="w-full bg-gradient-to-r from-green-500 via-emerald-500 to-blue-500 text-white py-5 rounded-3xl text-2xl font-black shadow-2xl hover:shadow-[0_0_40px_rgba(34,197,94,0.8)] hover:scale-105 active:scale-95 border-4 border-green-400/60 transition-all duration-300 backdrop-blur-xl"
              whileHover={{ y: -5 }}
              whileTap={{ scale: 0.98 }}
            >
              Retry Level 🔄
            </motion.button>
            <motion.button
              onClick={onClose}
              className="w-full bg-white/80 border-4 border-gradient-to-r from-yellow-400 to-pink-400 py-4 rounded-3xl text-xl font-black text-yellow-900 hover:bg-white hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 backdrop-blur-xl"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
            >
              Keep Building
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}


// 'use client';

// import { motion } from 'framer-motion';
// import { Assessment } from '@/utils/scoring';
// import { Food } from '@/types/food';
// import { X } from 'lucide-react';

// interface ResultModalProps {
//   assessment: Assessment;
//   playerName: string;
//   tray: Food[];
//   isOpen: boolean;
//   onClose: () => void;
//   onNewGame: () => void;
// }

// export default function ResultModal({ assessment, playerName, tray, isOpen, onClose, onNewGame }: ResultModalProps) {
//   if (!isOpen) return null;

//   return (
//     <motion.div
//       initial={{ opacity: 0, scale: 0.7 }}
//       animate={{ opacity: 1, scale: 1 }}
//       exit={{ opacity: 0, scale: 0.7 }}
//       className="fixed inset-0 bg-gradient-to-br from-black/60 to-gray-900/60 backdrop-blur-2xl z-50 flex items-center justify-center p-4"
//     >
//       <motion.div
//         initial={{ y: 100, opacity: 0 }}
//         animate={{ y: 0, opacity: 1 }}
//         transition={{ type: "spring", bounce: 0.4, duration: 0.6 }}
//         className="bg-white/95 border-4 border-gray-200 rounded-3xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto backdrop-blur-xl shadow-[0_20px_40px_rgba(0,0,0,0.3)]"
//       >
//         <div className="p-8 md:p-12">
//           <div className="flex items-center justify-between mb-8">
//             <motion.h2
//               className="text-3xl md:text-4xl font-black text-gray-900 drop-shadow-lg"
//               animate={{ scale: [1, 1.05, 1] }}
//               transition={{ duration: 1, repeat: Infinity }}
//             >
//               Results
//             </motion.h2>
//             <motion.button
//               onClick={onClose}
//               className="p-3 hover:bg-gray-200 rounded-2xl transition-all backdrop-blur-xl shadow-lg hover:shadow-xl hover:scale-110 active:scale-95"
//               whileHover={{ rotate: 90 }}
//               whileTap={{ scale: 0.95 }}
//             >
//               <X className="w-7 h-7 text-gray-700" />
//             </motion.button>
//           </div>

//           <div className="text-center mb-12">
//             <motion.div
//               className="text-6xl md:text-8xl mb-6"
//               animate={{ rotate: [-5, 5, -5] }}
//               transition={{ duration: 2, repeat: Infinity }}
//             >
//               {assessment.emoji}
//             </motion.div>
//             <motion.div className="text-3xl md:text-4xl font-black text-gray-900">
//               {assessment.text}
//             </motion.div>
//             <p className="text-xl md:text-2xl font-bold text-gray-700 mt-4">
//               {playerName || 'Player'}, great selection!
//             </p>
//           </div>

//           <div className="mb-12">
//             <h3 className="text-lg font-bold text-gray-800 mb-4 text-center">Your Meal:</h3>
//             <div className="grid grid-cols-2 gap-4">
//               {tray.map((food, index) => (
//                 <motion.div
//                   key={index}
//                   className="w-full p-4 rounded-2xl bg-gray-50/80 backdrop-blur-xl shadow-md border border-gray-200 flex flex-col items-center justify-center min-h-[80px]"
//                   initial={{ scale: 0, rotate: 180 }}
//                   animate={{ scale: 1, rotate: 0 }}
//                   transition={{ delay: index * 0.1, type: "spring", bounce: 0.4 }}
//                 >
//                   {food && (
//                     <div className="text-center font-semibold text-sm text-gray-800">
//                       <div className="text-lg mb-1 font-bold">{food.name}</div>
//                     </div>
//                   )}
//                 </motion.div>
//               ))}
//             </div>
//           </div>

//           <div className="space-y-4">
//             <motion.button
//               onClick={onNewGame}
//               className="w-full bg-gradient-to-r from-emerald-500 to-blue-500 text-white py-5 rounded-3xl text-2xl font-black shadow-2xl hover:shadow-[0_0_40px_rgba(34,197,94,0.8)] hover:scale-105 active:scale-95 border border-emerald-400/60 transition-all duration-300"
//               whileHover={{ y: -5 }}
//               whileTap={{ scale: 0.98 }}
//             >
//               Play Again
//             </motion.button>
//             <motion.button
//               onClick={onClose}
//               className="w-full bg-white border-4 border-gray-300 py-4 rounded-3xl text-xl font-black text-gray-800 hover:bg-gray-50 hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200"
//               whileHover={{ y: -3 }}
//               whileTap={{ scale: 0.98 }}
//             >
//               Continue
//             </motion.button>
//           </div>
//         </div>
//       </motion.div>
//     </motion.div>
//   );
// }