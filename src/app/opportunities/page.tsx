// app/opportunities/page.tsx
'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, Bookmark, Target, Award, TrendingUp, MessageSquare, User, LogOut, Briefcase } from 'lucide-react';
import DashboardSidebar from "@/components/DashboardSidebar";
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

  const [selectedCategory,setSelectedCategory]=useState("All");

 const filtered = opportunities.filter((o)=>{

const search=

o.title.toLowerCase().includes(searchTerm.toLowerCase()) ||

o.description.toLowerCase().includes(searchTerm.toLowerCase()) ||

o.type.toLowerCase().includes(searchTerm.toLowerCase()) ||

o.reward.toLowerCase().includes(searchTerm.toLowerCase()) ||

o.userName?.toLowerCase().includes(searchTerm.toLowerCase());

const category=

selectedCategory==="All"

||

o.type===selectedCategory;

return search && category;

});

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
    match: Math.floor(Math.random() * 25) + 75,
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
const featuredOpportunity =
opportunities.length > 0
? opportunities[0]
: null;

const [selectedOpportunity, setSelectedOpportunity] =
useState<Opportunity | null>(null);
  return (

    

    <div className="min-h-screen bg-[#0a0a0a] text-white">

  <DashboardSidebar profile={null} />

  <main className="ml-72 p-10">
      

      {/* Main Opportunities Content */}
<div>
<div className="max-w-7xl mx-auto">

<section
className="
relative
overflow-hidden
rounded-[40px]
border
border-white/10
bg-gradient-to-br
from-[#171717]
via-[#101010]
to-black
px-16
py-20
mb-16
">

<div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-[170px]" />

<div className="absolute bottom-[-180px] left-[-150px] w-[500px] h-[500px] rounded-full bg-[#C7AD74]/10 blur-[180px]" />

<div className="relative z-10 flex justify-between items-center">

<div className="max-w-4xl">

<p className="uppercase tracking-[0.4em] text-xs text-[#C7AD74] font-mono">

VEALITH OPPORTUNITY NETWORK

</p>

<h1
className="
mt-6
text-7xl
font-black
leading-none
tracking-tight
"
>

Discover

<br />

Your Next

Opportunity

</h1>

<p
className="
mt-8
text-xl
leading-9
text-zinc-400
max-w-3xl
"
>

Browse premium jobs, freelance projects,
grants, startup opportunities,
co-founder searches,
and community missions
recommended specifically for your skills.

</p>

</div>

<button

onClick={() => setShowCreateModal(true)}

className="
group
bg-[#C7AD74]
text-black
font-bold
px-10
py-5
rounded-3xl
hover:scale-105
transition
shadow-2xl
"

>

<div className="flex items-center gap-4">

<Plus className="group-hover:rotate-90 transition" />

Create Opportunity

</div>

</button>

</div>

</section>

         {/* Premium Search */}

<section className="mb-24">

<div className="flex items-end justify-between mb-8">

<div>

<p className="uppercase tracking-[0.35em] text-[11px] text-[#C7AD74] font-mono">

SEARCH NETWORK

</p>

<h2 className="text-[52px] leading-none font-black mt-4">

Find Your Next Move

</h2>

</div>

<div className="text-right">

<p className="text-zinc-500 uppercase tracking-[0.3em] text-xs">

LIVE DATABASE

</p>

<p className="text-4xl font-black">

{opportunities.length}

</p>

</div>

</div>

<div className="border-y border-white/10 py-8 flex items-center">

<Search
size={30}
className="text-zinc-600 mr-8"
/>

<input

type="text"

value={searchTerm}

onChange={(e)=>setSearchTerm(e.target.value)}

onKeyDown={(e)=>

e.key==="Enter"&&handleSearch()

}

placeholder="Search jobs, grants, startups, internships..."

className="

flex-1

bg-transparent

text-2xl

placeholder:text-zinc-600

outline-none

"

/>

<div className="flex items-center gap-4">

<div className="border border-white/10 px-5 py-3 text-zinc-500">

⌘ K

</div>

<button

onClick={handleSearch}

className="

bg-white

text-black

px-8

py-4

font-bold

uppercase

tracking-[0.2em]

hover:bg-[#C7AD74]

transition

"

>

Search

</button>

</div>

</div>

</section>

<section className="mb-24">

<div className="flex gap-12 overflow-x-auto whitespace-nowrap border-b border-white/10 pb-6">

{[
  "All",
  "Job",
  "Freelance",
  "Grant",
  "Project",
  "Co-Founder",
].map((category) => (
  <button
    key={category}
    onClick={() => setSelectedCategory(category)}
    className={`
      uppercase
      tracking-[0.2em]
      text-sm
      transition
      ${
        selectedCategory === category
          ? "text-[#C7AD74]"
          : "text-zinc-500 hover:text-white"
      }
    `}
  >
    {category}
  </button>
))}

</div>

</section>

<section className="mb-32">

<div className="border border-white/10 p-14">

<div className="flex justify-between items-start">

<div>

<p className="uppercase tracking-[0.35em] text-[#C7AD74] text-xs">

FEATURED TODAY

</p>

<h2 className="text-6xl font-black mt-6">

{featuredOpportunity?.title}

</h2>

<p className="text-zinc-400 text-xl mt-8 max-w-3xl leading-9">

{featuredOpportunity?.description}

</p>

</div>

<div className="text-right">

<p className="text-7xl font-black text-emerald-400">

{featuredOpportunity?.match}%

</p>

<p className="uppercase tracking-[0.25em] text-xs text-zinc-500">

Match Score

</p>

</div>

</div>

<div className="flex gap-16 mt-14">

<div>

<p className="text-zinc-500 uppercase text-xs">

Salary

</p>

<p className="text-3xl font-bold">

{featuredOpportunity?.reward}

</p>

</div>

<div>

<p className="text-zinc-500 uppercase text-xs">

Location

</p>

<p className="text-3xl font-bold">

Worldwide

</p>

</div>

<div>

<p className="text-zinc-500 uppercase text-xs">

Company

</p>

<p className="text-3xl font-bold">

{featuredOpportunity?.userName}
</p>

</div>

</div>

<div className="mt-16">

<div className="mt-16">

<button
  onClick={() => {
    if (!featuredOpportunity) return;

    setSelectedOpportunity(featuredOpportunity);

    document
      .getElementById(featuredOpportunity.id)
      ?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
  }}
  className="
    bg-[#C7AD74]
    text-black
    px-12
    py-5
    font-black
    uppercase
    tracking-[0.2em]
    hover:bg-white
    transition
  "
>
  Apply Now
</button>

</div>

</div>

</div>

</section>


          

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

<div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-8">

<motion.div

initial={{opacity:0,scale:.95}}

animate={{opacity:1,scale:1}}

className="

w-full

max-w-3xl

rounded-[36px]

border

border-white/10

bg-[#0f0f0f]

overflow-hidden

"

>

{/* Header */}

<div className="px-10 py-8 border-b border-white/10">

<p className="uppercase tracking-[0.35em] text-xs text-[#C7AD74]">

VEALITH PUBLISHER

</p>

<h2 className="mt-3 text-4xl font-black">

Publish Opportunity

</h2>

<p className="mt-4 text-zinc-500">

Share jobs, grants, projects or partnerships with the Vealith network.

</p>

</div>

{/* Body */}

<div className="grid grid-cols-2 gap-8 p-10">

<div className="space-y-6">

<div>

<label className="text-sm text-zinc-500">

Title

</label>

<input

value={newOpportunity.title}

onChange={(e)=>

setNewOpportunity({

...newOpportunity,

title:e.target.value

})

}

className="

mt-2

w-full

bg-[#171717]

rounded-xl

p-4

outline-none

border

border-white/10

focus:border-[#C7AD74]

"

/>

</div>

<div>

<label className="text-sm text-zinc-500">

Reward

</label>

<input

value={newOpportunity.reward}

onChange={(e)=>

setNewOpportunity({

...newOpportunity,

reward:e.target.value

})

}

className="

mt-2

w-full

bg-[#171717]

rounded-xl

p-4

border

border-white/10

"

/>

</div>

<div>

<label className="text-sm text-zinc-500">

Category

</label>

<select

value={newOpportunity.type}

onChange={(e)=>

setNewOpportunity({

...newOpportunity,

type:e.target.value

})

}

className="

mt-2

w-full

bg-[#171717]

rounded-xl

p-4

border

border-white/10

"

>

<option>Job</option>

<option>Freelance</option>

<option>Grant</option>

<option>Project</option>

<option>Co-Founder</option>

</select>

</div>

</div>

<div>

<label className="text-sm text-zinc-500">
Description
</label>

<textarea

rows={12}

value={newOpportunity.description}

onChange={(e)=>

setNewOpportunity({

...newOpportunity,

description:e.target.value

})

}

className="

mt-2

w-full

bg-[#171717]

rounded-xl

p-4

border

border-white/10

resize-none

"

/>

</div>

</div>

{/* Footer */}

<div className="border-t border-white/10 p-8 flex justify-between">

<button

onClick={()=>setShowCreateModal(false)}

className="px-8 py-4 border border-white/10 rounded-xl"

>

Cancel

</button>

<button

disabled={publishing}

onClick={createOpportunity}

className="

bg-[#C7AD74]

text-black

font-bold

px-10

py-4

rounded-xl

"

>

{publishing ? "Publishing..." : "Publish"}

</button>

</div>

</motion.div>

</div>

)}

          {/* ===========================
      Marketplace Layout
=========================== */}

<section className="mt-20">

<div className="grid grid-cols-12 gap-12">

{/* ================= LEFT ================= */}

<div className="col-span-8">

<p className="uppercase tracking-[0.35em] text-[11px] text-[#C7AD74] font-mono">

ACTIVE MARKETPLACE

</p>

<h2 className="mt-4 text-5xl font-black">

Latest Opportunities

</h2>

<p className="mt-5 text-zinc-500 max-w-2xl leading-8">

Discover jobs, grants, startup partnerships and freelance work
from the Vealith ecosystem.

</p>

<div className="mt-16 space-y-10">

{filtered.length === 0 && (

<div className="border border-white/10 rounded-3xl p-20 text-center">

<p className="text-zinc-500">

No opportunities found.

</p>

</div>

)}

{filtered.map((opp,index)=>(

<motion.article
id={opp.id}
key={opp.id}

initial={{opacity:0,y:30}}

animate={{opacity:1,y:0}}

transition={{
delay:index*.03,
duration:.45
}}

whileHover={{
y:-5,
scale:1.01
}}

className="

border

border-white/10

rounded-[30px]

bg-gradient-to-br

from-[#141414]

to-[#0d0d0d]

p-6

hover:border-[#C7AD74]

transition

"

>

<div className="flex justify-between items-start">

<div>

<p className="uppercase tracking-[0.25em] text-xs text-blue-400">

{opp.type}

</p>

<h2 className="mt-3 text-3xl font-black">

{opp.title}

</h2>

</div>

<div className="text-right">

<p className="text-4xl font-black text-emerald-400">

{opp.match}%

</p>

<p className="text-xs uppercase tracking-[0.25em] text-zinc-500">

Match

</p>

</div>

</div>

<p className="mt-6 text-zinc-400 leading-8">

{opp.description}

</p>

<div className="grid grid-cols-3 gap-6 mt-8">

<div>

<p className="text-zinc-500 text-xs uppercase">

Reward

</p>

<p className="font-bold">

{opp.reward}

</p>

</div>

<div>

<p className="text-zinc-500 text-xs uppercase">

Publisher

</p>

<p>

{opp.userName}

</p>

</div>

<div>

<p className="text-zinc-500 text-xs uppercase">

Interested

</p>

<p>

{opp.interestedCount || 0}

</p>

</div>

</div>

<div className="flex gap-4 mt-8">

<button

onClick={()=>expressInterest(opp)}

className="

flex-1

bg-[#C7AD74]

text-black

font-bold

py-4

rounded-2xl

hover:scale-[1.02]

transition

"

>

Express Interest

</button>

<button

onClick={()=>

savedOpportunities.includes(opp.id)

?

unsaveOpportunity(opp.id)

:

saveOpportunity(opp.id)

}

className="

w-16

rounded-2xl

border

border-white/10

flex

justify-center

items-center

hover:border-[#C7AD74]

"

>

<Bookmark

size={22}

fill={savedOpportunities.includes(opp.id) ? "currentColor":"none"}

/>

</button>

</div>

</motion.article>

))}

</div>

</div>
{/* ================= RIGHT ================= */}

<div className="col-span-4">

<div className="sticky top-10 space-y-8">

{/* Market Stats */}

<div className="border border-white/10 rounded-[28px] p-8 bg-[#111111]">

<p className="uppercase tracking-[0.3em] text-[11px] text-[#C7AD74]">

MARKET STATS

</p>

<div className="mt-8 space-y-6">

<div className="flex justify-between">

<span className="text-zinc-500">

Live Opportunities

</span>

<span className="font-bold">

{opportunities.length}

</span>

</div>

<div className="flex justify-between">

<span className="text-zinc-500">

Saved

</span>

<span className="font-bold">

{savedOpportunities.length}

</span>

</div>

<div className="flex justify-between">

<span className="text-zinc-500">

Published

</span>

<span className="font-bold">

{

opportunities.filter(

o=>o.userName===user?.email?.split("@")[0]

).length

}

</span>

</div>

</div>

</div>

{/* Quick Publish */}

<div className="border border-[#C7AD74]/20 rounded-[28px] p-8">

<p className="text-3xl font-black">

Need Talent?

</p>

<p className="mt-4 text-zinc-500 leading-8">

Create a new opportunity and instantly reach qualified professionals.

</p>

<button

onClick={()=>setShowCreateModal(true)}

className="

mt-8

w-full

bg-[#C7AD74]

text-black

font-bold

py-4

rounded-2xl

"

>

Create Opportunity

</button>

</div>

{/* Recent Activity */}

<div className="border border-white/10 rounded-[28px] p-8">

<p className="uppercase tracking-[0.3em] text-[#C7AD74] text-xs">

RECENT ACTIVITY

</p>

<div className="mt-8 space-y-5">

{opportunities.slice(0,5).map((item)=>(

<div key={item.id}>

<p className="font-semibold">

{item.title}

</p>

<p className="text-sm text-zinc-500">

{item.type}

</p>

</div>

))}

</div>

</div>

</div>

</div>

</div>

</section>
        </div>
      </div>
      </main>
    </div>
   );
}