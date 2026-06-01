/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  TrendingUp, 
  BookOpen, 
  Activity, 
  CheckCircle, 
  Star, 
  BarChart4, 
  Calendar,
  Sparkles,
  Award,
  ChevronRight
} from 'lucide-react';
import { Observation } from '../types';

interface AnalyticsViewProps {
  observations: Observation[];
  onNavigate: (view: string) => void;
}

export default function AnalyticsView({ observations, onNavigate }: AnalyticsViewProps) {
  // Sort ascending chronologically for graph progression
  const chronologicalLogs = [...observations]
    .sort((a, b) => a.date.localeCompare(b.date))
    // Take latest 10 logs for clean visualization bounds
    .slice(-10);

  const [activeChart, setActiveChart] = useState<'study' | 'exercise' | 'rating'>('study');
  const [hoveredNode, setHoveredNode] = useState<{
    index: number;
    x: number;
    y: number;
    date: string;
    value: number;
    meta?: string;
  } | null>(null);

  // Compute overall summary statistics across ALL observations
  const calculateTotalAverages = () => {
    if (observations.length === 0) {
      return {
        totalStudyHours: 0,
        totalExerciseMinutes: 0,
        habitPercentage: 0,
        avgRating: 0
      };
    }

    let studySum = 0;
    let exerciseSum = 0;
    let ratingSum = 0;
    let totalHabitsDone = 0;

    observations.forEach(log => {
      studySum += log.studyHours;
      exerciseSum += log.exerciseDuration;
      ratingSum += log.rating;
      totalHabitsDone += (log.wakeUp + log.water + log.exerciseHabit + log.studyHabit + log.sleepEarly);
    });

    const totalPossibleHabits = observations.length * 5;

    return {
      totalStudyHours: Number(studySum.toFixed(1)),
      totalExerciseMinutes: exerciseSum,
      habitPercentage: totalPossibleHabits > 0 ? Math.round((totalHabitsDone / totalPossibleHabits) * 100) : 0,
      avgRating: Number((ratingSum / observations.length).toFixed(1))
    };
  };

  const totals = calculateTotalAverages();

  // Helper values to draw the interactive SGV Charts
  const generateChartData = () => {
    switch(activeChart) {
      case 'study':
        return chronologicalLogs.map(log => ({
          date: log.date,
          value: log.studyHours,
          label: `${log.studyHours}h`,
          meta: log.topicsCovered || 'Rest / study break'
        }));
      case 'exercise':
        return chronologicalLogs.map(log => ({
          date: log.date,
          value: log.exerciseDuration,
          label: `${log.exerciseDuration}m`,
          meta: log.exerciseName ? `${log.exerciseName} (${log.exerciseDetails})` : 'Rest day'
        }));
      case 'rating':
        return chronologicalLogs.map(log => ({
          date: log.date,
          value: log.rating,
          label: `★ ${log.rating}/10`,
          meta: log.notes ? `"${log.notes}"` : 'No notes entered'
        }));
    }
  };

  const chartPoints = generateChartData();
  const maxVal = Math.max(...chartPoints.map(p => p.value), 4); // avoid divide by zero, fallback to 4 as scale min grid line height
  
  // Grid config bounding boxes
  const chartWidth = 520;
  const chartHeight = 180;
  const paddingX = 40;
  const paddingY = 25;

  const getCoordinates = () => {
    if (chartPoints.length === 0) return [];
    
    const stepX = (chartWidth - paddingX * 2) / Math.max(chartPoints.length - 1, 1);
    
    return chartPoints.map((pt, i) => {
      const x = paddingX + i * stepX;
      // Map vertical, invert since SVG Y points down!
      const heightFrac = maxVal > 0 ? pt.value / maxVal : 0;
      const y = chartHeight - paddingY - (heightFrac * (chartHeight - paddingY * 2));
      return { x, y, value: pt.value, date: pt.date, label: pt.label, meta: pt.meta };
    });
  };

  const coords = getCoordinates();

  // Generate SVG Bezier Path String line command
  const drawLinePath = () => {
    if (coords.length === 0) return '';
    return coords.reduce((acc, curr, idx) => {
      if (idx === 0) return `M ${curr.x} ${curr.y}`;
      // Draw standard line or quadratic bezier curve
      const prev = coords[idx - 1];
      const cx1 = prev.x + (curr.x - prev.x) / 2;
      const cy1 = prev.y;
      const cx2 = prev.x + (curr.x - prev.x) / 2;
      const cy2 = curr.y;
      return `${acc} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${curr.x} ${curr.y}`;
    }, '');
  };

  // Generate SVG Area Path command (for beautiful gradient fill background)
  const drawAreaPath = () => {
    if (coords.length === 0) return '';
    const linePath = drawLinePath();
    const first = coords[0];
    const last = coords[coords.length - 1];
    const bottomY = chartHeight - paddingY;
    return `${linePath} L ${last.x} ${bottomY} L ${first.x} ${bottomY} Z`;
  };  return (
    <div className="space-y-6" id="analytics_view_root">
      
      {/* Title block */}
      <div>
        <h2 className="text-2xl font-black text-[#1C1B1F] dark:text-white flex items-center gap-2">
          Daily Observation Logs Analytics
        </h2>
        <p className="text-sm text-geom-gray mt-1">
          Historical overview and trend indicators compiled across all {observations.length} logs
        </p>
      </div>

      {/* Grid of overall statistics counters */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="analytics_summary_counters">
        
        {/* Total hours */}
        <div className="bg-geom-bg border border-geom-border rounded-[28px] p-4 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-geom-gray block">Total Study Time</span>
            <BookOpen className="w-4 h-4 text-geom-primary" />
          </div>
          <div className="mt-4">
            <h4 className="text-3xl font-black text-geom-neutral dark:text-white leading-none font-mono">
              {totals.totalStudyHours}h
            </h4>
            <p className="text-xs text-geom-gray mt-1.5 font-bold">Accumulated hours</p>
          </div>
        </div>

        {/* Total Exercise Duration */}
        <div className="bg-geom-bg border border-geom-border rounded-[28px] p-4 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-geom-gray block">Total Active Workout</span>
            <Activity className="w-4 h-4 text-geom-primary" />
          </div>
          <div className="mt-4">
            <h4 className="text-3xl font-black text-geom-neutral dark:text-white leading-none font-mono">
              {totals.totalExerciseMinutes}m
            </h4>
            <p className="text-xs text-geom-gray mt-1.5 font-bold">Of continuous cardio</p>
          </div>
        </div>

        {/* Habit Completion */}
        <div className="bg-geom-bg border border-geom-border rounded-[28px] p-4 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-geom-gray block">Habit Success</span>
            <CheckCircle className="w-4 h-4 text-geom-primary" />
          </div>
          <div className="mt-4">
            <h4 className="text-3xl font-black text-geom-neutral dark:text-white leading-none font-mono">
              {totals.habitPercentage}%
            </h4>
            <p className="text-xs text-geom-gray mt-1.5 font-bold">Met metric targets</p>
          </div>
        </div>

        {/* Average Rating */}
        <div className="bg-geom-bg border border-geom-border rounded-[28px] p-4 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-geom-gray block">Avg Daily Rating</span>
            <Star className="w-4 h-4 text-geom-primary fill-geom-accent" />
          </div>
          <div className="mt-4">
            <h4 className="text-3xl font-black text-geom-neutral dark:text-white leading-none font-mono">
              {totals.avgRating}<span className="text-xs text-geom-gray font-normal">/10</span>
            </h4>
            <p className="text-xs text-geom-gray mt-1.5 font-bold">Self rating baseline</p>
          </div>
        </div>

      </div>

      {/* Main Vector Charts visualization block */}
      <div 
        className="bg-geom-bg border border-geom-border p-5 rounded-[28px]"
        id="analytics_interactive_charts_panel"
      >
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-geom-border">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-geom-primary" />
            <div>
              <h3 className="font-extrabold text-[#1C1B1F] dark:text-white text-base">Progress Metric Trends</h3>
              <p className="text-[10px] text-geom-gray font-bold uppercase tracking-wider mt-0.5">Displays previous 10 daily log sequences</p>
            </div>
          </div>

          {/* Toggle buttons between dynamic trend fields */}
          <div className="flex flex-wrap gap-1.5 bg-geom-aside p-1 rounded-xl border border-geom-border-dark">
            <button
              onClick={() => { setActiveChart('study'); setHoveredNode(null); }}
              id="chart_tab_study"
              className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${activeChart === 'study' ? 'bg-[#6750A4] text-white' : 'text-geom-gray hover:text-geom-neutral'}`}
            >
              Study Trend
            </button>
            <button
              onClick={() => { setActiveChart('exercise'); setHoveredNode(null); }}
              id="chart_tab_exercise"
              className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${activeChart === 'exercise' ? 'bg-[#6750A4] text-white' : 'text-geom-gray hover:text-geom-neutral'}`}
            >
              Exercise Progress
            </button>
            <button
              onClick={() => { setActiveChart('rating'); setHoveredNode(null); }}
              id="chart_tab_rating"
              className={`px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${activeChart === 'rating' ? 'bg-[#6750A4] text-white' : 'text-geom-gray hover:text-geom-neutral'}`}
            >
              Rating Trend
            </button>
          </div>
        </div>

        {observations.length < 2 ? (
          <div className="p-8 text-center bg-geom-aside rounded-2xl border border-dashed border-geom-border text-geom-gray text-xs font-semibold">
            Please log at least 2 days of observations to plot dynamic sequence trend-lines.
          </div>
        ) : (
          <div className="space-y-4">
            {/* SVG Visual Canvas wrapper */}
            <div className="relative w-full overflow-x-auto select-none" id="vector-chart-container">
              <svg 
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full min-w-[500px] block font-sans"
              >
                {/* Definitions for gorgeous gradients */}
                <defs>
                  <linearGradient id="chartGlowGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6750A4" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#6750A4" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal reference guide grid-lines */}
                {[0, 0.5, 1].map((ratio, gridIdx) => {
                  const targetY = paddingY + ratio * (chartHeight - paddingY * 2);
                  const scaleLabel = maxVal > 0 ? (maxVal * (1 - ratio)).toFixed(1) : '0';
                  
                  return (
                    <g key={ratio} className="opacity-40">
                      <line 
                        x1={paddingX} 
                        y1={targetY} 
                        x2={chartWidth - paddingX} 
                        y2={targetY} 
                        stroke="var(--color-geom-border-dark)"
                        strokeWidth="1.2"
                        strokeDasharray="4,4"
                      />
                      <text 
                        x={paddingX - 8} 
                        y={targetY + 4} 
                        className="text-[9px] text-[#49454F] font-mono font-bold"
                        textAnchor="end"
                      >
                        {activeChart === 'study' ? `${scaleLabel}h` : activeChart === 'exercise' ? `${Math.round(parseFloat(scaleLabel))}m` : scaleLabel}
                      </text>
                    </g>
                  );
                })}

                {/* Render the core fill area */}
                <path 
                  d={drawAreaPath()} 
                  fill="url(#chartGlowGradient)" 
                />

                {/* Render trend stroke lines */}
                <path 
                  d={drawLinePath()} 
                  fill="none" 
                  stroke="#6750A4" 
                  strokeWidth="4" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                />

                {/* Interactive Data node points on the trail line */}
                {coords.map((n, idx) => {
                  const isHovered = hoveredNode?.index === idx;

                  return (
                    <g key={idx}>
                      {/* Invisible larger circle to grab mouse hover easily on desktop / touches */}
                      <circle 
                        cx={n.x} 
                        cy={n.y} 
                        r="12" 
                        fill="transparent" 
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredNode({
                          index: idx,
                          x: n.x,
                          y: n.y,
                          date: n.date,
                          value: n.value,
                          meta: n.meta
                        })}
                        onMouseLeave={() => setHoveredNode(null)}
                      />
                      {/* Styled visual circle dot indicator */}
                      <circle 
                        cx={n.x} 
                        cy={n.y} 
                        r={isHovered ? "6.5" : "5"} 
                        fill={isHovered ? "#ffffff" : "#6750A4"} 
                        stroke="#6750A4"
                        strokeWidth={isHovered ? "4" : "1.5"}
                        className="transition-all duration-155 pointer-events-none"
                      />

                      {/* X-Axis labels (sequence dates formatted nicely) */}
                      <text 
                        x={n.x} 
                        y={chartHeight - 6} 
                        className={`text-[8.5px] font-bold font-mono tracking-tighter ${isHovered ? 'fill-[#6750A4] font-black' : 'fill-geom-gray'}`}
                        textAnchor="middle"
                      >
                        {n.date.slice(-5)} {/* Show MM-DD */}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Floating Tooltip displaying details on node points */}
              {hoveredNode && (
                <div 
                  className="absolute pointer-events-none p-3.5 bg-[#1C1B1F] text-white rounded-2xl shadow-sm border border-geom-border-dark text-xs z-50 transition-all duration-100 w-[200px]"
                  style={{ 
                    left: `${Math.min(hoveredNode.x + 10, chartWidth - 170)}px`, 
                    top: `${Math.max(hoveredNode.y - 85, 10)}px` 
                  }}
                  id="chart_interactive_tooltip"
                >
                  <p className="font-bold text-[10px] text-white/60 font-mono tracking-wider">{hoveredNode.date}</p>
                  
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D0BCFF] shrink-0" />
                    <p className="font-extrabold text-white text-sm">
                      {activeChart === 'study' ? `${hoveredNode.value} Study Hours` : activeChart === 'exercise' ? `${hoveredNode.value} Active Mins` : `Rating: ${hoveredNode.value}/10`}
                    </p>
                  </div>

                  {hoveredNode.meta && (
                    <p className="text-[10px] text-[#E6E1E5] italic border-t border-white/10 mt-2 pt-1.5 line-clamp-2 leading-snug">
                      {hoveredNode.meta}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Instruction footnote explaining interactions */}
            <p className="text-[10px] font-bold text-geom-gray uppercase tracking-wider text-center pointer-events-none">
              💡 Hover on any checkpoint node above to preview data, covers and reflections
            </p>
          </div>
        )}
      </div>

      {/* Navigation promo to Weekly Summary */}
      <div 
        className="p-5 rounded-[28px] bg-geom-accent/50 dark:bg-zinc-950/45 border border-geom-border-dark flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer hover:bg-geom-accent transition-all duration-150"
        onClick={() => onNavigate('weekly')}
        id="weekly_summary_promo_box"
      >
        <div className="flex gap-3">
          <div className="p-2.5 bg-geom-accent text-geom-primary border border-geom-border-dark rounded-xl shrink-0">
            <Award className="w-5 h-5 text-geom-primary fill-geom-primary" />
          </div>
          <div>
            <h4 className="font-extrabold text-[#1C1B1F] dark:text-zinc-200">Inspect Weekly Cumulative Benchmarks</h4>
            <p className="text-xs text-geom-gray mt-0.5">Calculates days studied, exact success rates, and active minute averages</p>
          </div>
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onNavigate('weekly'); }}
          className="text-xs font-black text-geom-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          View Weekly Breakdown
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
