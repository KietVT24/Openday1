// app/game/page.tsx
'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  DndContext,
  closestCenter,
  DragEndEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { Food } from '@/types/food';

interface ConveyorItem {
  id: string;
  food: Food;
  spawnTime: number;
}
import { computeBreakdown } from '@/utils/scoring';
import Header from '@/components/Header';
import FoodCard from '@/components/FoodCard';
import MealTray from '@/components/MealTray';
import ResultModal from '@/components/ResultModal';
import RestartButton from '@/components/RestartButton';

export default function Game() {
  const router = useRouter();
  
  // FIX 1: Hydration issue - Always start with empty string on both server and client
  // const [playerName, setPlayerName] = useState('');
  // const [tempName, setTempName] = useState('');
  const [playerName, setPlayerName] = useState<string>(() => {
  if (typeof window === 'undefined') return ''; // Server-side: trả về rỗng
  const saved = localStorage.getItem('playerName');
  return saved || '';
});

const [tempName, setTempName] = useState<string>(() => {
  if (typeof window === 'undefined') return '';
  const saved = localStorage.getItem('playerName');
  return saved || '';
});

  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const [tray, setTray] = useState<(Food | null)[]>(Array(6).fill(null));
  const [normalFoods, setNormalFoods] = useState<Food[]>([]);
  const [conveyorItems, setConveyorItems] = useState<ConveyorItem[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(45);
  const [gameOver, setGameOver] = useState(false);
  const conveyorRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const bgAudioRef = useRef<HTMLAudioElement>(null);
  const finishAudioRef = useRef<HTMLAudioElement>(null);
  const hasLoadedNameRef = useRef(false);
  
  const speed = 60;
  const SPAWN_INTERVAL = 3000;
  const MIN_SPACING = 200;
  const [currentTime, setCurrentTime] = useState(() => Date.now());
  const lastSpawnTimeRef = useRef<number>(0);

  // FIX 2: Load playerName only on client after mount
  // useEffect(() => {
  //   if (!hasLoadedNameRef.current && typeof window !== 'undefined') {
  //     const savedName = localStorage.getItem('playerName') || '';
  //     if (savedName) {
  //       setPlayerName(savedName);
  //       setTempName(savedName);
  //     }
  //     hasLoadedNameRef.current = true;
  //   }
  // }, []);

  useEffect(() => {
    fetch('/data/foods.json')
      .then(res => res.json())
      .then((data: { normal: Food[] }) => {
        setNormalFoods(data.normal);
      })
      .catch(() => console.error('Failed to load foods'));
  }, []);

  const breakdown = useMemo(() => computeBreakdown(tray.filter(Boolean) as Food[]), [tray]);

  useEffect(() => {
    const updateWidth = () => {
      if (conveyorRef.current) {
        setContainerWidth(conveyorRef.current.offsetWidth);
      }
    };
    
    updateWidth();
    window.addEventListener('resize', updateWidth);
    
    return () => {
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  useEffect(() => {
    if (gameOver) return;
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 50);
    return () => clearInterval(interval);
  }, [gameOver]);

  useEffect(() => {
    if (gameOver || timeLeft <= 0) return;
    const timer = setTimeout(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameOver(true);
          finishAudioRef.current?.play().catch(console.error);
          setTimeout(() => setShowResult(true), 500);
        }
        return Math.max(0, prev - 1);
      });
    }, 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, gameOver]);

  useEffect(() => {
    const bgAudio = bgAudioRef.current;
    if (bgAudio) {
      bgAudio.loop = true;
      bgAudio.volume = 0.3;
      const playPromise = bgAudio.play();
      if (playPromise !== undefined) {
        playPromise.catch(e => console.log('Autoplay prevented:', e));
      }
    }
  }, []);

  useEffect(() => {
    if (normalFoods.length === 0 || gameOver) return;
    
    const initialCount = 3;
    const initialFoods: ConveyorItem[] = [];
    const now = Date.now();
    
    for (let i = 0; i < initialCount; i++) {
      const randomFood = normalFoods[Math.floor(Math.random() * normalFoods.length)];
      const uniqueId = `${randomFood.id}-${now}-initial-${i}`;
      const timeOffset = i * (MIN_SPACING / speed) * 1000;
      initialFoods.push({
        id: uniqueId,
        food: randomFood,
        spawnTime: now - timeOffset
      });
    }
    
    lastSpawnTimeRef.current = now;
    const timer = setTimeout(() => {
      setConveyorItems(initialFoods);
    }, 0);
    return () => clearTimeout(timer);
  }, [normalFoods, gameOver, MIN_SPACING, speed]);

  useEffect(() => {
    if (gameOver || normalFoods.length === 0) return;
    
    const interval = setInterval(() => {
      const now = Date.now();
      const timeSinceLastSpawn = now - lastSpawnTimeRef.current;
      
      if (timeSinceLastSpawn >= SPAWN_INTERVAL) {
        const randomFood = normalFoods[Math.floor(Math.random() * normalFoods.length)];
        const uniqueId = `${randomFood.id}-${now}-${Math.random()}`;
        
        setConveyorItems(prev => {
          if (prev.length > 0) {
            const lastItem = prev[prev.length - 1];
            const lastItemDistance = ((now - lastItem.spawnTime) / 1000) * speed;
            
            if (lastItemDistance < MIN_SPACING) {
              return prev;
            }
          }
          
          lastSpawnTimeRef.current = now;
          return [...prev, { id: uniqueId, food: randomFood, spawnTime: now }];
        });
      }
    }, 500);
    
    return () => clearInterval(interval);
  }, [normalFoods, gameOver, SPAWN_INTERVAL, MIN_SPACING, speed]);

  useEffect(() => {
    if (gameOver) return;
    const interval = setInterval(() => {
      setConveyorItems((prev) => {
        const now = Date.now();
        return prev.filter((item) => {
          const timeElapsed = (now - item.spawnTime) / 1000;
          const traveled = timeElapsed * speed;
          return traveled < containerWidth + 200;
        });
      });
    }, 500);
    return () => clearInterval(interval);
  }, [containerWidth, gameOver, speed]);

  // FIX 3: Create stable sensors that don't change between renders
  const dndSensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const [activeDragItem, setActiveDragItem] = useState<ConveyorItem | null>(null);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const itemId = event.active.id as string;
    const item = conveyorItems.find(i => i.id === itemId);
    if (item) {
      setActiveDragItem(item);
    }
  }, [conveyorItems]);

  const handleDragCancel = useCallback(() => {
    setActiveDragItem(null);
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    if (gameOver) return;
    const { active, over } = event;
    const itemId = active.id as string;
    
    setActiveDragItem(null);
    setConveyorItems((prev) => prev.filter(item => item.id !== itemId));
    
    if (over && typeof over.id === 'string' && over.id.startsWith('slice-')) {
      const sliceIndex = parseInt(over.id.split('-')[1]);
      setTray((currTray) => {
        if (currTray[sliceIndex] === null) {
          const foodId = itemId.split('-')[0];
          const food = normalFoods.find(f => f.id === foodId);
          return currTray.map((f, i) => (i === sliceIndex ? (food || null) : f));
        }
        return currTray;
      });
    }
  }, [gameOver, normalFoods]);

  const handleRemove = useCallback((index: number) => {
    setTray(prev => prev.map((f, i) => i === index ? null : f));
  }, []);

  const handleNewGame = useCallback(() => {
    setTray(Array(6).fill(null));
    setConveyorItems([]);
    setTimeLeft(45);
    setGameOver(false);
    setShowResult(false);
    lastSpawnTimeRef.current = 0;
  }, []);

  const handleRestartToHome = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('playerName');
      } catch (error) {
        console.error('Error clearing localStorage:', error);
      }
    }
    router.push('/');
  }, [router]);

  const handleConfirmUsername = useCallback(() => {
    const trimmedName = tempName.trim();
    if (trimmedName) {
      setPlayerName(trimmedName);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('playerName', trimmedName);
        } catch (error) {
          console.error('Error saving to localStorage:', error);
        }
      }
      setShowUsernameModal(false);
    }
  }, [tempName]);

  const handleOpenUsernameModal = useCallback(() => {
    setTempName(playerName);
    setShowUsernameModal(true);
  }, [playerName]);

  const handleFinish = useCallback(() => {
    if (gameOver) return;
    setGameOver(true);
    finishAudioRef.current?.play().catch(console.error);
    setTimeout(() => setShowResult(true), 500);
  }, [gameOver]);

  return (
    <>
      <audio ref={bgAudioRef} src="/background.mp3" preload="auto" style={{ display: 'none' }} />
      <audio ref={finishAudioRef} src="/finished.mp3" preload="auto" style={{ display: 'none' }} />
      <DndContext
        sensors={dndSensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-yellow-50 to-pink-50 p-2 sm:p-4 pb-24 md:pb-12">
          <Header 
            playerName={playerName} 
            timeLeft={timeLeft} 
            gameOver={gameOver} 
            setPlayerName={handleOpenUsernameModal} 
            showUsernameModal={showUsernameModal} 
            setShowUsernameModal={setShowUsernameModal} 
          />
        
        <div className="space-y-6 sm:space-y-8 mt-4">
          <div className="relative">
            <h2 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-blue-600 to-pink-600 bg-clip-text text-transparent mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3 drop-shadow-lg">
              🍕 Conveyor Belt
            </h2>
            <div
              ref={conveyorRef}
              className="w-full overflow-hidden h-48 sm:h-56 md:h-60 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-green-400/20 via-yellow-400/20 to-pink-400/20 p-4 sm:p-6 shadow-2xl border-3 sm:border-4 border-blue-400/50 shadow-blue-500/30 backdrop-blur-xl relative"
            >
              {!gameOver && (
                <motion.div
                  className="absolute inset-0 pointer-events-none"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0.3, 0.5, 0.3] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <div className="absolute top-1/2 left-4 -translate-y-1/2 text-blue-500/40 text-2xl">
                    👆 Drag me
                  </div>
                </motion.div>
              )}
              
              {conveyorItems.map((item) => {
                const timeElapsed = (currentTime - item.spawnTime) / 1000;
                const leftPos = Math.max(containerWidth - (timeElapsed * speed), -200);
                if (leftPos < -200) return null;
                return (
                  <motion.div
                    key={item.id}
                    className="absolute top-1/2 -translate-y-1/2 w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 touch-manipulation"
                    style={{ 
                      left: `${leftPos}px`,
                      cursor: gameOver ? 'default' : 'grab',
                    }}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{
                      scale: 1,
                      opacity: 1,
                      y: [0, -4, 0],
                      rotate: [-1, 1, -1]
                    }}
                    transition={{
                      scale: { duration: 0.3, type: 'spring' },
                      y: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
                      rotate: { duration: 3, repeat: Infinity, ease: 'easeInOut' }
                    }}
                  >
                    <FoodCard food={item.food} id={item.id} draggable={!gameOver} />
                  </motion.div>
                );
              })}
            </div>
          </div>

          <MealTray tray={tray} onRemove={handleRemove} gameOver={gameOver} />

          <div className="flex justify-center gap-3 sm:gap-4 mt-6 sm:mt-8 pt-4 flex-wrap px-2">
            <motion.button
              onClick={handleFinish}
              disabled={gameOver}
              className="px-8 sm:px-12 py-4 sm:py-6 bg-gradient-to-r from-emerald-500 to-green-600 text-white text-lg sm:text-xl md:text-2xl font-black rounded-2xl sm:rounded-3xl shadow-2xl border-3 sm:border-4 border-emerald-400/60 hover:shadow-[0_0_40px_rgba(34,197,94,0.8)] hover:scale-105 active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none backdrop-blur-xl touch-manipulation"
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
            >
              Finish Complete ✅
            </motion.button>
            <RestartButton onRestart={handleRestartToHome} disabled={false} />
          </div>
        </div>

        {showUsernameModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              className="bg-white/95 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl max-w-sm w-full border-4 border-pink-200"
            >
              <h3 className="text-xl sm:text-2xl font-black text-center mb-4 sm:mb-6 bg-gradient-to-r from-blue-600 to-pink-600 bg-clip-text text-transparent">
                Change Username
              </h3>
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                className="w-full p-3 sm:p-4 text-lg sm:text-xl font-bold text-center text-black rounded-2xl border-4 border-pink-300/50 focus:border-pink-500/80 focus:text-black shadow-inner focus:shadow-pink-500/25 transition-all duration-300 bg-gradient-to-r from-pink-50 to-yellow-50"
                autoFocus
              />
              <div className="flex gap-3 sm:gap-4 mt-4 sm:mt-6">
                <motion.button
                  onClick={handleConfirmUsername}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-500 to-green-600 text-white font-black rounded-2xl shadow-xl hover:shadow-[0_0_20px_rgba(34,197,94,0.6)] hover:scale-105 active:scale-95 transition-all touch-manipulation"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Confirm ✓
                </motion.button>
                <motion.button
                  onClick={() => setShowUsernameModal(false)}
                  className="flex-1 px-4 py-3 bg-white border-4 border-gray-300 text-gray-800 font-black rounded-2xl shadow-xl hover:shadow-lg hover:scale-105 active:scale-95 transition-all touch-manipulation"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Cancel ✕
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
        <ResultModal
          breakdown={breakdown}
          playerName={playerName}
          tray={tray.filter(Boolean) as Food[]}
          isOpen={showResult}
          onClose={() => setShowResult(false)}
          onNewGame={handleNewGame}
        />
        
        {activeDragItem && (
          <div 
            className="fixed pointer-events-none z-[9999]"
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
            }}
          >
            <motion.div
              initial={{ scale: 1 }}
              animate={{ scale: 1.3, rotate: 5 }}
              className="absolute"
              style={{
                position: 'absolute',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-[24px] shadow-[0_0_60px_rgba(255,0,150,0.8)] border-4 border-pink-400 transition-all duration-200 flex flex-col items-center justify-center p-4 bg-gradient-to-br from-yellow-100 via-pink-100 to-green-100 backdrop-blur-xl">
                <img
                  src={activeDragItem.food.image}
                  alt={activeDragItem.food.name}
                  className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-[20px] mb-2 shadow-2xl"
                  draggable={false}
                />
                <span className="text-sm sm:text-base font-black text-black text-center px-2 py-1 truncate bg-white/95 rounded-xl shadow-lg border-2 border-white w-full">
                  {activeDragItem.food.name}
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </DndContext>
    </>
  );
}

// // app/game/page.tsx
// 'use client';

// import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
// import { useRouter } from 'next/navigation';
// import { motion } from 'framer-motion';
// import {
//   DndContext,
//   closestCenter,
//   DragEndEvent,
//   DragStartEvent,
//   MouseSensor,
//   TouchSensor,
//   useSensor,
//   useSensors,
//   PointerSensor,
// } from '@dnd-kit/core';
// import { Food } from '@/types/food';

// interface ConveyorItem {
//   id: string;
//   food: Food;
//   spawnTime: number;
// }
// import { computeBreakdown } from '@/utils/scoring';
// import Header from '@/components/Header';
// import FoodCard from '@/components/FoodCard';
// import MealTray from '@/components/MealTray';
// import ResultModal from '@/components/ResultModal';
// import RestartButton from '@/components/RestartButton';

// export default function Game() {
//   const router = useRouter();
//   const [playerName, setPlayerName] = useState(() => {
//     if (typeof window !== 'undefined') {
//       return localStorage.getItem('playerName') || '';
//     }
//     return '';
//   });
//   const [showUsernameModal, setShowUsernameModal] = useState(false);
//   const [tempName, setTempName] = useState(playerName);
//   const [tray, setTray] = useState<(Food | null)[]>(Array(6).fill(null));
//   const [normalFoods, setNormalFoods] = useState<Food[]>([]);
//   const [conveyorItems, setConveyorItems] = useState<ConveyorItem[]>([]);
//   const [showResult, setShowResult] = useState(false);
//   const [timeLeft, setTimeLeft] = useState(45);
//   const [gameOver, setGameOver] = useState(false);
//   const conveyorRef = useRef<HTMLDivElement>(null);
//   const [containerWidth, setContainerWidth] = useState(0);
//   const bgAudioRef = useRef<HTMLAudioElement>(null);
//   const finishAudioRef = useRef<HTMLAudioElement>(null);
  
//   // Improved constants for better spacing
//   const speed = 60; // px per second
//   const SPAWN_INTERVAL = 3000; // Fixed 3 second interval
//   const MIN_SPACING = 200; // Minimum spacing between items in px
//   const [currentTime, setCurrentTime] = useState(() => Date.now());
//   const lastSpawnTimeRef = useRef<number>(0);


//   useEffect(() => {
//     fetch('/data/foods.json')
//       .then(res => res.json())
//       .then((data: { normal: Food[] }) => {
//         setNormalFoods(data.normal);
//       })
//       .catch(() => console.error('Failed to load foods'));
//   }, []);

//   const breakdown = useMemo(() => computeBreakdown(tray.filter(Boolean) as Food[]), [tray]);

//   // Resize observer for conveyor width
//   useEffect(() => {
//     const updateWidth = () => {
//       if (conveyorRef.current) {
//         setContainerWidth(conveyorRef.current.offsetWidth);
//       }
//     };
    
//     updateWidth();
//     window.addEventListener('resize', updateWidth);
    
//     return () => {
//       window.removeEventListener('resize', updateWidth);
//     };
//   }, []);

//   // Update current time for animation
//   useEffect(() => {
//     if (gameOver) return;
//     const interval = setInterval(() => {
//       setCurrentTime(Date.now());
//     }, 50); // Update every 50ms for smooth animation
//     return () => clearInterval(interval);
//   }, [gameOver]);

//   // Timer countdown
//   useEffect(() => {
//     if (gameOver || timeLeft <= 0) return;
//     const timer = setTimeout(() => {
//       setTimeLeft((prev) => {
//         if (prev <= 1) {
//           setGameOver(true);
//           finishAudioRef.current?.play().catch(console.error);
//           setTimeout(() => setShowResult(true), 500);
//         }
//         return Math.max(0, prev - 1);
//       });
//     }, 1000);
//     return () => clearTimeout(timer);
//   }, [timeLeft, gameOver]);

//   // Background audio
//   useEffect(() => {
//     const bgAudio = bgAudioRef.current;
//     if (bgAudio) {
//       bgAudio.loop = true;
//       bgAudio.volume = 0.3;
//       const playPromise = bgAudio.play();
//       if (playPromise !== undefined) {
//         playPromise.catch(e => console.log('Autoplay prevented:', e));
//       }
//     }
//   }, []);

//   // IMPROVED: Spawn initial foods with proper spacing
//   useEffect(() => {
//     if (normalFoods.length === 0 || gameOver) return;
    
//     const initialCount = 3;
//     const initialFoods: ConveyorItem[] = [];
//     const now = Date.now();
    
//     for (let i = 0; i < initialCount; i++) {
//       const randomFood = normalFoods[Math.floor(Math.random() * normalFoods.length)];
//       const uniqueId = `${randomFood.id}-${now}-initial-${i}`;
//       // Space them out with proper distance calculated from speed
//       const timeOffset = i * (MIN_SPACING / speed) * 1000; // Convert to milliseconds
//       initialFoods.push({
//         id: uniqueId,
//         food: randomFood,
//         spawnTime: now - timeOffset
//       });
//     }
    
//     lastSpawnTimeRef.current = now;
//     const timer = setTimeout(() => {
//       setConveyorItems(initialFoods);
//     }, 0);
//     return () => clearTimeout(timer);
//   }, [normalFoods, gameOver]);

//   // IMPROVED: Continuous spawning with proper spacing check
//   useEffect(() => {
//     if (gameOver || normalFoods.length === 0) return;
    
//     const interval = setInterval(() => {
//       const now = Date.now();
//       const timeSinceLastSpawn = now - lastSpawnTimeRef.current;
      
//       // Only spawn if enough time has passed for proper spacing
//       if (timeSinceLastSpawn >= SPAWN_INTERVAL) {
//         const randomFood = normalFoods[Math.floor(Math.random() * normalFoods.length)];
//         const uniqueId = `${randomFood.id}-${now}-${Math.random()}`;
        
//         setConveyorItems(prev => {
//           // Check if the last item has moved far enough
//           if (prev.length > 0) {
//             const lastItem = prev[prev.length - 1];
//             const lastItemDistance = ((now - lastItem.spawnTime) / 1000) * speed;
            
//             // Only add new item if last item has moved enough
//             if (lastItemDistance < MIN_SPACING) {
//               return prev;
//             }
//           }
          
//           lastSpawnTimeRef.current = now;
//           return [...prev, { id: uniqueId, food: randomFood, spawnTime: now }];
//         });
//       }
//     }, 500); // Check every 500ms
    
//     return () => clearInterval(interval);
//   }, [normalFoods, gameOver]);

//   // Cleanup offscreen items periodically
//   useEffect(() => {
//     if (gameOver) return;
//     const interval = setInterval(() => {
//       setConveyorItems((prev) => {
//         const now = Date.now();
//         return prev.filter((item) => {
//           const timeElapsed = (now - item.spawnTime) / 1000;
//           const traveled = timeElapsed * speed;
//           return traveled < containerWidth + 200;
//         });
//       });
//     }, 500);
//     return () => clearInterval(interval);
//   }, [containerWidth, gameOver, speed]);

//   // IMPROVED: Better touch sensors for mobile
//   const sensors = useSensors(
//     useSensor(PointerSensor, {
//       activationConstraint: {
//         distance: 5, // Reduced for more responsive feel
//       },
//     }),
//     useSensor(TouchSensor, {
//       activationConstraint: {
//         delay: 100, // Shorter delay
//         tolerance: 10, // More tolerance for easier dragging
//       },
//     }),
//     useSensor(MouseSensor, {
//       activationConstraint: {
//         distance: 5,
//       },
//     })
//   );

//   // Custom drag overlay for better visual feedback
//   const [activeDragItem, setActiveDragItem] = useState<ConveyorItem | null>(null);

//   const handleDragStart = useCallback((event: DragStartEvent) => {
//     const itemId = event.active.id as string;
//     const item = conveyorItems.find(i => i.id === itemId);
//     if (item) {
//       setActiveDragItem(item);
//     }
//   }, [conveyorItems]);

//   const handleDragCancel = useCallback(() => {
//     setActiveDragItem(null);
//   }, []);

//   const handleDragEnd = useCallback((event: DragEndEvent) => {
//     if (gameOver) return;
//     const { active, over } = event;
//     const itemId = active.id as string;
    
//     // Clear drag overlay
//     setActiveDragItem(null);
    
//     // Remove from conveyor
//     setConveyorItems((prev) => prev.filter(item => item.id !== itemId));
    
//     if (over && typeof over.id === 'string' && over.id.startsWith('slice-')) {
//       const sliceIndex = parseInt(over.id.split('-')[1]);
//       setTray((currTray) => {
//         if (currTray[sliceIndex] === null) {
//           const foodId = itemId.split('-')[0];
//           const food = normalFoods.find(f => f.id === foodId);
//           return currTray.map((f, i) => (i === sliceIndex ? (food || null) : f));
//         }
//         return currTray;
//       });
//     }
//   }, [gameOver, normalFoods]);

//   const handleRemove = useCallback((index: number) => {
//     setTray(prev => prev.map((f, i) => i === index ? null : f));
//   }, []);

//   const handleNewGame = useCallback(() => {
//     setTray(Array(6).fill(null));
//     setConveyorItems([]);
//     setTimeLeft(45);
//     setGameOver(false);
//     setShowResult(false);
//     lastSpawnTimeRef.current = 0;
//   }, []);

//   const handleRestartToHome = useCallback(() => {
//     if (typeof window !== 'undefined') {
//       try {
//         localStorage.removeItem('playerName');
//       } catch (error) {
//         console.error('Error clearing localStorage:', error);
//       }
//     }
//     router.push('/');
//   }, [router]);

//   const handleConfirmUsername = useCallback(() => {
//     const trimmedName = tempName.trim();
//     if (trimmedName) {
//       setPlayerName(trimmedName);
//       if (typeof window !== 'undefined') {
//         try {
//           localStorage.setItem('playerName', trimmedName);
//         } catch (error) {
//           console.error('Error saving to localStorage:', error);
//         }
//       }
//       setShowUsernameModal(false);
//     }
//   }, [tempName]);

//   const handleOpenUsernameModal = useCallback(() => {
//     setTempName(playerName);
//     setShowUsernameModal(true);
//   }, [playerName]);

//   const handleFinish = useCallback(() => {
//     if (gameOver) return;
//     setGameOver(true);
//     finishAudioRef.current?.play().catch(console.error);
//     setTimeout(() => setShowResult(true), 500);
//   }, [gameOver]);

//   return (
//     <>
//       <audio ref={bgAudioRef} src="/background.mp3" preload="auto" style={{ display: 'none' }} />
//       <audio ref={finishAudioRef} src="/finished.mp3" preload="auto" style={{ display: 'none' }} />
//       <DndContext
//         sensors={!gameOver ? sensors : undefined}
//         collisionDetection={closestCenter}
//         onDragStart={handleDragStart}
//         onDragEnd={handleDragEnd}
//         onDragCancel={handleDragCancel}
//       >
//         <div className="min-h-screen bg-gradient-to-br from-blue-50 via-yellow-50 to-pink-50 p-2 sm:p-4 pb-24 md:pb-12">
//           <Header playerName={playerName} timeLeft={timeLeft} gameOver={gameOver} setPlayerName={handleOpenUsernameModal} showUsernameModal={showUsernameModal} setShowUsernameModal={setShowUsernameModal} />
        
//         <div className="space-y-6 sm:space-y-8 mt-4">
//           <div className="relative">
//             <h2 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-blue-600 to-pink-600 bg-clip-text text-transparent mb-4 sm:mb-6 flex items-center gap-2 sm:gap-3 drop-shadow-lg">
//               🍕 Conveyor Belt
//             </h2>
//             <div
//               ref={conveyorRef}
//               className="w-full overflow-hidden h-48 sm:h-56 md:h-60 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-green-400/20 via-yellow-400/20 to-pink-400/20 p-4 sm:p-6 shadow-2xl border-3 sm:border-4 border-blue-400/50 shadow-blue-500/30 backdrop-blur-xl relative"
//             >
//               {/* Improved touch area indicator */}
//               {!gameOver && (
//                 <motion.div
//                   className="absolute inset-0 pointer-events-none"
//                   initial={{ opacity: 0 }}
//                   animate={{ opacity: [0.3, 0.5, 0.3] }}
//                   transition={{ duration: 2, repeat: Infinity }}
//                 >
//                   <div className="absolute top-1/2 left-4 -translate-y-1/2 text-blue-500/40 text-2xl">
//                     👆 Drag me
//                   </div>
//                 </motion.div>
//               )}
              
//               {conveyorItems.map((item) => {
//                 const timeElapsed = (currentTime - item.spawnTime) / 1000;
//                 const leftPos = Math.max(containerWidth - (timeElapsed * speed), -200);
//                 if (leftPos < -200) return null;
//                 return (
//                   <motion.div
//                     key={item.id}
//                     className="absolute top-1/2 -translate-y-1/2 w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 touch-manipulation"
//                     style={{ 
//                       left: `${leftPos}px`,
//                       cursor: gameOver ? 'default' : 'grab',
//                     }}
//                     initial={{ scale: 0.8, opacity: 0 }}
//                     animate={{
//                       scale: 1,
//                       opacity: 1,
//                       y: [0, -4, 0],
//                       rotate: [-1, 1, -1]
//                     }}
//                     transition={{
//                       scale: { duration: 0.3, type: 'spring' },
//                       y: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
//                       rotate: { duration: 3, repeat: Infinity, ease: 'easeInOut' }
//                     }}
//                   >
//                     <FoodCard food={item.food} id={item.id} draggable={!gameOver} />
//                   </motion.div>
//                 );
//               })}
//             </div>
//           </div>

//           <MealTray tray={tray} onRemove={handleRemove} gameOver={gameOver} />

//           <div className="flex justify-center gap-3 sm:gap-4 mt-6 sm:mt-8 pt-4 flex-wrap px-2">
//             <motion.button
//               onClick={handleFinish}
//               disabled={gameOver}
//               className="px-8 sm:px-12 py-4 sm:py-6 bg-gradient-to-r from-emerald-500 to-green-600 text-white text-lg sm:text-xl md:text-2xl font-black rounded-2xl sm:rounded-3xl shadow-2xl border-3 sm:border-4 border-emerald-400/60 hover:shadow-[0_0_40px_rgba(34,197,94,0.8)] hover:scale-105 active:scale-95 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none backdrop-blur-xl touch-manipulation"
//               whileHover={{ y: -4 }}
//               whileTap={{ scale: 0.98 }}
//             >
//               Finish Complete ✅
//             </motion.button>
//             <RestartButton onRestart={handleRestartToHome} disabled={false} />
//           </div>
//         </div>

//         {showUsernameModal && (
//           <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//             <motion.div
//               initial={{ scale: 0.7, opacity: 0 }}
//               animate={{ scale: 1, opacity: 1 }}
//               exit={{ scale: 0.7, opacity: 0 }}
//               className="bg-white/95 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl max-w-sm w-full border-4 border-pink-200"
//             >
//               <h3 className="text-xl sm:text-2xl font-black text-center mb-4 sm:mb-6 bg-gradient-to-r from-blue-600 to-pink-600 bg-clip-text text-transparent">
//                 Change Username
//               </h3>
//               <input
//                 type="text"
//                 value={tempName}
//                 onChange={(e) => setTempName(e.target.value)}
//                 className="w-full p-3 sm:p-4 text-lg sm:text-xl font-bold text-center text-black rounded-2xl border-4 border-pink-300/50 focus:border-pink-500/80 focus:text-black shadow-inner focus:shadow-pink-500/25 transition-all duration-300 bg-gradient-to-r from-pink-50 to-yellow-50"
//                 autoFocus
//               />
//               <div className="flex gap-3 sm:gap-4 mt-4 sm:mt-6">
//                 <motion.button
//                   onClick={handleConfirmUsername}
//                   className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-500 to-green-600 text-white font-black rounded-2xl shadow-xl hover:shadow-[0_0_20px_rgba(34,197,94,0.6)] hover:scale-105 active:scale-95 transition-all touch-manipulation"
//                   whileHover={{ y: -2 }}
//                   whileTap={{ scale: 0.95 }}
//                 >
//                   Confirm ✓
//                 </motion.button>
//                 <motion.button
//                   onClick={() => setShowUsernameModal(false)}
//                   className="flex-1 px-4 py-3 bg-white border-4 border-gray-300 text-gray-800 font-black rounded-2xl shadow-xl hover:shadow-lg hover:scale-105 active:scale-95 transition-all touch-manipulation"
//                   whileHover={{ y: -2 }}
//                   whileTap={{ scale: 0.95 }}
//                 >
//                   Cancel ✕
//                 </motion.button>
//               </div>
//             </motion.div>
//           </div>
//         )}
//         <ResultModal
//           breakdown={breakdown}
//           playerName={playerName}
//           tray={tray.filter(Boolean) as Food[]}
//           isOpen={showResult}
//           onClose={() => setShowResult(false)}
//           onNewGame={handleNewGame}
//         />
        
//         {/* Custom Drag Overlay - appears on top of everything */}
//         {activeDragItem && (
//           <div 
//             className="fixed pointer-events-none z-[9999]"
//             style={{
//               position: 'fixed',
//               top: 0,
//               left: 0,
//               width: '100%',
//               height: '100%',
//             }}
//           >
//             <motion.div
//               initial={{ scale: 1 }}
//               animate={{ scale: 1.3, rotate: 5 }}
//               className="absolute"
//               style={{
//                 position: 'absolute',
//                 transform: 'translate(-50%, -50%)',
//               }}
//             >
//               <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-[24px] shadow-[0_0_60px_rgba(255,0,150,0.8)] border-4 border-pink-400 transition-all duration-200 flex flex-col items-center justify-center p-4 bg-gradient-to-br from-yellow-100 via-pink-100 to-green-100 backdrop-blur-xl">
//                 <img
//                   src={activeDragItem.food.image}
//                   alt={activeDragItem.food.name}
//                   className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-[20px] mb-2 shadow-2xl"
//                   draggable={false}
//                 />
//                 <span className="text-sm sm:text-base font-black text-black text-center px-2 py-1 truncate bg-white/95 rounded-xl shadow-lg border-2 border-white w-full">
//                   {activeDragItem.food.name}
//                 </span>
//               </div>
//             </motion.div>
//           </div>
//         )}
//       </div>
//     </DndContext>
//     </>
//   );
// }

