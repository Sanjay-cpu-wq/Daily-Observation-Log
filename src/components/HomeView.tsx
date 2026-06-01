/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Calendar, 
  BookOpen, 
  Activity, 
  CheckCircle, 
  PlusCircle, 
  History, 
  Sparkles, 
  ChevronRight,
  TrendingUp,
  Award
} from 'lucide-react';
import { Observation } from '../types';
import { DatabaseService } from '../services/db';

interface HomeViewProps {
  onNavigate: (view: string, selectedId?: number) => void;
  onQuickAddToday: () => void;
  observations: Observation[];
}

export default function HomeView({ onNavigate, onQuickAddToday, observations }: HomeViewProps) {
  // Current date formatting
  const todayDateStr = new Date().toISOString().split('T')[0];
  const formattedTodayDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Fetch current week summary
  const weeklySummary = DatabaseService.getWeeklySummary();
  const todayLog = observations.find(obs => obs.date === todayDateStr);

  // Quick statistics
  const totalObservationsCount = observations.length;
  const recentLogs = observations.slice(0, 3);

  return (
    <div className="space-y-6" id="home_view_container">
      {/* Hero Welcome Header */}
      <div 
        className="p-6 rounded-[28px] bg-geom-aside dark:bg-zinc-900 border border-geom-border text-geom-neutral shadow-sm"
        id="home_hero_banner"
      >
        <div className="flex justify-between items-start">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-geom-accent text-geom-dark text-xs font-bold mb-3 select-none">
              <Sparkles className="w-3.5 h-3.5 text-geom-primary fill-geom-primary/20" />
              Daily Tracker Active
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl text-geom-neutral dark:text-white">Daily Observation Log</h1>
            <p className="text-sm text-geom-gray dark:text-zinc-400 mt-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-geom-primary" />
              {formattedTodayDate}
            </p>
          </div>
          <div className="p-3 bg-geom-accent/50 text-geom-primary rounded-2xl shadow-inner md:block hidden">
            <Award className="w-7 h-7" />
          </div>
        </div>

        {/* Today's log status badge inside hero banner */}
        <div className="mt-6 pt-5 border-t border-geom-border dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-3.5 h-3.5 rounded-full ${todayLog ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            <div>
              <p className="text-[10px] text-geom-gray dark:text-zinc-400 font-bold uppercase tracking-wider">Today's Log Status</p>
              <p className="text-sm font-extrabold text-[#1C1B1F] dark:text-white mt-0.5">
                {todayLog ? 'Completed successfully ✓' : "Awaiting today's metrics"}
              </p>
            </div>
          </div>
          {todayLog ? (
            <button
              onClick={() => onNavigate('detail', todayLog.id)}
              id="btn_view_today"
              className="px-5 py-2.5 bg-geom-accent text-geom-dark hover:bg-geom-border-dark dark:bg-geom-dark dark:text-geom-accent transition font-bold text-xs rounded-full border border-geom-border-dark cursor-pointer shadow-xs"
            >
              View Today's Log
            </button>
          ) : (
            <button
              onClick={onQuickAddToday}
              id="btn_add_today_quick"
              className="px-5 py-2.5 bg-geom-primary hover:bg-geom-primary/90 active:scale-95 transition font-bold text-xs rounded-full text-white flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              Add Today's Entry
            </button>
          )}
        </div>
      </div>

      {/* Week Progress Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="home_metric_grid">
        {/* Study Progress Box */}
        <div className="bg-geom-aside dark:bg-zinc-900 border border-geom-border p-5 rounded-[28px] flex items-start gap-4 hover:shadow-xs transition">
          <div className="p-3 bg-geom-accent text-geom-primary rounded-xl">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-geom-gray dark:text-zinc-400 block mb-0.5">Study Weekly Target</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black tracking-tight text-geom-neutral dark:text-white">{weeklySummary.totalStudyHours}h</span>
              <span className="text-xs text-geom-gray">logged this week</span>
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <div className="h-1.5 flex-1 bg-geom-border dark:bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-geom-primary rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min((weeklySummary.totalStudyHours / 20) * 100, 100)}%` }} // 20h as arbitrary week target
                />
              </div>
              <span className="text-xs font-mono font-bold text-geom-primary dark:text-geom-accent">
                {Math.round(Math.min((weeklySummary.totalStudyHours / 20) * 100, 100))}%
              </span>
            </div>
          </div>
        </div>

        {/* Exercise Progress Box */}
        <div className="bg-geom-aside dark:bg-zinc-900 border border-geom-border p-5 rounded-[28px] flex items-start gap-4 hover:shadow-xs transition shadow-xs">
          <div className="p-3 bg-geom-accent text-geom-primary rounded-xl">
            <Activity className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-geom-gray dark:text-zinc-400 block mb-0.5">Exercise Duration</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black tracking-tight text-geom-neutral dark:text-white">{weeklySummary.totalExerciseTime}m</span>
              <span className="text-xs text-geom-gray">active minutes</span>
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <div className="h-1.5 flex-1 bg-geom-border dark:bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-geom-primary rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min((weeklySummary.totalExerciseTime / 150) * 100, 100)}%` }} // 150 min weekly guideline
                />
              </div>
              <span className="text-xs font-mono font-bold text-geom-primary dark:text-geom-accent">
                {Math.round(Math.min((weeklySummary.totalExerciseTime / 150) * 100, 100))}%
              </span>
            </div>
          </div>
        </div>

        {/* Habits Progress Box */}
        <div className="bg-geom-aside dark:bg-zinc-900 border border-geom-border p-5 rounded-[28px] flex items-start gap-4 hover:shadow-xs transition shadow-xs">
          <div className="p-3 bg-geom-accent text-geom-primary rounded-xl">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-geom-gray dark:text-zinc-400 block mb-0.5">Habits Met Ratio</span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black tracking-tight text-geom-neutral dark:text-white">{weeklySummary.habitSuccessRate}%</span>
              <span className="text-xs text-geom-gray">completion avg</span>
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <div className="h-1.5 flex-1 bg-geom-border dark:bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-geom-primary rounded-full transition-all duration-500" 
                  style={{ width: `${weeklySummary.habitSuccessRate}%` }}
                />
              </div>
              <span className="text-xs font-mono font-bold text-geom-primary dark:text-geom-accent">
                {weeklySummary.habitSuccessRate}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Buttons / Navigation Links Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="home_quick_actions">
        <button
          onClick={() => onNavigate('add')}
          id="btn_navigate_add"
          className="flex items-center justify-between p-5 rounded-[24px] bg-geom-accent/40 border border-geom-border hover:bg-geom-accent text-geom-neutral dark:bg-geom-dark/15 dark:border-zinc-800 dark:text-zinc-200 transition group text-left cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-geom-primary text-white group-hover:scale-105 transition-transform">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-[#1C1B1F] dark:text-white text-base">Add New Observation</p>
              <p className="text-xs text-geom-gray dark:text-zinc-400 mt-0.5">Log today's hours, fitness, and notes</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-geom-primary group-hover:translate-x-1 transition-transform" />
        </button>

        <button
          onClick={() => onNavigate('history')}
          id="btn_navigate_history"
          className="flex items-center justify-between p-5 rounded-[24px] bg-geom-bg border border-geom-border hover:bg-geom-aside text-geom-neutral dark:bg-zinc-900/60 dark:border-zinc-800 dark:text-zinc-200 transition group text-left cursor-pointer"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-geom-gray text-white group-hover:scale-105 transition-transform">
              <History className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-[#1C1B1F] dark:text-white text-base">View History</p>
              <p className="text-xs text-geom-gray dark:text-zinc-400 mt-0.5">Browse past {totalObservationsCount} entries with options to edit</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-geom-gray group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Recent Observations Quick-List */}
      <div 
        className="bg-geom-bg border border-geom-border-dark dark:bg-zinc-900 rounded-[28px] p-6"
        id="home_recent_logs_panel"
      >
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2 rounded-lg bg-geom-accent text-geom-dark font-mono text-[9.5px] font-black leading-none">SQLITE</span>
            <h3 className="font-extrabold text-[#1C1B1F] dark:text-white text-base">Recent Observations</h3>
          </div>
          <button 
            onClick={() => onNavigate('history')} 
            className="text-xs font-bold text-geom-primary hover:underline cursor-pointer"
            id="btn_recent_view_all"
          >
            See all
          </button>
        </div>

        {recentLogs.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed border-geom-border rounded-[20px]">
            <p className="text-sm text-geom-gray">No logs found. Tap adding your first record.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {recentLogs.map((log) => {
              const dateObj = new Date(log.date + 'T00:00:00');
              const weekdayStr = dateObj.toLocaleDateString('en-US', { weekday: 'long' });

              return (
                <div 
                  key={log.id} 
                  onClick={() => onNavigate('detail', log.id)}
                  id={`recent_log_card_${log.id}`}
                  className="group flex justify-between items-center p-4 bg-geom-panel dark:bg-zinc-950/60 hover:bg-geom-accent/40 dark:hover:bg-geom-primary/10 rounded-2xl border border-transparent hover:border-geom-border-dark transition cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white dark:bg-zinc-900 border border-geom-border flex flex-col items-center justify-center font-bold text-geom-primary select-none shadow-xs">
                      <span className="text-[9px] font-bold uppercase text-geom-gray leading-none mb-0.5">
                        {dateObj.toLocaleDateString('en-US', { weekday: 'short' })}
                      </span>
                      <span className="text-sm leading-none font-extrabold">{dateObj.getDate()}</span>
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-[#1C1B1F] dark:text-white group-hover:text-geom-primary transition">
                        Log #{log.id} ({weekdayStr})
                      </h4>
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-geom-gray mt-1">
                        <span className="flex items-center gap-0.5">📚 {log.studyHours}h study</span>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">💪 {log.exerciseDuration}m active</span>
                        <span>•</span>
                        <span className="inline-flex items-center text-geom-dark font-black bg-geom-accent/55 dark:bg-geom-dark/40 px-2 py-0.5 rounded-full text-[10px]">
                          ★ {log.rating}/10
                        </span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-geom-gray group-hover:text-geom-primary group-hover:translate-x-1 transition-all" />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Week overview quick progress summary card */}
      <div 
        className="bg-geom-aside dark:bg-zinc-950 p-5 rounded-[24px] border border-geom-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        id="home_weekly_calculator_card"
      >
        <div className="flex items-start gap-3">
          <TrendingUp className="w-5 h-5 text-geom-primary mt-0.5" />
          <div>
            <h4 className="font-extrabold text-[#1C1B1F] dark:text-zinc-200 text-sm">Automated Weekly Analytics calculated</h4>
            <p className="text-xs text-geom-gray mt-0.5">
              Current streak tracking period: {new Date(weeklySummary.startOfWeekStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(weeklySummary.endOfWeekStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigate('weekly')}
          id="btn_view_weekly_summary_card"
          className="px-5 py-2.5 text-xs font-bold text-white bg-geom-primary hover:bg-geom-primary/95 dark:text-geom-accent dark:bg-geom-dark/40 transition rounded-full cursor-pointer shadow-xs"
        >
          View Full Weekly Summary
        </button>
      </div>

    </div>
  );
}
