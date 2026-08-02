// app/login/page.tsx
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { LogIn, UserPlus, Eye, EyeOff, Loader2 } from 'lucide-react';
import { auth } from '@/lib/firebase';

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword
} from "firebase/auth";

import { doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        // Login
        await signInWithEmailAndPassword(auth, email, password);
        router.push('/dashboard');
      } else {
        // Sign Up
        
        const now = new Date();

const credential =
  await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

await setDoc(
  doc(db, "users", credential.user.uid),
  {
    displayName: "",

    email: credential.user.email,

    photoURL: "",

    bio: "",

    skills: "",

    location: "",

    industry: "",

    experience: "",

    experienceLevel: "Beginner",

    targetIncome: "",

    website: "",

    portfolio: "",

    certifications: "",

    role: "buyer",

workspace: "buyer",

verificationStatus: "unverified",

trustScore: 0,

sellerApplicationStatus: "none",

    status: "active",

    createdAt: now,
  }
);

router.push("/dashboard");
      }
    } catch (err: any) {
      setError(err.message.replace('Firebase: ', ''));
    } finally {
      setLoading(false);
    }
  };

  return (
    
<div className="min-h-screen bg-[#060606] text-[#F5F3EC] overflow-hidden relative">

    {/* Background */}

    <div className="absolute inset-0">

        <div className="absolute inset-0 bg-[#060606]" />

        <div className="absolute top-0 left-0 h-[600px] w-[600px] rounded-full bg-[#C7AD74]/10 blur-[180px]" />

        <div className="absolute bottom-0 right-0 h-[500px] w-[500px] rounded-full bg-white/[0.03] blur-[180px]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#050505_100%)]" />

    </div>

    <div className="relative z-10 min-h-screen grid lg:grid-cols-2">

        {/* LEFT */}

<section className="hidden lg:flex flex-col justify-between px-20 py-16">

    <div>

        <div className="flex items-center gap-5">

            <div className="w-16 h-16 rounded-3xl border border-[#C7AD74] flex items-center justify-center">

                <span className="text-3xl font-serif text-[#C7AD74]">
                    O
                </span>

            </div>

            <div>

                <h1 className="text-4xl font-serif">
                    Opportunity OS
                </h1>

                <p className="uppercase tracking-[0.45em] text-xs text-[#C7AD74] mt-2">
                    Premium Marketplace
                </p>

            </div>

        </div>

    </div>

    <div className="max-w-xl">

        <p className="uppercase tracking-[0.45em] text-[#C7AD74] text-sm">

            The Future of Digital Business

        </p>

        <h2 className="mt-8 text-7xl leading-none font-serif">

            Build Your

            <br />

            Digital Empire.

        </h2>

        <p className="mt-10 text-zinc-400 text-xl leading-10">

            Hire professionals.

            Sell services.

            Build opportunities.

            Secure every transaction.

            Everything in one premium workspace.

        </p>

    </div>

    <div className="space-y-6">

        <div className="flex items-center gap-4">

            <div className="w-2 h-2 rounded-full bg-[#C7AD74]" />

            <span className="text-zinc-300">

                Secure Escrow Transactions

            </span>

        </div>

        <div className="flex items-center gap-4">

            <div className="w-2 h-2 rounded-full bg-[#C7AD74]" />

            <span className="text-zinc-300">

                Verified Professionals

            </span>

        </div>

        <div className="flex items-center gap-4">

            <div className="w-2 h-2 rounded-full bg-[#C7AD74]" />

            <span className="text-zinc-300">

                Premium Collaboration Workspace

            </span>

        </div>

    </div>

</section>

        {/* RIGHT */}
<section className="flex items-center justify-center px-8 py-10">

<motion.div
initial={{ opacity: 0, y: 40 }}
animate={{ opacity: 1, y: 0 }}
transition={{ duration: 0.7 }}
className="
w-full
max-w-xl
rounded-[40px]
border
border-white/10
bg-white/[0.03]
backdrop-blur-3xl
shadow-[0_40px_120px_rgba(0,0,0,.55)]
overflow-hidden
"
>

<div className="px-12 py-12 border-b border-white/10">

<p className="uppercase tracking-[0.45em] text-[#C7AD74] text-xs">

{isLogin ? "WELCOME BACK" : "CREATE ACCOUNT"}

</p>

<h2 className="mt-5 text-5xl font-serif">

{isLogin ? "Sign In" : "Join Opportunity"}

</h2>

<p className="mt-5 text-zinc-400 leading-8">

Access the world's premium freelance marketplace and digital workspace.

</p>

</div>

<div className="p-12">

{error && (

<div className="mb-8 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-red-300">

{error}

</div>

)}

<form onSubmit={handleSubmit} className="space-y-7">

<div>

<label className="block text-sm tracking-[0.2em] uppercase text-zinc-500 mb-3">

Email Address

</label>

<input
type="email"
value={email}
onChange={(e)=>setEmail(e.target.value)}
placeholder="john@email.com"
className="
w-full
rounded-2xl
bg-black/20
border
border-white/10
px-6
py-5
outline-none
focus:border-[#C7AD74]
transition
"
/>

</div>

<div>

<label className="block text-sm tracking-[0.2em] uppercase text-zinc-500 mb-3">

Password

</label>

<div className="relative">

<input
type={showPassword ? "text" : "password"}
value={password}
onChange={(e)=>setPassword(e.target.value)}
placeholder="••••••••"
className="
w-full
rounded-2xl
bg-black/20
border
border-white/10
px-6
py-5
pr-16
outline-none
focus:border-[#C7AD74]
transition
"
/>

<button
type="button"
onClick={()=>setShowPassword(!showPassword)}
className="absolute right-6 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
>

{showPassword ? <EyeOff size={20}/> : <Eye size={20}/>}

</button>

</div>

</div>

<motion.button
whileHover={{scale:1.02}}
whileTap={{scale:.98}}
disabled={loading}
type="submit"
className="
w-full
rounded-2xl
bg-[#C7AD74]
text-black
font-semibold
py-5
text-lg
flex
items-center
justify-center
gap-3
hover:bg-[#d9bf86]
transition
"
>

{loading ? (

<Loader2 className="animate-spin"/>

) : (

<>

{isLogin ? <LogIn size={22}/> : <UserPlus size={22}/>}

{isLogin ? "Sign In" : "Create Account"}

</>

)}

</motion.button>

</form>

<button
onClick={()=>setIsLogin(!isLogin)}
className="
w-full
mt-8
text-center
text-[#C7AD74]
hover:text-white
transition
"
>

{isLogin
? "Create a new account"
: "Already have an account? Sign In"}

</button>

</div>

</motion.div>

</section>

    </div>

</div>

  );
}