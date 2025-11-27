// components/FoodCard.tsx
'use client';

import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Food } from '@/types/food';

interface FoodCardProps {
  food: Food;
  id: string;
  draggable?: boolean;
  showName?: boolean; // New prop to control name visibility
}

export default function FoodCard({ food, id, draggable = true, showName = false }: FoodCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id,
    disabled: !draggable,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    touchAction: 'none',
    WebkitUserSelect: 'none',
    userSelect: 'none',
  } as React.CSSProperties;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`shrink-0 w-full h-full rounded-[20px] shadow-2xl border-4 transition-all duration-200 flex flex-col items-center justify-center p-3 bg-gradient-to-br from-yellow-100/90 via-pink-100/90 to-green-100/90 backdrop-blur-xl focus:outline-none ${
        isDragging 
          ? 'scale-0 opacity-0' // Hide original when dragging (custom overlay shows instead)
          : draggable 
          ? 'border-blue-400/80 hover:border-pink-500 hover:scale-105 hover:shadow-[0_0_30px_rgba(255,0,150,0.5)] cursor-grab active:cursor-grabbing'
          : 'cursor-default opacity-50 border-gray-400'
      }`}
    >
      <img
        src={food.image}
        alt={food.name}
        className={`object-cover rounded-[16px] shadow-lg pointer-events-none select-none ${
          showName ? 'w-16 h-16 sm:w-20 sm:h-20 mb-2' : 'w-full h-full'
        }`}
        draggable={false}
      />
      
      {/* Show name only on conveyor belt (showName = true) */}
      {showName && (
        <span 
          className="text-xs sm:text-sm font-black text-black text-center px-2 py-1 truncate bg-white/95 rounded-xl shadow-lg border-2 border-white w-full pointer-events-none select-none" 
          style={{ 
            fontFamily: 'Arial, sans-serif',
            WebkitTextStroke: '0.5px white' 
          }}
        >
          {food.name}
        </span>
      )}
    </div>
  );
}


// 'use client';

// import { useDraggable } from '@dnd-kit/core';
// import Image from 'next/image';
// import { Food } from '@/types/food';

// interface FoodCardProps {
//   food: Food;
//   id: string;
//   draggable?: boolean;
// }

// export default function FoodCard({ food, id, draggable = true }: FoodCardProps) {
//   const {
//     attributes,
//     listeners,
//     setNodeRef,
//     transform,
//     isDragging,
//   } = useDraggable({
//     id,
//     disabled: !draggable,
//   });

//   const style = transform ? {
//     transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
//   } : undefined;

//   return (
//     <div
//       ref={setNodeRef}
//       style={style}
//       {...listeners}
//       {...attributes}
//       className={`shrink-0 w-32 h-32 rounded-[20px] shadow-2xl border-4 border-blue-400/80 hover:border-pink-500 transition-all duration-300 flex flex-col items-center justify-center p-3 bg-linear-to-br from-yellow-100/90 via-pink-100/90 to-green-100/90 backdrop-blur-xl cursor-grab active:cursor-grabbing hover:shadow-[0_0_30px_rgba(255,0,150,0.5)] hover:scale-110 focus:outline-none ${isDragging ? 'scale-115 z-50 shadow-[0_0_40px_rgba(0,255,255,0.8)] opacity-80' : draggable ? '' : 'cursor-default opacity-50'}`}
// >
//       <img
//         src={food.image}
//         alt={food.name}
//         className="w-20 h-20 object-cover rounded-[16px] mb-2 shadow-lg"
//         loading="lazy"
//       />
//       <span className="text-sm font-black text-black text-center px-2 py-1 truncate bg-white/95 rounded-xl shadow-lg border-2 border-white min-w-0" style={{ fontFamily: 'Arial, sans-serif', fontSize: '14px', WebkitTextStroke: '1px white' }}>{food.name}</span>
//     </div>
//   );
// }


