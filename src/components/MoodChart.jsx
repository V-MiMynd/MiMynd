import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { format, parseISO, startOfDay, subDays } from 'date-fns';

const moodValues = {
  'great': 5,
  'good': 4,
  'okay': 3,
  'low': 2,
  'struggling': 1,
};

const moodLabels = {
  5: 'Great',
  4: 'Good',
  3: 'Okay',
  2: 'Low',
  1: 'Struggling',
};

export default function MoodChart({ entries }) {
  // Get last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    return format(date, 'yyyy-MM-dd');
  });

  // Group entries by date and average mood
  const chartData = last7Days.map(dateStr => {
    const dayEntries = entries.filter(e => 
      format(parseISO(e.created_date), 'yyyy-MM-dd') === dateStr
    );
    
    const avgMood = dayEntries.length > 0
      ? dayEntries.reduce((sum, e) => sum + (moodValues[e.mood] || 3), 0) / dayEntries.length
      : null;

    return {
      date: dateStr,
      displayDate: format(parseISO(dateStr), 'EEE'),
      mood: avgMood,
      entries: dayEntries.length,
    };
  });

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length && payload[0].value) {
      const moodValue = Math.round(payload[0].value);
      const dateStr = payload[0].payload.date;
      return (
        <div className="bg-white px-3 py-2 rounded-lg shadow-lg border border-slate-100">
          <p className="text-xs text-slate-500">{format(parseISO(dateStr), 'MMM d')}</p>
          <p className="text-sm font-medium text-slate-700">{moodLabels[moodValue]}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#6b9080" stopOpacity={0.4}/>
              <stop offset="95%" stopColor="#6b9080" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="displayDate" 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#94a3b8' }}
          />
          <YAxis 
            domain={[1, 5]}
            ticks={[1, 2, 3, 4, 5]}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 10, fill: '#94a3b8' }}
            tickFormatter={(value) => ''}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area 
            type="monotone" 
            dataKey="mood" 
            stroke="#6b9080" 
            strokeWidth={2}
            fill="url(#moodGradient)"
            connectNulls
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}