export interface Food {
  id: string;
  name: string;
  calories: number;
  protein: number;
  calcium: number;
  vitamin: number;
  image: string;
  category: string;
  penalty?: number;
}