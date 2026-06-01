/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  ArrowLeft, 
  Edit3, 
  Trash2, 
  Calendar, 
  BookOpen, 
  Activity, 
  CheckCircle2, 
  XCircle, 
  Star, 
  FileText,
  BadgeAlert,
  Heading
} from 'lucide-react';
import { Observation } from '../types';
import { DatabaseService } from '../services/db';

interface DetailViewProps {
  id: number;
  onNavigate: (view: string, selectedId?: number) => void;
  onDelete: (id: number) => void;
}

export default function DetailView({ id, onNavigate, onDelete }: DetailViewProps) {
  // Fetch observation
  const observation = DatabaseService.getObservationById(id);

  if (!observation) {
    return (
      <div className="p-8 text-center bg-white dark:bg-zinc-900 rounded-2xl border" id="detail_not_found_state">
        <BadgeAlert className="w-12 h-12 text-zinc-300 mx-auto mb-2" />
        <h3 className="text-xl font-bold text-zinc-850">Log data not found</h3>
        <p className="text-xs text-zinc-500 mt-1">This log entry might have been deleted from SQLite.</p>
        <button
          onClick={() => onNavigate('history')}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-semibold"
        >
          Back to History
        </button>
      </div>
    );
  }

  // Habits breakdown format
  const habitsList = [
    { name: 'Wake up on time', key: 'wakeUp', value: observation.wakeUp },
    { name: 'Drink 3L water', key: 'water', value: observation.water },
    { name: 'Exercise', key: 'exerciseHabit', value: observation.exerciseHabit },
    { name: 'Study', key: 'studyHabit', value: observation.studyHabit },
    { name: 'Sleep before 11 PM', key: 'sleepEarly', value: observation.sleepEarly },
  ];

  // Helper date parsing
  const dateObj = new Date(observation.date + 'T00:00:00');
  const formattedLongDate = dateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this observation log?")) {
      onDelete(observation.id);
    }
  };

  return (
    <div className="space-y-6" id={`detail_view_container_${id}`}>
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => onNavigate('history')}
          id="btn_back_from_detail"
          className="flex items-center gap-1.5 text-sm font-bold text-geom-gray hover:text-geom-neutral transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-geom-primary" />
          Back to History
        </button>

        <div className="flex gap-2">
          <button
            onClick={() => onNavigate('edit', observation.id)}
            id="btn_detail_edit"
            className="p-2.5 px-4 bg-geom-aside hover:bg-[#E6E1E5]/60 border border-geom-border-dark rounded-full text-xs font-bold text-geom-gray hover:text-geom-neutral transition flex items-center gap-1.5 cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 text-geom-primary" />
            Edit Log
          </button>
          <button
            onClick={handleDelete}
            id="btn_detail_delete"
            className="p-2.5 px-4 bg-rose-50 hover:bg-rose-100 rounded-full text-xs font-bold text-rose-600 border border-rose-200 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* Main summary metadata box */}
      <div 
        className="p-6 rounded-[28px] bg-geom-primary dark:bg-zinc-950 border border-geom-border-dark text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4 py-8"
        id="detail_primary_header"
      >
        <div className="space-y-2">
          <span className="inline-flex gap-1 bg-white/10 px-3.5 py-1 rounded-full font-mono text-xs text-geom-accent font-bold uppercase tracking-widest">
            Log Record ID: #{observation.id}
          </span>
          <h2 className="text-2xl font-black tracking-tight text-white mb-1" id="detail_date_title_text">
            {formattedLongDate}
          </h2>
          <p className="text-[10px] text-white/75 font-semibold font-mono tracking-widest uppercase">
            SQL DATA MAPPED SUCCESSFULLY
          </p>
        </div>

        {/* Rating Dial presentation */}
        <div className="flex items-center gap-3 bg-white/10 p-3.5 rounded-2xl border border-white/5 shadow-xs" id="detail_rating_badge">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
            <Star className="w-6 h-6 text-geom-accent fill-geom-accent" />
          </div>
          <div>
            <p className="text-[10px] text-white/80 font-bold uppercase tracking-wider">Self Rating</p>
            <p className="text-xl font-black text-geom-accent font-mono leading-none mt-0.5">
              {observation.rating} <span className="text-xs text-white/50">/ 10</span>
            </p>
          </div>
        </div>
      </div>

      {/* Content grid section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="detail_content_layout_grid">
        
        {/* Study summary */}
        <div className="bg-geom-bg dark:bg-zinc-900 border border-geom-border p-6 rounded-[28px] space-y-4">
          <div className="flex items-center gap-2 border-b border-geom-border dark:border-zinc-805 pb-3">
            <div className="p-2 rounded-xl bg-geom-accent text-geom-primary">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-[#1C1B1F] dark:text-white">Study Progress Details</h3>
              <p className="text-[10px] text-geom-gray font-bold uppercase tracking-wider mt-0.5">SQLite column: studyHours</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-[10px] uppercase font-bold text-geom-gray tracking-wider">LOGGED HOURS</span>
              <p className="text-2xl font-black font-mono text-geom-primary mt-1">
                {observation.studyHours} <span className="text-sm font-sans font-bold text-geom-gray">hours</span>
              </p>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-geom-gray tracking-wider block">TOPICS COVERED</span>
              <div className="mt-2 p-3.5 bg-geom-panel dark:bg-zinc-950 rounded-2xl border border-geom-border-dark text-sm font-medium text-[#49454F] dark:text-zinc-300 line-clamp-4">
                {observation.topicsCovered || (
                  <span className="text-geom-gray italic">No study topics covered on this day.</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Exercise summary */}
        <div className="bg-geom-bg dark:bg-zinc-900 border border-geom-border p-6 rounded-[28px] space-y-4">
          <div className="flex items-center gap-2 border-b border-geom-border dark:border-zinc-850 pb-3">
            <div className="p-2 rounded-xl bg-geom-accent text-geom-primary">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-[#1C1B1F] dark:text-white">Exercise & Workout Details</h3>
              <p className="text-[10px] text-geom-gray font-bold uppercase tracking-wider mt-0.5">SQLite column: exerciseDuration</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-geom-gray tracking-wider block">exerciseName column</span>
                <span className="text-sm font-black text-geom-neutral dark:text-zinc-200 block mt-1.5 truncate" title={observation.exerciseName || 'Rest Day'}>
                  {observation.exerciseName || 'No Exercise logged (Rest Day)'}
                </span>
              </div>
              
              <div>
                <span className="text-[10px] uppercase font-bold text-geom-gray tracking-wider block">Duration minutes</span>
                <span className="text-xl font-black font-mono text-geom-primary block mt-1">
                  {observation.exerciseDuration} <span className="text-xs text-geom-gray font-sans font-bold">mins</span>
                </span>
              </div>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-geom-gray tracking-wider block">exerciseDetails column</span>
              <div className="mt-2 p-3.5 bg-geom-panel dark:bg-zinc-950 rounded-2xl border border-geom-border-dark text-sm font-medium text-[#49454F] dark:text-zinc-300 line-clamp-4">
                {observation.exerciseDetails || (
                  <span className="text-geom-gray italic">No physical workout repetitions or details provided.</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Habits Checklist display */}
        <div className="bg-geom-bg dark:bg-zinc-900 border border-geom-border p-6 rounded-[28px] md:col-span-2 space-y-4">
          <div className="flex items-center gap-2 border-b border-geom-border dark:border-zinc-805 pb-3">
            <div className="p-2 rounded-xl bg-geom-accent text-geom-primary">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-[#1C1B1F] dark:text-white">Habits Completion Evaluation</h3>
              <p className="text-[10px] text-geom-gray font-bold uppercase tracking-wider mt-0.5 block">Stored as integer bit states [1 = True, 0 = False]</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3" id="detail_habits_render_grid">
            {habitsList.map((habit) => {
              const checked = habit.value === 1;

              return (
                <div 
                  key={habit.key}
                  id={`detail_habit_pill_${habit.key}`}
                  className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-3 ${checked ? 'bg-geom-accent border-geom-border-dark text-geom-dark' : 'bg-geom-aside border-geom-border text-geom-gray'}`}
                >
                  <p className="text-xs font-black leading-tight">{habit.name}</p>
                  
                  <div className="flex items-center justify-between pointer-events-none select-none">
                    <span className="text-[10px] font-mono font-bold tracking-wider opacity-60">SQL: {checked ? '1' : '0'}</span>
                    {checked ? (
                      <CheckCircle2 className="w-5 h-5 text-geom-primary shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-[#E6E1E5]/80 dark:text-zinc-700 shrink-0" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Notes summary */}
        <div className="bg-geom-bg dark:bg-zinc-900 border border-geom-border p-6 rounded-[28px] md:col-span-2 space-y-4">
          <div className="flex items-center gap-2 border-b border-geom-border dark:border-zinc-805 pb-3">
            <div className="p-2 rounded-xl bg-geom-accent text-geom-primary">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-[#1C1B1F] dark:text-white">Daily Notes & Reflections</h3>
              <p className="text-[10px] text-geom-gray font-bold uppercase tracking-wider mt-0.5">SQLite column: notes</p>
            </div>
          </div>

          <div className="p-4 bg-geom-panel dark:bg-zinc-950 border border-geom-border-dark rounded-2xl">
            <p className="text-[#49454F] dark:text-zinc-200 text-sm font-medium leading-relaxed italic whitespace-pre-wrap">
              {observation.notes ? `"${observation.notes}"` : 'No written notes provided for this observation log entry.'}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
