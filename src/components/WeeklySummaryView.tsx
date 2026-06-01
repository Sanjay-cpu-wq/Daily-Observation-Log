/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Award, 
  Calendar, 
  Clock, 
  Flame, 
  CheckSquare, 
  Smile, 
  ChevronLeft, 
  ChevronRight,
  BookOpen,
  Activity,
  Heart
} from 'lucide-react';
import { DatabaseService } from '../services/db';

interface WeeklySummaryViewProps {
  onNavigate: (view: string) => void;
}

export default function WeeklySummaryView({ onNavigate }: WeeklySummaryViewProps) {
  // We allow navigation between weeks.
  // offsetWeeks: 0 means current week, -1 is previous week, etc.
  const [offsetWeeks, setOffsetWeeks] = useState(0);

  // Calculate target date based on offset
  const getTargetDate = (): Date => {
    const d = new Date();
    d.setDate(d.getDate() + (offsetWeeks * 7));
    return d;
  };

  const currentTargetDate = getTargetDate();
  const summary = DatabaseService.getWeeklySummary(currentTargetDate);

  // Formatting date titles
  const mondayDate = new Date(summary.startOfWeekStr + 'T00:00:00');
  const sundayDate = new Date(summary.endOfWeekStr + 'T00:00:00');
  const formattedWeekRange = `${mondayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${sundayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

  // Performance coaching responses
  const getMotivationalAdvice = () => {
    const avgRating = summary.averageRating;
    const habitsRate = summary.habitSuccessRate;

    if (avgRating === 0) {
      return "No observation rows recorded for this week interval. Add some metrics to see your wellness review!";
    }
    
    if (avgRating >= 8 && habitsRate >= 80) {
      return "Elite tier performance! You maintained excellent habits compliance and scored exceptionally high self-ratings. Keep up this amazing momentum!";
    } else if (avgRating >= 6) {
      return "Very consistent progress! Most daily checklists were completed, and you showed sustainable focus pacing this week. Good job.";
    } else {
      return "A standard baseline week. Remember: small incremental changes stack up over time. Aim for 30 study minutes or 15 gym minutes tomorrow to kickstart a brand new streak and build fresh focus!";
    }
  };  return (
    <div className="space-y-6" id="weekly_summary_view_root">
      
      {/* Title & Chevron week-shifting buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-[#1C1B1F] dark:text-white">
            Automated Weekly Summaries
          </h2>
          <p className="text-sm text-geom-gray mt-1">
            Calculated key progress metrics, days studied, and success rates
          </p>
        </div>

        {/* Shifting toggles */}
        <div className="flex items-center gap-2 bg-geom-aside dark:bg-zinc-955 p-1 rounded-xl border border-geom-border-dark self-start">
          <button
            onClick={() => setOffsetWeeks(prev => prev - 1)}
            id="btn_prev_week"
            className="p-2 hover:bg-geom-panel rounded-lg transition text-geom-gray hover:text-geom-neutral cursor-pointer text-geom-primary"
            title="Previous Week"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <span 
            onClick={() => setOffsetWeeks(0)}
            className="text-xs font-black px-3 text-[#1C1B1F] dark:text-zinc-200 font-mono cursor-pointer hover:underline select-none"
            title="Reset to current week"
          >
            {offsetWeeks === 0 ? 'This Week' : `${offsetWeeks} Weeks Ago`}
          </span>

          <button
            onClick={() => setOffsetWeeks(prev => prev + 1)}
            id="btn_next_week"
            className="p-2 hover:bg-geom-panel rounded-lg transition text-geom-gray hover:text-geom-neutral cursor-pointer text-geom-primary"
            title="Next Week"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Week dates span card */}
      <div className="p-4 bg-geom-accent dark:bg-zinc-950 border border-geom-border-dark rounded-[20px] flex items-center justify-center gap-2 shadow-xs select-none">
        <Calendar className="w-4 h-4 text-geom-primary" />
        <span className="font-bold text-sm text-geom-dark dark:text-zinc-250 font-mono">
          {formattedWeekRange}
        </span>
      </div>

      {/* Grid of the 6 major parameters requested by prompt */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4" id="weekly_statistics_grid">
        
        {/* Days Studied */}
        <div className="bg-geom-bg border border-geom-border p-5 rounded-[28px] flex items-center gap-4">
          <div className="w-12 h-12 bg-geom-accent border border-geom-border-dark rounded-full flex items-center justify-center text-geom-primary shrink-0 select-none">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-extrabold text-geom-gray tracking-wider">Days Studied</p>
            <p className="text-xl font-black text-geom-neutral dark:text-white mt-0.5">
              {summary.daysStudied} <span className="text-xs text-geom-gray font-bold">/ 7 days</span>
            </p>
          </div>
        </div>

        {/* Days Exercised */}
        <div className="bg-geom-bg border border-geom-border p-5 rounded-[28px] flex items-center gap-4">
          <div className="w-12 h-12 bg-geom-accent border border-geom-border-dark rounded-full flex items-center justify-center text-geom-primary shrink-0 select-none">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-extrabold text-geom-gray tracking-wider">Days Exercised</p>
            <p className="text-xl font-black text-geom-neutral dark:text-white mt-0.5">
              {summary.daysExercised} <span className="text-xs text-geom-gray font-bold">/ 7 days</span>
            </p>
          </div>
        </div>

        {/* Total Study Hours */}
        <div className="bg-geom-bg border border-geom-border p-5 rounded-[28px] flex items-center gap-4">
          <div className="w-12 h-12 bg-geom-accent border border-geom-border-dark rounded-full flex items-center justify-center text-geom-primary shrink-0 select-none">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-extrabold text-geom-gray tracking-wider">Total Study Hours</p>
            <p className="text-xl font-black text-geom-neutral dark:text-white font-mono mt-0.5">
              {summary.totalStudyHours} <span className="text-xs font-sans font-bold text-geom-gray">hours</span>
            </p>
          </div>
        </div>

        {/* Total Exercise Time */}
        <div className="bg-geom-bg border border-geom-border p-5 rounded-[28px] flex items-center gap-4">
          <div className="w-12 h-12 bg-geom-accent border border-geom-border-dark rounded-full flex items-center justify-center text-geom-primary shrink-0 select-none">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-extrabold text-geom-gray tracking-wider">Total Exercise Time</p>
            <p className="text-xl font-black text-geom-neutral dark:text-white font-mono mt-0.5">
              {summary.totalExerciseTime} <span className="text-xs font-sans font-bold text-geom-gray">mins</span>
            </p>
          </div>
        </div>

        {/* Habit success rate percentage */}
        <div className="bg-geom-bg border border-geom-border p-5 rounded-[28px] flex items-center gap-4">
          <div className="w-12 h-12 bg-geom-accent border border-geom-border-dark rounded-full flex items-center justify-center text-geom-primary shrink-0 select-none">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-extrabold text-geom-gray tracking-wider">Habit Success Rate</p>
            <p className="text-xl font-black text-geom-neutral dark:text-white font-mono mt-0.5">
              {summary.habitSuccessRate}%
            </p>
          </div>
        </div>

        {/* Average Rating */}
        <div className="bg-geom-bg border border-geom-border p-5 rounded-[28px] flex items-center gap-4">
          <div className="w-12 h-12 bg-geom-accent border border-geom-border-dark rounded-full flex items-center justify-center text-geom-primary shrink-0 select-none">
            <Smile className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-extrabold text-geom-gray tracking-wider">Average Rating</p>
            <p className="text-xl font-black text-geom-neutral dark:text-white font-mono mt-0.5">
              {summary.averageRating} <span className="text-xs font-sans font-bold text-geom-gray">/ 10</span>
            </p>
          </div>
        </div>

      </div>

      {/* Motivational progress diagnostic review banner */}
      <div 
        className="p-6 rounded-[28px] bg-geom-primary text-white space-y-3 border border-geom-border-dark"
        id="weekly_motivational_guide"
      >
        <div className="flex items-center gap-2 text-white font-black text-sm tracking-widest uppercase font-mono">
          <Award className="w-5 h-5 text-geom-accent animate-pulse" />
          Progress Performance Review
        </div>
        <p className="text-sm text-white/95 font-medium leading-relaxed">
          {getMotivationalAdvice()}
        </p>
        <div className="flex items-center gap-1.5 text-[10px] font-black text-white/70 uppercase tracking-widest pt-1">
          <Heart className="w-3.5 h-3.5 text-geom-accent fill-geom-accent" />
          Your local wellness supervisor
        </div>
      </div>

    </div>
  );
}
