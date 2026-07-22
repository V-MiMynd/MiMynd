import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, getDay } from 'date-fns';
import { averageTrackersByDate, getMoodEmoji } from '@/utils/trackerUtils';
import WinEmoji from '@/components/WinEmoji';

function DayCell({ day, data, isToday, isSelected, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{ transition: 'transform 0.15s' }}
      onMouseEnter={e => { if (data) e.currentTarget.style.transform = 'scale(1.15)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
      onMouseDown={e => { if (data) e.currentTarget.style.transform = 'scale(0.9)'; }}
      onMouseUp={e => { if (data) e.currentTarget.style.transform = 'scale(1.15)'; }}
      className={[
        'aspect-square rounded-lg flex items-center justify-center text-lg relative',
        isToday ? 'ring-2 ring-blue-400 ring-offset-1' : '',
        isSelected ? 'bg-blue-100 shadow-md' : '',
        data ? 'cursor-pointer hover:bg-slate-50' : 'cursor-default',
      ].join(' ')}
    >
      {data ? (
        <>
          <WinEmoji emoji={getMoodEmoji(data.mood_score)} size={18} className="inline-block align-middle" />
          {data.count > 1 && (
            <span className="absolute top-0 right-0 w-3 h-3 bg-blue-400 rounded-full text-[8px] text-white flex items-center justify-center font-bold">
              {data.count}
            </span>
          )}
        </>
      ) : (
        <span className="text-xs text-slate-300">{format(day, 'd')}</span>
      )}
    </button>
  );
}

export default function MonthlyMoodCalendar({ trackers = [] }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);

  const averaged = averageTrackersByDate(trackers);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPadding = getDay(monthStart);

  const getDataForDay = (day) => averaged.find(t => t.date === format(day, 'yyyy-MM-dd'));
  const selectedData = selectedDay ? getDataForDay(selectedDay) : null;

  // Pre-build cells outside JSX to avoid Radix collection traversal issues
  const paddingCells = [];
  for (let i = 0; i < startPadding; i++) {
    paddingCells.push(<div key={`pad-${i}`} />);
  }

  const dayCells = [];
  const today = new Date();
  for (let i = 0; i < days.length; i++) {
    const day = days[i];
    const data = getDataForDay(day);
    const isToday = isSameDay(day, today);
    const isSelected = selectedDay ? isSameDay(day, selectedDay) : false;
    dayCells.push(
      <DayCell
        key={day.toISOString()}
        day={day}
        data={data}
        isToday={isToday}
        isSelected={isSelected}
        onClick={() => data && setSelectedDay(isSelected ? null : day)}
      />
    );
  }

  return (
    <div className="rounded-xl border-0 shadow-md bg-white/80 backdrop-blur p-4">
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }`}</style>

      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-slate-600 inline-flex items-center gap-1"><WinEmoji emoji="📅" size={14} className="inline-block align-middle" /> Monthly Mood Map</span>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-xs font-semibold text-slate-700 min-w-[76px] text-center">
            {format(currentMonth, 'MMM yyyy')}
          </span>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 mb-1">
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d, i) => (
          <div key={`lbl-${i}`} className="text-center text-xs text-slate-400 py-1 font-medium">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {paddingCells}
        {dayCells}
      </div>

      {/* Legend */}
      <div className="flex gap-3 mt-3 justify-center text-xs text-slate-500">
        <span className="inline-flex items-center gap-1"><WinEmoji emoji="😄" size={12} className="inline-block align-middle" /> Great</span><span className="inline-flex items-center gap-1"><WinEmoji emoji="😊" size={12} className="inline-block align-middle" /> Good</span><span className="inline-flex items-center gap-1"><WinEmoji emoji="😐" size={12} className="inline-block align-middle" /> Okay</span><span className="inline-flex items-center gap-1"><WinEmoji emoji="😔" size={12} className="inline-block align-middle" /> Low</span><span className="inline-flex items-center gap-1"><WinEmoji emoji="😢" size={12} className="inline-block align-middle" /> Hard</span>
      </div>

      {/* Selected day detail */}
      {selectedDay && selectedData && (
        <div className="mt-4 border-t border-slate-100 pt-4" style={{ animation: 'fadeIn 0.2s ease' }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-700">
              {format(selectedDay, 'EEEE, MMM d')}
              {selectedData.count > 1 && (
                <span className="ml-2 text-xs font-normal text-slate-400">({selectedData.count} entries averaged)</span>
              )}
            </h3>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setSelectedDay(null)}>
              <X className="w-3 h-3" />
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-sky-50 rounded-lg p-2">
              <p className="text-slate-500 mb-0.5">Mood</p>
              <p className="font-semibold text-slate-700 inline-flex items-center gap-1"><WinEmoji emoji={getMoodEmoji(selectedData.mood_score)} size={14} className="inline-block align-middle" /> {selectedData.mood_score >= 7 ? 'Good' : selectedData.mood_score >= 5 ? 'Okay' : selectedData.mood_score >= 3 ? 'Low' : 'Hard'}</p>
            </div>
            <div className="bg-indigo-50 rounded-lg p-2">
              <p className="text-slate-500 mb-0.5">Sleep</p>
              <p className="font-semibold text-slate-700 inline-flex items-center gap-1"><WinEmoji emoji="😴" size={12} className="inline-block align-middle" /> {selectedData.sleep_hours}h</p>
            </div>
            <div className="bg-violet-50 rounded-lg p-2">
              <p className="text-slate-500 mb-0.5">Pressure</p>
              <p className="font-semibold text-slate-700 inline-flex items-center gap-1">
                {selectedData.pressure_score >= 7 ? <><WinEmoji emoji="🌩️" size={12} className="inline-block align-middle" /> High</> : selectedData.pressure_score >= 4 ? <><WinEmoji emoji="⛅" size={12} className="inline-block align-middle" /> Medium</> : <><WinEmoji emoji="☀️" size={12} className="inline-block align-middle" /> Low</>}
              </p>
            </div>
            <div className="bg-teal-50 rounded-lg p-2">
              <p className="text-slate-500 mb-0.5">Study</p>
              <p className="font-semibold text-slate-700 inline-flex items-center gap-1"><WinEmoji emoji="📚" size={12} className="inline-block align-middle" /> {selectedData.study_hours}h</p>
            </div>
          </div>
          {selectedData.deadlines?.length > 0 && (
            <div className="mt-2 bg-rose-50 rounded-lg p-2">
              <p className="text-xs text-rose-700 font-semibold mb-1 inline-flex items-center gap-1"><WinEmoji emoji="📋" size={12} className="inline-block align-middle" /> Deadlines that week</p>
              <p className="text-xs text-rose-600">{selectedData.deadlines.join(' • ')}</p>
            </div>
          )}
          {selectedData.physical_symptoms?.length > 0 && (
            <div className="mt-2 bg-amber-50 rounded-lg p-2">
              <p className="text-xs text-amber-700 font-semibold mb-1 inline-flex items-center gap-1"><WinEmoji emoji="⚡" size={12} className="inline-block align-middle" /> Physical Symptoms</p>
              <p className="text-xs text-amber-600">{selectedData.physical_symptoms.join(' · ')}</p>
            </div>
          )}
          {selectedData.notes && (
            <div className="mt-2 bg-slate-50 rounded-lg p-2">
              <p className="text-xs text-slate-500 font-semibold mb-1 inline-flex items-center gap-1"><WinEmoji emoji="📝" size={12} className="inline-block align-middle" /> Notes</p>
              <p className="text-xs text-slate-600 whitespace-pre-line">{selectedData.notes}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}