import { useState, useMemo, useRef, useEffect } from 'react';
import { Search, MapPin, Check, Globe } from 'lucide-react';

// Searchable timezone picker. Users type a state / country / city and click the
// matching zone. We store a fixed UTC offset (same field the reminder workflows
// read to compute each user's local hour), so a single entry covers every city
// in that offset band. Arizona is listed on its own because it never observes
// DST — it stays at UTC-7 year-round, unlike Mountain Time which shifts.
const TIMEZONES = [
  { offset: -12, label: '(UTC-12) Baker Island, Howland Island', search: 'baker howland us minor outlying' },
  { offset: -11, label: '(UTC-11) American Samoa, Niue', search: 'american samoa niue pago pago' },
  { offset: -10, label: '(UTC-10) Hawaii', search: 'hawaii hi honolulu pearl city hilo kauai maui' },
  { offset: -9, label: '(UTC-9) Alaska', search: 'alaska ak anchorage fairbanks juneau nome' },
  { offset: -8, label: '(UTC-8) Pacific Time — Los Angeles, Vancouver', search: 'pacific los angeles california san francisco seattle san diego portland vancouver las vegas nevada oregon washington bc canada tijuana' },
  { offset: -7, label: '(UTC-7) Arizona — Phoenix, Tucson (no DST)', search: 'arizona az phoenix tucson mesa scottsdale flagstaff yuma sedona mesa no dst' },
  { offset: -7, label: '(UTC-7) Mountain Time — Denver, Calgary', search: 'mountain denver colorado salt lake city utah albuquerque new mexico boise idaho calgary edmonton alberta arizona wyoming helena montana' },
  { offset: -6, label: '(UTC-6) Central Time — Chicago, Mexico City', search: 'central chicago illinois houston texas dallas austin san antonio minneapolis minnesota kansas city missouri new orleans louisiana memphis nashville tennessee oklahoma city iowa wisconsin milwaukee mexico city monterrey guadalajara' },
  { offset: -5, label: '(UTC-5) Eastern Time — New York, Toronto', search: 'eastern new york ny boston massachusetts philadelphia miami florida atlanta georgia washington dc detroit michigan cleveland ohio pittsburgh north carolina charlotte toronto ontario montreal quebec ottawa miami jamaica panama cuba bogota colombia lima peru' },
  { offset: -4, label: '(UTC-4) Atlantic — Halifax, Caracas', search: 'atlantic halifax nova scotia caracas venezuela santo domingo dominican republic puerto rico san juan barbados trinidad la paz bolivia santiago chile' },
  { offset: -3.5, label: '(UTC-3:30) Newfoundland', search: 'newfoundland st johns newfoundland labrador canada' },
  { offset: -3, label: '(UTC-3) Brasilia, Buenos Aires', search: 'brasilia sao paulo rio de janeiro brazil buenos aires argentina montevideo uruguay' },
  { offset: -2, label: '(UTC-2) Mid-Atlantic', search: 'mid atlantic south georgia falkland' },
  { offset: -1, label: '(UTC-1) Azores, Cape Verde', search: 'azores cape verde portugal islands' },
  { offset: 0, label: '(UTC+0) London, Dublin, Lisbon (GMT)', search: 'london dublin lisbon gmt utc greenwich united kingdom uk ireland portugal reykjavik iceland accra ghana casablanca morocco' },
  { offset: 1, label: '(UTC+1) Berlin, Paris, Madrid, Rome', search: 'berlin paris madrid rome frankfurt munich milan barcelona amsterdam netherlands belgium brussels vienna austria switzerland zurich geneva stockholm sweden oslo norway copenhagen denmark warsaw poland prague czech budapest hungary lagos nigeria algeria tunisia' },
  { offset: 2, label: '(UTC+2) Athens, Cairo, Johannesburg', search: 'athens greece cairo egypt johannesburg south africa tel aviv israel jerusalem bucharest romania helsinki finland riga tallinn amman jordan beirut lebanon harare zimbabwe' },
  { offset: 3, label: '(UTC+3) Moscow, Istanbul, Nairobi', search: 'moscow russia istanbul turkey nairobi kenya riyadh saudi arabia doha qatar kuwait baghdad iraq addis ababa ethiopia minsk belarus' },
  { offset: 3.5, label: '(UTC+3:30) Tehran', search: 'tehran iran' },
  { offset: 4, label: '(UTC+4) Dubai, Baku', search: 'dubai uae abu dhabi baku azerbaijan tbilisi georgia muscat oman tbilisi' },
  { offset: 4.5, label: '(UTC+4:30) Kabul', search: 'kabul afghanistan' },
  { offset: 5, label: '(UTC+5) Karachi, Tashkent', search: 'karachi pakistan tashkent uzbekistan ashgabat turkmenistan dushanbe tajikistan' },
  { offset: 5.5, label: '(UTC+5:30) India, Sri Lanka', search: 'india new delhi mumbai calcutta chennai sri lanka colombo bangalore hyderabad kolkata' },
  { offset: 5.75, label: '(UTC+5:45) Kathmandu', search: 'kathmandu nepal' },
  { offset: 6, label: '(UTC+6) Dhaka, Almaty', search: 'dhaka bangladesh almaty kazakhstan bishkek kyrgyzstan omsk' },
  { offset: 6.5, label: '(UTC+6:30) Yangon', search: 'yangon myanmar burma rangoon' },
  { offset: 7, label: '(UTC+7) Bangkok, Jakarta, Hanoi', search: 'bangkok thailand jakarta indonesia hanoi vietnam phnom penh cambodia vientiane laos' },
  { offset: 8, label: '(UTC+8) Beijing, Singapore, Perth', search: 'beijing china shanghai hong kong singapore kuala lumpur malaysia manila philippines perth western australia brunei ulaanbaatar mongolia taipei taiwan' },
  { offset: 9, label: '(UTC+9) Tokyo, Seoul', search: 'tokyo japan osaka seoul south korea pyongyang pyongyang north korea' },
  { offset: 9.5, label: '(UTC+9:30) Adelaide, Darwin', search: 'adelaide darwin australia south australia northern territory' },
  { offset: 10, label: '(UTC+10) Sydney, Melbourne, Brisbane', search: 'sydney melbourne brisbane australia queensland new south wales victoria canberra port moresby papua new guinea' },
  { offset: 11, label: '(UTC+11) Solomon Islands, Noumea', search: 'solomon islands noumea new caledonia honiara' },
  { offset: 12, label: '(UTC+12) Auckland, Fiji', search: 'auckland new zealand wellington fiji suva tarawa kiribati' },
  { offset: 13, label: '(UTC+13) Samoa, Tonga', search: 'samoa apia tonga nuku alofa' },
  { offset: 14, label: '(UTC+14) Kiribati', search: 'kiribati kiritimati line islands' },
];

export default function TimezonePicker({ value, onChange }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const selected = TIMEZONES.find((t) => t.offset === value) || TIMEZONES.find((t) => t.offset === 0);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TIMEZONES;
    const terms = q.split(/\s+/);
    return TIMEZONES.filter((t) => {
      const hay = (t.label + ' ' + t.search).toLowerCase();
      return terms.every((term) => hay.includes(term));
    });
  }, [query]);

  useEffect(() => {
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const pick = (tz) => {
    onChange(tz.offset);
    setQuery('');
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full min-h-[44px] h-auto rounded-xl text-sm font-medium border border-slate-200 bg-white text-slate-700 focus:border-violet-400 flex items-center gap-2 px-3 text-left"
      >
        <MapPin className="w-4 h-4 text-violet-500 flex-shrink-0" />
        <span className="flex-1 truncate">{selected ? selected.label : 'Select your timezone'}</span>
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-100">
            <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type your state or country…"
              className="flex-1 text-base md:text-sm outline-none bg-transparent text-slate-700 placeholder:text-slate-400"
            />
          </div>
          <div className="max-h-64 overflow-y-auto scrollbar-hide">
            {results.length === 0 ? (
              <div className="px-3 py-4 text-xs text-slate-400 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" /> No match — try a city nearby.
              </div>
            ) : (
              results.map((tz, i) => (
                <button
                  key={`${tz.offset}-${i}`}
                  type="button"
                  onClick={() => pick(tz)}
                  className={`w-full text-left px-3 py-2.5 text-sm flex items-start gap-2 hover:bg-violet-50 transition-colors ${
                    tz.offset === value ? 'bg-violet-50' : ''
                  }`}
                >
                  <span className="flex-1 text-slate-700 leading-snug">{tz.label}</span>
                  {tz.offset === value && <Check className="w-4 h-4 text-violet-500 flex-shrink-0 mt-0.5" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}