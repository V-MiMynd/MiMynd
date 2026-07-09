import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Pencil, Check, X } from 'lucide-react';

const ADJECTIVES = [
  'Brave', 'Calm', 'Bright', 'Kind', 'Swift', 'Bold', 'Gentle', 'Clever',
  'Happy', 'Quiet', 'Wild', 'Warm', 'Cool', 'Wise', 'Fierce', 'Cozy',
  'Sunny', 'Snowy', 'Fuzzy', 'Lucky', 'Dreamy', 'Mighty', 'Tiny', 'Silly',
  'Proud', 'Hopeful', 'Playful', 'Curious', 'Serene', 'Vivid'
];

const ANIMALS = [
  'Fox', 'Bear', 'Owl', 'Wolf', 'Deer', 'Hawk', 'Otter', 'Lynx',
  'Crow', 'Frog', 'Panda', 'Koala', 'Hare', 'Seal', 'Finch', 'Mole',
  'Swan', 'Wren', 'Moose', 'Ibis', 'Newt', 'Bison', 'Crane', 'Vole',
  'Gecko', 'Robin', 'Stoat', 'Quail', 'Kite', 'Dingo'
];

export default function UsernameEditor({ username, onSave }) {
  const [editing, setEditing] = useState(false);
  const [adjective, setAdjective] = useState(() => {
    const prefix = username?.split('_')[0] || '';
    return ADJECTIVES.find(a => prefix.startsWith(a)) || ADJECTIVES[0];
  });
  const [animal, setAnimal] = useState(() => {
    const prefix = username?.split('_')[0] || '';
    const foundAdj = ADJECTIVES.find(a => prefix.startsWith(a)) || '';
    const animalPart = prefix.slice(foundAdj.length);
    return ANIMALS.includes(animalPart) ? animalPart : ANIMALS[0];
  });

  const suffix = username?.split('_')[1] || String(Math.floor(10000 + Math.random() * 90000));
  const preview = `${adjective}${animal}_${suffix}`;

  const handleSave = () => {
    onSave(preview);
    setEditing(false);
  };

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="flex items-center gap-1.5 group min-w-0 max-w-full"
        title="Edit username"
      >
        <span className="text-2xl font-bold text-primary-foreground truncate">{username}</span>
        <Pencil className="w-4 h-4 text-primary-foreground/60 group-hover:text-primary-foreground transition-colors flex-shrink-0" />
      </button>
    );
  }

  return (
    <div className="bg-white/15 rounded-xl p-3 space-y-2">
      <p className="text-xs text-primary-foreground/80 font-medium">Choose your username</p>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <p className="text-xs text-primary-foreground/60 mb-1">Adjective</p>
          <Select value={adjective} onValueChange={setAdjective}>
            <SelectTrigger className="w-full bg-white/20 border-white/30 text-primary-foreground text-sm focus:ring-white/40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-56">
              {ADJECTIVES.map(a => (
                <SelectItem key={a} value={a}>{a}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <p className="text-xs text-primary-foreground/60 mb-1">Animal</p>
          <Select value={animal} onValueChange={setAnimal}>
            <SelectTrigger className="w-full bg-white/20 border-white/30 text-primary-foreground text-sm focus:ring-white/40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-56">
              {ANIMALS.map(a => (
                <SelectItem key={a} value={a}>{a}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <p className="text-xs text-primary-foreground/80">
        Preview: <span className="font-bold text-primary-foreground">{preview}</span>
      </p>
      <div className="flex gap-2">
        <Button size="sm" onClick={handleSave} className="flex-1 bg-white/20 hover:bg-white/30 text-primary-foreground border-0">
          <Check className="w-3 h-3 mr-1" /> Save
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setEditing(false)} className="flex-1 text-primary-foreground/70 hover:text-primary-foreground hover:bg-white/10">
          <X className="w-3 h-3 mr-1" /> Cancel
        </Button>
      </div>
    </div>
  );
}