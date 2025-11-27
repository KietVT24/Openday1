// utils/scoring.ts
import type { Food } from '@/types/food'; // giữ nguyên import nếu bạn đã định nghĩa type Food

export const TARGETS = {
  calories: 600,
  protein: 20,
  calcium: 400,
  vitamin: 10,
} as const;

type Nutrients = {
  calories: number;
  protein: number;
  calcium: number;
  vitamin: number;
};

export function computeNutrients(tray: Food[]): Nutrients & { penalty: number } {
  // Khởi tạo đầy đủ (không dùng Partial + non-null assertions)
  const totals: Nutrients = {
    calories: 0,
    protein: 0,
    calcium: 0,
    vitamin: 0,
  };

  let penalty = 0;

  for (const food of tray) {
    // Dùng toán tử nullish để an toàn nếu giá trị bị undefined
    totals.calories += food.calories ?? 0;
    totals.protein += food.protein ?? 0;
    totals.calcium += food.calcium ?? 0;
    totals.vitamin += food.vitamin ?? 0;

    // Nếu Food có trường penalty (số) thì cộng vào
    // (nếu type Food không khai báo penalty, ép kiểu tạm thời)
    if (typeof food.penalty === 'number') {
  penalty += food.penalty;
}
    // if (typeof (food as any).penalty === 'number') {
    //   penalty += (food as any).penalty as number;
    // }
  }

  return {
    calories: totals.calories,
    protein: totals.protein,
    calcium: totals.calcium,
    vitamin: totals.vitamin,
    penalty,
  };
}

export interface Breakdown {
  energyPercent: number;
  proteinPercent: number;
  calciumPercent: number;
  vitaminPercent: number;
  totalPercent: number;
}

export function computeBreakdown(tray: Food[]): Breakdown {
  const { calories, protein, calcium, vitamin, penalty } = computeNutrients(tray);

  const energyScore = Math.min(calories / TARGETS.calories, 1.2);
  const proteinScore = Math.min(protein / TARGETS.protein, 1.2);
  const calciumScore = Math.min(calcium / TARGETS.calcium, 1.2);
  const vitaminScore = Math.min(vitamin / TARGETS.vitamin, 1.2);

  const energyPercent = Math.round((energyScore / 1.2) * 100);
  const proteinPercent = Math.round((proteinScore / 1.2) * 100);
  const calciumPercent = Math.round((calciumScore / 1.2) * 100);
  const vitaminPercent = Math.round((vitaminScore / 1.2) * 100);

  let totalPercent =
    energyPercent * 0.35 +
    proteinPercent * 0.25 +
    calciumPercent * 0.25 +
    vitaminPercent * 0.15;

  totalPercent = Math.max(totalPercent - (penalty ?? 0), 0);
  totalPercent = Math.round(totalPercent);

  return {
    energyPercent,
    proteinPercent,
    calciumPercent,
    vitaminPercent,
    totalPercent,
  };
}

export function getMessage(score: number): { text: string; emoji: string } {
  if (score >= 90) return { text: 'Great!', emoji: '🏆' };
  if (score >= 70) return { text: 'Good!', emoji: '👍' };
  return { text: 'Needs Improvement', emoji: '📈' };
}



// import type { Food } from '@/types/food';

// export interface Assessment {
//   text: string;
//   emoji: string;
// }

// export function computeNutrients(tray: Food[]): {
//   calories: number;
//   protein: number;
//   calcium: number;
//   vitamin: number;
//   penalty: number;
// } {
//   const totals = { 
//     calories: 0, 
//     protein: 0, 
//     calcium: 0, 
//     vitamin: 0 
//   };
//   let penalty = 0;

//   for (const food of tray) {
//     totals.calories += food.calories;
//     totals.protein += food.protein;
//     totals.calcium += food.calcium;
//     totals.vitamin += food.vitamin;
//     if ('penalty' in food && food.penalty !== undefined) {
//       penalty += food.penalty;
//     }
//   }

//   return { ...totals, penalty };
// }

// export function computeAssessment(tray: Food[]): Assessment {
//   if (tray.length !== 6) {
//     return { text: 'Incomplete meal', emoji: '⚠️' };
//   }

//   const { calories, protein, vitamin } = computeNutrients(tray);
//   const avgCalories = calories / 6;
//   const avgProtein = protein / 6;
//   const avgVitamin = vitamin / 6;

//   // Categorize foods roughly
//   let carbCount = 0;
//   let protCount = 0;
//   let vegCount = 0;
//   let sugarCount = 0;

//   for (const food of tray) {
//     if (food.calories > 150 && food.protein < 5 && food.vitamin < 2) {
//       carbCount++;
//     } else if (food.protein > 15) {
//       protCount++;
//     } else if (food.calories < 60 && food.vitamin > 2) {
//       vegCount++;
//     } else if (food.calories > 250 || ('penalty' in food && food.penalty)) {
//       sugarCount++;
//     }
//   }

//   // Qualitative assessment
//   if (avgProtein < 8 && protCount < 2) {
//     return { text: 'Low protein', emoji: '🥩' };
//   }
//   if (sugarCount > 2 || avgCalories > 250) {
//     return { text: 'High sugar', emoji: '🍭' };
//   }
//   if (avgVitamin < 1.5 || vegCount < 2) {
//     return { text: 'Low veggies', emoji: '🥬' };
//   }
//   if (carbCount >= 3 && protCount >= 1 && vegCount >= 1) {
//     return { text: 'Balanced meal', emoji: '✅' };
//   }

//   return { text: 'Good variety', emoji: '👍' };
// }