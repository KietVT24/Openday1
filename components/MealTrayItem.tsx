// components/MealTrayItem.tsx
'use client';

import { Food } from '@/types/food';

interface MealTrayItemProps {
  food: Food;
  className?: string;
}

export default function MealTrayItem({ food, className = '' }: MealTrayItemProps) {
  return (
    <img
      src={food.image}
      alt={food.name}
      className={`pointer-events-none select-none ${className}`}
      draggable={false}
      onError={(e) => {
        // Fallback to a placeholder image if the original fails to load
        const target = e.target as HTMLImageElement;
        target.src = 'https://via.placeholder.com/96x112/cccccc/666666?text=Food';
      }}
      style={{
        WebkitUserSelect: 'none',
        userSelect: 'none',
      }}
    />
  );
}

// // components/MealTrayItem.tsx
// 'use client';

// import { Food } from '@/types/food';
// import { motion } from 'framer-motion';
// import { X } from 'lucide-react';

// interface MealTrayItemProps {
//   food: Food;
//   onRemove: () => void;
//   className?: string;
// }

// export default function MealTrayItem({ food, className = '' }: Omit<MealTrayItemProps, 'onRemove'> & { className?: string }) {
//   return (
//     <div className={`relative w-full h-full rounded-lg shadow-md overflow-hidden flex-shrink-0 bg-transparent ${className}`}>
//       <img
//         src={food.image}
//         alt={food.name}
//         className="block object-contain max-w-[90%] max-h-[65%] mx-auto p-2 rounded shadow-md"
//         onError={(e) => {
//           // Fallback to a placeholder image if the original fails to load
//           const target = e.target as HTMLImageElement;
//           target.src = 'https://via.placeholder.com/96x112/cccccc/666666?text=Food';
//         }}
//       />
//       <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-white/95 text-[#2c2c2c] text-[12px] font-medium text-center px-2 py-1 rounded shadow-sm border border-gray-200 whitespace-nowrap">
//         {food.name}
//       </div>
//     </div>
//   );
// }