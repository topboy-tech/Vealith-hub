'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Briefcase } from 'lucide-react';

export default function ServiceHeader() {
  const router = useRouter();

  return (
    <div className="flex items-center justify-between mb-10">
      <motion.button
        whileHover={{
          scale: 1.05,
          x: -5,
        }}
        whileTap={{
          scale: 0.95,
        }}
        onClick={() => router.push('/dashboard')}
        className="
          group
          flex items-center
          gap-4
          px-6
          py-4
          rounded-3xl
          bg-zinc-900/80
          border
          border-white/10
          hover:border-blue-500/50
          hover:bg-zinc-800
          transition-all
          shadow-xl
          backdrop-blur-xl
        "
      >
        <div
          className="
            w-12
            h-12
            rounded-2xl
            bg-linear-to-br
            from-blue-500
            to-indigo-600
            flex
            items-center
            justify-center
            group-hover:-rotate-12
            transition
          "
        >
          <ArrowLeft size={22} />
        </div>

        <div className="text-left">
          <p className="text-xs text-zinc-400 uppercase tracking-widest">
            Return
          </p>

          <p className="font-semibold text-white">
            Dashboard
          </p>
        </div>
      </motion.button>

      <div className="flex items-center gap-3">
        <Briefcase className="text-blue-400" size={24} />

        <div>
          <p className="text-sm text-zinc-400">
            Opportunity OS
          </p>

          <p className="font-semibold text-white">
            Services Marketplace
          </p>
        </div>
      </div>
    </div>
  );
}