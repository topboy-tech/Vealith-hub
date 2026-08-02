// app/mentor/page.tsx
'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import DashboardSidebar from "@/components/DashboardSidebar";
import { motion } from 'framer-motion';
import {
  Send,
  Sparkles,
  Bot,
  Target,
  Award,
  TrendingUp,
  MessageSquare,
  User,
  LogOut,
  Briefcase
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

export default function AIMentorPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Hello ${user?.email?.split('@')[0] || 'there'}! I'm your dedicated AI Life Mentor.\n\nI know the full Opportunity OS vision. How can I help you today?`
    }
  ]);

  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.push('/login');
  }, [user, loading, router]);

  if (loading) return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">Loading...</div>;
  if (!user) return null;

  const sendMessage = () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user' as const, content: input };
    setMessages(prev => [...prev, userMessage]);
    const question = input.toLowerCase();
    setInput('');
    setIsThinking(true);

    setTimeout(() => {
      let reply = "I'm here to support your growth on Opportunity OS.";

      if (question.includes("earn") || question.includes("money") || question.includes("income")) {
        reply = "Focus on the Opportunity Feed for gigs and jobs. Start with AI-related opportunities. What's your current income goal?";
      } else if (question.includes("goal") || question.includes("target")) {
        reply = "Go to Goals & Progress and set clear targets. I recommend starting with one income goal and one skill goal.";
      } else if (question.includes("start") || question.includes("begin")) {
        reply = "Best first steps: Update your profile, set 3 goals, check Opportunity Feed daily, and talk to me regularly.";
      }

      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
      setIsThinking(false);
    }, 850);
  };

  return (
  <div className="min-h-screen bg-[#0a0a0a] text-white">

    <DashboardSidebar profile={null} />

    <main className="ml-72 p-10">
      
     {/* Main Mentor Content */}
<div>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-10">
            <Bot className="text-blue-400" size={42} />
            <div>
              <h1 className="text-5xl font-bold tracking-tighter">AI Life Mentor</h1>
              <p className="text-emerald-400">Personal coach • Knows Opportunity OS completely</p>
            </div>
          </div>

          <div className="bg-zinc-900 rounded-3xl h-[75vh] flex flex-col border border-white/10 overflow-hidden">
            <div className="flex-1 p-8 overflow-y-auto space-y-8">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[75%] px-7 py-5 rounded-3xl ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-zinc-800 text-zinc-100 border border-white/10'
                  }`}>
                    {msg.content}
                  </div>
                </motion.div>
              ))}

              {isThinking && (
                <div className="flex items-center gap-3 text-zinc-500">
                  <Sparkles className="animate-pulse" /> Mentor thinking...
                </div>
              )}
            </div>

            <div className="p-6 border-t border-white/10 bg-zinc-950">
              <div className="flex gap-4">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Ask anything... (income, goals, business ideas...)"
                  className="flex-1 bg-zinc-800 border border-white/10 rounded-3xl px-7 py-5 focus:outline-none focus:border-blue-500 text-lg"
                />
                <button
                  onClick={sendMessage}
                  className="bg-blue-600 hover:bg-blue-500 px-8 rounded-3xl transition flex items-center justify-center"
                >
                  <Send size={26} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      </main>
    </div>
  );
}