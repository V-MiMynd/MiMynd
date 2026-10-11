import { Button } from "@/components/ui/button";
import { Mic, MicOff, Square } from 'lucide-react';
import { useSpeechDictation } from '@/hooks/useSpeechDictation';

// A small microphone control that dictates spoken words into a text field.
// `onText` receives finalized recognized chunks; the caller appends them to
// its existing text. Falls back to an inline note when the browser or
// microphone permission blocks it.
export default function DictationButton({ onText, lang, disabled }) {
  const { listening, error, supported, start, stop } = useSpeechDictation({ onText, lang });

  if (!supported) return null;

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant={listening ? 'destructive' : 'outline'}
        size="icon"
        disabled={disabled}
        onClick={listening ? stop : start}
        title={listening ? 'Stop dictation' : 'Dictate'}
        className="min-h-[44px] min-w-[44px]"
      >
        {listening ? <Square className="w-4 h-4" /> : <Mic className="w-5 h-5" />}
      </Button>
      {listening && (
        <span className="text-xs text-rose-600 font-semibold flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          Listening…
        </span>
      )}
      {!listening && error === 'microphone' && (
        <span className="text-xs text-amber-600 font-medium">
          Mic blocked — allow access in your browser.
        </span>
      )}
      {!listening && error === 'generic' && (
        <span className="text-xs text-amber-600 font-medium">
          Dictation stopped. Try again.
        </span>
      )}
    </div>
  );
}