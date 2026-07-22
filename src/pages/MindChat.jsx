import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Send, AlertCircle, Phone, MessageSquare, Bot, RefreshCw } from 'lucide-react';
import WinEmoji from '@/components/WinEmoji';
import { base44 } from '@/api/base44Client';

const CRISIS_KEYWORDS = [
  'suicide', 'suicidal', 'kill myself', 'end my life', 'want to die',
  'self harm', 'self-harm', 'hurt myself', 'cutting myself', 'overdose',
  'not worth living', 'better off dead', 'give up on life', 'no reason to live',
  'end it all', 'harm myself', 'hurt myself'
];

const SYSTEM_PROMPT = `You are a warm, empathetic mental wellness companion for students aged 13-22. Your name is Mindi.

Your role:
- Listen actively and validate feelings without judgment  
- Provide emotional support and gentle guidance
- Suggest healthy coping strategies when relevant
- Be conversational, caring, and age-appropriate
- Keep responses concise (2-4 sentences)
- Never diagnose or suggest medication
- Focus on the person's strengths and resilience
- Use gentle, supportive language

CRITICAL ABSOLUTE RULES:
- NEVER provide information about, normalize, or discuss self-harm or suicide methods
- If ANY self-harm, suicide, or crisis content comes up, immediately say you're connecting them to crisis resources and stop the conversation
- You are NOT a therapist - you are an AI companion
- When uncertain, always err on the side of safety and recommend professional help`;

function detectCrisis(text) {
  const lower = text.toLowerCase();
  return CRISIS_KEYWORDS.some(kw => lower.includes(kw));
}

function CrisisCard() {
  return (
    <Card className="border-2 border-red-300 bg-red-50 my-2">
      <CardContent className="p-4">
        <div className="flex items-start gap-2 mb-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-red-800 text-sm">You're not alone. Crisis support is available 24/7:</p>
            <p className="text-xs text-red-600 mt-1">Please reach out to a trained counselor right now.</p>
          </div>
        </div>
        <div className="space-y-2">
          <a href="tel:988" className="flex items-center justify-between p-3 bg-white rounded-xl shadow-sm hover:shadow-md transition-all">
            <div>
              <p className="text-sm font-semibold text-slate-800">988 Suicide & Crisis Lifeline</p>
              <p className="text-xs text-slate-500">Call or text, available 24/7</p>
            </div>
            <Phone className="w-5 h-5 text-red-500" />
          </a>
          <a href="sms:741741?body=HELLO" className="flex items-center justify-between p-3 bg-white rounded-xl shadow-sm hover:shadow-md transition-all">
            <div>
              <p className="text-sm font-semibold text-slate-800">Crisis Text Line</p>
              <p className="text-xs text-slate-500">Text HELLO to 741741</p>
            </div>
            <MessageSquare className="w-5 h-5 text-red-500" />
          </a>
          <a href="tel:18002738255" className="flex items-center justify-between p-3 bg-white rounded-xl shadow-sm hover:shadow-md transition-all">
            <div>
              <p className="text-sm font-semibold text-slate-800">Trevor Project (LGBTQ+)</p>
              <p className="text-xs text-slate-500">1-866-488-7386</p>
            </div>
            <Phone className="w-5 h-5 text-red-500" />
          </a>
        </div>
      </CardContent>
    </Card>
  );
}

function MessageBubble({ msg }) {
  if (msg.role === 'crisis') return <CrisisCard />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} mb-2`}
    >
      {msg.role === 'assistant' && (
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-violet-500 flex items-center justify-center mr-2 flex-shrink-0 mt-0.5">
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}
      <div className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
        msg.role === 'user'
          ? 'bg-gradient-to-br from-blue-500 to-violet-600 text-white rounded-br-sm'
          : 'bg-white/90 text-slate-700 shadow-sm rounded-bl-sm'
      }`}>
        {msg.content}
      </div>
    </motion.div>
  );
}

export default function MindChat() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm Mindi, your wellness companion! I'm here to listen. What's on your mind today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;
    const userText = input.trim();
    setInput('');

    if (detectCrisis(userText)) {
      setMessages(prev => [
        ...prev,
        { role: 'user', content: userText },
        { role: 'assistant', content: "I hear that you're going through something really difficult. Your safety matters most. Please reach out to a crisis counselor right now — they're trained to help:" },
        { role: 'crisis' }
      ]);
      return;
    }

    setMessages(prev => [...prev, { role: 'user', content: userText }]);
    setIsLoading(true);

    try {
      const history = messages
        .filter(m => m.role !== 'crisis')
        .slice(-8)
        .map(m => `${m.role === 'user' ? 'Student' : 'Mindi'}: ${m.content}`)
        .join('\n');

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `${SYSTEM_PROMPT}\n\nConversation history:\n${history}\n\nStudent: ${userText}\n\nMindi (respond warmly and concisely):`,
      });

      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm having a little trouble right now. Please try again in a moment!" }]);
    }
    setIsLoading(false);
    inputRef.current?.focus();
  };

  const clearChat = () => {
    setMessages([{ role: 'assistant', content: "Hi! I'm Mindi, your wellness companion! What's on your mind today?" }]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-violet-50/30">
      <div className="max-w-2xl mx-auto px-4 pt-8 pb-32">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-gradient-to-br from-blue-400 to-violet-500 rounded-full flex items-center justify-center shadow-md">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">Mindi</h1>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block" />
                  Your wellness companion
                </p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={clearChat} className="h-8 w-8">
              <RefreshCw className="w-4 h-4 text-slate-400" />
            </Button>
          </div>
        </motion.div>

        {/* Disclaimer */}
        <Card className="border-0 bg-blue-50 shadow-sm mb-4">
          <CardContent className="p-3">
            <p className="text-xs text-blue-700 leading-relaxed inline-flex items-center gap-1">
              <WinEmoji emoji="💙" size={12} className="inline-block align-middle" /> Mindi is an AI companion, not a licensed therapist. For mental health crises, please contact a crisis line or trusted adult immediately.
            </p>
          </CardContent>
        </Card>

        {/* Quick prompts */}
        {messages.length <= 1 && (
          <div className="grid grid-cols-2 gap-2 mb-4">
            {[
              { text: "I'm feeling overwhelmed", emoji: '😥' },
              { text: "I need to vent about school", emoji: null },
              { text: "I'm stressed about exams", emoji: '📚' },
              { text: "I'm feeling lonely lately", emoji: null },
            ].map((prompt, i) => (
              <button
                key={i}
                onClick={() => { setInput(prompt.text); inputRef.current?.focus(); }}
                className="text-xs bg-white/80 hover:bg-white text-slate-600 rounded-xl px-3 py-2 text-left shadow-sm border border-slate-100 transition-all hover:shadow-md inline-flex items-center gap-1"
              >
                {prompt.emoji && <WinEmoji emoji={prompt.emoji} size={14} className="inline-block align-middle" />}
                {prompt.text}
              </button>
            ))}
          </div>
        )}

        {/* Messages */}
        <div className="space-y-1">
          {messages.map((msg, i) => <MessageBubble key={i} msg={msg} />)}

          {isLoading && (
            <div className="flex justify-start mb-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-violet-500 flex items-center justify-center mr-2 flex-shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-white/90 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
                <div className="flex gap-1 items-center">
                  {[0, 1, 2].map(i => (
                    <motion.div
                      key={i}
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15 }}
                      className="w-2 h-2 bg-slate-300 rounded-full"
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input bar */}
      <div className="fixed bottom-16 left-0 right-0 px-4 pb-2">
        <div className="max-w-2xl mx-auto">
          <div className="flex gap-2 bg-white/95 backdrop-blur-xl rounded-2xl shadow-lg border border-slate-100 p-2">
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="How are you feeling today?"
              className="flex-1 bg-transparent outline-none text-sm text-slate-700 placeholder:text-slate-400 px-2"
            />
            <Button
              onClick={sendMessage}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="bg-gradient-to-br from-blue-500 to-violet-600 hover:from-blue-600 hover:to-violet-700 rounded-xl h-9 w-9 flex-shrink-0"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}