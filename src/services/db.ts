/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Observation } from '../types';

const STORAGE_KEY = 'daily_observation_log_db';

// Helper to calculate date relative to today (YYYY-MM-DD in local timezone)
const getRelativeDateString = (offsetDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Seed initial observations for past 14 days
const INITIAL_SEEDED_OBSERVATIONS: Observation[] = [
  {
    id: 1,
    date: getRelativeDateString(13),
    studyHours: 4.5,
    topicsCovered: 'Advanced TypeScript, React State Architecture',
    exerciseName: 'Evening Jogging',
    exerciseDetails: '3 miles outdoors',
    exerciseDuration: 30,
    wakeUp: 1,
    water: 1,
    exerciseHabit: 1,
    studyHabit: 1,
    sleepEarly: 0,
    rating: 8,
    notes: 'Good progress on React code architecture. Ran outdoor route. Missed sleeping early.'
  },
  {
    id: 2,
    date: getRelativeDateString(12),
    studyHours: 3.0,
    topicsCovered: 'CSS Variables & Tailwind v4 Theme extensions',
    exerciseName: 'Bodyweight Fitness',
    exerciseDetails: 'Pushups, Pullups, Squats - 3 sets',
    exerciseDuration: 40,
    wakeUp: 1,
    water: 1,
    exerciseHabit: 1,
    studyHabit: 0, // study habit checked? Let's say yes or no
    sleepEarly: 1,
    rating: 7,
    notes: 'Completed full full-body workout. Felt productive in the morning.'
  },
  {
    id: 3,
    date: getRelativeDateString(11),
    studyHours: 5.5,
    topicsCovered: 'Data Structures: HashMaps, Tree Traversal algorithms',
    exerciseName: 'Yoga/Stretching',
    exerciseDetails: 'Full body recovery routines',
    exerciseDuration: 20,
    wakeUp: 1,
    water: 0,
    exerciseHabit: 1,
    studyHabit: 1,
    sleepEarly: 1,
    rating: 9,
    notes: 'Super focused technical prep today. Hydration was low, need to drink more.'
  },
  {
    id: 4,
    date: getRelativeDateString(10),
    studyHours: 2.0,
    topicsCovered: 'NodeJS Event Loop & Buffer API internals',
    exerciseName: 'Cycling',
    exerciseDetails: 'Fast indoor trainer pace',
    exerciseDuration: 45,
    wakeUp: 0,
    water: 1,
    exerciseHabit: 1,
    studyHabit: 0,
    sleepEarly: 0,
    rating: 6,
    notes: 'Overslept in the morning. Had trouble keeping high study motivation.'
  },
  {
    id: 5,
    date: getRelativeDateString(9),
    studyHours: 6.0,
    topicsCovered: 'Database Normalization & SQL Triggers',
    exerciseName: 'Gym Workout',
    exerciseDetails: 'Deadlifts & Bench press session',
    exerciseDuration: 60,
    wakeUp: 1,
    water: 1,
    exerciseHabit: 1,
    studyHabit: 1,
    sleepEarly: 1,
    rating: 10,
    notes: 'Amazing day! Crushed my heavy deadlift set, spent 6 constructive hours on SQL.'
  },
  {
    id: 6,
    date: getRelativeDateString(8),
    studyHours: 0,
    topicsCovered: '',
    exerciseName: 'None (Rest Day)',
    exerciseDetails: 'Active recovery walk',
    exerciseDuration: 15,
    wakeUp: 1,
    water: 1,
    exerciseHabit: 0,
    studyHabit: 0,
    sleepEarly: 1,
    rating: 8,
    notes: 'Took a planned screen break. Slept early to charge batteries for the new week.'
  },
  {
    id: 7,
    date: getRelativeDateString(7),
    studyHours: 4.0,
    topicsCovered: 'System Design Fundamentals, Load Balancers',
    exerciseName: 'Evening Jogging',
    exerciseDetails: '3.5 miles around lake',
    exerciseDuration: 35,
    wakeUp: 1,
    water: 1,
    exerciseHabit: 1,
    studyHabit: 1,
    sleepEarly: 0,
    rating: 8,
    notes: 'Nice jogging. Began reviewing system design concepts.'
  },
  {
    id: 8,
    date: getRelativeDateString(6),
    studyHours: 5.0,
    topicsCovered: 'API Design & Idempotency guidelines',
    exerciseName: 'Bodyweight Fitness',
    exerciseDetails: 'Calisthenics progression',
    exerciseDuration: 45,
    wakeUp: 1,
    water: 1,
    exerciseHabit: 1,
    studyHabit: 1,
    sleepEarly: 1,
    rating: 9,
    notes: 'Very solid. Completed all study modules. Slept before 11 PM.'
  },
  {
    id: 9,
    date: getRelativeDateString(5),
    studyHours: 3.5,
    topicsCovered: 'TypeScript Conditional Types & Generics',
    exerciseName: 'Swimming',
    exerciseDetails: '30 laps high intensity',
    exerciseDuration: 40,
    wakeUp: 1,
    water: 0,
    exerciseHabit: 1,
    studyHabit: 1,
    sleepEarly: 1,
    rating: 7,
    notes: 'A bit fatigued after swimming, but finished generics review.'
  },
  {
    id: 10,
    date: getRelativeDateString(4),
    studyHours: 4.8,
    topicsCovered: 'IndexedDB, Service Workers offline strategies',
    exerciseName: 'Yoga',
    exerciseDetails: 'Hip opening & flexibility flow',
    exerciseDuration: 25,
    wakeUp: 1,
    water: 1,
    exerciseHabit: 1,
    studyHabit: 1,
    sleepEarly: 1,
    rating: 9,
    notes: 'Excellent flow today. Slept exceptionally early and woke up refreshed.'
  },
  {
    id: 11,
    date: getRelativeDateString(3),
    studyHours: 1.5,
    topicsCovered: 'Git Rebase, Stash & Conflict resolution guides',
    exerciseName: 'HIIT Workout',
    exerciseDetails: 'Tabata cardio drills x4',
    exerciseDuration: 25,
    wakeUp: 1,
    water: 1,
    exerciseHabit: 1,
    studyHabit: 0,
    sleepEarly: 0,
    rating: 6,
    notes: 'Short study day. Enjoyed high intensity interval workout.'
  },
  {
    id: 12,
    date: getRelativeDateString(2),
    studyHours: 6.2,
    topicsCovered: 'Docker Containment & Multi-stage builds',
    exerciseName: 'Stretching/Rest',
    exerciseDetails: 'Resting limbs post squats',
    exerciseDuration: 15,
    wakeUp: 1,
    water: 1,
    exerciseHabit: 0,
    studyHabit: 1,
    sleepEarly: 1,
    rating: 9,
    notes: 'A deep dive into Docker images optimizations. Drank 4L water.'
  },
  {
    id: 13,
    date: getRelativeDateString(1),
    studyHours: 4.0,
    topicsCovered: 'Flutter Widgets Tree & Keys architecture',
    exerciseName: 'Cycling',
    exerciseDetails: 'Outdoor road biking 10 miles',
    exerciseDuration: 50,
    wakeUp: 1,
    water: 1,
    exerciseHabit: 1,
    studyHabit: 1,
    sleepEarly: 1,
    rating: 10,
    notes: 'Spent hours understanding Flutter widget optimizations. Amazing road bike session!'
  },
];

export const DatabaseService = {
  // Retrieve all logs sorted by date descending (reverse chronological)
  getAllObservations(): Observation[] {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      // Seed initial logs on first load
      this.saveBulk(INITIAL_SEEDED_OBSERVATIONS);
      return INITIAL_SEEDED_OBSERVATIONS.sort((a, b) => b.date.localeCompare(a.date));
    }
    try {
      const parsed = JSON.parse(data) as Observation[];
      return parsed.sort((a, b) => b.date.localeCompare(a.date));
    } catch {
      return [];
    }
  },

  // Save multiple logs
  saveBulk(logs: Observation[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  },

  // Get observation by ID
  getObservationById(id: number): Observation | undefined {
    const logs = this.getAllObservations();
    return logs.find(log => log.id === id);
  },

  // Insert or update an observation
  saveObservation(observation: Omit<Observation, 'id'> & { id?: number }): Observation {
    const logs = this.getAllObservations();
    let updatedLog: Observation;

    if (observation.id) {
      // Update existing
      const index = logs.findIndex(log => log.id === observation.id);
      if (index !== -1) {
        updatedLog = { ...logs[index], ...observation } as Observation;
        logs[index] = updatedLog;
      } else {
        // Fall back to insert if id not found
        const nextId = logs.length > 0 ? Math.max(...logs.map(l => l.id)) + 1 : 1;
        updatedLog = { ...observation, id: nextId } as Observation;
        logs.push(updatedLog);
      }
    } else {
      // Insert new
      const nextId = logs.length > 0 ? Math.max(...logs.map(l => l.id)) + 1 : 1;
      updatedLog = { ...observation, id: nextId } as Observation;
      logs.push(updatedLog);
    }

    // Sort and save
    this.saveBulk(logs);
    return updatedLog;
  },

  // Delete observation
  deleteObservation(id: number): boolean {
    const logs = this.getAllObservations();
    const initialLength = logs.length;
    const filtered = logs.filter(log => log.id !== id);
    this.saveBulk(filtered);
    return filtered.length < initialLength;
  },

  // Get observation for a specific date (YYYY-MM-DD)
  getObservationByDate(date: string): Observation | undefined {
    const logs = this.getAllObservations();
    return logs.find(log => log.date === date);
  },

  /**
   * Helper to retrieve weekly calculations.
   * "This week" is calculated by looking at elements with matching dates in the current week window.
   * To be consistent and robust across times, we calculate:
   * Monday to Sunday offset bounds.
   */
  getWeeklySummary(targetDate = new Date()): {
    daysStudied: number;
    daysExercised: number;
    totalStudyHours: number;
    totalExerciseTime: number;
    habitSuccessRate: number;
    averageRating: number;
    startOfWeekStr: string;
    endOfWeekStr: string;
  } {
    const logs = this.getAllObservations();
    
    // Find current week's start (Monday) and end (Sunday)
    const currentDay = targetDate.getDay(); // 0 is Sunday
    const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;
    
    const monday = new Date(targetDate);
    monday.setDate(targetDate.getDate() + distanceToMonday);
    
    const sunday = new Date(targetDate);
    sunday.setDate(targetDate.getDate() + distanceToMonday + 6);

    const formatDateStr = (d: Date): string => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const date = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${date}`;
    };

    const startOfWeekStr = formatDateStr(monday);
    const endOfWeekStr = formatDateStr(sunday);

    // Filter logs that fall into this week
    const weeklyLogs = logs.filter(log => log.date >= startOfWeekStr && log.date <= endOfWeekStr);

    let daysStudied = 0;
    let daysExercised = 0;
    let totalStudyHours = 0;
    let totalExerciseTime = 0;
    let totalRating = 0;
    let habitCheckedCount = 0;
    let totalHabitsChecked = 0;

    weeklyLogs.forEach(log => {
      if (log.studyHours > 0) daysStudied++;
      if (log.exerciseDuration > 0) daysExercised++;
      totalStudyHours += log.studyHours;
      totalExerciseTime += log.exerciseDuration;
      totalRating += log.rating;

      // 5 habits total
      const habits = [log.wakeUp, log.water, log.exerciseHabit, log.studyHabit, log.sleepEarly];
      totalHabitsChecked += habits.filter(h => h === 1).length;
      habitCheckedCount += 5;
    });

    const averageRating = weeklyLogs.length > 0 ? Number((totalRating / weeklyLogs.length).toFixed(1)) : 0;
    const habitSuccessRate = habitCheckedCount > 0 ? Math.round((totalHabitsChecked / habitCheckedCount) * 100) : 0;

    return {
      daysStudied,
      daysExercised,
      totalStudyHours: Number(totalStudyHours.toFixed(1)),
      totalExerciseTime,
      habitSuccessRate,
      averageRating,
      startOfWeekStr,
      endOfWeekStr
    };
  },

  // Specific SQL Generator helper
  generateSQLDump(): string {
    const logs = this.getAllObservations();
    let sql = `-- Daily Observation Log - SQLite Table Storage Dump\n`;
    sql += `CREATE TABLE IF NOT EXISTS observations (\n`;
    sql += `  id INTEGER PRIMARY KEY AUTOINCREMENT,\n`;
    sql += `  date TEXT UNIQUE,\n`;
    sql += `  studyHours REAL,\n`;
    sql += `  topicsCovered TEXT,\n`;
    sql += `  exerciseName TEXT,\n`;
    sql += `  exerciseDetails TEXT,\n`;
    sql += `  exerciseDuration INTEGER,\n`;
    sql += `  wakeUp INTEGER,\n`;
    sql += `  water INTEGER,\n`;
    sql += `  exerciseHabit INTEGER,\n`;
    sql += `  studyHabit INTEGER,\n`;
    sql += `  sleepEarly INTEGER,\n`;
    sql += `  rating INTEGER,\n`;
    sql += `  notes TEXT\n`;
    sql += `);\n\n`;

    logs.forEach(log => {
      const notesEscaped = log.notes.replace(/'/g, "''");
      const topicsEscaped = log.topicsCovered.replace(/'/g, "''");
      const exeNameEscaped = log.exerciseName.replace(/'/g, "''");
      const exeDetailsEscaped = log.exerciseDetails.replace(/'/g, "''");

      sql += `INSERT INTO observations (id, date, studyHours, topicsCovered, exerciseName, exerciseDetails, exerciseDuration, wakeUp, water, exerciseHabit, studyHabit, sleepEarly, rating, notes) VALUES (${log.id}, '${log.date}', ${log.studyHours}, '${topicsEscaped}', '${exeNameEscaped}', '${exeDetailsEscaped}', ${log.exerciseDuration}, ${log.wakeUp}, ${log.water}, ${log.exerciseHabit}, ${log.studyHabit}, ${log.sleepEarly}, ${log.rating}, '${notesEscaped}');\n`;
    });

    return sql;
  },

  // Reset database back to seed values
  resetDatabase() {
    this.saveBulk(INITIAL_SEEDED_OBSERVATIONS);
    return INITIAL_SEEDED_OBSERVATIONS;
  }
};
