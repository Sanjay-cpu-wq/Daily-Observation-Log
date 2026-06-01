/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Search, 
  Trash2, 
  Edit3, 
  Eye, 
  PlusCircle, 
  Calendar, 
  SlidersHorizontal, 
  X,
  BookOpen,
  Activity,
  Award,
  ChevronDown
} from 'lucide-react';
import { Observation } from '../types';

interface HistoryViewProps {
  observations: Observation[];
  onNavigate: (view: string, selectedId?: number) => void;
  onDelete: (id: number) => void;
}

export default function HistoryView({ observations, onNavigate, onDelete }: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [minRating, setMinRating] = useState<number>(0);
  const [filterActivity, setFilterActivity] = useState<'all' | 'study' | 'exercise' | 'both'>('all');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  // Filter and Search logic
  const filteredObservations = observations.filter(log => {
    // 1. Text Search matches date, note text, topics, or exercise names
    const textMatch = 
      log.date.includes(searchQuery) || 
      log.notes.toLowerCase().includes(searchQuery.toLowerCase()) || 
      log.topicsCovered.toLowerCase().includes(searchQuery.toLowerCase()) || 
      log.exerciseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.exerciseDetails.toLowerCase().includes(searchQuery.toLowerCase());

    // 2. Rating matches
    const ratingMatch = log.rating >= minRating;

    // 3. Activity specific filters
    const activityMatch = 
      filterActivity === 'all' ? true :
      filterActivity === 'study' ? log.studyHours > 0 :
      filterActivity === 'exercise' ? log.exerciseDuration > 0 :
      log.studyHours > 0 && log.exerciseDuration > 0;

    return textMatch && ratingMatch && activityMatch;
  });

  // Sort logic (either chronologically desc or asc)
  const sortedObservations = [...filteredObservations].sort((a, b) => {
    return sortOrder === 'desc' 
      ? b.date.localeCompare(a.date) 
      : a.date.localeCompare(b.date);
  });

  const handleResetFilters = () => {
    setSearchQuery('');
    setMinRating(0);
    setFilterActivity('all');
    setSortOrder('desc');
  };

  const handleDeleteClick = (id: number, dateStr: string) => {
    if (confirm(`Are you sure you want to delete the daily log for ${dateStr}? This action cannot be undone.`)) {
      onDelete(id);
    }
  };

  return (
    <div className="space-y-6" id="history_view_container">
      {/* Title & Add Entry CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-[#1C1B1F] dark:text-white flex items-center gap-2">
            Observation Logs History
          </h2>
          <p className="text-sm text-geom-gray mt-1">
            Browse, search and modify your saved daily metrics database entries
          </p>
        </div>
        <button
          onClick={() => onNavigate('add')}
          id="btn_history_add_new"
          className="px-5 py-2.5 bg-geom-primary hover:bg-geom-primary/95 text-white font-extrabold text-xs rounded-full shadow-xs cursor-pointer transition flex items-center justify-center gap-2 self-start sm:self-center"
        >
          <PlusCircle className="w-4 h-4" />
          Add Observation
        </button>
      </div>

      {/* Advanced Filters Panel */}
      <div 
        className="bg-geom-bg border border-geom-border-dark p-4 rounded-[28px] space-y-4"
        id="history_filters_card"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Text Search Field */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-4 h-4 text-geom-gray" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              id="history_search_input"
              placeholder="Search topics, exercises, or notes..."
              className="w-full pl-9 pr-4 py-2 bg-geom-aside dark:bg-zinc-950 border border-geom-border-dark rounded-xl text-sm transition focus:border-geom-primary focus:outline-none focus:ring-1 focus:ring-geom-primary text-geom-neutral"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')} 
                className="absolute right-3 top-3 text-geom-gray hover:text-geom-neutral"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Activity Category Selector */}
          <div className="flex gap-2">
            <select
              value={filterActivity}
              onChange={(e: any) => setFilterActivity(e.target.value)}
              id="history_activity_select"
              className="px-3.5 py-2 bg-geom-aside dark:bg-zinc-950 border border-geom-border-dark text-xs rounded-xl font-bold focus:border-geom-primary focus:outline-none dark:text-zinc-200 text-geom-dark"
            >
              <option value="all">All Logs</option>
              <option value="study">With Study Time</option>
              <option value="exercise">With Exercise</option>
              <option value="both">Both Active</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e: any) => setSortOrder(e.target.value)}
              id="history_sort_select"
              className="px-3.5 py-2 bg-geom-aside dark:bg-zinc-950 border border-geom-border-dark text-xs rounded-xl font-bold focus:border-geom-primary focus:outline-none dark:text-zinc-200 text-geom-dark"
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
        </div>

        {/* Rating Slider Refinement & Reset Options */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-geom-border">
          <div className="flex items-center gap-3 flex-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-geom-gray" />
            <span className="text-xs font-bold text-geom-gray uppercase tracking-wide">Min Rating:</span>
            <input
              type="range"
              min="0"
              max="10"
              value={minRating}
              onChange={(e) => setMinRating(parseInt(e.target.value, 10))}
              className="h-1 bg-geom-border dark:bg-zinc-850 rounded-lg appearance-none cursor-pointer accent-geom-primary max-w-[150px] w-full"
            />
            <span className="text-xs font-bold font-mono text-geom-dark bg-geom-accent border border-geom-border-dark px-2.5 py-0.5 rounded-lg select-none">
              {minRating === 0 ? 'No Limit' : `★ >= ${minRating}`}
            </span>
          </div>

          {(searchQuery || minRating > 0 || filterActivity !== 'all' || sortOrder !== 'desc') && (
            <button
              onClick={handleResetFilters}
              id="btn_reset_history_filters"
              className="text-xs font-bold text-geom-primary hover:underline flex items-center justify-center gap-1 cursor-pointer self-end sm:self-auto"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Observation Item Count Status */}
      <div className="text-[10px] font-bold text-geom-gray uppercase tracking-widest pl-1">
        Showing {sortedObservations.length} of {observations.length} logs
      </div>

      {/* Main Reverse Chronological Logs List */}
      {sortedObservations.length === 0 ? (
        <div className="text-center py-12 bg-geom-bg border border-dashed border-geom-border rounded-[28px]" id="history_empty_state">
          <Calendar className="w-12 h-12 text-geom-gray mx-auto mb-3" />
          <p className="text-geom-neutral font-extrabold text-sm">No observations match your filters.</p>
          <button 
            onClick={handleResetFilters}
            className="text-xs text-geom-primary mt-1.5 font-bold underline cursor-pointer"
          >
            Clear Search filters
          </button>
        </div>
      ) : (
        <div className="space-y-4" id="history_logs_grid">
          {sortedObservations.map((log) => {
            // Dates parser
            const dateObj = new Date(log.date + 'T00:00:00');
            const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
            const longDateStr = dateObj.toLocaleDateString('en-US', { 
              month: 'long', 
              day: 'numeric', 
              year: 'numeric' 
            });

            // Habits completed counter for quick feedback on each card
            const habitsCount = [log.wakeUp, log.water, log.exerciseHabit, log.studyHabit, log.sleepEarly].filter(h => h === 1).length;

            return (
              <div 
                key={log.id}
                id={`history_observation_card_${log.id}`}
                className="bg-geom-bg border border-geom-border p-5 rounded-[28px] hover:border-geom-border-dark hover:bg-geom-panel dark:bg-zinc-900 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  {/* Card Date Header */}
                  <div>
                    <span className="text-xs font-bold text-geom-dark bg-geom-accent px-3 py-1 rounded-full border border-geom-border-dark select-none">
                      Log #{log.id}
                    </span>
                    <h3 className="text-lg font-extrabold text-[#1C1B1F] dark:text-white mt-1.5">
                      {longDateStr}
                    </h3>
                    <p className="text-[10px] text-geom-gray font-bold uppercase tracking-wider">
                      {dayName}
                    </p>
                  </div>

                  {/* Rating Badge */}
                  <div className="self-start">
                    <span className="inline-flex items-center gap-1 font-black leading-none text-xs text-geom-dark bg-geom-accent px-3.5 py-1.5 rounded-full border border-geom-border-dark shadow-xs select-none">
                      <Award className="w-4 h-4 text-geom-primary fill-geom-primary" />
                      {log.rating} / 10
                    </span>
                  </div>
                </div>

                {/* Grid stats layout displaying parameters required by prompt */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-4 pt-4 border-t border-geom-border pb-3" id={`history_metrics_grid_${log.id}`}>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-geom-gray tracking-wide mb-1">📚 Study Progress</p>
                    <p className="text-sm font-bold text-[#1C1B1F] dark:text-zinc-200 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-geom-primary" />
                      {log.studyHours > 0 ? `${log.studyHours} hours` : '0 hours'}
                    </p>
                    <p className="text-xs text-geom-gray truncate mt-0.5" title={log.topicsCovered || 'None listed'}>
                      {log.topicsCovered || 'No topics covered'}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase font-bold text-geom-gray tracking-wide mb-1">💪 Exercise physical</p>
                    <p className="text-sm font-bold text-[#1C1B1F] dark:text-zinc-200 flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-geom-primary" />
                      {log.exerciseDuration > 0 ? `${log.exerciseDuration} mins` : '0 mins'}
                    </p>
                    <p className="text-xs text-geom-gray truncate mt-0.5" title={log.exerciseName || 'None'}>
                      {log.exerciseName || 'No exercise logged'}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase font-bold text-geom-gray tracking-wide mb-1">✓ Habits Met</p>
                    <p className="text-sm font-bold text-geom-primary dark:text-geom-accent">
                      {habitsCount} / 5 habits
                    </p>
                    <div className="h-1.5 bg-geom-border dark:bg-zinc-800 rounded-full overflow-hidden mt-1 max-w-[80px]">
                      <div className="h-full bg-geom-primary" style={{ width: `${(habitsCount / 5) * 100}%` }} />
                    </div>
                  </div>

                  <div className="col-span-2 md:col-span-1">
                    <p className="text-[10px] uppercase font-bold text-geom-gray tracking-wide mb-1">🗒️ Brief notes</p>
                    <p className="text-xs text-[#49454F] dark:text-zinc-400 line-clamp-2 italic">
                      {log.notes ? `"${log.notes}"` : 'No notes added'}
                    </p>
                  </div>
                </div>

                {/* Card CTA Actions: View, Edit, Delete */}
                <div className="flex items-center justify-end gap-2 border-t border-geom-border pt-3" id={`history_actions_wrapper_${log.id}`}>
                  <button
                    onClick={() => onNavigate('detail', log.id)}
                    id={`btn_card_view_${log.id}`}
                    className="px-4 py-1.5 text-xs font-bold text-geom-primary hover:bg-geom-accent rounded-full transition flex items-center gap-1 cursor-pointer border border-geom-border-dark"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Details
                  </button>
                  <button
                    onClick={() => onNavigate('edit', log.id)}
                    id={`btn_card_edit_${log.id}`}
                    className="px-4 py-1.5 text-xs font-bold text-geom-gray hover:text-geom-neutral hover:bg-geom-aside rounded-full transition flex items-center gap-1 cursor-pointer border border-geom-border-dark"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteClick(log.id, log.date)}
                    id={`btn_card_delete_${log.id}`}
                    className="px-4 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-full transition flex items-center gap-1 cursor-pointer border border-geom-border-dark"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
