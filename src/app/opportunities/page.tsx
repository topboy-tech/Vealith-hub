// app/opportunities/page.tsx
'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, Bookmark, Target, Award, TrendingUp, MessageSquare, User, LogOut, Briefcase } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
  doc,
  updateDoc,
  arrayUnion,
  setDoc,
  deleteDoc,
} from 'firebase/firestore';

import { db } from '@/lib/firebase';

type Opportunity = {
  id: string;
  title: string;
  type: string;
  reward: string;
  match: number;
  posted: string;
  description: string;
  userName?: string;
  interestedCount?: number;
  interestedUsers?: string[];
};



export default function OpportunitiesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);

  const [searchTerm, setSearchTerm] = useState('');

  
const [error, setError] = useState('');
const [publishing, setPublishing] = useState(false);
 

  const [showSuggestModal, setShowSuggestModal] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);

const [newOpportunity, setNewOpportunity] = useState({
  title: '',
  description: '',
  type: 'Job',
  reward: '',
});
  const [suggestedTitle, setSuggestedTitle] = useState('');
  const [savedOpportunities, setSavedOpportunities] =
  useState<string[]>([]);

 const loadSavedOpportunities = async () => {
  if (!user) return;

  const snapshot = await getDocs(
    collection(
      db,
      'users',
      user.uid,
      'savedOpportunities'
    )
  );

  const ids = snapshot.docs.map(
    (doc) => doc.id
  );

  setSavedOpportunities(ids);
};

const saveOpportunity = async (
  opportunityId: string
) => {
  if (!user) return;

  await setDoc(
    doc(
      db,
      'users',
      user.uid,
      'savedOpportunities',
      opportunityId
    ),
    {
      savedAt: serverTimestamp(),
    }
  );

  loadSavedOpportunities();
};

const unsaveOpportunity = async (
  opportunityId: string
) => {
  if (!user) return;

  await deleteDoc(
    doc(
      db,
      'users',
      user.uid,
      'savedOpportunities',
      opportunityId
    )
  );

  loadSavedOpportunities();
};

  useEffect(() => {
  if (!loading && !user) {
    router.push('/login');
  }

  if (user) {
  loadOpportunities();
  loadSavedOpportunities();
}
}, [user, loading]);

  if (loading) return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">Loading...</div>;
  if (!user) return null;

  const filtered = opportunities.filter(o => 
    o.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSearch = () => {
    if (!searchTerm.trim()) return;
    
    const exists = opportunities.some(o => 
      o.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (!exists) {
      setSuggestedTitle(searchTerm);
      setShowSuggestModal(true);
    }
  };

  const addSuggestedOpportunity = () => {
    if (!suggestedTitle) return;

    const newOpp: Opportunity = {
      id: Date.now().toString(),
      title: suggestedTitle,
      type: "Community",
      reward: "Varies",
      match: 65,
      posted: "Just now",
      description: "Added from community suggestion. More details coming soon.",
      userName: user?.email?.split('@')[0]
    };

    setOpportunities([newOpp, ...opportunities]);
    setShowSuggestModal(false);
    setSearchTerm('');
    alert("✅ Opportunity added! Thank you for contributing.");
  };

 const createOpportunity = async () => {
  setError('');

  if (!newOpportunity.title.trim()) {
    setError('Please enter a title.');
    return;
  }

  if (!newOpportunity.description.trim()) {
    setError('Please enter a description.');
    return;
  }

  if (!newOpportunity.reward.trim()) {
    setError('Please enter a reward.');
    return;
  }

  if (!user) return;

  try {
    setPublishing(true);

    await addDoc(
      collection(db, 'opportunities'),
      {
        ...newOpportunity,
        userId: user.uid,
        userName: user.email?.split('@')[0],
        match: 70,
        posted: 'Just now',
        interestedCount: 0,
        bookmarks: 0,
        interestedUsers: [],
        createdAt: serverTimestamp(),
      }
    );

    setShowCreateModal(false);

    setNewOpportunity({
      title: '',
      description: '',
      type: 'Job',
      reward: '',
    });

    loadOpportunities();
  } catch (error) {
    setError(
      'Something went wrong. Please try again.'
    );
  }

  setPublishing(false);
};

const loadOpportunities = async () => {
  const q = query(
    collection(db, 'opportunities'),
    orderBy('createdAt', 'desc')
  );

  const snapshot = await getDocs(q);

  const data = snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<Opportunity, 'id'>),
  }));

  setOpportunities(data);
};

const expressInterest = async (
  opportunity: Opportunity
) => {
  if (!user) return;

  if (
    opportunity.interestedUsers?.includes(user.uid)
  ) {
    alert('You already showed interest.');
    return;
  }

  const ref = doc(
    db,
    'opportunities',
    opportunity.id
  );

  await updateDoc(ref, {
    interestedCount:
      (opportunity.interestedCount || 0) + 1,
    interestedUsers: arrayUnion(user.uid),
  });

  loadOpportunities();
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

      {/* Main Opportunities Content */}
      <div className="flex-1 ml-72 p-12">
<div className="max-w-6xl mx-auto">
  <div className="flex justify-between items-end mb-10">
  <div>
    <h1 className="text-6xl font-bold tracking-tighter">
      Opportunity Feed
    </h1>
    <p className="text-2xl text-zinc-400">
      Intelligent • Community Powered • High Signal
    </p>
  </div>

  <button
    onClick={() => setShowCreateModal(true)}
    className="flex items-center gap-3 bg-white text-black px-8 py-4 rounded-2xl font-semibold"
  >
    <Plus size={22} />
    Create Opportunity
  </button>
</div>

          {/* Smart Search */}
          <div className="relative mb-12">
            <Search className="absolute left-6 top-5 text-zinc-500" size={24} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search jobs, gigs, grants, co-founders, remote roles..."
              className="w-full bg-zinc-900 border border-white/10 rounded-3xl pl-16 py-6 text-lg focus:outline-none focus:border-blue-500"
            />
            <button 
              onClick={handleSearch}
              className="absolute right-6 top-4 bg-blue-600 hover:bg-blue-500 px-8 py-3 rounded-2xl transition"
            >
              Search
            </button>
          </div>

          {/* Suggest Modal */}
          {showSuggestModal && (
            <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
              <div className="bg-zinc-900 rounded-3xl p-10 max-w-md w-full">
                <h3 className="text-2xl font-bold mb-4">Opportunity Not Found</h3>
                <p className="text-zinc-400 mb-6">
                  We couldn't find "<strong>{suggestedTitle}</strong>". Would you like to add it to the feed?
                </p>
                <div className="flex gap-4">
                  <button onClick={addSuggestedOpportunity} className="flex-1 bg-emerald-600 py-4 rounded-2xl font-semibold">Yes, Add It</button>
                  <button onClick={() => setShowSuggestModal(false)} className="flex-1 border border-white/30 py-4 rounded-2xl">Cancel</button>
                </div>
              </div>
            </div>
          )}

          {showCreateModal && (
  <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
    <div className="bg-zinc-900 rounded-3xl p-10 max-w-lg w-full">
      <h2 className="text-3xl font-bold mb-6">
        Create Opportunity
      </h2>

      {error && (
  <div className="mb-4 p-4 rounded-2xl bg-red-500/20 border border-red-500 text-red-300">
    {error}
  </div>
)}

      <input
        placeholder="Title"
        value={newOpportunity.title}
        onChange={(e) =>
          setNewOpportunity({
            ...newOpportunity,
            title: e.target.value,
          })
        }
        className="w-full mb-4 bg-zinc-800 rounded-2xl p-4"
      />

      <textarea
        placeholder="Description"
        value={newOpportunity.description}
        onChange={(e) =>
          setNewOpportunity({
            ...newOpportunity,
            description: e.target.value,
          })
        }
        className="w-full mb-4 bg-zinc-800 rounded-2xl p-4"
      />

      <input
        placeholder="Reward"
        value={newOpportunity.reward}
        onChange={(e) =>
          setNewOpportunity({
            ...newOpportunity,
            reward: e.target.value,
          })
        }
        className="w-full mb-4 bg-zinc-800 rounded-2xl p-4"
      />

      <select
        value={newOpportunity.type}
        onChange={(e) =>
          setNewOpportunity({
            ...newOpportunity,
            type: e.target.value,
          })
        }
        className="w-full mb-6 bg-zinc-800 rounded-2xl p-4"
      >
        <option>Job</option>
        <option>Freelance</option>
        <option>Grant</option>
        <option>Project</option>
        <option>Co-Founder</option>
      </select>

      <div className="flex gap-4">
        <button
          onClick={createOpportunity}
          className="flex-1 bg-emerald-600 py-4 rounded-2xl"
        >
          Publish
        </button>

        <button
          onClick={() =>
            setShowCreateModal(false)
          }
          className="flex-1 border border-white/20 rounded-2xl"
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}

          {/* Opportunities List */}
          <div className="space-y-8">
            {filtered.length === 0 && searchTerm && (
              <p className="text-center py-20 text-zinc-400">No matches found. Try adding it using the search above.</p>
            )}

            {filtered.map((opp, i) => (
              <motion.div
                key={opp.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-zinc-900 border border-white/10 rounded-3xl p-10 hover:border-blue-500/50 group transition-all"
              >
                <div className="flex justify-between">
                  <div>
                    <h3 className="text-2xl font-bold group-hover:text-blue-400 transition">{opp.title}</h3>
                    <p className="text-emerald-400">{opp.type} • {opp.reward}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-emerald-400 font-bold text-2xl">{opp.match}%</div>
                    <p className="text-xs text-zinc-500">Match</p>
                  </div>
                </div>

                <p className="mt-6 text-zinc-300">{opp.description}</p>

              <p className="mt-3 text-sm text-zinc-500">
  {opp.interestedCount || 0} interested users
</p>

               <p className="text-xs text-zinc-500 mt-4">
  Posted by {opp.userName}
</p>

                <div className="mt-8 flex gap-4">
                 <button
  onClick={() => expressInterest(opp)}
  className="flex-1 bg-white text-black py-5 rounded-2xl font-semibold hover:bg-zinc-100"
>
  I'm Interested →
</button>
                <button
  onClick={() =>
    savedOpportunities.includes(opp.id)
      ? unsaveOpportunity(opp.id)
      : saveOpportunity(opp.id)
  }
  className="px-8 border border-white/30 rounded-2xl hover:bg-white/5"
>
  <Bookmark
    size={26}
    fill={
      savedOpportunities.includes(opp.id)
        ? 'currentColor'
        : 'none'
    }
  />
</button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
   );
}