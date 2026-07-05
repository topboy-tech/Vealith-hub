// app/dashboard/page.tsx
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
  Briefcase
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { db } from '@/lib/firebase';
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
} from 'firebase/firestore';

import { User } from 'lucide-react';   // Add this if not already there

export default function Dashboard() {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('dashboard');

  const [profile, setProfile] = useState<any>(null);

  const [goalStats, setGoalStats] = useState({
  total: 0,
  completed: 0,
  progress: 0,
});


  const loadProfile = async () => {
  if (!user) return;

  const docRef = doc(db, 'users', user.uid);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    setProfile(docSnap.data());
  }
};

const loadGoals = async () => {
  if (!user) return;

  const q = query(
    collection(db, 'goals'),
    where('userId', '==', user.uid)
  );

  const snapshot = await getDocs(q);

  const goals = snapshot.docs.map(doc => doc.data());

  const completed = goals.filter(
    (g: any) => g.completed
  ).length;

  const progress =
    goals.length > 0
      ? Math.round((completed / goals.length) * 100)
      : 0;

  setGoalStats({
    total: goals.length,
    completed,
    progress,
  });
};

  useEffect(() => {
  if (!loading && !user) {
    router.push('/login');
  }

  if (user) {
  loadProfile();
  loadGoals();
}
  
}, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-2xl flex items-center gap-4">
          <Sparkles className="animate-spin" /> Loading your OS...
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white overflow-hidden relative">
      {/* Animated Premium Background */}
      <div className="absolute inset-0 bg-[radial-gradient(at_50%_30%,#3b82f650_0%,transparent_50%)] animate-pulse" />
      <div className="absolute inset-0 bg-[radial-gradient(at_20%_70%,#6366f150_0%,transparent_60%)] animate-pulse delay-700" />
      
      {/* Subtle moving grid */}
      <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-size-[60px_60px] animate-[drift_60s_linear_infinite]" />

      {/* Sidebar - Slower & Smoother */}
      <motion.div 
        initial={{ x: -120, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="fixed left-0 top-0 h-full w-72 bg-zinc-950/95 backdrop-blur-xl border-r border-white/10 p-8 z-50 flex flex-col"
      >
        <div className="flex items-center gap-4 mb-16">
          <div className="w-12 h-12 bg-linear-to-br from-blue-500 via-indigo-500 to-purple-500 rounded-3xl flex items-center justify-center text-3xl font-bold shadow-2xl shadow-blue-500/50">
            OS
          </div>
          <div>
            <div className="font-bold text-3xl tracking-tighter">Opportunity OS</div>
            <p className="text-xs text-emerald-400 -mt-1">v0.1 • Alpha</p>
          </div>
        </div>
     
   <nav className="space-y-3 flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
  {[
    { href: '/dashboard', label: 'Life Dashboard', icon: <Target size={22} /> },
    { href: '/profile', label: 'My Profile', icon: <User size={22} /> },
    { href: '/goals', label: 'Goals & Progress', icon: <Award size={22} /> },
    { href: '/services', label: 'Services Marketplace', icon: <Briefcase size={22} /> },
    { href: '/opportunities', label: 'Opportunity Feed', icon: <TrendingUp size={22} /> },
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
        <div className="pt-8 border-t border-white/10 mt-auto">
          <div className="flex items-center gap-4 px-4 py-4 bg-zinc-900/50 rounded-3xl mb-6">
            <div className="w-12 h-12 bg-linear-to-br from-purple-400 to-pink-400 rounded-2xl flex items-center justify-center text-2xl">
              👤
            </div>
            <div>
             <p className="font-semibold">
  {profile?.displayName || user.email?.split('@')[0]}
</p>

<p className="text-xs text-emerald-400">
  {profile?.experienceLevel || 'Beginner'}
</p>

<p className="text-xs text-zinc-500">
  {profile?.industry || 'No industry set'}
</p>
            </div>
          </div>

          <button 
            onClick={async () => {
              const { signOut } = await import('firebase/auth');
              const { auth } = await import('@/lib/firebase');
              await signOut(auth);
              window.location.href = '/';
            }}
            className="w-full flex items-center justify-center gap-3 py-4 text-red-400 hover:bg-red-500/10 rounded-3xl transition hover:scale-105"
          >
            <LogOut size={20} /> Sign Out
          </button>
        </div>
      </motion.div>

      {/* Main Content Area */}
      <div className="ml-72 p-12 min-h-screen relative">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9 }}
        >
          <div className="flex justify-between items-end mb-12">
            <div>
              <h1 className="text-6xl font-bold tracking-tighter">
  Good morning, {profile?.displayName || 'Visionary'}
</h1>
              <p className="text-2xl text-zinc-400 mt-3">
  {profile?.industry
    ? `${profile.industry} • ${profile.experienceLevel}`
    : 'Your growth engine is running hot today 🔥'}
</p>
            </div>
            <div className="text-right">
              <div className="text-emerald-400 text-sm">Streak</div>
              <div className="text-5xl font-bold">12 days</div>
            </div>
          </div>

          <div className="bg-zinc-900/70 border border-white/10 rounded-3xl p-8 mb-8">
  <h2 className="text-2xl font-bold mb-4">
    Your Profile
  </h2>

  <p className="text-zinc-300">
    {profile?.bio || 'No bio added yet.'}
  </p>

  <div className="flex gap-4 mt-6 flex-wrap">
    {profile?.skills?.split(',').map((skill: string, i: number) => (
      <span
        key={i}
        className="px-4 py-2 rounded-full bg-blue-500/20 text-blue-300"
      >
        {skill.trim()}
      </span>
    ))}
  </div>
</div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
  {[
    {
      label: "Income Goal",
      value: profile?.targetIncome
        ? `$${profile.targetIncome}`
        : "$0",
      change: "Target",
      color: "emerald"
    },
    {
      label: "Skills",
      value: profile?.skills
        ? profile.skills.split(',').length.toString()
        : "0",
      change: "Your skills",
      color: "blue"
    },
    {
      label: "Goals",
      value: goalStats.total.toString(),
      change: `${goalStats.completed} completed`,
      color: "violet"
    },
    {
      label: "Progress",
      value: `${goalStats.progress}%`,
      change: "Goal completion",
      color: "amber"
    },
  ].map((stat, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -12, scale: 1.03 }}
                className="bg-zinc-900/70 border border-white/10 rounded-3xl p-8 hover:border-white/30 transition-all group"
              >
                <p className="text-zinc-400 group-hover:text-white transition">{stat.label}</p>
                <p
  className={`font-bold mt-6 mb-2 tracking-tight break-words ${
  stat.value.length > 8 ? 'text-3xl' : 'text-5xl'
}`}
>
  {stat.value}
</p>
                <p className="text-emerald-400">{stat.change}</p>
              </motion.div>
            ))}
          </div>
          <div className="bg-zinc-900/70 border border-white/10 rounded-3xl p-8 mt-8">
  <div className="flex justify-between mb-4">
    <h2 className="text-2xl font-bold">
      Goal Progress
    </h2>

    <span className="text-emerald-400 font-semibold">
      {goalStats.progress}%
    </span>
  </div>

  <div className="w-full h-4 bg-zinc-800 rounded-full overflow-hidden">
    <div
      className="h-full bg-gradient-to-r from-emerald-500 to-blue-500 transition-all duration-700"
      style={{
        width: `${goalStats.progress}%`
      }}
    />
  </div>

  <p className="text-zinc-400 mt-4">
    {goalStats.completed} of {goalStats.total} goals completed.
  </p>
</div>

          {/* AI Mentor + Feed */}
          <div className="grid md:grid-cols-5 gap-8 mt-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="md:col-span-3 bg-zinc-900/70 border border-white/10 rounded-3xl p-10"
            >
              <div className="flex items-center gap-4 mb-8">
                <Sparkles className="text-yellow-400" size={32} />
                <div>
                  <h3 className="text-3xl font-bold">AI Life Mentor</h3>
                  <p className="text-emerald-400">Always one step ahead</p>
                </div>
              </div>
              <div className="bg-black/60 rounded-3xl p-8 border border-white/10 min-h-[320px]">
                <p className="text-xl italic text-zinc-300">"Based on your $10k/month goal, I suggest you finish the 'AI Agent Building' module and pitch to 2 micro-SaaS investors this week."</p>
                <button className="mt-10 bg-white text-black px-10 py-4 rounded-2xl font-semibold hover:bg-zinc-200 transition-all hover:scale-105">
                  Talk to AI Mentor →
                </button>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="md:col-span-2 bg-zinc-900/70 border border-white/10 rounded-3xl p-10"
            >
              <h3 className="text-3xl font-bold mb-8">🔥 Trending Opportunities</h3>
              <div className="space-y-6">
                {[
                  "Senior AI Engineer @ Remote • $145k (96% match)",
                  "$2,200 Freelance Prompt Engineering Gig",
                  "Looking for Co-founder (AI + No-code)"
                ].map((item, i) => (
                  <motion.div 
                    key={i}
                    whileHover={{ scale: 1.03, x: 10 }}
                    className="bg-zinc-950 border border-white/10 hover:border-blue-500 p-6 rounded-3xl cursor-pointer transition-all"
                  >
                    <p className="font-semibold text-lg">{item}</p>
                    <p className="text-xs text-emerald-400 mt-2">High probability • 4 hours ago</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}