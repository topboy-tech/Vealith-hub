// app/mentor/page.tsx
'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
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
    <div className="min-h-screen bg-[#0a0a0a] flex">
      {/* Sidebar */}
      <div className="w-72 bg-zinc-950 border-r border-white/10 p-8 flex flex-col fixed h-full z-50">
        <div className="flex items-center gap-4 mb-16">
          <div className="w-12 h-12 bg-linear-to-br from-blue-500 via-indigo-500 to-purple-500 rounded-3xl flex items-center justify-center text-3xl font-bold">OS</div>
          <div>
            <div className="font-bold text-3xl tracking-tighter">Opportunity OS</div>
            <p className="text-xs text-emerald-400">v0.1 • Alpha</p>
          </div>
        </div>

        <nav className="space-y-3 flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
  {[
  { href: '/dashboard', label: 'Life Dashboard', icon: <Target size={22} /> },
  { href: '/profile', label: 'My Profile', icon: <User size={22} /> },
  { href: '/goals', label: 'Goals & Progress', icon: <Award size={22} /> },
  { href: '/opportunities', label: 'Opportunity Feed', icon: <TrendingUp size={22} /> },
  { href: '/services', label: 'Services Marketplace', icon: <Briefcase size={22} /> },
  { href: '/mentor', label: 'AI Mentor', icon: <MessageSquare size={22} /> },
].map((item) => {
    const isActive = pathname === item.href;   // This is the key fix
    return (
      <Link
        key={item.href}
        href={item.href}
        className={`w-full flex items-center gap-4 px-6 py-5 rounded-3xl transition-all duration-300 group block ${
          isActive 
            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30' 
            : 'hover:bg-white/5 text-zinc-400 hover:text-white'
        }`}
      >
        <span className="group-hover:scale-110 transition">{item.icon}</span>
        <span className="font-medium">{item.label}</span>
      </Link>
    );
  })}
</nav>

        <button 
          onClick={async () => {
            const { signOut } = await import('firebase/auth');
            const { auth } = await import('@/lib/firebase');
            await signOut(auth);
            window.location.href = '/';
          }}
          className="mt-auto flex items-center justify-center gap-3 py-4 text-red-400 hover:bg-red-500/10 rounded-3xl transition"
        >
          <LogOut size={20} /> Sign Out
        </button>
      </div>

      {/* Main Mentor Content */}
      <div className="flex-1 ml-72 p-12">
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
    </div>
  );
}