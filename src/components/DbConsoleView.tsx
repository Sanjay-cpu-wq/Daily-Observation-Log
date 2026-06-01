/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Terminal, 
  Download, 
  RefreshCw, 
  Play, 
  HelpCircle,
  Copy,
  Check,
  Code
} from 'lucide-react';
import { DatabaseService } from '../services/db';
import { Observation } from '../types';

export default function DbConsoleView() {
  const [query, setQuery] = useState('SELECT id, date, studyHours, exerciseDuration, rating FROM observations WHERE rating >= 8;');
  const [consoleResult, setConsoleResult] = useState<any[]>([]);
  const [consoleHeaders, setConsoleHeaders] = useState<string[]>([]);
  const [errorText, setErrorText] = useState('');
  const [copied, setCopied] = useState(false);

  // Suggested SQL examples they can click
  const SQL_EXAMPLES = [
    {
      title: "High ratings logs",
      sql: "SELECT id, date, studyHours, rating, notes FROM observations WHERE rating >= 8;"
    },
    {
      title: "Cumulative performance",
      sql: "SELECT SUM(studyHours) AS total_study, SUM(exerciseDuration) AS total_exercise, AVG(rating) as avg_rating FROM observations;"
    },
    {
      title: "Habit ratios matching",
      sql: "SELECT date, wakeUp, water, studyHabit FROM observations WHERE wakeUp = 1 AND water = 1;"
    },
    {
      title: "All observations",
      sql: "SELECT * FROM observations;"
    }
  ];

  // Simulated SELECT SQL Parser
  const runSimulatedQuery = (sqlCommand: string) => {
    setErrorText('');
    setConsoleResult([]);
    setConsoleHeaders([]);

    const cleanSql = sqlCommand.trim().replace(/;$/, '');
    const selectRegex = /^SELECT\s+(.*?)\s+FROM\s+(\w+)(?:\s+WHERE\s+(.*?))?$/i;
    const match = cleanSql.match(selectRegex);

    if (!match) {
      setErrorText("SQL Error: Only SELECT queries of form 'SELECT columns FROM observations [WHERE condition]' are supported in this browser sandbox simulator.");
      return;
    }

    const columnsStr = match[1].trim();
    const tableName = match[2].trim().toLowerCase();
    const whereStr = match[3] ? match[3].trim() : '';

    if (tableName !== 'observations') {
      setErrorText(`SQL Error: Table "${tableName}" does not exist in SQLite database. Available tables: [observations]`);
      return;
    }

    const dataset = DatabaseService.getAllObservations();
    let filtered = [...dataset];

    // Filter parsed WHERE clause simple rules: column [>= | <= | = | > | <] value
    if (whereStr) {
      try {
        const condRegex = /(\w+)\s*([><=]+)\s*(['"]?[\w\-\s.]+['"]?)/i;
        const condMatch = whereStr.match(condRegex);
        if (condMatch) {
          const col = condMatch[1].trim() as keyof Observation;
          const op = condMatch[2].trim();
          let rawVal = condMatch[3].trim().replace(/['"]/g, '');

          filtered = filtered.filter(row => {
            const rowVal = row[col];
            if (rowVal === undefined) return false;

            // Numeric vs String comparisons
            const isNumeric = !isNaN(Number(rowVal)) && !isNaN(Number(rawVal));
            const left = isNumeric ? Number(rowVal) : String(rowVal).toLowerCase();
            const right = isNumeric ? Number(rawVal) : String(rawVal).toLowerCase();

            switch(op) {
              case '=': return left === right;
              case '>': return left > right;
              case '<': return left < right;
              case '>=': return left >= right;
              case '<=': return left <= right;
              default: return false;
            }
          });
        } else {
          setErrorText("SQL Warning: WHERE clause syntax complex for client parser. Returning full table rows.");
        }
      } catch (err) {
        setErrorText("SQL WHERE Filter Parse error. Returning un-filtered table.");
      }
    }

    // Map column selection SELECT * vs SELECT cols
    let headers: string[] = [];
    let rows: any[] = [];

    if (columnsStr === '*') {
      headers = [
        'id', 'date', 'studyHours', 'topicsCovered', 'exerciseName', 
        'exerciseDetails', 'exerciseDuration', 'wakeUp', 'water', 
        'exerciseHabit', 'studyHabit', 'sleepEarly', 'rating', 'notes'
      ];
      rows = filtered;
    } else if (columnsStr.toLowerCase().includes('sum(') || columnsStr.toLowerCase().includes('avg(')) {
      // Direct aggregation summaries mocks!
      let totalStudy = 0;
      let totalExe = 0;
      let ratingSum = 0;
      
      filtered.forEach(r => {
        totalStudy += r.studyHours;
        totalExe += r.exerciseDuration;
        ratingSum += r.rating;
      });

      const avgRating = filtered.length > 0 ? (ratingSum / filtered.length).toFixed(1) : '0';

      headers = [];
      const rowObj: any = {};

      if (columnsStr.toLowerCase().includes('sum(studyhours)')) {
        headers.push('total_study');
        rowObj['total_study'] = totalStudy;
      }
      if (columnsStr.toLowerCase().includes('sum(exerciseduration)')) {
        headers.push('total_exercise');
        rowObj['total_exercise'] = totalExe;
      }
      if (columnsStr.toLowerCase().includes('avg(rating)')) {
        headers.push('avg_rating');
        rowObj['avg_rating'] = avgRating;
      }

      if (headers.length === 0) {
        headers = ['total_study', 'total_exercise', 'avg_rating'];
        rowObj['total_study'] = totalStudy;
        rowObj['total_exercise'] = totalExe;
        rowObj['avg_rating'] = avgRating;
      }
      
      rows = [rowObj];
    } else {
      headers = columnsStr.split(',').map(s => s.trim().split(/\s+as\s+/i)[0]);
      rows = filtered.map(row => {
        const item: any = {};
        headers.forEach(h => {
          item[h] = row[h as keyof Observation];
        });
        return item;
      });
    }

    setConsoleHeaders(headers);
    setConsoleResult(rows);
  };

  useEffect(() => {
    runSimulatedQuery(query);
  }, []);

  const handleDownloadSql = () => {
    const sqlText = DatabaseService.generateSQLDump();
    const blob = new Blob([sqlText], { type: 'text/sql' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'observations.sql';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopySql = () => {
    const sqlText = DatabaseService.generateSQLDump();
    navigator.clipboard.writeText(sqlText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetDb = () => {
    if (confirm("Reset SQLite database observations to default values? This will overwrite your custom items.")) {
      DatabaseService.resetDatabase();
      runSimulatedQuery(query);
      alert("SQLite database re-seeded successfully!");
    }
  };

  return (
    <div className="space-y-6" id="sqlite_console_view_root">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-[#1C1B1F] dark:text-white flex items-center gap-2">
            <Database className="w-6 h-6 text-geom-primary text-[#6750A4]" />
            SQLite Simulator Console
          </h2>
          <p className="text-sm text-geom-gray mt-1">
            Test relational queries, inspect columns, and download SQL script blocks mapped to Android storage
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleCopySql}
            className="p-2 px-3.5 text-xs font-black bg-geom-aside border border-geom-border-dark text-[#1C1B1F] dark:text-zinc-200 rounded-xl flex items-center gap-1.5 transition select-none cursor-pointer hover:bg-geom-accent"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-geom-primary" />
                Copied Dump!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-geom-gray" />
                Copy SQL Script
              </>
            )}
          </button>
          
          <button
            onClick={handleDownloadSql}
            id="btn_download_sql_script"
            className="p-2 px-3.5 text-xs font-black bg-[#6750A4] text-white rounded-xl flex items-center gap-1.5 transition select-none cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export SQL File
          </button>
        </div>
      </div>

      {/* Main double column screen */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="sqlite_console_layout_grid">
        
        {/* Left Column: Schema and Tools */}
        <div className="space-y-6 md:col-span-1">
          {/* Table Schema Description block */}
          <div className="bg-geom-bg border border-geom-border rounded-[28px] p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-geom-neutral dark:text-white font-black text-sm">
              <Code className="w-4 h-4 text-geom-primary" />
              SQLite Schema Definitions
            </div>

            <p className="text-[11px] text-geom-gray leading-relaxed font-bold">
              The daily Android log saves schemas inside SQLite system frames. Below is the active tables blueprint:
            </p>

            <div className="p-3 bg-[#1C1B1F] text-[#D0BCFF] border border-geom-border-dark rounded-xl font-mono text-[9.5px] overflow-x-auto select-text leading-tight space-y-1">
              <p className="text-white/40">-- SQLite observations DLL</p>
              <p>CREATE TABLE observations (</p>
              <p>&nbsp;&nbsp;id INTEGER PRIMARY KEY,</p>
              <p>&nbsp;&nbsp;date TEXT UNIQUE,</p>
              <p>&nbsp;&nbsp;studyHours REAL,</p>
              <p>&nbsp;&nbsp;topicsCovered TEXT,</p>
              <p>&nbsp;&nbsp;exerciseName TEXT,</p>
              <p>&nbsp;&nbsp;exerciseDetails TEXT,</p>
              <p>&nbsp;&nbsp;exerciseDuration INT,</p>
              <p>&nbsp;&nbsp;wakeUp INTEGER,</p>
              <p>&nbsp;&nbsp;water INTEGER,</p>
              <p>&nbsp;&nbsp;exerciseHabit INTEGER,</p>
              <p>&nbsp;&nbsp;studyHabit INTEGER,</p>
              <p>&nbsp;&nbsp;sleepEarly INTEGER,</p>
              <p>&nbsp;&nbsp;rating INTEGER,</p>
              <p>&nbsp;&nbsp;notes TEXT</p>
              <p>);</p>
            </div>
          </div>

          {/* Quick seeded SQL click items */}
          <div className="bg-geom-bg border border-geom-border rounded-[28px] p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-geom-neutral dark:text-white font-black text-sm">
              <HelpCircle className="w-4 h-4 text-geom-primary" />
              SQL Query Examples
            </div>

            <div className="space-y-2">
              {SQL_EXAMPLES.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => { setQuery(item.sql); runSimulatedQuery(item.sql); }}
                  className="w-full text-left p-2.5 bg-geom-panel dark:bg-zinc-955 hover:bg-geom-accent border border-geom-border-dark rounded-xl text-xs flex justify-between items-center transition select-none text-geom-neutral group cursor-pointer"
                >
                  <div>
                    <p className="font-black text-[#1C1B1F] dark:text-zinc-250 group-hover:text-geom-primary">{item.title}</p>
                    <p className="text-[9px] text-geom-gray truncate max-w-[180px] mt-0.5">{item.sql}</p>
                  </div>
                  <Play className="w-3 h-3 text-geom-gray group-hover:text-geom-primary" />
                </button>
              ))}
            </div>
          </div>

          {/* Danger Admin seeding actions */}
          <div className="bg-geom-bg border border-geom-border p-4 rounded-[28px] flex justify-between items-center">
            <div>
              <p className="font-black text-xs text-[#1C1B1F] dark:text-zinc-200">Reseed Default Data</p>
              <p className="text-[10px] text-geom-gray mt-0.5 font-bold">Overwrites database with past 14 logs</p>
            </div>
            <button
              onClick={handleResetDb}
              className="p-2 px-3 text-xs bg-red-550/10 hover:bg-red-550/20 text-rose-600 font-extrabold rounded-xl border border-geom-border-dark transition flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset DB
            </button>
          </div>
        </div>

        {/* Right Column: Console terminal & live view */}
        <div className="space-y-6 md:col-span-2">
          
          {/* SQL Input Editor Card */}
          <div className="bg-geom-bg border border-geom-border rounded-[28px] p-5 shadow-xs space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2 text-geom-neutral dark:text-white font-black text-sm">
                <Terminal className="w-4 h-4 text-geom-primary" />
                Relational SQL Commands Console
              </div>
              <span className="text-[9px] font-black font-mono text-geom-primary bg-geom-accent rounded px-2 py-0.5 select-none">
                SQLite 3.x Engine Mapped
              </span>
            </div>

            <div className="relative">
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                rows={3}
                id="sqlite_console_textarea"
                className="w-full p-3 font-mono text-xs text-[#E6E1E5] bg-[#1C1B1F] rounded-xl border border-geom-border-dark focus:ring-1 focus:ring-geom-primary focus:outline-none placeholder-geom-gray leading-relaxed"
                placeholder="SELECT id, date, studyHours FROM observations;"
              />
              <button
                onClick={() => runSimulatedQuery(query)}
                id="btn_run_sql_query"
                className="absolute right-2.5 bottom-3 px-3 py-1.5 bg-[#6750A4] text-white font-black text-xs rounded-lg shadow-sm flex items-center gap-1 transition active:scale-95 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-white" />
                Run Query
              </button>
            </div>
          </div>

          {/* Table Results rendering */}
          <div className="bg-geom-bg border border-geom-border p-5 rounded-[28px] shadow-xs min-h-[220px] flex flex-col justify-between">
            <div className="space-y-3">
              <p className="text-[10px] uppercase font-mono font-black text-geom-gray tracking-wider select-none">
                Console output table results
              </p>

              {errorText ? (
                <div className="p-3.5 bg-red-550/5 border border-geom-border-dark text-rose-600 font-mono text-xs rounded-xl" id="sqlite_console_error_box">
                  {errorText}
                </div>
              ) : consoleResult.length === 0 ? (
                <div className="py-12 text-center text-geom-gray text-xs italic font-mono font-bold">
                  Query returned an empty set or parsed incorrect syntax.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-geom-border-dark" id="sqlite_console_results_container">
                  <table className="w-full font-mono text-[11px] leading-normal text-left text-geom-neutral">
                    <thead className="bg-geom-aside text-geom-gray border-b border-geom-border-dark select-none">
                      <tr>
                        {consoleHeaders.map((head, idx) => (
                           <th key={idx} className="p-2.5 py-3 text-center border-r border-geom-border-dark last:border-0">{head}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-geom-border-dark">
                      {consoleResult.map((row, rowIdx) => (
                        <tr key={rowIdx} className="hover:bg-geom-panel dark:hover:bg-zinc-950/30">
                          {consoleHeaders.map((header, colIdx) => {
                            const cellValue = row[header];
                            
                            return (
                              <td key={colIdx} className="p-2.5 text-center font-bold border-r border-geom-border-dark last:border-0">
                                {cellValue === null || cellValue === undefined ? (
                                  <span className="text-geom-gray/40">-</span>
                                ) : typeof cellValue === 'boolean' ? (
                                  cellValue ? 'true' : 'false'
                                ) : (
                                  String(cellValue)
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <p className="text-[9.5px] font-mono leading-relaxed text-geom-gray mt-4 border-t border-geom-border-dark pt-3">
              * Note: The SQLite database simulator automatically replicates standard schemas. Modifications are stored in localStorage client databases, synchronized with the user forms.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
