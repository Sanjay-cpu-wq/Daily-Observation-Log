/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Home, 
  PlusCircle, 
  History, 
  BarChart3, 
  CalendarDays, 
  Database,
  Smartphone,
  Sparkles,
  Sun,
  Moon,
  Laptop,
  Check,
  Signal,
  Wifi,
  Battery
} from 'lucide-react';
import { DatabaseService } from './services/db';
import { Observation } from './types';

// Views
import HomeView from './components/HomeView';
import AddEditView from './components/AddEditView';
import HistoryView from './components/HistoryView';
import DetailView from './components/DetailView';
import AnalyticsView from './components/AnalyticsView';
import WeeklySummaryView from './components/WeeklySummaryView';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [selectedId, setSelectedId] = useState<number | undefined>(undefined);
  const [observations, setObservations] = useState<Observation[]>([]);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [simulateDevice, setSimulateDevice] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<string>('');

  // Update clock metrics for inside mock status bar
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      let hours = now.getHours();
      const mins = String(now.getMinutes()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // 12 instead of 0
      setCurrentTime(`${hours}:${mins} ${ampm}`);
    };
    updateClock();
    const intervalRef = setInterval(updateClock, 30000);
    return () => clearInterval(intervalRef);
  }, []);

  // Fetch observations on boot
  useEffect(() => {
    setObservations(DatabaseService.getAllObservations());
  }, []);

  // Sync dark mode class implementation to document element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Command routers
  const handleNavigate = (view: string, id?: number) => {
    setSelectedId(id);
    setActiveTab(view);
    // Scroll window/layout to top
    const element = document.getElementById('rendered_app_scroll_container');
    if (element) element.scrollTop = 0;
  };

  const handleCreateOrModifySuccess = () => {
    // Reload state after modification
    setObservations(DatabaseService.getAllObservations());
    setActiveTab('history');
    setSelectedId(undefined);
  };

  const handleDeleteSuccess = (id: number) => {
    DatabaseService.deleteObservation(id);
    setObservations(DatabaseService.getAllObservations());
    setActiveTab('history');
  };

  const handleQuickAddToday = () => {
    // Navigate straight to add view pre-loaded for today
    setSelectedId(undefined);
    setActiveTab('add');
  };

  // Render correct Active view core component
  const renderActiveView = () => {
    switch (activeTab) {
      case 'home':
        return (
          <HomeView
            onNavigate={handleNavigate}
            onQuickAddToday={handleQuickAddToday}
            observations={observations}
          />
        );
      case 'add':
        return (
          <AddEditView
            editId={selectedId}
            onNavigate={handleNavigate}
            onSave={handleCreateOrModifySuccess}
          />
        );
      case 'edit':
        return (
          <AddEditView
            editId={selectedId}
            onNavigate={handleNavigate}
            onSave={handleCreateOrModifySuccess}
          />
        );
      case 'history':
        return (
          <HistoryView
            observations={observations}
            onNavigate={handleNavigate}
            onDelete={handleDeleteSuccess}
          />
        );
      case 'detail':
        return (
          <DetailView
            id={selectedId || 0}
            onNavigate={handleNavigate}
            onDelete={handleDeleteSuccess}
          />
        );
      case 'analytics':
        return (
          <AnalyticsView 
            observations={observations} 
            onNavigate={handleNavigate} 
          />
        );
      case 'weekly':
        return (
          <WeeklySummaryView 
            onNavigate={handleNavigate} 
          />
        );
      default:
        return (
          <HomeView
            onNavigate={handleNavigate}
            onQuickAddToday={handleQuickAddToday}
            observations={observations}
          />
        );
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-200 bg-geom-aside dark:bg-zinc-950 font-sans antialiased text-[#1C1B1F] dark:text-zinc-100`}>
      
      {/* Top Universal controls header */}
      <header className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between border-b border-geom-border dark:border-zinc-850 bg-geom-bg/80 dark:bg-zinc-900/80 backdrop-blur-md sticky top-0 z-50 select-none">
        <div className="flex items-center gap-2">
          <div className="p-1.5 px-3 rounded-xl bg-geom-primary text-white font-mono text-xs font-black tracking-tighter shadow-sm">
            SQL
          </div>
          <span className="font-extrabold text-sm text-[#1C1B1F] dark:text-white uppercase tracking-wider">
            Daily Observation Log
          </span>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-3">
          {/* Simulator toggle button */}
          <button
            onClick={() => setSimulateDevice(!simulateDevice)}
            className={`px-4 py-2.5 rounded-full border text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              simulateDevice 
                ? 'bg-geom-accent border-geom-border-dark text-geom-dark dark:bg-geom-dark/40 dark:border-geom-primary dark:text-geom-accent' 
                : 'bg-geom-bg border-geom-border text-geom-gray hover:bg-geom-aside dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-850'
            }`}
            title="Toggle Device Sandbox Layout"
            id="control_device_simulator_toggle"
          >
            <Smartphone className="w-4 h-4" />
            <span className="md:inline hidden">
              {simulateDevice ? 'Disable Phone Frame' : 'Enable Mobile View'}
            </span>
          </button>

          {/* Custom Segmented Theme Toggle Control */}
          <div className="flex items-center bg-geom-aside dark:bg-zinc-900 p-1 rounded-full border border-geom-border dark:border-zinc-800 select-none" id="segmented_theme_switcher">
            <button
              onClick={() => setIsDarkMode(false)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold transition cursor-pointer ${
                !isDarkMode
                  ? 'bg-geom-primary text-white'
                  : 'text-geom-gray hover:text-[#1C1B1F] dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
              title="Switch to Light Theme"
              id="switch_theme_light"
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Light</span>
            </button>
            <button
              onClick={() => setIsDarkMode(true)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold transition cursor-pointer ${
                isDarkMode
                  ? 'bg-geom-primary text-white dark:text-[#1C1B1F]'
                  : 'text-geom-gray hover:text-[#1C1B1F] dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
              title="Switch to Dark Theme"
              id="switch_theme_dark"
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Dark</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container body */}
      <main className="max-w-7xl mx-auto px-2 py-6 flex flex-col items-center">
        
        {simulateDevice ? (
          /* =========================================================
             SIMULATED MOBILE FRAME
             ========================================================= */
          <div 
            className="relative w-full max-w-[420px] aspect-[9/19.5] rounded-[52px] bg-neutral-950 p-[14px] shadow-2xl shadow-slate-300/40 dark:shadow-none border-[12px] border-neutral-900"
            id="mobile_mock_frame_container"
          >
            {/* Front speaker receiver line */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-6 bg-neutral-900 rounded-b-2xl z-50 flex items-center justify-center">
              <div className="w-12 h-1 bg-black rounded-full" />
            </div>

            {/* Simulated Phone status bar */}
            <div className="absolute top-[22px] left-[32px] right-[32px] h-6 flex justify-between items-center text-[11px] font-bold text-zinc-500 dark:text-zinc-550 z-50 select-none font-mono">
              <span>{currentTime}</span>
              <div className="flex items-center gap-1.5 opacity-80 scale-90">
                <Signal className="w-3 h-3 text-zinc-500" />
                <Wifi className="w-3 h-3 text-zinc-500" />
                <Battery className="w-3.5 h-3.5 text-zinc-500" />
              </div>
            </div>

            {/* Interactive Screen container area */}
            <div 
              className="w-full h-full rounded-[40px] bg-geom-bg dark:bg-zinc-950 overflow-hidden flex flex-col justify-between border border-neutral-800"
              id="mock_screen_root"
            >
              {/* Inner screen content */}
              <div 
                className="flex-1 overflow-y-auto px-5 pt-10 pb-6 scrollbar-thin scrollbar-thumb-geom-border"
                id="rendered_app_scroll_container"
              >
                {renderActiveView()}
              </div>

              {/* Bottom Android / Material Navigation Bar (inside phone frame) */}
              <nav 
                className="border-t border-geom-border dark:border-zinc-850 bg-geom-aside dark:bg-zinc-900/95 py-2 px-3 grid grid-cols-4 gap-1 select-none z-40 rounded-b-[40px]"
                id="android_nav_bar"
              >
                {/* 1. Dashboard tab */}
                <button
                  onClick={() => handleNavigate('home')}
                  id="tab_action_home"
                  className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-[18px] transition cursor-pointer ${activeTab === 'home' ? 'text-geom-dark bg-geom-accent font-bold' : 'text-geom-gray hover:bg-[#E6E1E5]/40 hover:text-geom-neutral dark:text-zinc-400'}`}
                >
                  <Home className={`w-4 h-4 ${activeTab === 'home' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
                  <span className="text-[9px] font-bold font-sans">Home</span>
                </button>

                {/* 2. Add New Log */}
                <button
                  onClick={() => handleNavigate('add')}
                  id="tab_action_add"
                  className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-[18px] transition cursor-pointer ${activeTab === 'add' || activeTab === 'edit' ? 'text-geom-dark bg-geom-accent font-bold' : 'text-geom-gray hover:bg-[#E6E1E5]/40 hover:text-geom-neutral dark:text-zinc-400'}`}
                >
                  <PlusCircle className={`w-4 h-4 ${activeTab === 'add' || activeTab === 'edit' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
                  <span className="text-[9px] font-bold font-sans">Add</span>
                </button>

                {/* 3. Logs history */}
                <button
                  onClick={() => handleNavigate('history')}
                  id="tab_action_history"
                  className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-[18px] transition cursor-pointer ${activeTab === 'history' || activeTab === 'detail' ? 'text-geom-dark bg-geom-accent font-bold' : 'text-geom-gray hover:bg-[#E6E1E5]/40 hover:text-geom-neutral dark:text-zinc-400'}`}
                >
                  <History className={`w-4 h-4 ${activeTab === 'history' || activeTab === 'detail' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
                  <span className="text-[9px] font-bold font-sans">History</span>
                </button>

                {/* 4. Analytics reports */}
                <button
                  onClick={() => handleNavigate('analytics')}
                  id="tab_action_analytics"
                  className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-[18px] transition cursor-pointer ${activeTab === 'analytics' || activeTab === 'weekly' ? 'text-geom-dark bg-geom-accent font-bold' : 'text-geom-gray hover:bg-[#E6E1E5]/40 hover:text-geom-neutral dark:text-zinc-400'}`}
                >
                  <BarChart3 className={`w-4 h-4 ${activeTab === 'analytics' || activeTab === 'weekly' ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />
                  <span className="text-[9px] font-bold font-sans">Trends</span>
                </button>
              </nav>
            </div>
          </div>
        ) : (
          /* =========================================================
             STANDARD WEB LAYOUT (Expanded Tablet/Desktop scale)
             ========================================================= */
          <div className="w-full max-w-5xl bg-geom-bg dark:bg-zinc-900 rounded-[32px] border border-geom-border-dark dark:border-zinc-800 p-6 shadow-md transition-all flex flex-col md:flex-row gap-6">
            
            {/* Sidebar navigation column */}
            <aside className="md:w-64 border-r border-geom-border dark:border-zinc-805 pr-5 flex-col flex justify-between select-none">
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] uppercase font-bold text-geom-gray dark:text-zinc-400 tracking-widest pl-2">NAVIGATION</p>
                  <div className="space-y-1.5 mt-2.5">
                    
                    {/* Dashboard */}
                    <button
                      onClick={() => handleNavigate('home')}
                      className={`w-full flex items-center gap-3 p-3 px-4 rounded-full text-sm font-bold transition cursor-pointer ${activeTab === 'home' ? 'bg-geom-accent text-geom-dark font-extrabold shadow-xs' : 'text-geom-gray hover:bg-geom-aside dark:text-zinc-350 dark:hover:bg-zinc-800'}`}
                    >
                      <Home className="w-4 h-4 text-geom-primary" />
                      Dashboard View
                    </button>

                    {/* Add Observation */}
                    <button
                      onClick={() => handleNavigate('add')}
                      className={`w-full flex items-center gap-3 p-3 px-4 rounded-full text-sm font-bold transition cursor-pointer ${activeTab === 'add' || activeTab === 'edit' ? 'bg-geom-accent text-geom-dark font-extrabold shadow-xs' : 'text-geom-gray hover:bg-geom-aside dark:text-zinc-350 dark:hover:bg-zinc-800'}`}
                    >
                      <PlusCircle className="w-4 h-4 text-geom-primary" />
                      Add Observation
                    </button>

                    {/* History list */}
                    <button
                      onClick={() => handleNavigate('history')}
                      className={`w-full flex items-center gap-3 p-3 px-4 rounded-full text-sm font-bold transition cursor-pointer ${activeTab === 'history' || activeTab === 'detail' ? 'bg-geom-accent text-geom-dark font-extrabold shadow-xs' : 'text-geom-gray hover:bg-geom-aside dark:text-zinc-350 dark:hover:bg-zinc-800'}`}
                    >
                      <History className="w-4 h-4 text-geom-primary" />
                      Logs History
                    </button>

                    {/* Weekly Report */}
                    <button
                      onClick={() => handleNavigate('weekly')}
                      className={`w-full flex items-center gap-3 p-3 px-4 rounded-full text-sm font-bold transition cursor-pointer ${activeTab === 'weekly' ? 'bg-geom-accent text-geom-dark font-extrabold shadow-xs' : 'text-geom-gray hover:bg-geom-aside dark:text-zinc-350 dark:hover:bg-zinc-800'}`}
                    >
                      <CalendarDays className="w-4 h-4 text-geom-primary" />
                      Weekly Summary
                    </button>

                    {/* Analytics Trend charts */}
                    <button
                      onClick={() => handleNavigate('analytics')}
                      className={`w-full flex items-center gap-3 p-3 px-4 rounded-full text-sm font-bold transition cursor-pointer ${activeTab === 'analytics' ? 'bg-geom-accent text-geom-dark font-extrabold shadow-xs' : 'text-geom-gray hover:bg-geom-aside dark:text-zinc-350 dark:hover:bg-zinc-800'}`}
                    >
                      <BarChart3 className="w-4 h-4 text-geom-primary" />
                      Trends & Analytics
                    </button>

                  </div>
                </div>
              </div>

              {/* Sidebar footnote logo */}
              <div className="text-[10px] text-geom-gray font-bold tracking-widest uppercase mt-8 leading-none flex items-center gap-1.5 pl-2">
                <Sparkles className="w-3.5 h-3.5 text-geom-primary animate-spin-slow" />
                GEOMETRIC BALANCE
              </div>
            </aside>

            {/* Central panels render container */}
            <div className="flex-1 min-w-0" id="rendered_app_scroll_container">
              {renderActiveView()}
            </div>

          </div>
        )}

      </main>

      <footer className="py-12 text-center text-xs text-geom-gray font-bold uppercase tracking-widest select-none pb-16">
        Daily Observation Log Tracker • SQLite Browser Sandbox
      </footer>

    </div>
  );
}
