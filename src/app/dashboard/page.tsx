// app/dashboard/page.tsx
'use client';
import DashboardSidebar from "@/components/DashboardSidebar";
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
  Bell,
  ClipboardList,
  User,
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
  onSnapshot,
} from "firebase/firestore";
  // Add this if not already there

export default function Dashboard() {
  const { user, loading, role } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('dashboard');

  const [profile, setProfile] = useState<any>(null);
  const workspace = profile?.workspace ?? "buyer";

  const [goalStats, setGoalStats] = useState({
  total: 0,
  completed: 0,
  progress: 0,
});

const [sellerStats, setSellerStats] = useState({
  earnings: 0,
  completed: 0,
  inProgress: 0,
  rating: 0,
  reviews: 0,
});

const [unreadNotifications, setUnreadNotifications] = useState(0);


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

const loadSellerStats = async () => {
  if (!user) return;

  // Load seller orders
  const orderQuery = query(
    collection(db, "orders"),
    where("sellerId", "==", user.uid)
  );

  const orderSnapshot = await getDocs(orderQuery);

  const orders = orderSnapshot.docs.map(doc => doc.data());

  const completed = orders.filter(
    (o: any) => o.status === "Completed"
  );

  const inProgress = orders.filter(
    (o: any) =>
      o.status === "Accepted" ||
      o.status === "In Progress" ||
      o.status === "Delivered"
  );

  const earnings = completed.reduce(
    (sum: number, order: any) =>
      sum + Number(order.price || 0),
    0
  );

  // Load reviews
  const reviewQuery = query(
    collection(db, "reviews"),
    where("sellerId", "==", user.uid)
  );

  const reviewSnapshot = await getDocs(reviewQuery);

  const reviews = reviewSnapshot.docs.map(doc => doc.data());

  const rating =
    reviews.length > 0
      ? reviews.reduce(
          (sum: number, review: any) =>
            sum + review.rating,
          0
        ) / reviews.length
      : 0;

  setSellerStats({
    earnings,
    completed: completed.length,
    inProgress: inProgress.length,
    rating,
    reviews: reviews.length,
  });
};

useEffect(() => {
  if (!user) return;

  const q = query(
    collection(db, "notifications"),
    where("userId", "==", user.uid),
    where("read", "==", false)
  );

  const unsubscribe = onSnapshot(q, (snapshot) => {
    setUnreadNotifications(snapshot.size);
  });

  return unsubscribe;
}, [user]);

  useEffect(() => {
  if (!loading && !user) {
    router.push('/login');
  }

 if (user) {
  loadProfile();
  loadGoals();
  loadSellerStats();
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
    <div className="min-h-screen bg-[#050505] text-white overflow-hidden relative">
      {/* Premium Luxury Background */}

<div className="absolute inset-0">

    {/* Base */}

    <div className="absolute inset-0 bg-[#050505]" />

    {/* Gold Glow */}

    <div
        className="
        absolute
        -top-48
        left-1/2
        -translate-x-1/2
        w-[900px]
        h-[900px]
        rounded-full
        bg-[#C7AD74]/8
        blur-[180px]
        "
    />

    {/* Emerald Glow */}

    <div
        className="
        absolute
        bottom-[-250px]
        left-[-200px]
        w-[700px]
        h-[700px]
        rounded-full
        bg-emerald-500/6
        blur-[180px]
        "
    />

    {/* Blue Glow */}

    <div
        className="
        absolute
        top-[20%]
        right-[-180px]
        w-[650px]
        h-[650px]
        rounded-full
        bg-blue-500/6
        blur-[170px]
        "
    />

    {/* Dark Vignette */}

    <div
        className="
        absolute
        inset-0
        bg-[radial-gradient(circle_at_center,transparent_35%,rgba(0,0,0,.82)_100%)]
        "
    />

    {/* Premium Grid */}

    <div
        className="
        absolute
        inset-0
        opacity-[0.035]
        bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)]
        bg-[size:70px_70px]
        "
    />

</div>
      {/* Sidebar - Slower & Smoother */}
     <DashboardSidebar profile={profile} />

      {/* Main Content Area */}
      <div className="ml-72 p-12 min-h-screen relative">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9 }}
        >
         

       {/* ================= HERO ================= */}

    <section className="relative overflow-hidden border border-[#2A3A34] bg-gradient-to-br from-[#121212] via-[#0A0A0A] to-black rounded-none p-20 mb-28">

    <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-[#C7AD74]/10 blur-[140px]" />

    <div className="relative z-10 flex justify-between">

        <div className="max-w-4xl">

            <p className="uppercase tracking-[0.45em] text-[11px] text-[#C7AD74] font-mono">

                VEALITH EXECUTIVE WORKSPACE

            </p>

            <h1 className="mt-8 font-serif text-[84px] leading-[0.92] text-[#F5F3EC]">

                Welcome,

                <br />

                {profile?.displayName || "Visionary"}

            </h1>

            <p className="mt-10 text-zinc-400 text-xl leading-10 max-w-3xl">

                Build. Sell. Earn.
                Every decision you make today strengthens your reputation,
                increases your marketplace visibility,
                and grows your business.

            </p>

            <div className="flex gap-6 mt-14">

                <button className="px-10 py-5 bg-[#C7AD74] text-black uppercase tracking-[0.25em]">

                    Open Marketplace

                </button>

                <button className="px-10 py-5 border border-[#C7AD74] uppercase tracking-[0.25em]">

                    View Analytics

                </button>

            </div>

        </div>

        <div className="w-[340px] border border-[#2A3A34] bg-[#111111]/80 backdrop-blur-xl p-10">

            <p className="uppercase tracking-[0.25em] text-[#9C8248] text-xs">

                Today's Progress

            </p>

            <h3 className="font-serif text-6xl mt-8">

                {goalStats.progress}%

            </h3>

            <div className="mt-10 h-[2px] bg-[#2A3A34]">

                <div
                    className="h-full bg-[#C7AD74]"
                    style={{width:`${goalStats.progress}%`}}
                />

            </div>

            <p className="mt-8 text-zinc-500">

                Keep completing your profile to unlock premium visibility.

            </p>

        </div>

    </div>

</section>

<section className="grid grid-cols-4 gap-8 mb-24">

{[
{
title:"Marketplace",
subtitle:"Discover Services"
},
{
title:"Messages",
subtitle:"Open Workspace"
},
{
title:"Orders",
subtitle:"Manage Projects"
},
{
title:"AI Mentor",
subtitle:"Business Assistant"
}
].map((item,index)=>(

<motion.div

key={index}

whileHover={{
y:-8,
borderColor:"#C7AD74"
}}

className="
border
border-[#2A3A34]
bg-[#111111]
p-8
cursor-pointer
transition-all
"

>

<p className="uppercase text-[11px] tracking-[0.25em] text-zinc-500">

{item.subtitle}

</p>

<h3 className="mt-5 font-serif text-3xl">

{item.title}

</h3>

</motion.div>

))}

</section>

          {/* Stats Grid */}
         {/* ===== Dashboard Overview ===== */}

{/* ================= WORKSPACE ================= */}

<section className="grid grid-cols-12 gap-20 mb-28">

  {/* Left */}

  <div className="col-span-7">

    <p className="uppercase tracking-[0.25em] text-[11px] text-[#9C8248] font-mono">

      CURRENT MISSION

    </p>

    <h2 className="mt-6 font-serif text-[42px] text-[#F5F3EC]">

      Build a profile that clients trust.

    </h2>

    <p className="mt-8 max-w-2xl text-zinc-400 leading-9">

      A stronger profile increases visibility across Vealith Hub,
      improves trust score, and unlocks more premium opportunities.

    </p>

    <div className="mt-16 space-y-10">

      <div>

        <div className="flex justify-between">

          <span className="text-zinc-500">

            Goal Completion

          </span>

          <span className="text-[#C7AD74]">

            {goalStats.progress}%

          </span>

        </div>

        <div className="mt-4 h-[3px] bg-[#2A3A34]">

          <div
            className="h-full bg-[#C7AD74]"
            style={{
              width: `${goalStats.progress}%`,
            }}
          />

        </div>

      </div>

      <div className="grid grid-cols-3 gap-12 pt-10 border-t border-[#2A3A34]">

        <div>

          <p className="text-[12px] uppercase tracking-[0.2em] text-zinc-500">

            Goals

          </p>

          <h3 className="mt-4 font-serif text-5xl">

            {goalStats.total}

          </h3>

        </div>

        <div>

          <p className="text-[12px] uppercase tracking-[0.2em] text-zinc-500">

            Skills

          </p>

          <h3 className="mt-4 font-serif text-5xl">

            {profile?.skills
              ? profile.skills.split(",").length
              : 0}

          </h3>

        </div>

        <div>

          <p className="text-[12px] uppercase tracking-[0.2em] text-zinc-500">

            Income

          </p>

          <h3 className="mt-4 font-serif text-5xl">

            ${profile?.targetIncome || 0}

          </h3>

        </div>

      </div>

    </div>

  </div>

  {/* Right */}

  <div className="
relative
overflow-hidden
col-span-5
border
border-[#2A3A34]
bg-[#1B2A24]
p-12

before:absolute
before:top-0
before:left-0
before:w-full
before:h-[1px]
before:bg-gradient-to-r
before:from-transparent
before:via-[#C7AD74]
before:to-transparent
">

    <p className="uppercase tracking-[0.25em] text-[11px] text-[#9C8248]">

      Reputation

    </p>

    <h3 className="font-serif text-[60px] mt-10">

      72

    </h3>

    <p className="text-zinc-500 mt-2">

      Trust Score

    </p>

    <div className="mt-16 space-y-8">

      <div className="flex justify-between">

        <span>Completed Goals</span>

        <span>{goalStats.completed}</span>

      </div>

      <div className="flex justify-between">

        <span>Industry</span>

        <span>

          {profile?.industry || "General"}

        </span>

      </div>

      <div className="flex justify-between">

        <span>Experience</span>

        <span>

          {profile?.experienceLevel || "Member"}

        </span>

      </div>

    </div>

  </div>

</section>
        

         {/* ================= WORKSPACE ================= */}

<section className="grid grid-cols-12 gap-16 mb-28">

  {/* LEFT */}

  <div className="col-span-8">

    <p className="uppercase tracking-[0.25em] text-[11px] text-[#9C8248] font-mono">

      AI STRATEGIST

    </p>

    <h2 className="mt-5 font-serif text-[44px] text-[#F5F3EC]">

      Today's Recommendation

    </h2>

    <div >

      <p className="leading-10 text-[20px] text-zinc-300">

        Based on your current activity, your profile has strong potential
        to attract higher-paying freelance work.

        <br /><br />

        Completing your profile, adding two portfolio projects,
        and publishing one premium service could increase your visibility
        considerably.

      </p>

      <button
        className="
        mt-14
        px-8
        py-4
        border
        border-[#9C8248]
        hover:bg-[#9C8248]
        hover:text-black
        transition-all
        duration-300
        "
      >

        Open AI Mentor

      </button>

    </div>

  </div>

  {/* RIGHT */}

  <div className="col-span-4">

    <p className="uppercase tracking-[0.25em] text-[11px] text-[#9C8248] font-mono">

      MARKET WATCH

    </p>

    <div className="mt-12 space-y-6">

      {[
        {
          title: "Senior UI Designer",
          pay: "$3,500",
        },
        {
          title: "AI Prompt Engineer",
          pay: "$2,200",
        },
        {
          title: "Full Stack Developer",
          pay: "$4,000",
        },
      ].map((job, index) => (

        <motion.div

          key={index}

          whileHover={{
            x:8
          }}

          className="
          border
          border-[#2A3A34]
          bg-[#1B2A24]
          p-8
          cursor-pointer
          transition-all
          "

        >

          <p className="font-serif text-2xl">

            {job.title}

          </p>

          <p className="mt-3 text-[#C7AD74]">

            {job.pay}

          </p>

          <p className="mt-6 text-zinc-500">

            Recommended for your profile

          </p>

        </motion.div>

      ))}

    </div>

  </div>

</section>
              {/* ================= PERFORMANCE ================= */}

<section className="mt-32">

<p className="uppercase tracking-[0.4em] text-[11px] text-[#C7AD74] font-mono">

Business Analytics

</p>

<h2 className="mt-6 font-serif text-[54px]">

Performance Center

</h2>

<div className="grid grid-cols-4 gap-8 mt-14">

    {[
        {
            title:"Revenue",
            value:`$${sellerStats.earnings}`
        },
        {
            title:"Orders",
            value:sellerStats.completed
        },
        {
            title:"Rating",
            value:sellerStats.rating.toFixed(1)
        },
        {
            title:"Reviews",
            value:sellerStats.reviews
        }
    ].map((card,index)=>(

<motion.div

key={index}

whileHover={{
y:-10,
scale:1.02
}}

className="
relative
overflow-hidden
border
border-[#2A3A34]
bg-gradient-to-br
from-[#161616]
to-[#0B0B0B]
p-10
group
"

>

<div className="absolute right-0 top-0 w-40 h-40 bg-[#C7AD74]/5 blur-[80px]" />

<p className="uppercase tracking-[0.25em] text-[11px] text-zinc-500">

{card.title}

</p>

<h3 className="font-serif text-6xl mt-8 text-[#F5F3EC]">

{card.value}

</h3>

</motion.div>

    ))}

</div>

</section>

        </motion.div>
      </div>
    </div>
  );
}