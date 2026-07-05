'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase';

import {
  collection,
  getDocs,
  doc,
  getDoc,
} from 'firebase/firestore';

type Opportunity = {
  id: string;
  title: string;
  description: string;
  reward: string;
  type: string;
  userName?: string;
};

export default function SavedPage() {
  const { user } = useAuth();

  const [saved, setSaved] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSaved();
  }, [user]);

  const loadSaved = async () => {
    if (!user) return;

    const snapshot = await getDocs(
      collection(
        db,
        'users',
        user.uid,
        'savedOpportunities'
      )
    );

    const data: Opportunity[] = [];

    for (const item of snapshot.docs) {
      const ref = doc(
        db,
        'opportunities',
        item.id
      );

      const opp = await getDoc(ref);

      if (opp.exists()) {
  data.push({
    ...(opp.data() as Omit<Opportunity, 'id'>),
    id: ref.id,
  });
}
    }

    setSaved(data);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black p-10">
      <h1 className="text-5xl font-bold mb-8">
        Saved Opportunities
      </h1>

      {saved.length === 0 ? (
        <p className="text-zinc-500">
          No saved opportunities.
        </p>
      ) : (
        <div className="space-y-6">
          {saved.map((opp) => (
            <div
              key={opp.id}
              className="bg-zinc-900 border border-white/10 rounded-3xl p-8"
            >
              <h2 className="text-2xl font-bold">
                {opp.title}
              </h2>

              <p className="text-emerald-400 mt-2">
                {opp.type} • {opp.reward}
              </p>

              <p className="mt-4 text-zinc-300">
                {opp.description}
              </p>

              <p className="mt-4 text-sm text-zinc-500">
                Posted by {opp.userName}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}