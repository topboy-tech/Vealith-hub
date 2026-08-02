// app/goals/page.tsx
'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { sendNotification } from "@/lib/sendNotification";
import DashboardSidebar from "@/components/DashboardSidebar";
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
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, query, where } from 'firebase/firestore';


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

  const deleteGoal = async (goalId: string) => {

    const confirmDelete = window.confirm(
        "Delete this goal permanently?"
    );

    if (!confirmDelete) return;

    await deleteDoc(doc(db, "goals", goalId));

    loadGoals();

    };



  return (
  <div className="min-h-screen bg-zinc-950 text-white">

   <DashboardSidebar profile={null} />

<div className="ml-72">

    <main className="p-12">
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-between items-center mb-14">

    <div>

        <p className="uppercase tracking-[0.35em] text-xs text-zinc-500 mb-3">
            PERSONAL GROWTH
        </p>

        <h1 className="text-6xl font-black tracking-tight">
            Goals
        </h1>

        <p className="text-zinc-400 text-lg mt-3 max-w-2xl">
            Build milestones for your income, career and business.
            Opportunity OS will eventually sync these automatically.
        </p>

    </div>

    <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: .97 }}
        onClick={() => setShowForm(true)}
        className="
        bg-[#C7AD74]
        text-black
        px-8
        py-4
        rounded-2xl
        font-semibold
        shadow-xl
        "
    >
        + New Goal
    </motion.button>

</div>

<div className="grid md:grid-cols-4 gap-6 mb-12">

<div className="bg-zinc-900 rounded-3xl border border-white/10 p-7">

<p className="text-zinc-500 text-sm">
Goals
</p>

<h2 className="text-4xl font-bold mt-3">
{goals.length}
</h2>

</div>

<div className="bg-zinc-900 rounded-3xl border border-white/10 p-7">

<p className="text-zinc-500 text-sm">
Completed
</p>

<h2 className="text-4xl font-bold text-emerald-400 mt-3">

{goals.filter(g=>g.completed).length}

</h2>

</div>

<div className="bg-zinc-900 rounded-3xl border border-white/10 p-7">

<p className="text-zinc-500 text-sm">
In Progress
</p>

<h2 className="text-4xl font-bold text-yellow-400 mt-3">

{goals.filter(g=>!g.completed).length}

</h2>

</div>

<div className="bg-zinc-900 rounded-3xl border border-white/10 p-7">

<p className="text-zinc-500 text-sm">
Completion Rate
</p>

<h2 className="text-4xl font-bold mt-3">

{goals.length
? Math.round(
(goals.filter(g=>g.completed).length/goals.length)*100
)
:0}%

</h2>

</div>

</div>

          <AnimatePresence>

{showForm && (

<motion.div

className="
fixed
inset-0
bg-black/70
backdrop-blur-md
flex
justify-center
items-center
z-50
"

initial={{opacity:0}}
animate={{opacity:1}}
exit={{opacity:0}}

onClick={()=>setShowForm(false)}

>
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} onClick={(e)=>e.stopPropagation()}

className="
bg-zinc-900
rounded-3xl
border
border-white/10
p-10
w-full
max-w-2xl
shadow-2xl
">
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
            </motion.div>  
          )}
          </AnimatePresence>  
          <div className="grid md:grid-cols-2 gap-8">
            {goals.length === 0 && <p className="col-span-2 text-center py-20 text-zinc-500"><div className="col-span-2 py-28 text-center">

<div className="text-7xl mb-8">

🎯

</div>

<h2 className="text-3xl font-bold">

No Goals Yet

</h2>

<p className="text-zinc-500 mt-4">

Create your first milestone and begin tracking your journey.

</p>

</div></p>}

            {goals.map((goal, i) => {
              const progress = goal.target > 0 ? Math.min(Math.round((goal.current / goal.target) * 100), 100) : 0;

                  const categoryColor = {

Income:
"text-emerald-400 bg-emerald-500/10",

Skill:
"text-blue-400 bg-blue-500/10",

Career:
"text-purple-400 bg-purple-500/10",

Business:
"text-orange-400 bg-orange-500/10"

}[goal.category] || "text-zinc-300";

const daysLeft = Math.ceil(

(
new Date(goal.deadline).getTime()
-
Date.now()
)

/

86400000

);

              return (
                <motion.div
  key={goal.id}
  initial={{ opacity: 0, y: 40 }}
  animate={{ opacity: 1, y: 0 }}

  whileHover={{
    y: -8,
    scale: 1.01
  }}

  transition={{
    delay: i * 0.1,
    duration: 0.25
  }}

  className="
    bg-zinc-900
    border
    border-white/10
    rounded-3xl
    p-10
    shadow-lg
  "
>
                  
                  {goal.completed && (

<div
className="
inline-flex
items-center
gap-2
mb-3
px-4
py-2
rounded-full
bg-emerald-500/15
text-emerald-400
text-xs
font-semibold
"
>

✓ Completed

</div>

)}

                  <div className="flex justify-between items-start">

    <div>

       <h3
  className="
    text-2xl
    font-bold
    text-white
    tracking-tight
  "
>
  {goal.title}
</h3>

        <p
className={`

inline-flex
px-4
py-1
rounded-full
text-xs
font-semibold

${categoryColor}

`}
>

{goal.category}

</p>

    </div>

    <div className="flex gap-3">

        <button
            onClick={() => toggleComplete(goal.id)}
            className={
                goal.completed
                    ? "text-emerald-500"
                    : "text-zinc-600 hover:text-emerald-400 transition"
            }
        >
            <CheckCircle size={34} />
        </button>

        <button
            onClick={() => deleteGoal(goal.id)}
            className="
                text-red-500
                hover:text-red-300
                transition
            "
        >
            🗑️
        </button>

    </div>

</div>

                  <div className="my-12 flex justify-center">
                    <div className="relative w-52 h-52">
                      <svg className="-rotate-90 w-full h-full" viewBox="0 0 120 120">
                        <circle cx="60" cy="60" r="52" fill="none" stroke="#27272a" strokeWidth="14"/>
                        <motion.circle

cx="60"

cy="60"

r="52"

fill="none"

stroke="#C7AD74"

strokeWidth="14"

strokeLinecap="round"

strokeDasharray="327"

initial={{
strokeDashoffset:327
}}

animate={{
strokeDashoffset:
327-(327*progress/100)
}}

transition={{
duration:.8
}}

/>
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center text-6xl font-bold">{progress}%</div>
                    </div>
                  </div>

                 <div className="mt-8">

  {/* Progress Slider */}
  <input
    type="range"
    min="0"
    max={goal.target}
    value={goal.current}
    onChange={(e) =>
      updateProgress(goal.id, Number(e.target.value))
    }
    className="
      w-full
      accent-[#C7AD74]
      cursor-pointer
    "
  />

  {/* Numbers */}
  <div className="flex justify-between mt-3 text-sm">

    <span className="text-zinc-400">
      ${goal.current}
    </span>

    <span className="text-zinc-400">
      ${goal.target}
    </span>

  </div>

  {/* Deadline */}
  <div className="flex justify-between mt-5 text-sm">

    <span className="text-zinc-500">
      Deadline
    </span>

    <span
      className={
        daysLeft < 7
          ? "text-red-400"
          : "text-zinc-300"
      }
    >
      {daysLeft > 0
        ? `${daysLeft} days left`
        : "Expired"}
    </span>

  </div>

</div>

                  {goal.category === 'Income' && (
                    <p className="text-xs text-amber-400 mt-3">* Income tracking will be automatic in future versions</p>
                    
                  )}
                </motion.div>
                
              );
            })}
          </div>
        </div>
      
      </main>
      </div>
    </div>
  );
}