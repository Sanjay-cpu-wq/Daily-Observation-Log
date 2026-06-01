/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Observation {
  id: number;
  date: string; // YYYY-MM-DD
  studyHours: number;
  topicsCovered: string;
  exerciseName: string;
  exerciseDetails: string;
  exerciseDuration: number;
  // Habits (stored as 0 or 1 to match SQLite INTEGER values)
  wakeUp: number;
  water: number;
  exerciseHabit: number;
  studyHabit: number;
  sleepEarly: number;
  rating: number; // 1-10
  notes: string;
}

export interface WeeklyStats {
  daysStudied: number;
  daysExercised: number;
  totalStudyHours: number;
  totalExerciseTime: number;
  habitSuccessRate: number; // percentage
  averageRating: number;
}
