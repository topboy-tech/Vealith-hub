// app/profile/page.tsx
'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { User, Save, Target, Award, TrendingUp, MessageSquare, LogOut, Briefcase } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { db } from '@/lib/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [profile, setProfile] = useState({
  displayName: '',
  bio: '',
  skills: '',
  targetIncome: '',
  industry: '',
  experienceLevel: 'Beginner',
  location: '',
  experience: '',
  portfolio: '',
  certifications: '',
  website: '',
});

  const loadProfile = async () => {
  if (!user) return;

  const docRef = doc(db, 'users', user.uid);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
  setProfile({
    displayName: '',
    bio: '',
    skills: '',
    targetIncome: '',
    industry: '',
    experienceLevel: 'Beginner',
    location: '',
    experience: '',
    portfolio: '',
    certifications: '',
    website: '',
    ...docSnap.data()
  });
}
};

  useEffect(() => {
  if (!loading && !user) {
    router.push('/login');
    return;
  }

  if (user) {
    loadProfile();
  }
}, [user, loading, router]);
  if (loading) return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">Loading profile...</div>;
  if (!user) return null;

  
   const handleSave = async () => {
  if (!user) return;

  try {
    await setDoc(
      doc(db, 'users', user.uid),
      profile
    );

    alert('✅ Profile saved successfully!');
  } catch (error) {
    console.error(error);
    alert('❌ Failed to save profile.');
  }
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
            const isActive = pathname === item.href;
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

      {/* Main Profile Content */}
      <div className="flex-1 ml-72 p-12">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h1 className="text-6xl font-bold tracking-tighter">My Profile</h1>
              <p className="text-2xl text-zinc-400">Help the AI understand you better</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={handleSave}
              className="bg-white text-black px-10 py-4 rounded-3xl font-semibold flex items-center gap-3"
            >
              <Save size={24} /> Save Changes
            </motion.button>
          </div>

          <div className="bg-zinc-900 rounded-3xl p-12 border border-white/10">
            <div className="grid grid-cols-2 gap-10">
              <div className="space-y-8">
                <div>
                  <label className="text-sm text-zinc-400 block mb-2">Display Name</label>
                  <input type="text" value={profile.displayName} onChange={(e) => setProfile({...profile, displayName: e.target.value})} className="w-full bg-zinc-800 rounded-2xl px-6 py-5" placeholder="Alex Rivera" />
                </div>
                <div>
                  <label className="text-sm text-zinc-400 block mb-2">Industry / Field</label>
                  <input type="text" value={profile.industry} onChange={(e) => setProfile({...profile, industry: e.target.value})} className="w-full bg-zinc-800 rounded-2xl px-6 py-5" placeholder="Software Engineering, Marketing..." />
                </div>
                <div>
                  <label className="text-sm text-zinc-400 block mb-2">Monthly Income Target</label>
                  <input type="number" value={profile.targetIncome} onChange={(e) => setProfile({...profile, targetIncome: e.target.value})} className="w-full bg-zinc-800 rounded-2xl px-6 py-5" placeholder="8000" />
                </div>
              </div>

              <div className="space-y-8">
                <div>
                  <label className="text-sm text-zinc-400 block mb-2">Experience Level</label>
                  <select value={profile.experienceLevel} onChange={(e) => setProfile({...profile, experienceLevel: e.target.value})} className="w-full bg-zinc-800 rounded-2xl px-6 py-5">
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                    <option>Expert</option>
                  </select>

                  <div>
  <label className="text-sm text-zinc-400 block mb-2">
    Years of Experience
  </label>

  <input
    type="text"
    value={profile.experience}
    onChange={(e) =>
      setProfile({
        ...profile,
        experience: e.target.value
      })
    }
    className="w-full bg-zinc-800 rounded-2xl px-6 py-5"
    placeholder="3 years"
  />
</div>
                </div>

              <div>
  <label className="text-sm text-zinc-400 block mb-2">
    Website
  </label>

  <input
    type="url"
    value={profile.website}
    onChange={(e) =>
      setProfile({
        ...profile,
        website: e.target.value
      })
    }
    className="w-full bg-zinc-800 rounded-2xl px-6 py-5"
    placeholder="https://yourwebsite.com"
  />
</div>


                <div>
                  <label className="text-sm text-zinc-400 block mb-2">Location</label>

   


                  <input type="text" value={profile.location} onChange={(e) => setProfile({...profile, location: e.target.value})} className="w-full bg-zinc-800 rounded-2xl px-6 py-5" placeholder="Remote / Lagos / New York" />
                </div>

               <div>
  <label className="text-sm text-zinc-400 block mb-2">
    Portfolio Link
  </label>

  <input
    type="url"
    value={profile.portfolio}
    onChange={(e) =>
      setProfile({
        ...profile,
        portfolio: e.target.value
      })
    }
    className="w-full bg-zinc-800 rounded-2xl px-6 py-5"
    placeholder="https://myportfolio.com"
  />
</div>

              </div>

              <div className="col-span-2">
  <label className="text-sm text-zinc-400 block mb-2">
    Certifications
  </label>

  <textarea
    value={profile.certifications}
    onChange={(e) =>
      setProfile({
        ...profile,
        certifications: e.target.value
      })
    }
    className="w-full bg-zinc-800 rounded-3xl px-6 py-5 h-24"
    placeholder="AWS, Google, Meta..."
  />
</div>

              <div className="col-span-2">
                <label className="text-sm text-zinc-400 block mb-2">Skills (comma separated)</label>
                <input type="text" value={profile.skills} onChange={(e) => setProfile({...profile, skills: e.target.value})} className="w-full bg-zinc-800 rounded-2xl px-6 py-5" placeholder="React, Tailwind, AI, Figma, Sales" />
              </div>

              <div className="col-span-2">
                <label className="text-sm text-zinc-400 block mb-2">Bio / About You</label>
                <textarea value={profile.bio} onChange={(e) => setProfile({...profile, bio: e.target.value})} className="w-full bg-zinc-800 rounded-3xl px-6 py-5 h-40" placeholder="I'm a passionate builder looking to grow my income and skills..." />
              </div>
            </div>
          </div>

        </div><div className="bg-zinc-800 rounded-2xl p-6 mt-8">
  <h3 className="text-lg font-semibold mb-2">
    Trust Score
  </h3>

  <div className="text-4xl font-bold text-emerald-400">
    0%
  </div>

  <p className="text-zinc-400 text-sm">
    Complete services and receive reviews to increase your trust score.
  </p>
</div>
      </div>
    </div>
  );
}