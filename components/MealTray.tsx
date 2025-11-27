// components/MealTray.tsx

'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { motion, AnimatePresence } from 'framer-motion';
import { Food } from '@/types/food';
import MealTrayItem from './MealTrayItem';

interface MealTrayProps {
  tray: (Food | null)[];
  onRemove: (index: number) => void;
  gameOver?: boolean;
}

// Individual plate component
interface PlateProps {
  index: number;
  food: Food | null;
  onRemove: (index: number) => void;
  gameOver?: boolean;
  position: { x: number; y: number };
  plateSize: number;
}

function Plate({
  index,
  food,
  onRemove,
  gameOver,
  position,
  plateSize
}: PlateProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: `slice-${index}`,
    disabled: !!gameOver || !!food,
  });

  const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null);
  const [isPressing, setIsPressing] = useState(false);
  
  const handleLongPressStart = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!food || gameOver) return;
    e.stopPropagation();
    e.preventDefault();
    setIsPressing(true);
    const timer = setTimeout(() => {
      onRemove(index);
      if ('vibrate' in navigator) {
        navigator.vibrate(50);
      }
    }, 600);
    setLongPressTimer(timer);
  }, [food, gameOver, index, onRemove]);

  const handleLongPressEnd = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    setIsPressing(false);
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      setLongPressTimer(null);
    }
  }, [longPressTimer]);

  useEffect(() => {
    return () => {
      if (longPressTimer) clearTimeout(longPressTimer);
    };
  }, [longPressTimer]);

  const getZoneInfo = () => {
    if (index === 0 || index === 1) {
      return {
        color: 'from-yellow-300 to-yellow-400',
        borderColor: 'border-yellow-500',
        glowColor: 'shadow-yellow-400/50',
        hoverGlow: 'hover:shadow-yellow-500/70',
      };
    }
    if (index === 2 || index === 3) {
      return {
        color: 'from-red-300 to-red-400',
        borderColor: 'border-red-500',
        glowColor: 'shadow-red-400/50',
        hoverGlow: 'hover:shadow-red-500/70',
      };
    }
    return {
      color: 'from-green-300 to-green-400',
      borderColor: 'border-green-500',
      glowColor: 'shadow-green-400/50',
      hoverGlow: 'hover:shadow-green-500/70',
    };
  };

  const zoneInfo = getZoneInfo();

  return (
    <motion.div
      ref={setNodeRef}
      className="absolute"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${plateSize}px`,
        height: `${plateSize}px`,
      }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ 
        scale: 1, 
        opacity: 1,
      }}
      transition={{ 
        delay: index * 0.1, 
        type: "spring", 
        bounce: 0.5 
      }}
    >
      <div
        className={`relative w-full h-full rounded-full bg-gradient-to-br ${zoneInfo.color} border-2 sm:border-3 md:border-4 ${zoneInfo.borderColor} shadow-lg sm:shadow-xl ${zoneInfo.glowColor} transition-all duration-300 ${
          isOver && !food && !gameOver
            ? `ring-3 sm:ring-4 md:ring-8 ring-emerald-400 scale-105 sm:scale-110 shadow-xl sm:shadow-2xl shadow-emerald-500/60 ${zoneInfo.hoverGlow}`
            : food
            ? `ring-1 sm:ring-2 md:ring-4 ring-white/80 shadow-xl sm:shadow-2xl ${zoneInfo.glowColor}`
            : `${zoneInfo.hoverGlow} hover:scale-105`
        } ${isPressing ? 'scale-95' : ''}`}
      >
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/40 via-transparent to-transparent opacity-60" />
        
        <div className="absolute inset-1 sm:inset-2 rounded-full shadow-inner" style={{
          boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.1)'
        }} />

        {!food && !gameOver && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center text-xl sm:text-2xl md:text-4xl opacity-30 pointer-events-none"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            +
          </motion.div>
        )}

        <AnimatePresence>
          {food && (
            <motion.div
              key={`food-${index}-${food.id}`}
              initial={{ scale: 0, rotate: -180, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0, rotate: 180, opacity: 0 }}
              transition={{ 
                type: "spring", 
                bounce: 0.5,
                duration: 0.5 
              }}
              className="absolute inset-0 flex items-center justify-center cursor-pointer p-2 sm:p-3"
              onPointerDown={handleLongPressStart}
              onPointerUp={handleLongPressEnd}
              onPointerLeave={handleLongPressEnd}
              onPointerCancel={handleLongPressEnd}
            >
              <motion.div
                className="relative w-full h-full flex flex-col items-center justify-center"
                whileHover={!gameOver ? { scale: 1.05 } : {}}
                whileTap={!gameOver ? { scale: 0.95 } : {}}
              >
                <MealTrayItem
                  food={food}
                  className="w-[75%] h-[75%] sm:w-[80%] sm:h-[80%] object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.25)] sm:drop-shadow-[0_4px_12px_rgba(0,0,0,0.3)]"
                />
                
                {isPressing && (
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 sm:border-3 md:border-4 border-red-500"
                    initial={{ scale: 1.2, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ opacity: 0 }}
                  />
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {isOver && !food && !gameOver && (
          <motion.div
            className="absolute inset-0 rounded-full border-2 sm:border-3 md:border-4 border-emerald-400"
            animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        )}
      </div>
    </motion.div>
  );
}

export default function MealTray({ tray, onRemove, gameOver }: MealTrayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 600, height: 400 });

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerSize({ width: rect.width, height: rect.height });
      }
    };

    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => resizeObserver.disconnect();
  }, []);

  const calculatePositions = () => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    const isTablet = typeof window !== 'undefined' && window.innerWidth < 1024;
    
    let plateSize;
    if (isMobile) {
      plateSize = Math.min(
        containerSize.width / 3.5,
        containerSize.height / 2.5
      );
    } else if (isTablet) {
      plateSize = Math.min(
        containerSize.width / 3.8,
        containerSize.height / 2.5
      );
    } else {
      plateSize = Math.min(
        containerSize.width / 4.2,
        containerSize.height / 2.5
      );
    }
    
    const totalWidth = containerSize.width;
    const gap = isMobile ? plateSize * 0.15 : plateSize * 0.2;
    const horizontalSpacing = (totalWidth - plateSize * 3 - gap * 2) / 2;
    const verticalSpacing = isMobile ? containerSize.height / 2.3 : containerSize.height / 2.4;
    
    const startX = horizontalSpacing;
    const startY = (containerSize.height - verticalSpacing) / 2 - plateSize / 2;

    const positions = [
      { x: startX, y: startY },
      { x: startX + plateSize + gap, y: startY },
      { x: startX + (plateSize + gap) * 2, y: startY },
      { x: startX, y: startY + verticalSpacing },
      { x: startX + plateSize + gap, y: startY + verticalSpacing },
      { x: startX + (plateSize + gap) * 2, y: startY + verticalSpacing },
    ];

    return { positions, plateSize };
  };

  const { positions, plateSize } = calculatePositions();

  return (
    <div className="w-full">
      <h2 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4 sm:mb-6 md:mb-8 flex items-center gap-2 sm:gap-3 drop-shadow-lg justify-center">
        🍽️ Your Meal Plates
      </h2>
      
      <div
        ref={containerRef}
        className="relative w-full min-h-[280px] h-[42vh] sm:min-h-[350px] sm:h-[45vh] md:min-h-[400px] md:h-[50vh] max-h-[600px] bg-gradient-to-br from-blue-50/50 via-purple-50/50 to-pink-50/50 rounded-2xl sm:rounded-3xl p-3 sm:p-6 md:p-8 shadow-xl sm:shadow-2xl border-3 sm:border-4 border-white/50 backdrop-blur-sm"
        style={{
          backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(120, 119, 198, 0.1), transparent 50%), radial-gradient(circle at 80% 80%, rgba(255, 192, 203, 0.1), transparent 50%)',
        }}
      >
        <div className="absolute top-2 sm:top-4 left-2 sm:left-4 text-2xl sm:text-3xl md:text-4xl opacity-20">✨</div>
        <div className="absolute top-2 sm:top-4 right-2 sm:right-4 text-2xl sm:text-3xl md:text-4xl opacity-20">🌟</div>
        <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4 text-2xl sm:text-3xl md:text-4xl opacity-20">🎨</div>
        <div className="absolute bottom-2 sm:bottom-4 right-2 sm:right-4 text-2xl sm:text-3xl md:text-4xl opacity-20">💫</div>

        {tray.every(item => item === null) && !gameOver && (
          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none z-0 px-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 0.6, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="text-3xl sm:text-4xl md:text-6xl mb-2 sm:mb-4">👇</div>
            <div className="text-xs sm:text-sm md:text-xl font-bold text-gray-600 bg-white/80 px-3 sm:px-6 py-2 sm:py-3 rounded-full shadow-lg">
              Drag food from the conveyor belt to the plates!
            </div>
          </motion.div>
        )}

        {Array.from({ length: 6 }, (_, index) => (
          <Plate
            key={index}
            index={index}
            food={tray[index]}
            onRemove={onRemove}
            gameOver={gameOver}
            position={positions[index]}
            plateSize={plateSize}
          />
        ))}

        <div className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 sm:gap-2">
          {Array.from({ length: 6 }, (_, index) => (
            <motion.div
              key={`indicator-${index}`}
              className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-all duration-300 ${
                tray[index] ? 'bg-green-500 shadow-md sm:shadow-lg shadow-green-500/50' : 'bg-gray-300'
              }`}
              initial={{ scale: 0 }}
              animate={{ scale: tray[index] ? 1.2 : 1 }}
              transition={{ type: "spring", bounce: 0.6 }}
            />
          ))}
        </div>
      </div>

      {!gameOver && (
        <motion.div
          className="mt-3 sm:mt-4 text-center text-xs sm:text-sm text-gray-600 bg-white/80 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl shadow-md mx-auto max-w-md"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
        >
          💡 <strong>Tip:</strong> Long press on a filled plate to remove the food
        </motion.div>
      )}
    </div>
  );
}

// // components/MealTray.tsx

// 'use client';

// import { useState, useCallback, useEffect, useRef } from 'react';
// import { useDroppable } from '@dnd-kit/core';
// import { motion, AnimatePresence } from 'framer-motion';
// import { Food } from '@/types/food';
// import MealTrayItem from './MealTrayItem';

// interface MealTrayProps {
//   tray: (Food | null)[];
//   onRemove: (index: number) => void;
//   gameOver?: boolean;
  
// }

// // Individual plate component
// interface PlateProps {
//   index: number;
//   food: Food | null;
//   onRemove: (index: number) => void;
//   gameOver?: boolean;
//   position: { x: number; y: number };
//   plateSize: number;
// }

// function Plate({
//   index,
//   food,
//   onRemove,
//   gameOver,
//   position,
//   plateSize
// }: PlateProps) {
//   const { isOver, setNodeRef } = useDroppable({
//     id: `slice-${index}`,
//     disabled: !!gameOver || !!food, // Disable if game over or plate already has food
//   });

//   const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null);
//   const [isPressing, setIsPressing] = useState(false);
  
//   const handleLongPressStart = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
//     if (!food || gameOver) return;
//     e.stopPropagation();
//     e.preventDefault();
//     setIsPressing(true);
//     const timer = setTimeout(() => {
//       onRemove(index);
//       // Haptic feedback on mobile
//       if ('vibrate' in navigator) {
//         navigator.vibrate(50);
//       }
//     }, 600); // 600ms for long press - easier on mobile
//     setLongPressTimer(timer);
//   }, [food, gameOver, index, onRemove]);

//   // const handleLongPressStart = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
//   //   if (!food || gameOver) return;
//   //   e.stopPropagation();
//   //   e.preventDefault();
//   //   setIsPressing(true);
//   //   const timer = setTimeout(() => {
//   //     onRemove(index);
//   //   }, 500); // 500ms for long press
//   //   setLongPressTimer(timer);
//   // }, [food, gameOver, index, onRemove]);

//   const handleLongPressEnd = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
//     e.stopPropagation();
//     e.preventDefault();
//     setIsPressing(false);
//     if (longPressTimer) {
//       clearTimeout(longPressTimer);
//       setLongPressTimer(null);
//     }
//   }, [longPressTimer]);

//   useEffect(() => {
//     return () => {
//       if (longPressTimer) clearTimeout(longPressTimer);
//     };
//   }, [longPressTimer]);

//   const getZoneInfo = () => {
//     if (index === 0 || index === 1) {
//       return {
//         color: 'from-yellow-300 to-yellow-400',
//         borderColor: 'border-yellow-500',
//         glowColor: 'shadow-yellow-400/50',
//         hoverGlow: 'hover:shadow-yellow-500/70',
//       };
//     }
//     if (index === 2 || index === 3) {
//       return {
//         color: 'from-red-300 to-red-400',
//         borderColor: 'border-red-500',
//         glowColor: 'shadow-red-400/50',
//         hoverGlow: 'hover:shadow-red-500/70',
//       };
//     }
//     return {
//       color: 'from-green-300 to-green-400',
//       borderColor: 'border-green-500',
//       glowColor: 'shadow-green-400/50',
//       hoverGlow: 'hover:shadow-green-500/70',
//     };
//   };

//   const zoneInfo = getZoneInfo();

//   return (
//     <motion.div
//       ref={setNodeRef}
//       className="absolute"
//       style={{
//         left: `${position.x}px`,
//         top: `${position.y}px`,
//         width: `${plateSize}px`,
//         height: `${plateSize}px`,
//       }}
//       initial={{ scale: 0, opacity: 0 }}
//       animate={{ 
//         scale: 1, 
//         opacity: 1,
//       }}
//       transition={{ 
//         delay: index * 0.1, 
//         type: "spring", 
//         bounce: 0.5 
//       }}
//     >
//       {/* Plate base with ceramic effect */}
//       <div
//         className={`relative w-full h-full rounded-full bg-gradient-to-br ${zoneInfo.color} border-3 sm:border-4 ${zoneInfo.borderColor} shadow-lg sm:shadow-xl ${zoneInfo.glowColor} transition-all duration-300 ${
//           isOver && !food && !gameOver
//             ? `ring-4 sm:ring-8 ring-emerald-400 scale-105 sm:scale-110 shadow-xl sm:shadow-2xl shadow-emerald-500/60 ${zoneInfo.hoverGlow}`
//             : food
//             ? `ring-2 sm:ring-4 ring-white/80 shadow-xl sm:shadow-2xl ${zoneInfo.glowColor}`
//             : `${zoneInfo.hoverGlow} hover:scale-105`
//         } ${isPressing ? 'scale-95' : ''}`}
//       >
//         {/* Glossy ceramic effect */}
//         <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/40 via-transparent to-transparent opacity-60" />
        
//         {/* Inner shadow for depth */}
//         <div className="absolute inset-1 sm:inset-2 rounded-full shadow-inner" style={{
//           boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.1)'
//         }} />

//         {/* Empty state hint */}
//         {!food && !gameOver && (
//           <motion.div
//             className="absolute inset-0 flex items-center justify-center text-2xl sm:text-3xl md:text-4xl opacity-30 pointer-events-none"
//             animate={{ scale: [1, 1.1, 1] }}
//             transition={{ duration: 2, repeat: Infinity }}
//           >
//             +
//           </motion.div>
//         )}

//         {/* Food content */}
//         <AnimatePresence>
//           {food && (
//             <motion.div
//               key={`food-${index}-${food.id}`}
//               initial={{ scale: 0, rotate: -180, opacity: 0 }}
//               animate={{ scale: 1, rotate: 0, opacity: 1 }}
//               exit={{ scale: 0, rotate: 180, opacity: 0 }}
//               transition={{ 
//                 type: "spring", 
//                 bounce: 0.5,
//                 duration: 0.5 
//               }}
//               className="absolute inset-0 flex items-center justify-center cursor-pointer p-2 sm:p-3"
//               onPointerDown={handleLongPressStart}
//               onPointerUp={handleLongPressEnd}
//               onPointerLeave={handleLongPressEnd}
//               onPointerCancel={handleLongPressEnd}
//             >
//               <motion.div
//                 className="relative w-full h-full flex flex-col items-center justify-center"
//                 whileHover={!gameOver ? { scale: 1.05 } : {}}
//                 whileTap={!gameOver ? { scale: 0.95 } : {}}
//               >
//                 <MealTrayItem
//                   food={food}
//                   className="w-[75%] h-[75%] sm:w-[80%] sm:h-[80%] object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.25)] sm:drop-shadow-[0_4px_12px_rgba(0,0,0,0.3)]"
//                 />
                
//                 {/* Long press indicator */}
//                 {isPressing && (
//                   <motion.div
//                     className="absolute inset-0 rounded-full border-3 sm:border-4 border-red-500"
//                     initial={{ scale: 1.2, opacity: 0 }}
//                     animate={{ scale: 1, opacity: 1 }}
//                     exit={{ opacity: 0 }}
//                   />
//                 )}
//               </motion.div>
//             </motion.div>
//           )}
//         </AnimatePresence>

//         {/* Drop indicator pulse effect */}
//         {isOver && !food && !gameOver && (
//           <motion.div
//             className="absolute inset-0 rounded-full border-3 sm:border-4 border-emerald-400"
//             animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
//             transition={{ duration: 1, repeat: Infinity }}
//           />
//         )}
//       </div>
//     </motion.div>
//   );
// }

// export default function MealTray({ tray, onRemove, gameOver }: MealTrayProps) {
//   const containerRef = useRef<HTMLDivElement>(null);
//   const [containerSize, setContainerSize] = useState({ width: 600, height: 400 });

//   useEffect(() => {
//     const updateSize = () => {
//       if (containerRef.current) {
//         const rect = containerRef.current.getBoundingClientRect();
//         setContainerSize({ width: rect.width, height: rect.height });
//       }
//     };

//     updateSize();
//     const resizeObserver = new ResizeObserver(updateSize);
//     if (containerRef.current) {
//       resizeObserver.observe(containerRef.current);
//     }

//     return () => resizeObserver.disconnect();
//   }, []);

//   // Calculate plate positions in a 3x2 grid with proper spacing
//   const calculatePositions = () => {
//     // Responsive plate size based on screen width
//     const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
//     const isTablet = typeof window !== 'undefined' && window.innerWidth < 1024;
    
//     let basePlateSize = 140; // Desktop
//     if (isMobile) {
//       basePlateSize = 70; // Mobile
//     } else if (isTablet) {
//       basePlateSize = 100; // Tablet
//     }
    
//     const plateSize = Math.min(basePlateSize, containerSize.width / 4.5, containerSize.height / 3);
//     const horizontalSpacing = containerSize.width / 4;
//     const verticalSpacing = isMobile ? containerSize.height / 2.8 : containerSize.height / 2.5;
//     const startX = (containerSize.width - horizontalSpacing * 2) / 2 - plateSize / 2;
//     const startY = (containerSize.height - verticalSpacing) / 2 - plateSize / 2;

//     const positions = [
//       // Top row
//       { x: startX, y: startY },
//       { x: startX + horizontalSpacing, y: startY },
//       { x: startX + horizontalSpacing * 2, y: startY },
//       // Bottom row
//       { x: startX, y: startY + verticalSpacing },
//       { x: startX + horizontalSpacing, y: startY + verticalSpacing },
//       { x: startX + horizontalSpacing * 2, y: startY + verticalSpacing },
//     ];

//     return { positions, plateSize };
//   };

//   const { positions, plateSize } = calculatePositions();

//   return (
//     <div className="w-full">
//       <h2 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4 sm:mb-6 md:mb-8 flex items-center gap-2 sm:gap-3 drop-shadow-lg justify-center">
//         🍽️ Your Meal Plates
//       </h2>
      
//       <div
//         ref={containerRef}
//         className="relative w-full min-h-[300px] h-[40vh] sm:min-h-[350px] sm:h-[45vh] md:min-h-[400px] md:h-[50vh] max-h-[600px] bg-gradient-to-br from-blue-50/50 via-purple-50/50 to-pink-50/50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 shadow-xl sm:shadow-2xl border-3 sm:border-4 border-white/50 backdrop-blur-sm"
//         style={{
//           backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(120, 119, 198, 0.1), transparent 50%), radial-gradient(circle at 80% 80%, rgba(255, 192, 203, 0.1), transparent 50%)',
//         }}
//       >
//         {/* Decorative elements */}
//         <div className="absolute top-2 sm:top-4 left-2 sm:left-4 text-2xl sm:text-3xl md:text-4xl opacity-20">✨</div>
//         <div className="absolute top-2 sm:top-4 right-2 sm:right-4 text-2xl sm:text-3xl md:text-4xl opacity-20">🌟</div>
//         <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4 text-2xl sm:text-3xl md:text-4xl opacity-20">🎨</div>
//         <div className="absolute bottom-2 sm:bottom-4 right-2 sm:right-4 text-2xl sm:text-3xl md:text-4xl opacity-20">💫</div>

//         {/* Helper text */}
//         {tray.every(item => item === null) && !gameOver && (
//           <motion.div
//             className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none z-0 px-4"
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 0.6, y: 0 }}
//             transition={{ delay: 0.5 }}
//           >
//             <div className="text-4xl sm:text-5xl md:text-6xl mb-2 sm:mb-4">👇</div>
//             <div className="text-sm sm:text-lg md:text-xl font-bold text-gray-600 bg-white/80 px-4 sm:px-6 py-2 sm:py-3 rounded-full shadow-lg">
//               Drag food from the conveyor belt to the plates!
//             </div>
//           </motion.div>
//         )}

//         {/* 6 Individual plates */}
//         {Array.from({ length: 6 }, (_, index) => (
//           <Plate
//             key={index}
//             index={index}
//             food={tray[index]}
//             onRemove={onRemove}
//             gameOver={gameOver}
//             position={positions[index]}
//             plateSize={plateSize}
//           />
//         ))}

//         {/* Progress indicator */}
//         <div className="absolute bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 sm:gap-2">
//           {Array.from({ length: 6 }, (_, index) => (
//             <motion.div
//               key={`indicator-${index}`}
//               className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-all duration-300 ${
//                 tray[index] ? 'bg-green-500 shadow-md sm:shadow-lg shadow-green-500/50' : 'bg-gray-300'
//               }`}
//               initial={{ scale: 0 }}
//               animate={{ scale: tray[index] ? 1.2 : 1 }}
//               transition={{ type: "spring", bounce: 0.6 }}
//             />
//           ))}
//         </div>
//       </div>

//       {/* Instructions */}
//       {!gameOver && (
//         <motion.div
//           className="mt-3 sm:mt-4 text-center text-xs sm:text-sm text-gray-600 bg-white/80 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl sm:rounded-2xl shadow-md mx-auto max-w-md"
//           initial={{ opacity: 0, y: 10 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ delay: 1 }}
//         >
//           💡 <strong>Tip:</strong> Long press on a filled plate to remove the food
//         </motion.div>
//       )}
//     </div>
//   );
// }

