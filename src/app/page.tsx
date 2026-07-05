// app/page.tsx
'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white">Loading Opportunity OS...</div>;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white overflow-hidden relative">
      {/* Premium Animated Background */}
      <div className="absolute inset-0 bg-[radial-gradient(at_40%_20%,#3b82f640_0%,transparent_50%)] animate-pulse" />
      <div className="absolute inset-0 bg-[radial-gradient(at_70%_70%,#6366f140_0%,transparent_60%)] animate-pulse delay-1000" />
      
      {/* Subtle moving grid */}
      <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:80px_80px] animate-[drift_80s_linear_infinite]" />

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-black/70 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-8 py-6 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 bg-linear-to-br from-blue-500 via-indigo-500 to-purple-500 rounded-3xl flex items-center justify-center text-3xl font-bold shadow-xl">
              OS
            </div>
            <span className="text-3xl font-bold tracking-tighter">Opportunity OS</span>
          </div>

          <div className="flex items-center gap-8">
            <Link href="#features" className="hover:text-blue-400 transition">Features</Link>
            <Link href="#roadmap" className="hover:text-blue-400 transition">Roadmap</Link>
            <Link 
              href="/login" 
              className="bg-white text-black px-8 py-3.5 rounded-2xl font-semibold hover:bg-blue-100 hover:scale-105 transition-all duration-300"
            >
              Launch App
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-6 pt-20">
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-3 bg-white/5 backdrop-blur-md px-6 py-2.5 rounded-full mb-8 border border-white/10">
              <Sparkles className="text-yellow-400" />
              <span className="text-sm uppercase tracking-widest">Now in Alpha</span>
            </div>

            <h1 className="text-7xl md:text-8xl font-bold tracking-tighter leading-none mb-8">
              Your Personal<br />
              <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Growth OS
              </span>
            </h1>

            <p className="text-2xl text-zinc-400 max-w-2xl mx-auto mb-12">
              The all-in-one operating system for learning, earning, building, and becoming unstoppable.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-6 justify-center items-center"
          >
            <Link
              href="/login"
              className="group bg-white text-black px-12 py-6 rounded-3xl font-semibold text-xl flex items-center gap-4 hover:scale-105 transition-all duration-500 shadow-2xl shadow-blue-500/30"
            >
              Start Building Your Future
              <ArrowRight className="group-hover:translate-x-2 transition" />
            </Link>

            <Link
              href="#features"
              className="px-10 py-6 border border-white/30 rounded-3xl text-lg hover:bg-white/5 transition"
            >
              Watch the Vision →
            </Link>
          </motion.div>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            transition={{ delay: 1.8 }}
            className="mt-16 text-sm text-zinc-500"
          >
            Trusted by early builders rising every day
          </motion.p>
        </div>

        {/* Floating visual element */}
        <motion.div 
          animate={{ 
            y: [0, -30, 0],
            rotate: [0, 8, 0]
          }}
          transition={{ duration: 12, repeat: Infinity }}
          className="absolute bottom-20 right-20 hidden lg:block text-[180px] opacity-10"
        >
          OS
        </motion.div>
      </section>

      {/* Quick Features Teaser */}
      <section id="features" className="py-32 border-t border-white/10 relative">
        <div className="max-w-6xl mx-auto px-8">
          <h2 className="text-5xl font-bold text-center mb-20">One OS.<br />Everything you need.</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              ["🧠 AI Life Mentor", "Personal AI that actually knows your goals"],
              ["🔥 Opportunity Feed", "Jobs, gigs, investors, grants — intelligently ranked"],
              ["📈 Income & Growth OS", "Track everything in one beautiful dashboard"],
            ].map(([title, desc], i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.2 }}
                className="bg-zinc-900/60 border border-white/10 rounded-3xl p-10 hover:border-white/30 transition-all group"
              >
                <h3 className="text-3xl font-bold mb-4 group-hover:text-blue-400 transition">{title}</h3>
                <p className="text-zinc-400 text-lg">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}