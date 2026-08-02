'use client';

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { motion } from "framer-motion";
import {
  collection,
  getDocs
} from "firebase/firestore";

import { db } from "@/lib/firebase";

export default function AdminDashboard() {
  const { loading, role } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({
  users: 0,
  services: 0,
  orders: 0,
  reports: 0,
});
const [currentTime, setCurrentTime] = useState(new Date());

useEffect(() => {
  const loadStats = async () => {
    const usersSnap = await getDocs(collection(db, "users"));
    const servicesSnap = await getDocs(collection(db, "services"));
    const ordersSnap = await getDocs(collection(db, "orders"));
    const reportsSnap = await getDocs(collection(db, "reports"));

    setStats({
      users: usersSnap.size,
      services: servicesSnap.size,
      orders: ordersSnap.size,
      reports: reportsSnap.size,
    });
  };

  loadStats();
}, []);

useEffect(() => {
  const timer = setInterval(() => {
    setCurrentTime(new Date());
  }, 1000);

  return () => clearInterval(timer);
}, []);

  useEffect(() => {
    if (!loading && role !== "admin") {
      router.replace("/");
    }
  }, [loading, role, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white">
        Loading...
      </div>
    );
  }

  if (role !== "admin") {
    return null;
  }

  return (
  <div className="
min-h-screen
bg-gradient-to-br
from-black
via-zinc-950
to-zinc-900
text-white">

    {/* Header */}
    <div className="border-b border-white/10 bg-zinc-900/50 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-10 py-8">

        <p className="uppercase tracking-[0.35em] text-xs text-blue-400 font-semibold">
          Opportunity OS
        </p>

        <h1 className="text-5xl font-bold mt-2">
          Admin Control Center
        </h1>

        <p className="text-zinc-500 mt-3">
          Manage the entire Opportunity OS platform from one dashboard.
        </p>

        <div className="mt-5">

  <p className="text-4xl font-bold text-white">
    {currentTime.toLocaleTimeString()}
  </p>

  <p className="text-zinc-500 mt-1">
    {currentTime.toLocaleDateString()}
  </p>

</div>

      </div>
    </div>

    <div className="max-w-7xl mx-auto p-10">

      {/* Statistics */}

      <div className="grid grid-cols-4 gap-6">

        <motion.div
  initial={{ opacity: 0, y: 40 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.45 }}
  whileHover={{
    y: -8,
    scale: 1.02,
    borderColor: "rgb(59 130 246)",
    boxShadow: "0 20px 60px rgba(37,99,235,.35)",
  }}
  className="
  relative
  overflow-hidden
  rounded-[30px]
  border
  border-white/10
  bg-gradient-to-br
  from-zinc-900
  to-zinc-950
  p-8"
>

  <div className="absolute top-0 right-0 h-28 w-28 rounded-full bg-blue-500/10 blur-3xl" />

  <p className="text-zinc-500 uppercase tracking-[0.25em] text-xs">
    Total Users
  </p>

  <h2 className="text-6xl font-black mt-5">
    {stats.users}
  </h2>

  <p className="mt-5 text-blue-400 font-medium">
    Registered Accounts
  </p>

</motion.div>

        <div className="rounded-3xl bg-zinc-900 border border-white/10 p-7">

          <p className="text-zinc-500 text-sm">
            Services
          </p>

          <h2 className="text-5xl font-bold mt-3">
            {stats.services}
          </h2>

        </div>

        <div className="rounded-3xl bg-zinc-900 border border-white/10 p-7">

          <p className="text-zinc-500 text-sm">
            Orders
          </p>

          <h2 className="text-5xl font-bold mt-3">
            {stats.orders}
          </h2>

        </div>

        <div className="rounded-3xl bg-zinc-900 border border-white/10 p-7">

          <p className="text-zinc-500 text-sm">
            Reports
          </p>

          <h2 className="text-5xl font-bold mt-3">
            {stats.reports}
          </h2>

        </div>

      </div>

      {/* Quick Actions */}

      <div className="grid grid-cols-2 gap-6 mt-10">

        <button
  onClick={() => router.push("/admin/users")}
  className="rounded-3xl bg-blue-600 hover:bg-blue-500 transition p-8 text-left"
>
  <h2 className="text-2xl font-bold">
    👥 Manage Users
  </h2>

  <p className="mt-3 text-blue-100">
    View, search, suspend and promote users.
  </p>
</button>

        <button
  onClick={() => router.push("/admin/orders")}
  className="rounded-3xl bg-emerald-600 hover:bg-emerald-500 transition p-8 text-left"
>
          <h2 className="text-2xl font-bold">
            📦 Manage Orders
          </h2>

          <p className="mt-3 text-emerald-100">
            Review orders, disputes and deliveries.
          </p>
        </button>

        <button
  onClick={() => router.push("/admin/services")}
  className="rounded-3xl bg-orange-600 hover:bg-orange-500 transition p-8 text-left"
>
          <h2 className="text-2xl font-bold">
            🛍 Marketplace
          </h2>

          <p className="mt-3 text-orange-100">
            Review and moderate services.
          </p>
        </button>

       <button
  onClick={() => router.push("/admin/reports")}
  className="rounded-3xl bg-red-600 hover:bg-red-500 transition p-8 text-left"
>
          <h2 className="text-2xl font-bold">
            🚨 Reports
          </h2>

          <p className="mt-3 text-red-100">
            Review reports submitted by users.
          </p>
        </button>

      </div>

    </div>

  </div>
); 
}