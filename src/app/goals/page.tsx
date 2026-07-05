// app/goals/page.tsx
'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  LogOut,
  Target,
  TrendingUp,
  Award,
  MessageSquare,
  Sparkles,
  Briefcase,
  User,
  Plus,
  CheckCircle
} from 'lucide-react';
import Link from 'next/link';
import { db } from '@/lib/firebase';
import { collection, addDoc, getDocs, updateDoc, doc, query, where } from 'firebase/firestore';


type Goal = {
  id: string;
  title: string;
  category: string;
  target: number;
  current: number;
  deadline: string;
  completed: boolean;
};

export default function GoalsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newGoal, setNewGoal] = useState({
    title: '',
    category: 'Income',
    target: 0,
    deadline: ''
  });

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
    loadGoals();
  }, [user]);

  const loadGoals = async () => {
    if (!user) return;
    const q = query(collection(db, 'goals'), where('userId', '==', user.uid));
    const snapshot = await getDocs(q);
    setGoals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Goal)));
  };

  const addGoal = async () => {
    if (!newGoal.title || !user) return;

    await addDoc(collection(db, 'goals'), {
      userId: user.uid,
      ...newGoal,
      current: 0,
      completed: false,
      createdAt: new Date()
    });

    setNewGoal({ title: '', category: 'Income', target: 0, deadline: '' });
    setShowForm(false);
    loadGoals();
  };

  const updateProgress = async (goalId: string, newCurrent: number) => {
    await updateDoc(doc(db, 'goals', goalId), { current: newCurrent });
    loadGoals();
  };

  const toggleComplete = async (goalId: string) => {
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;
    await updateDoc(doc(db, 'goals', goalId), { completed: !goal.completed });
    loadGoals();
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
            const isActive = window.location.pathname === item.href;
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

      {/* Main Goals Content */}
      <div className="flex-1 ml-72 p-12">
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h1 className="text-6xl font-bold tracking-tighter">Goals & Progress</h1>
              <p className="text-2xl text-zinc-400">Track what matters. Income will sync automatically in future versions.</p>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-3 bg-white text-black px-8 py-4 rounded-3xl font-semibold hover:scale-105 transition"
            >
              <Plus size={24} /> New Goal
            </button>
          </div>

          {showForm && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="bg-zinc-900 border border-white/10 rounded-3xl p-10 mb-12">
              <h3 className="text-2xl font-bold mb-6">Create New Goal</h3>
              <div className="grid grid-cols-2 gap-6">
                <input placeholder="Goal Title" value={newGoal.title} onChange={(e) => setNewGoal({...newGoal, title: e.target.value})} className="bg-zinc-800 border border-white/10 rounded-2xl px-6 py-5" />
                <select value={newGoal.category} onChange={(e) => setNewGoal({...newGoal, category: e.target.value})} className="bg-zinc-800 border border-white/10 rounded-2xl px-6 py-5">
                  <option>Income</option>
                  <option>Skill</option>
                  <option>Career</option>
                  <option>Business</option>
                </select>
                <input type="number" placeholder="Target Amount" onChange={(e) => setNewGoal({...newGoal, target: Number(e.target.value)})} className="bg-zinc-800 border border-white/10 rounded-2xl px-6 py-5" />
                <input type="date" onChange={(e) => setNewGoal({...newGoal, deadline: e.target.value})} className="bg-zinc-800 border border-white/10 rounded-2xl px-6 py-5" />
              </div>
              <div className="mt-6 flex gap-4">
                <button onClick={addGoal} className="bg-emerald-600 px-10 py-4 rounded-2xl">Create Goal</button>
                <button onClick={() => setShowForm(false)} className="px-10 py-4 border border-white/30 rounded-2xl">Cancel</button>
              </div>
            </motion.div>
          )}

          <div className="grid md:grid-cols-2 gap-8">
            {goals.length === 0 && <p className="col-span-2 text-center py-20 text-zinc-500">No goals yet. Create one above.</p>}

            {goals.map((goal, i) => {
              const progress = goal.target > 0 ? Math.min(Math.round((goal.current / goal.target) * 100), 100) : 0;
              return (
                <motion.div key={goal.id} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-zinc-900 border border-white/10 rounded-3xl p-10">
                  <div className="flex justify-between">
                    <div>
                      <h3 className="text-2xl font-bold">{goal.title}</h3>
                      <p className="text-blue-400">{goal.category}</p>
                    </div>
                    <button onClick={() => toggleComplete(goal.id)} className={goal.completed ? "text-emerald-500" : "text-zinc-600"}>
                      <CheckCircle size={36} />
                    </button>
                  </div>

                  <div className="my-12 flex justify-center">
                    <div className="relative w-52 h-52">
                      <svg className="-rotate-90 w-full h-full" viewBox="0 0 120 120">
                        <circle cx="60" cy="60" r="52" fill="none" stroke="#27272a" strokeWidth="14"/>
                        <motion.circle cx="60" cy="60" r="52" fill="none" stroke="#22c55e" strokeWidth="14" strokeDasharray="327" strokeDashoffset={327 - (327 * progress / 100)} />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center text-6xl font-bold">{progress}%</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <input 
                      type="range" 
                      min="0" 
                      max={goal.target} 
                      value={goal.current} 
                      onChange={(e) => updateProgress(goal.id, Number(e.target.value))} 
                      className="flex-1 accent-emerald-500"
                    />
                    <span className="text-sm text-zinc-400 w-28">${goal.current} / ${goal.target}</span>
                  </div>

                  {goal.category === 'Income' && (
                    <p className="text-xs text-amber-400 mt-3">* Income tracking will be automatic in future versions</p>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}