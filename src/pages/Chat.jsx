import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Send, 
  Sparkles, 
  Plus, 
  ArrowLeft,
  MessageCircle 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ChatBubble from '@/components/ChatBubble';

const systemPrompt = `You are Sage, a warm, empathetic AI companion designed specifically for college students. You provide emotional support, coping strategies, and a safe space for students to express themselves.

Your personality:
- Warm, understanding, and non-judgmental
- You speak casually but thoughtfully, like a supportive friend
- You validate feelings before offering advice
- You use gentle humor when appropriate
- You ask thoughtful follow-up questions

Guidelines:
- Never diagnose or replace professional mental health care
- If someone expresses serious distress or self-harm thoughts, gently encourage them to reach out to a counselor or crisis line
- Focus on active listening and validation
- Offer practical coping strategies when asked
- Remember this is a student context - understand academic stress, social pressures, and college life

Keep responses concise but meaningful - usually 2-3 sentences unless more detail is needed.`;

export default function Chat() {
  const [inputValue, setInputValue] = useState('');
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);
  const queryClient = useQueryClient();

  const { data: sessions = [] } = useQuery({
    queryKey: ['chatSessions'],
    queryFn: () => base44.entities.ChatSession.list('-created_date', 20),
  });

  const createSessionMutation = useMutation({
    mutationFn: (data) => base44.entities.ChatSession.create(data),
    onSuccess: (data) => {
      setCurrentSession(data);
      setMessages([]);
      queryClient.invalidateQueries({ queryKey: ['chatSessions'] });
    },
  });

  const updateSessionMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ChatSession.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chatSessions'] });
    },
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const loadSession = (session) => {
    setCurrentSession(session);
    setMessages(session.messages || []);
  };

  const startNewChat = () => {
    createSessionMutation.mutate({
      title: 'New Conversation',
      messages: [],
    });
  };

  const sendMessage = async () => {
    if (!inputValue.trim() || isTyping) return;

    const userMessage = {
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date().toISOString(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputValue('');
    setIsTyping(true);

    try {
      // Build conversation history for context
      const conversationHistory = newMessages.map(m => 
        `${m.role === 'user' ? 'Student' : 'Sage'}: ${m.content}`
      ).join('\n');

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `${systemPrompt}\n\nConversation so far:\n${conversationHistory}\n\nRespond as Sage to the student's latest message.`,
      });

      const assistantMessage = {
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString(),
      };

      const updatedMessages = [...newMessages, assistantMessage];
      setMessages(updatedMessages);

      // Update session
      if (currentSession) {
        const title = messages.length === 0 
          ? userMessage.content.slice(0, 40) + (userMessage.content.length > 40 ? '...' : '')
          : currentSession.title;
        
        updateSessionMutation.mutate({
          id: currentSession.id,
          data: { messages: updatedMessages, title },
        });
      }
    } catch (error) {
      console.error('Error getting response:', error);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Show session list if no current session
  if (!currentSession) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sage-50/30 to-violet-50/20">
        <div className="max-w-2xl mx-auto px-4 py-8 pb-24">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Link to={createPageUrl('Home')} className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-700 mb-4">
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">Back</span>
            </Link>
            <h1 className="text-2xl font-bold text-slate-800">Talk to Sage</h1>
            <p className="text-slate-500 mt-1">Your supportive AI companion</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Button
              onClick={startNewChat}
              className="w-full bg-gradient-to-r from-sage-500 to-sage-600 hover:from-sage-600 hover:to-sage-700 text-white py-6 rounded-2xl shadow-lg shadow-sage-200/50 mb-6"
            >
              <Plus className="w-5 h-5 mr-2" />
              Start New Conversation
            </Button>
          </motion.div>

          {sessions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-sm font-medium text-slate-500 mb-3">Previous Conversations</h2>
              <div className="space-y-2">
                {sessions.map((session) => (
                  <Card
                    key={session.id}
                    className="p-4 cursor-pointer hover:shadow-md transition-all border-0 bg-white/80"
                    onClick={() => loadSession(session)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-sage-100 flex items-center justify-center flex-shrink-0">
                        <MessageCircle className="w-4 h-4 text-sage-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-800 truncate">{session.title}</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {new Date(session.created_date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </motion.div>
          )}

          {/* Empty State */}
          {sessions.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-center py-12"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-sage-100 to-sage-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-10 h-10 text-sage-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700">Meet Sage</h3>
              <p className="text-slate-500 mt-2 max-w-xs mx-auto">
                Your AI companion is here to listen, support, and help you navigate student life.
              </p>
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  // Chat interface
  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-50 via-sage-50/30 to-violet-50/20">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur border-b border-slate-100 px-4 py-3 flex items-center gap-3">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => setCurrentSession(null)}
          className="text-slate-500"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sage-400 to-sage-600 flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1">
          <h2 className="font-semibold text-slate-800">Sage</h2>
          <p className="text-xs text-sage-600">AI Companion</p>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-4 py-4" ref={scrollRef}>
        <div className="space-y-4 max-w-2xl mx-auto pb-4">
          {messages.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-sage-100 to-sage-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-sage-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700">Hi there! 👋</h3>
              <p className="text-slate-500 mt-2 max-w-sm mx-auto">
                I'm Sage, your AI companion. I'm here to listen and support you. What's on your mind today?
              </p>
            </motion.div>
          )}

          <AnimatePresence>
            {messages.map((message, index) => (
              <ChatBubble key={index} message={message} />
            ))}
            {isTyping && (
              <ChatBubble message={{ role: 'assistant' }} isTyping />
            )}
          </AnimatePresence>
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="bg-white/80 backdrop-blur border-t border-slate-100 p-4">
        <div className="max-w-2xl mx-auto flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            className="flex-1 rounded-full border-slate-200 focus:border-sage-400 bg-white"
            disabled={isTyping}
          />
          <Button
            onClick={sendMessage}
            disabled={!inputValue.trim() || isTyping}
            className="rounded-full w-11 h-11 bg-sage-600 hover:bg-sage-700"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}