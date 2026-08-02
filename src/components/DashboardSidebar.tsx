'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import {
  Target,
  Award,
  Briefcase,
  MessageSquare,
  TrendingUp,
  Sparkles,
  Bell,
  ClipboardList,
  User,
  LogOut,
} from 'lucide-react';

import { useAuth } from '@/context/AuthContext';
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function DashboardSidebar({
  profile,
}: {
  profile: any;
}) {
  const pathname = usePathname();

 const { user, role } = useAuth();

 const workspace = profile?.workspace || "buyer";

 const switchWorkspace = async (
  newWorkspace: "buyer" | "seller"
) => {
  if (!user) return;

  try {
    await updateDoc(
      doc(db, "users", user.uid),
      {
        workspace: newWorkspace,
      }
    );

    window.location.reload();

  } catch (error) {
    console.error(error);
  }
};

const buyerMenu = [
  {
    href: "/dashboard",
    label: "Life Dashboard",
    icon: <Target size={18} strokeWidth={1.75}/>
  },
  {
    href: "/profile",
    label: "My Profile",
    icon: <User size={18} strokeWidth={1.75}/>
  },
  {
    href: "/goals",
    label: "Goals & Progress",
    icon: <Award size={18} strokeWidth={1.75}/>
  },
  {
    href: "/services",
    label: "Services Marketplace",
    icon: <Briefcase size={18} strokeWidth={1.75}/>
  },
  {
    href: "/messages",
    label: "Messages",
    icon: <MessageSquare size={18} strokeWidth={1.75}/>
  },
  {
    href: "/notifications",
    label: "Notifications",
    icon: <Bell size={18} strokeWidth={1.75}/>
  },
  {
    href: "/orders",
    label: "Orders",
    icon: <ClipboardList size={18} strokeWidth={1.75}/>
  },
  {
    href: "/opportunities",
    label: "Opportunity Feed",
    icon: <TrendingUp size={18} strokeWidth={1.75}/>
  },
  {
    href: "/mentor",
    label: "AI Mentor",
    icon: <Sparkles size={18} strokeWidth={1.75}/>
  },
];

const sellerMenu = [
  {
    href: "/dashboard",
    label: "Seller Dashboard",
    icon: <Target size={18} strokeWidth={1.75}/>
  },
  {
    href: "/profile",
    label: "Business Profile",
    icon: <User size={18} strokeWidth={1.75}/>
  },
  {
    href: "/services",
    label: "My Services",
    icon: <Briefcase size={18} strokeWidth={1.75}/>
  },
  {
    href: "/orders",
    label: "Client Orders",
    icon: <ClipboardList size={18} strokeWidth={1.75}/>
  },
  {
    href: "/messages",
    label: "Client Messages",
    icon: <MessageSquare size={18} strokeWidth={1.75}/>
  },
  {
    href: "/notifications",
    label: "Notifications",
    icon: <Bell size={18} strokeWidth={1.75}/>
  },
  {
    href: "/analytics",
    label: "Business Analytics",
    icon: <TrendingUp size={18} strokeWidth={1.75}/>
  },
  {
    href: "/mentor",
    label: "Business AI",
    icon: <Sparkles size={18} strokeWidth={1.75}/>
  },
];

  return (
    <div className="fixed left-0 top-0 h-screen w-[320px] bg-[#172420] border-r border-[#2A3A34] px-8 py-10 flex flex-col z-50 shadow-2xl">

      {/* Logo */}
<div className="flex items-center gap-5 mb-16">

  <div className="w-14 h-14 rounded-full border border-[#9C8248] flex items-center justify-center">

    <span className="font-serif text-xl tracking-[0.18em] text-[#9C8248]">
      VH
    </span>

  </div>

  <div>

    <h1 className="font-serif text-[28px] font-normal tracking-wide leading-none text-[#F5F3EC]">
      Vealith
    </h1>

    <p className="font-serif italic text-[18px] text-[#C7AD74] leading-none mt-1">
      Hub
    </p>

    <p className="mt-3 text-[11px] uppercase tracking-[0.25em] text-zinc-500">
      Working Ecosystem
    </p>

  </div>

</div>

<div className="mb-8">

  <p className="text-[11px] uppercase tracking-[0.25em] text-zinc-500 mb-4">
    Workspace
  </p>

  <div className="grid grid-cols-2 rounded-xl overflow-hidden border border-[#2A3A34]">

    <button
  onClick={() => switchWorkspace("buyer")}
  disabled={workspace === "buyer"}
      className={`py-3 transition ${
        workspace === "buyer"
          ? "bg-[#C7AD74] text-black font-semibold"
          : "bg-[#111111] text-zinc-400 hover:bg-[#1d1d1d]"
      }`}
    >
      Buyer
    </button>

    <button
  onClick={() => switchWorkspace("seller")}
  disabled={workspace === "seller"}
      className={`py-3 transition ${
        workspace === "seller"
          ? "bg-[#C7AD74] text-black font-semibold"
          : "bg-[#111111] text-zinc-400 hover:bg-[#1d1d1d]"
      }`}
    >
      Seller
    </button>

  </div>

</div>

      <nav className="space-y-3 flex-1 overflow-y-auto">

        {(workspace === "seller" ? sellerMenu : buyerMenu).map((item)=>{

          const active = pathname === item.href;

          return (

            <Link

              key={item.href}

              href={item.href}

              className={`group flex items-center gap-4 px-5 py-4 transition-all duration-300 border-l-2

${
  active
    ? "border-[#C7AD74] bg-white/5 text-[#F5F3EC]"
    : "border-transparent text-zinc-400 hover:border-[#9C8248] hover:text-[#F5F3EC] hover:bg-white/[0.03]"
}`}

            >

              {item.icon}

              <span>

                {item.label}

              </span>

            </Link>

          );

        })}

      </nav>

      <div className="pt-8 border-t border-white/10">

        <div className="border border-[#2A3A34] rounded-2xl p-5 mb-6 bg-[#1B2A24]">

  <div className="flex items-center gap-4">

    <div className="w-12 h-12 rounded-full border border-[#9C8248] flex items-center justify-center">

      <span className="font-serif text-[#C7AD74] text-lg">
        {(
          profile?.displayName ||
          user?.email ||
          "V"
        )
          .charAt(0)
          .toUpperCase()}
      </span>

    </div>

    <div className="flex-1">

      <p className="font-serif text-lg text-[#F5F3EC]">

        {profile?.displayName ||
          user?.email?.split("@")[0]}

      </p>

      <p className="text-xs uppercase tracking-[0.18em] text-[#C7AD74] mt-1">

        {profile?.experienceLevel ||
          "Member"}

      </p>

      <p className="text-xs text-zinc-500 mt-2">

        {profile?.industry ||
          "Vealith Network"}

      </p>

    </div>

  </div>

</div>

        <button

          onClick={async()=>{

            const { signOut } = await import("firebase/auth");

            const { auth } = await import("@/lib/firebase");

            await signOut(auth);

            window.location.href="/";

          }}

          className="w-full flex items-center justify-center gap-3 py-3 border border-[#2A3A34] rounded-xl text-zinc-400 hover:text-white hover:border-[#9C8248] transition-all duration-300"

        >

          <LogOut size={18} strokeWidth={1.75}/>

          Sign Out

        </button>

      </div>

    </div>

  );

}