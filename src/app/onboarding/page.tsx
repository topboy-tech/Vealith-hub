// app/onboarding/page.tsx
'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export default function OnboardingPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-white">Loading...</div>;
  }

  if (!user) return null;

  const finishOnboarding = () => {
    alert("🎉 Welcome to Opportunity OS! Let's build your future.");
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-6">
      <div className="max-w-xl w-full text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-7xl mb-8">🚀</div>
          <h1 className="text-5xl font-bold tracking-tighter mb-6">Welcome to Opportunity OS</h1>
          <p className="text-xl text-zinc-400 mb-12">Your personal growth operating system is ready.</p>
        </motion.div>

        {step === 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-3xl font-semibold mb-8">What’s your main goal right now?</h2>
            <div className="space-y-4">
              {[
                "Increase my income significantly",
                "Land a better job or career move",
                "Start or grow a business",
                "Learn new high-value skills"
              ].map((option, index) => (
                <button
                  key={index}
                  onClick={() => setStep(2)}
                  className="w-full p-6 bg-zinc-900 hover:bg-zinc-800 border border-white/10 rounded-3xl text-left transition text-lg"
                >
                  {option}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-3xl font-semibold mb-6">You're in the right place.</h2>
            <p className="text-zinc-300 text-lg leading-relaxed mb-10">
              Opportunity OS will help you with daily opportunities, smart goal tracking, AI guidance, and everything you need to grow.
            </p>
            <button
              onClick={finishOnboarding}
              className="w-full bg-white text-black py-6 rounded-3xl text-xl font-semibold flex items-center justify-center gap-4 hover:scale-105 transition"
            >
              Enter Opportunity OS <ArrowRight size={28} />
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}