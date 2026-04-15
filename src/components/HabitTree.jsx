import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';

// Tree stages based on streak + coping tool count
// stage 0: seed, 1: sprout, 2: sapling, 3: young tree, 4: full tree, 5: blooming, 6: legendary

function getTreeStage(streak, copingCount) {
  const score = streak + copingCount * 0.5;
  if (score >= 60) return 6;
  if (score >= 30) return 5;
  if (score >= 15) return 4;
  if (score >= 7)  return 3;
  if (score >= 3)  return 2;
  if (score >= 1)  return 1;
  return 0;
}

const STAGE_LABELS = [
  { name: 'Seed', desc: 'Just getting started — keep going!', color: '#a16207' },
  { name: 'Sprout', desc: 'A tiny green shoot is emerging!', color: '#16a34a' },
  { name: 'Sapling', desc: 'Your habits are taking root.', color: '#15803d' },
  { name: 'Young Tree', desc: 'Growing stronger every day.', color: '#166534' },
  { name: 'Full Tree', desc: 'A healthy, flourishing tree!', color: '#14532d' },
  { name: 'Blooming Tree', desc: 'In full bloom — remarkable dedication!', color: '#be185d' },
  { name: 'Legend Tree', desc: 'An ancient, legendary tree of wellbeing 🌟', color: '#7c3aed' },
];

// SVG tree drawings per stage
function TreeSVG({ stage, streak }) {
  const hasLeaves = stage >= 2;
  const hasFlowers = stage >= 5;
  const isLegend = stage === 6;

  // Trunk height grows with stage
  const trunkH = 30 + stage * 12;
  const trunkW = 6 + stage * 2;
  const trunkY = 160 - trunkH;

  // Crown size grows
  const crownR = 10 + stage * 14;
  const crownY = trunkY - crownR + 10;

  // Colors
  const trunkColor = stage === 0 ? '#92400e' : '#78350f';
  const leafColor = isLegend ? '#7c3aed' : hasFlowers ? '#ec4899' : stage >= 4 ? '#15803d' : stage >= 2 ? '#16a34a' : '#4ade80';
  const flowerColors = ['#f9a8d4', '#fbcfe8', '#fce7f3', '#fda4af', '#fecdd3'];

  // Number of branch+leaf clusters
  const branches = Math.min(stage, 4);

  return (
    <svg viewBox="0 0 160 170" className="w-full h-full" style={{ overflow: 'visible' }}>
      {/* Ground */}
      <ellipse cx="80" cy="162" rx="38" ry="6" fill="#d1fae5" opacity="0.6" />

      {/* Trunk */}
      <rect
        x={80 - trunkW / 2}
        y={trunkY}
        width={trunkW}
        height={trunkH}
        rx={trunkW / 2}
        fill={trunkColor}
      />

      {stage === 0 && (
        // Seed
        <ellipse cx="80" cy="155" rx="8" ry="5" fill="#92400e" />
      )}

      {stage >= 1 && (
        // Small sprout leaves
        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{ transformOrigin: '80px 120px' }}
        >
          <ellipse cx="80" cy={trunkY - 4} rx={crownR * 0.55} ry={crownR * 0.45} fill={leafColor} opacity="0.9" />
        </motion.g>
      )}

      {stage >= 2 && (
        // Full crown
        <motion.g
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{ transformOrigin: `80px ${crownY}px` }}
        >
          {/* Main crown */}
          <circle cx="80" cy={crownY} r={crownR} fill={leafColor} opacity="0.85" />
          {/* Side clusters */}
          {branches >= 2 && <circle cx={80 - crownR * 0.7} cy={crownY + crownR * 0.3} r={crownR * 0.6} fill={leafColor} opacity="0.75" />}
          {branches >= 3 && <circle cx={80 + crownR * 0.7} cy={crownY + crownR * 0.3} r={crownR * 0.6} fill={leafColor} opacity="0.75" />}
          {branches >= 4 && <circle cx="80" cy={crownY - crownR * 0.55} r={crownR * 0.55} fill={leafColor} opacity="0.8" />}
        </motion.g>
      )}

      {/* Flowers / blossoms */}
      {hasFlowers && flowerColors.map((fc, i) => {
        const angle = (i / flowerColors.length) * Math.PI * 2;
        const dist = crownR * 0.65;
        const fx = 80 + Math.cos(angle) * dist;
        const fy = crownY + Math.sin(angle) * dist * 0.7;
        return (
          <motion.circle
            key={i}
            cx={fx} cy={fy} r={5}
            fill={fc}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}
          />
        );
      })}

      {/* Legend sparkles */}
      {isLegend && [0, 1, 2, 3].map(i => {
        const angle = (i / 4) * Math.PI * 2 + Math.PI / 8;
        const dist = crownR + 10;
        const sx = 80 + Math.cos(angle) * dist;
        const sy = crownY + Math.sin(angle) * dist * 0.8;
        return (
          <motion.text
            key={i}
            x={sx} y={sy}
            fontSize="10"
            textAnchor="middle"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5] }}
            transition={{ delay: i * 0.2, duration: 2, repeat: Infinity }}
          >
            ✨
          </motion.text>
        );
      })}

      {/* Streak number on trunk */}
      {stage >= 2 && (
        <text x="80" y={trunkY + trunkH * 0.55} fontSize="9" textAnchor="middle" fill="white" fontWeight="bold" opacity="0.9">
          {streak}🔥
        </text>
      )}
    </svg>
  );
}

export default function HabitTree({ streak = 0, copingCount = 0 }) {
  const stage = getTreeStage(streak, copingCount);
  const stageInfo = STAGE_LABELS[stage];

  // Next milestone
  const nextMilestones = [0, 1, 3, 7, 15, 30, 60];
  const score = streak + copingCount * 0.5;
  const nextTarget = nextMilestones.find(m => m > score);
  const pointsToNext = nextTarget ? Math.ceil(nextTarget - score) : null;

  return (
    <Card className="border-0 shadow-md bg-white/80 backdrop-blur overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-slate-800 text-sm">Your Habit Tree</h3>
            <p className="text-xs text-slate-500 mt-0.5">Grows with your streaks & coping practice</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-bold" style={{ color: stageInfo.color }}>{stageInfo.name}</p>
            {pointsToNext && (
              <p className="text-xs text-slate-400">{pointsToNext} pts to next stage</p>
            )}
          </div>
        </div>

        {/* Tree visual */}
        <div className="relative bg-gradient-to-b from-sky-100/60 to-emerald-50/60 rounded-xl py-2 px-4 mb-3" style={{ height: 180 }}>
          <div className="h-full">
            <TreeSVG stage={stage} streak={streak} />
          </div>
        </div>

        <p className="text-xs text-center text-slate-500 italic">{stageInfo.desc}</p>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 mt-3">
          {STAGE_LABELS.map((s, i) => (
            <div
              key={i}
              className="rounded-full transition-all duration-500"
              style={{
                width: i === stage ? 10 : 7,
                height: i === stage ? 10 : 7,
                background: i <= stage ? s.color : '#e2e8f0',
                marginTop: i === stage ? 0 : 1.5,
              }}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}