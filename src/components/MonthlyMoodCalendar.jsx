import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, getDay } from 'date-fns';
import { averageTrackersByDate, getMoodEmoji } from '@/utils/trackerUtils';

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

  return (
    <Card className="border-0 shadow-md bg-white/80 backdrop-blur">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-slate-600">📅 Monthly Mood Map</CardTitle>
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
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 mb-1">
          {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d, i) => (
            <div key={`day-${i}`} className="text-center text-xs text-slate-400 py-1 font-medium">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-0.5">
          {Array.from({ length: startPadding }).map((_, i) => <div key={`pad-${i}`} />)}
          {days.map(day => {
            const data = getDataForDay(day);
            const isToday = isSameDay(day, new Date());
            const isSelected = selectedDay && isSameDay(day, selectedDay);
            return (
              <button
                key={day.toString()}
                onClick={() => data && setSelectedDay(isSelected ? null : day)}
                style={{ transition: 'transform 0.15s' }}
                onMouseEnter={e => { if (data) e.currentTarget.style.transform = 'scale(1.15)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                onMouseDown={e => { if (data) e.currentTarget.style.transform = 'scale(0.9)'; }}
                onMouseUp={e => { if (data) e.currentTarget.style.transform = 'scale(1.15)'; }}
                className={`
                  aspect-square rounded-lg flex items-center justify-center text-lg relative
                  ${isToday ? 'ring-2 ring-blue-400 ring-offset-1' : ''}
                  ${isSelected ? 'bg-blue-100 shadow-md' : ''}
                  ${data ? 'cursor-pointer hover:bg-slate-50' : 'cursor-default'}
                `}
              >
                {data ? (
                  <>
                    <span>{getMoodEmoji(data.mood_score)}</span>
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
          })}
        </div>

        {/* Legend */}
        <div className="flex gap-3 mt-3 justify-center text-xs text-slate-500">
          <span>😄 Great</span><span>😊 Good</span><span>😐 Okay</span><span>😔 Low</span><span>😢 Hard</span>
        </div>

        {/* Selected day detail */}
        <AnimatePresence>
          {selectedDay && selectedData && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 border-t border-slate-100 pt-4"
            >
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
                  <p className="font-semibold text-slate-700">{getMoodEmoji(selectedData.mood_score)} {selectedData.mood_score >= 7 ? 'Good' : selectedData.mood_score >= 5 ? 'Okay' : selectedData.mood_score >= 3 ? 'Low' : 'Hard'}</p>
                </div>
                <div className="bg-indigo-50 rounded-lg p-2">
                  <p className="text-slate-500 mb-0.5">Sleep</p>
                  <p className="font-semibold text-slate-700">😴 {selectedData.sleep_hours}h</p>
                </div>
                <div className="bg-violet-50 rounded-lg p-2">
                  <p className="text-slate-500 mb-0.5">Pressure</p>
                  <p className="font-semibold text-slate-700">
                    {selectedData.pressure_score >= 7 ? '🌩️ High' : selectedData.pressure_score >= 4 ? '⛅ Medium' : '☀️ Low'}
                  </p>
                </div>
                <div className="bg-teal-50 rounded-lg p-2">
                  <p className="text-slate-500 mb-0.5">Study</p>
                  <p className="font-semibold text-slate-700">📚 {selectedData.study_hours}h</p>
                </div>
              </div>
              {selectedData.deadlines?.length > 0 && (
                <div className="mt-2 bg-rose-50 rounded-lg p-2">
                  <p className="text-xs text-rose-700 font-semibold mb-1">📋 Deadlines that week</p>
                  <p className="text-xs text-rose-600">{selectedData.deadlines.map(d => `• ${d}`).join('\n')}</p>
                </div>
              )}
              {selectedData.physical_symptoms?.length > 0 && (
                <div className="mt-2 bg-amber-50 rounded-lg p-2">
                  <p className="text-xs text-amber-700 font-semibold mb-1">⚡ Physical Symptoms</p>
                  <p className="text-xs text-amber-600">{selectedData.physical_symptoms.join(' · ')}</p>
                </div>
              )}
              {selectedData.notes && (
                <div className="mt-2 bg-slate-50 rounded-lg p-2">
                  <p className="text-xs text-slate-500 font-semibold mb-1">📝 Notes</p>
                  <p className="text-xs text-slate-600 whitespace-pre-line">{selectedData.notes}</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}