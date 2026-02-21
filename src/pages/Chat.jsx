import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { 
  Send, 
  Users, 
  Plus, 
  ArrowLeft,
  MessageCircle,
  Loader2,
  LogOut
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ChatBubble from '@/components/ChatBubble';

const anonymousNames = [
  "Student A", "Student B", "Student C", "Student D", 
  "Student E", "Student F", "Student G", "Student H"
];

export default function Chat() {
  const [inputValue, setInputValue] = useState('');
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isMatching, setIsMatching] = useState(false);
  const scrollRef = useRef(null);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: sessions = [] } = useQuery({
    queryKey: ['chatSessions'],
    queryFn: async () => {
      const allSessions = await base44.entities.ChatSession.list('-created_date', 50);
      return allSessions.filter(s => 
        s.user1_email === user?.email || s.user2_email === user?.email
      );
    },
    enabled: !!user,
  });

  const updateSessionMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ChatSession.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chatSessions'] });
    },
  });

  const endSessionMutation = useMutation({
    mutationFn: (id) => base44.entities.ChatSession.update(id, { status: 'ended' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chatSessions'] });
      setCurrentSession(null);
      setMessages([]);
    },
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (!currentSession) return;
    
    const unsubscribe = base44.entities.ChatSession.subscribe((event) => {
      if (event.id === currentSession.id && event.type === 'update') {
        setCurrentSession(event.data);
        setMessages(event.data.messages || []);
      }
    });
    
    return unsubscribe;
  }, [currentSession?.id]);

  const loadSession = (session) => {
    if (session.status === 'ended') return;
    setCurrentSession(session);
    setMessages(session.messages || []);
  };

  const findMatch = async () => {
    if (!user) return;
    
    setIsMatching(true);
    
    try {
      const allSessions = await base44.entities.ChatSession.list('-created_date', 100);
      const waitingSessions = allSessions.filter(s => 
        s.status === 'waiting' && 
        s.user1_email !== user.email
      );
      
      if (waitingSessions.length > 0) {
        const matchedSession = waitingSessions[0];
        const updated = await base44.entities.ChatSession.update(matchedSession.id, {
          status: 'active',
          user2_email: user.email,
          user2_alias: anonymousNames[Math.floor(Math.random() * anonymousNames.length)],
        });
        setCurrentSession(updated);
        setMessages(updated.messages || []);
      } else {
        const newSession = await base44.entities.ChatSession.create({
          title: 'Anonymous Chat',
          status: 'waiting',
          user1_email: user.email,
          user1_alias: anonymousNames[Math.floor(Math.random() * anonymousNames.length)],
          messages: [],
        });
        setCurrentSession(newSession);
        setMessages([]);
      }
    } catch (error) {
      console.error('Error finding match:', error);
    } finally {
      setIsMatching(false);
    }
  };

  const sendMessage = async () => {
    if (!inputValue.trim() || !currentSession || !user) return;

    const newMessage = {
      sender_email: user.email,
      content: inputValue.trim(),
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    setInputValue('');

    updateSessionMutation.mutate({
      id: currentSession.id,
      data: { messages: updatedMessages },
    });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const getOtherUserAlias = () => {
    if (!currentSession || !user) return 'Student';
    return currentSession.user1_email === user.email 
      ? currentSession.user2_alias 
      : currentSession.user1_alias;
  };

  const isWaiting = currentSession?.status === 'waiting';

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
            <h1 className="text-2xl font-bold text-slate-800">Peer Chat</h1>
            <p className="text-slate-500 mt-1">Anonymous support from fellow students</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Button
              onClick={findMatch}
              disabled={isMatching}
              className="w-full bg-gradient-to-r from-sage-500 to-sage-600 hover:from-sage-600 hover:to-sage-700 text-white py-6 rounded-2xl shadow-lg shadow-sage-200/50 mb-6"
            >
              {isMatching ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Finding a peer...
                </>
              ) : (
                <>
                  <Users className="w-5 h-5 mr-2" />
                  Chat with a Peer
                </>
              )}
            </Button>
          </motion.div>

          {sessions.filter(s => s.status !== 'waiting').length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-sm font-medium text-slate-500 mb-3">Previous Chats</h2>
              <div className="space-y-2">
                {sessions.filter(s => s.status !== 'waiting').map((session) => (
                  <Card
                    key={session.id}
                    className={`p-4 ${session.status === 'active' ? 'cursor-pointer hover:shadow-md' : 'opacity-60'} transition-all border-0 bg-white/80`}
                    onClick={() => session.status === 'active' && loadSession(session)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-sage-100 flex items-center justify-center flex-shrink-0">
                        <MessageCircle className="w-4 h-4 text-sage-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-800 truncate">
                          {session.user1_email === user?.email ? session.user2_alias : session.user1_alias}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <p className="text-xs text-slate-400">
                            {new Date(session.created_date).toLocaleDateString()}
                          </p>
                          {session.status === 'ended' && (
                            <Badge variant="secondary" className="text-xs">Ended</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </motion.div>
          )}

          {/* Empty State */}
          {sessions.length === 0 && !isMatching && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-center py-12"
            >
              <div className="w-20 h-20 bg-gradient-to-br from-sage-100 to-sage-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-10 h-10 text-sage-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700">Connect Anonymously</h3>
              <p className="text-slate-500 mt-2 max-w-sm mx-auto">
                Chat with other students in a safe, anonymous space. Share, listen, and support each other.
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
          <Users className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1">
          <h2 className="font-semibold text-slate-800">{getOtherUserAlias()}</h2>
          <p className="text-xs text-sage-600">
            {isWaiting ? 'Waiting for peer...' : 'Anonymous student'}
          </p>
        </div>
        {!isWaiting && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => endSessionMutation.mutate(currentSession.id)}
            className="text-slate-500 hover:text-red-600"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 px-4 py-4" ref={scrollRef}>
        <div className="space-y-4 max-w-2xl mx-auto pb-4">
          {isWaiting ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <Loader2 className="w-12 h-12 text-sage-600 animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-700">Finding a peer...</h3>
              <p className="text-slate-500 mt-2 max-w-sm mx-auto">
                We're connecting you with another student. This may take a moment.
              </p>
            </motion.div>
          ) : messages.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-sage-100 to-sage-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-sage-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700">Connected! 👋</h3>
              <p className="text-slate-500 mt-2 max-w-sm mx-auto">
                You're now chatting with {getOtherUserAlias()}. All chats are anonymous. Be kind and supportive.
              </p>
            </motion.div>
          ) : (
            <AnimatePresence>
              {messages.map((message, index) => {
                const isOwnMessage = message.sender_email === user?.email;
                return (
                  <ChatBubble 
                    key={index} 
                    message={{
                      role: isOwnMessage ? 'user' : 'assistant',
                      content: message.content
                    }} 
                  />
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </ScrollArea>

      {/* Input */}
      {!isWaiting && (
        <div className="bg-white/80 backdrop-blur border-t border-slate-100 p-4">
          <div className="max-w-2xl mx-auto flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="flex-1 rounded-full border-slate-200 focus:border-sage-400 bg-white"
            />
            <Button
              onClick={sendMessage}
              disabled={!inputValue.trim()}
              className="rounded-full w-11 h-11 bg-sage-600 hover:bg-sage-700"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}