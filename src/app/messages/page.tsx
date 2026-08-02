'use client';

import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
} from "firebase/firestore";

import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

function timeAgo(timestamp: any) {
  if (!timestamp?.toDate) return "";

  const date = timestamp.toDate();

  const seconds = Math.floor(
    (Date.now() - date.getTime()) / 1000
  );

  if (seconds < 60) return "Just now";

  if (seconds < 3600)
    return `${Math.floor(seconds / 60)} min ago`;

  if (seconds < 86400)
    return `${Math.floor(seconds / 3600)} hr ago`;

  if (seconds < 172800)
    return "Yesterday";

  return `${Math.floor(seconds / 86400)} days ago`;
}

export default function MessagesPage() {

const { user } = useAuth();

const [conversations, setConversations] = useState<any[]>([]);

useEffect(() => {

const loadChats = async () => {

if (!user) return;

const q = query(
  collection(db, "conversations"),
  where("members", "array-contains", user.uid),
  orderBy("lastMessageAt", "desc")
);

const snap = await getDocs(q);

setConversations(

snap.docs.map(doc => ({
id: doc.id,
...doc.data(),
}))

);

};

loadChats();

}, [user]);

return (

<motion.div
initial={{opacity:0,y:20}}
animate={{opacity:1,y:0}}
transition={{duration:.45}}
className="min-h-screen bg-zinc-950 text-white p-10"



>

  <div className="mb-10">

  <motion.button
    onClick={() => window.history.back()}
    whileHover={{
      scale: 1.03,
      x: -3,
    }}
    whileTap={{
      scale: 0.97,
    }}
    className="
      flex
      items-center
      gap-3
      rounded-2xl
      border
      border-[#2A3A34]
      bg-[#111]
      px-6
      py-3
      hover:border-[#C7AD74]
      hover:bg-[#1B2A24]
      transition-all
      duration-300
    "
  >
    <ArrowLeft size={18} />
    <span className="uppercase tracking-[0.2em] text-xs text-[#C7AD74]">
      Back
    </span>
  </motion.button>

</div>

<section className="mb-24">

<p className="uppercase tracking-[0.35em] text-[11px] text-[#9C8248] font-mono">
COMMUNICATION CENTER
</p>

<div className="mt-10 flex justify-between items-start">

<div className="max-w-3xl">

<h1 className="font-serif text-[60px] leading-[0.95] text-[#F5F3EC]">
Messages
</h1>

<p className="mt-8 text-[17px] leading-9 text-zinc-400 max-w-2xl">
Manage conversations with buyers, sellers and clients across Vealith Hub.
Every discussion, order update and collaboration lives here.
</p>

</div>

<div className="w-[340px]">

<input
type="text"
placeholder="Search conversations..."
className="
w-full
border
border-[#2A3A34]
bg-[#111]
px-6
py-5
text-zinc-300
placeholder:text-zinc-600
outline-none
focus:border-[#C7AD74]
transition
"
/>

</div>

</div>

</section>

<section className="grid grid-cols-4 gap-10 mb-24">

<div className="border border-[#2A3A34] p-6">
<p className="uppercase text-[11px] tracking-[0.25em] text-zinc-500">
Conversations
</p>
<h2 className="mt-5 font-serif text-5xl text-[#F5F3EC]">
{conversations.length}
</h2>
</div>

<div className="border border-[#2A3A34] p-6">
<p className="uppercase text-[11px] tracking-[0.25em] text-zinc-500">
Unread
</p>
<h2 className="mt-5 font-serif text-5xl text-[#C7AD74]">
{
conversations.reduce(
(total, chat)=>
total+(chat.unread?.[user?.uid || ""]||0),
0
)
}
</h2>
</div>

<div className="border border-[#2A3A34] p-6">
<p className="uppercase text-[11px] tracking-[0.25em] text-zinc-500">
Active
</p>
<h2 className="mt-5 font-serif text-5xl text-[#F5F3EC]">
{
conversations.filter(
c=>c.status!=="Completed"
).length
}
</h2>
</div>

<div className="border border-[#2A3A34] p-6">
<p className="uppercase text-[11px] tracking-[0.25em] text-zinc-500">
Completed
</p>
<h2 className="mt-5 font-serif text-5xl text-[#F5F3EC]">
{
conversations.filter(
c=>c.status==="Completed"
).length
}
</h2>
</div>

</section>

<div className="space-y-4">

  {conversations.length === 0 && (

<div className="bg-zinc-900 border border-white/10 rounded-3xl p-12 text-center">

    <div className="text-5xl mb-5">
        💬
    </div>

    <h2 className="text-xl font-bold">
        No conversations yet
    </h2>

    <p className="text-zinc-500 mt-3">
        Once someone contacts you or you contact a seller, your chats will appear here.
    </p>

</div>

)}

{conversations.map((chat) => {

const otherPerson =
  chat.sellerId === user?.uid
    ? chat.buyerName
    : chat.sellerName;

const unread =
  chat.unread?.[user?.uid || ""] || 0;

return (

<Link
key={chat.id}
href={`/messages/${chat.id}`}
>

<motion.div
whileHover={{
  y: -3,
  borderColor: "rgba(59,130,246,.45)",
}}
transition={{ duration: .2 }}
className="
group
border
border-[#2A3A34]
bg-[#111]
p-8
transition-all
duration-300
hover:bg-[#1B2A24]
hover:border-[#C7AD74]
cursor-pointer
"
>



<div className="flex items-center gap-5">

<img
src={chat.serviceImage || "/placeholder.png"}
className="
w-16
h-16
object-cover
border
border-[#2A3A34]
"
/>

<div className="flex-1 min-w-0">

<div className="flex items-start justify-between">

<div className="min-w-0">

<h2 className="font-serif text-[28px] font-light text-[#F5F3EC]">
{otherPerson}
</h2>

<p className="uppercase tracking-[0.22em] text-[11px] text-[#9C8248]">
{chat.serviceTitle}
</p>

</div>

<div className="text-right ml-6">

<p className="text-[#C7AD74] uppercase text-[10px]">
{timeAgo(chat.lastMessageAt)}
</p>

<span
className="
border
border-[#9C8248]
px-3
py-1.5
uppercase
tracking-[0.16em]
text-[11px]
text-[#C7AD74]
"
>
{chat.status}
</span>

</div>

</div>

<div className="mt-4 flex items-center justify-between">

<div className="min-w-0">

<p className="text-[15px] leading-7 text-zinc-400">
{chat.lastMessage || "No messages yet"}
</p>

<p className="mt-4 uppercase tracking-[0.2em] text-[11px] text-zinc-600">
${chat.price} • {chat.selectedPackage}
</p>

</div>

{unread > 0 && (

<div
className="
ml-8
flex
h-8
w-8
items-center
justify-center
rounded-full
bg-[#C7AD74]
text-black
text-sm font-semibold
"
>
{unread}
</div>

)}

</div>

</div>

</div>

</motion.div>

</Link>

);

})}

</div>

</motion.div>

);

}