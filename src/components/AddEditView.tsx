/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  BookOpen, 
  Activity, 
  CheckCircle, 
  Star, 
  FileText, 
  ArrowLeft, 
  Save, 
  Sparkles,
  Info
} from 'lucide-react';
import { Observation } from '../types';
import { DatabaseService } from '../services/db';

interface AddEditViewProps {
  editId?: number;
  onNavigate: (view: string, selectedId?: number) => void;
  onSave: () => void;
}

export default function AddEditView({ editId, onNavigate, onSave }: AddEditViewProps) {
  // Compute default date YYYY-MM-DD
  const getDefaultDate = (): string => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const dateStr = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${dateStr}`;
  };

  const [date, setDate] = useState('');
  const [studyHours, setStudyHours] = useState('0');
  const [topicsCovered, setTopicsCovered] = useState('');
  const [exerciseName, setExerciseName] = useState('');
  const [exerciseDetails, setExerciseDetails] = useState('');
  const [exerciseDuration, setExerciseDuration] = useState('0');
  
  // Habits state (as booleans for UI checklist interaction)
  const [wakeUp, setWakeUp] = useState(false);
  const [water, setWater] = useState(false);
  const [exerciseHabit, setExerciseHabit] = useState(false);
  const [studyHabit, setStudyHabit] = useState(false);
  const [sleepEarly, setSleepEarly] = useState(false);

  const [rating, setRating] = useState(5);
  const [notes, setNotes] = useState('');
  
  // Notice alert state if modifying or if there's already a log for chosen date
  const [warningMessage, setWarningMessage] = useState('');

  // When editId or list changes, pre-load existing observation
  useEffect(() => {
    if (editId) {
      const existing = DatabaseService.getObservationById(editId);
      if (existing) {
        setDate(existing.date);
        setStudyHours(String(existing.studyHours));
        setTopicsCovered(existing.topicsCovered);
        setExerciseName(existing.exerciseName);
        setExerciseDetails(existing.exerciseDetails);
        setExerciseDuration(String(existing.exerciseDuration));
        setWakeUp(existing.wakeUp === 1);
        setWater(existing.water === 1);
        setExerciseHabit(existing.exerciseHabit === 1);
        setStudyHabit(existing.studyHabit === 1);
        setSleepEarly(existing.sleepEarly === 1);
        setRating(existing.rating);
        setNotes(existing.notes);
      }
    } else {
      // Set to today's date on initial render
      const d = new Date();
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const dateStr = String(d.getDate()).padStart(2, '0');
      const todayString = `${year}-${month}-${dateStr}`;
      setDate(todayString);
    }
  }, [editId]);

  // Handle checking dates duplication
  useEffect(() => {
    if (!editId && date) {
      const draftLog = DatabaseService.getObservationByDate(date);
      if (draftLog) {
        setWarningMessage(`A log already exists for ${date}. Saving will update the existing entry.`);
      } else {
        setWarningMessage('');
      }
    } else {
      setWarningMessage('');
    }
  }, [date, editId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!date) {
      alert("Please select a date.");
      return;
    }

    // Convert values safely
    const parsedStudy = parseFloat(studyHours) || 0;
    const parsedExerciseDuration = parseInt(exerciseDuration, 10) || 0;

    // Build SQLite target model object
    const payload: Omit<Observation, 'id'> & { id?: number } = {
      date,
      studyHours: parsedStudy,
      topicsCovered: topicsCovered || '',
      exerciseName: exerciseName || '',
      exerciseDetails: exerciseDetails || '',
      exerciseDuration: parsedExerciseDuration,
      wakeUp: wakeUp ? 1 : 0,
      water: water ? 1 : 0,
      exerciseHabit: exerciseHabit ? 1 : 0,
      studyHabit: studyHabit ? 1 : 0,
      sleepEarly: sleepEarly ? 1 : 0,
      rating,
      notes: notes || ''
    };

    if (editId) {
      payload.id = editId;
    } else {
      // If adding a new date, but that date already exists, we overwrite/update it to uphold the UNIQUE rule in SQLite logic
      const existingWithSameDate = DatabaseService.getObservationByDate(date);
      if (existingWithSameDate) {
        payload.id = existingWithSameDate.id;
      }
    }

    DatabaseService.saveObservation(payload);
    onSave();
  };

  return (
    <div className="space-y-6" id="add_edit_log_form_container">
      {/* View Header with back button */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-1.5 text-sm font-bold text-geom-gray hover:text-geom-neutral transition cursor-pointer"
          id="btn_back_from_form"
        >
          <ArrowLeft className="w-4 h-4 text-geom-primary" />
          Back to Dashboard
        </button>
        <span className="text-xs font-mono font-bold bg-geom-accent text-geom-dark px-3 py-1 rounded-full border border-geom-border-dark">
          {editId ? `Editing Entry #${editId}` : 'New SQLite Row Entry'}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <h2 className="text-2xl font-extrabold text-[#1C1B1F] dark:text-white" id="form_title_heading">
          {editId ? 'Modify Observation Log' : 'Add New Daily Log'}
        </h2>
      </div>

      {warningMessage && (
        <div className="p-3.5 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 text-amber-800 dark:text-amber-400 rounded-2xl text-xs flex gap-2" id="form_warning_overlay">
          <Info className="w-4 h-4 shrink-0" />
          <p>{warningMessage}</p>
        </div>
      )}

      {/* Main Submission Form */}
      <form onSubmit={handleSubmit} className="space-y-6" id="observation_form">
        
        {/* Section 1: Core Row Details (Date) */}
        <div className="bg-geom-bg dark:bg-zinc-900 border border-geom-border p-5 rounded-[28px] space-y-4">
          <div className="flex items-center gap-2 border-b border-geom-border dark:border-zinc-800 pb-3">
            <Calendar className="w-5 h-5 text-geom-primary" />
            <h3 className="font-extrabold text-[#1C1B1F] dark:text-white text-base">Date Selection</h3>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-geom-gray uppercase tracking-wider mb-2">Observations Log Date</label>
            <input 
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              id="field_input_date"
              className="w-full px-4 py-3 bg-geom-aside dark:bg-zinc-950 border border-geom-border-dark focus:border-geom-primary focus:ring-1 focus:ring-geom-primary dark:focus:ring-geom-primary rounded-xl font-medium text-base text-[#1C1B1F] dark:text-white transition"
            />
          </div>
        </div>

        {/* Section 2: Study Activity Log */}
        <div className="bg-geom-bg dark:bg-zinc-900 border border-geom-border p-5 rounded-[28px] space-y-4">
          <div className="flex items-center gap-2 border-b border-geom-border dark:border-zinc-800 pb-3">
            <BookOpen className="w-5 h-5 text-geom-primary" />
            <h3 className="font-extrabold text-[#1C1B1F] dark:text-white text-base">Daily Study Progress</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label className="block text-[10px] font-bold text-geom-gray uppercase tracking-wider mb-2">Hours Mocked</label>
              <input 
                type="number"
                step="0.1"
                min="0"
                max="24"
                value={studyHours}
                onChange={(e) => setStudyHours(e.target.value)}
                id="field_input_study_hours"
                placeholder="4.5"
                className="w-full px-4 py-3 bg-geom-aside dark:bg-zinc-950 border border-geom-border-dark focus:border-geom-primary focus:ring-1 focus:ring-geom-primary rounded-xl font-medium text-[#1C1B1F] dark:text-white transition"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold text-geom-gray uppercase tracking-wider mb-2">Topics Covered</label>
              <input 
                type="text"
                value={topicsCovered}
                onChange={(e) => setTopicsCovered(e.target.value)}
                id="field_input_study_topics"
                placeholder="Flutter architecture, sqlite integration files"
                className="w-full px-4 py-3 bg-geom-aside dark:bg-zinc-950 border border-geom-border-dark focus:border-geom-primary focus:ring-1 focus:ring-geom-primary rounded-xl font-medium text-[#1C1B1F] dark:text-white transition"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Exercise Logs */}
        <div className="bg-geom-bg dark:bg-zinc-900 border border-geom-border p-5 rounded-[28px] space-y-4">
          <div className="flex items-center gap-2 border-b border-geom-border dark:border-zinc-800 pb-3">
            <Activity className="w-5 h-5 text-geom-primary" />
            <h3 className="font-extrabold text-[#1C1B1F] dark:text-white text-base">Exercise Workout Tracker</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-geom-gray uppercase tracking-wider mb-2">Exercise / Workout</label>
              <input 
                type="text"
                value={exerciseName}
                onChange={(e) => setExerciseName(e.target.value)}
                id="field_input_exercise_name"
                placeholder="Evening Jogging"
                className="w-full px-4 py-3 bg-geom-aside dark:bg-zinc-950 border border-geom-border-dark focus:border-geom-primary focus:ring-1 focus:ring-geom-primary rounded-xl font-medium text-[#1C1B1F] dark:text-white transition"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-geom-gray uppercase tracking-wider mb-2">Sets / Reps / Target Details</label>
              <input 
                type="text"
                value={exerciseDetails}
                onChange={(e) => setExerciseDetails(e.target.value)}
                id="field_input_exercise_details"
                placeholder="3 miles outdoors"
                className="w-full px-4 py-3 bg-geom-aside dark:bg-zinc-950 border border-geom-border-dark focus:border-geom-primary focus:ring-1 focus:ring-geom-primary rounded-xl font-medium text-[#1C1B1F] dark:text-white transition"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-geom-gray uppercase tracking-wider mb-2">Duration (Minutes)</label>
              <input 
                type="number"
                min="0"
                max="1440"
                value={exerciseDuration}
                onChange={(e) => setExerciseDuration(e.target.value)}
                id="field_input_exercise_duration"
                placeholder="30"
                className="w-full px-4 py-3 bg-geom-aside dark:bg-zinc-950 border border-geom-border-dark focus:border-geom-primary focus:ring-1 focus:ring-geom-primary rounded-xl font-medium text-[#1C1B1F] dark:text-white transition"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Daily Habits Checklist */}
        <div className="bg-geom-bg dark:bg-zinc-900 border border-geom-border p-5 rounded-[28px] space-y-4">
          <div className="flex items-center gap-2 border-b border-geom-border dark:border-zinc-800 pb-3">
            <CheckCircle className="w-5 h-5 text-geom-primary" />
            <h3 className="font-extrabold text-[#1C1B1F] dark:text-white text-base">Daily Habits Checklist</h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="habits_checklist_inputs">
            
            {/* Wake up on time */}
            <label 
              className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer transition select-none ${wakeUp ? 'bg-geom-accent border-geom-border-dark text-geom-dark dark:bg-geom-dark/40 dark:border-geom-primary/50 dark:text-geom-accent' : 'bg-geom-aside border-geom-border hover:bg-[#E6E1E5]/45 dark:bg-zinc-950 dark:border-zinc-800 text-geom-gray dark:text-zinc-300'}`}
              id="habit_wake_up_wrapper"
            >
              <input 
                type="checkbox"
                checked={wakeUp}
                onChange={(e) => setWakeUp(e.target.checked)}
                id="field_checkbox_wakeup"
                className="w-5 h-5 text-geom-primary focus:ring-geom-primary rounded border-geom-border-dark cursor-pointer"
              />
              <div>
                <p className="text-sm font-extrabold">Wake up on time</p>
                <p className="text-[10px] text-geom-gray dark:text-zinc-400 mt-0.5">Woke up by target morning hour</p>
              </div>
            </label>

            {/* Drink 3L Water */}
            <label 
              className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer transition select-none ${water ? 'bg-geom-accent border-geom-border-dark text-geom-dark dark:bg-geom-dark/40 dark:border-geom-primary/50 dark:text-geom-accent' : 'bg-geom-aside border-geom-border hover:bg-[#E6E1E5]/45 dark:bg-zinc-950 dark:border-zinc-800 text-geom-gray dark:text-zinc-300'}`}
              id="habit_water_wrapper"
            >
              <input 
                type="checkbox"
                checked={water}
                onChange={(e) => setWater(e.target.checked)}
                id="field_checkbox_water"
                className="w-5 h-5 text-geom-primary focus:ring-geom-primary rounded border-geom-border-dark cursor-pointer"
              />
              <div>
                <p className="text-sm font-extrabold">Drink 3L water</p>
                <p className="text-[10px] text-geom-gray dark:text-zinc-400 mt-0.5">Fully met baseline hydration</p>
              </div>
            </label>

            {/* Exercise */}
            <label 
              className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer transition select-none ${exerciseHabit ? 'bg-geom-accent border-geom-border-dark text-geom-dark dark:bg-geom-dark/40 dark:border-geom-primary/50 dark:text-geom-accent' : 'bg-geom-aside border-geom-border hover:bg-[#E6E1E5]/45 dark:bg-zinc-950 dark:border-zinc-800 text-geom-gray dark:text-zinc-300'}`}
              id="habit_exercise_wrapper"
            >
              <input 
                type="checkbox"
                checked={exerciseHabit}
                onChange={(e) => setExerciseHabit(e.target.checked)}
                id="field_checkbox_exercise"
                className="w-5 h-5 text-geom-primary focus:ring-geom-primary rounded border-geom-border-dark cursor-pointer"
              />
              <div>
                <p className="text-sm font-extrabold">Exercise</p>
                <p className="text-[10px] text-geom-gray dark:text-zinc-400 mt-0.5">Completed workout segment</p>
              </div>
            </label>

            {/* Study */}
            <label 
              className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer transition select-none ${studyHabit ? 'bg-geom-accent border-geom-border-dark text-geom-dark dark:bg-geom-dark/40 dark:border-geom-primary/50 dark:text-geom-accent' : 'bg-geom-aside border-geom-border hover:bg-[#E6E1E5]/45 dark:bg-zinc-950 dark:border-zinc-800 text-geom-gray dark:text-zinc-300'}`}
              id="habit_study_wrapper"
            >
              <input 
                type="checkbox"
                checked={studyHabit}
                onChange={(e) => setStudyHabit(e.target.checked)}
                id="field_checkbox_study"
                className="w-5 h-5 text-geom-primary focus:ring-geom-primary rounded border-geom-border-dark cursor-pointer"
              />
              <div>
                <p className="text-sm font-extrabold">Study</p>
                <p className="text-[10px] text-geom-gray dark:text-zinc-400 mt-0.5">Spent focus study intervals</p>
              </div>
            </label>

            {/* Sleep before 11 PM */}
            <label 
              className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer sm:col-span-2 transition select-none ${sleepEarly ? 'bg-geom-accent border-geom-border-dark text-geom-dark dark:bg-geom-dark/40 dark:border-geom-primary/50 dark:text-geom-accent' : 'bg-geom-aside border-geom-border hover:bg-[#E6E1E5]/45 dark:bg-zinc-950 dark:border-zinc-800 text-geom-gray dark:text-zinc-300'}`}
              id="habit_sleep_wrapper"
            >
              <input 
                type="checkbox"
                checked={sleepEarly}
                onChange={(e) => setSleepEarly(e.target.checked)}
                id="field_checkbox_sleep"
                className="w-5 h-5 text-geom-primary focus:ring-geom-primary rounded border-geom-border-dark cursor-pointer"
              />
              <div>
                <p className="text-sm font-extrabold">Sleep before 11 PM</p>
                <p className="text-[10px] text-geom-gray dark:text-zinc-400 mt-0.5">Slept early for proper deep recovery</p>
              </div>
            </label>

          </div>
        </div>

        {/* Section 5: Daily Self Rating */}
        <div className="bg-geom-bg dark:bg-zinc-900 border border-geom-border p-5 rounded-[28px] space-y-4">
          <div className="flex items-center justify-between border-b border-geom-border dark:border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
              <h3 className="font-extrabold text-[#1C1B1F] dark:text-white text-base">Today's Rating</h3>
            </div>
            <span className="text-sm font-black text-geom-dark bg-geom-accent px-3.5 py-1 rounded-full border border-geom-border-dark font-mono shadow-xs select-none">
              {rating} / 10
            </span>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-geom-gray uppercase tracking-wider mb-2">Slide to adjust score rating</label>
            <input 
              type="range"
              min="1"
              max="10"
              value={rating}
              onChange={(e) => setRating(parseInt(e.target.value, 10))}
              id="field_input_rating_slider"
              className="w-full h-2 bg-geom-aside dark:bg-zinc-800 rounded-lg appearance-none cursor-ew-resize accent-geom-primary focus:outline-none focus:ring-1 focus:ring-geom-primary"
            />
            
            {/* Legend points */}
            <div className="flex justify-between mt-2.5 text-[10px] text-geom-gray font-bold px-1 select-none">
              <span>1 - Rough State</span>
              <span>5 - Neutral / Average</span>
              <span>10 - Flawless Flow</span>
            </div>
          </div>
        </div>

        {/* Section 6: Observations Notes */}
        <div className="bg-geom-bg dark:bg-zinc-900 border border-geom-border p-5 rounded-[28px] space-y-4">
          <div className="flex items-center gap-2 border-b border-geom-border dark:border-zinc-800 pb-3">
            <FileText className="w-5 h-5 text-geom-primary" />
            <h3 className="font-extrabold text-[#1C1B1F] dark:text-white text-base">Daily Notes and Reflections</h3>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-geom-gray uppercase tracking-wider mb-2">Optional Notes</label>
            <textarea 
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              id="field_input_notes"
              placeholder="Reflections, blockers run through, or tomorrow goals..."
              className="w-full px-4 py-3 bg-geom-aside dark:bg-zinc-950 border border-geom-border-dark focus:border-geom-primary focus:ring-1 focus:ring-geom-primary rounded-xl font-medium text-[#1C1B1F] dark:text-white transition"
            />
          </div>
        </div>

        {/* CTA Save Button */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            id="btn_cancel_form"
            className="flex-1 py-4 bg-geom-aside hover:bg-[#E6E1E5]/60 dark:bg-zinc-800 dark:hover:bg-zinc-750 transition text-center font-bold text-sm text-geom-gray hover:text-geom-neutral rounded-full cursor-pointer"
          >
            Cancel
          </button>
          
          <button
            type="submit"
            id="btn_save_observation_form"
            className="flex-1 flex items-center justify-center gap-2 py-4 bg-geom-primary hover:bg-geom-primary/95 text-white font-bold text-sm rounded-full active:scale-[0.98] transition cursor-pointer shadow-sm"
          >
            <Save className="w-4 h-4" />
            {editId ? 'Save Modifications' : 'Create Log SQLite Row'}
          </button>
        </div>

      </form>
    </div>
  );
}
