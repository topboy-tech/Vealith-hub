'use client';

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { uploadFile } from "@/lib/uploadFiles";
import ReportModal from "@/components/ReportModal";
import { reportUser } from "@/lib/reportUser";


import {
  doc,
  getDoc,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

import ChatMessage from "@/components/ChatMessage";
import { motion } from "framer-motion";

type Message = {
  id: string;

  senderId: string;

  text: string;

  attachmentUrl?: string;

  attachmentName?: string;

  attachmentType?: string;

  createdAt?: any;
};

type Conversation = {
  id: string;

  members: string[];

  orderId: string;

  serviceId: string;

  serviceTitle: string;

  serviceImage: string;

  sellerId: string;

  buyerId: string;

  sellerName: string;

  buyerName: string;

  selectedPackage: string;

  price: string;

  status: string;
};

type Order = {
  id: string;

  serviceTitle: string;

  status:
    | "Pending"
    | "Accepted"
    | "In Progress"
    | "Delivered"
    | "Revision Requested"
    | "Completed"
    | "Cancelled";

  selectedPackage: string;

serviceImage?: string;

buyerId: string;

sellerId: string;

  price: string;

  deliveryTime: string;
};

export default function ChatPage() {
  const { id } = useParams();
  const router = useRouter();

  const { user } = useAuth();

  const [conversation, setConversation] =
    useState<Conversation | null>(null);
    const [showReportModal, setShowReportModal] = useState(false);

    const [order, setOrder] =
useState<Order | null>(null);

  const [messages, setMessages] =
    useState<Message[]>([]);

  const [text, setText] =
    useState("");

    const [attachment, setAttachment] =
  useState<File | null>(null);

const [uploading, setUploading] =
  useState(false);

  const [showOrderDetails, setShowOrderDetails] =
  useState(false);

  const bottomRef =
    useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadConversation = async () => {
      const snap = await getDoc(
        doc(db, "conversations", id as string)
      );

      if (snap.exists()) {

  const conversationData = {
    id: snap.id,
    ...(snap.data() as Omit<Conversation, "id">),
  };

  setConversation(conversationData);

  if (conversationData.orderId) {

    const orderSnap = await getDoc(
      doc(db, "orders", conversationData.orderId)
    );

    if (orderSnap.exists()) {

      setOrder({
        id: orderSnap.id,
        ...(orderSnap.data() as Omit<Order, "id">),
      });

    }

  }

}
    };

    loadConversation();
  }, [id]);

  useEffect(() => {
    const q = query(
      collection(
        db,
        "conversations",
        id as string,
        "messages"
      ),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<Message, "id">),
        }));

        

        setMessages(data);

        setTimeout(() => {
          bottomRef.current?.scrollIntoView({
            behavior: "smooth",
          });
        }, 100);
      }
    );

    return unsubscribe;
  }, [id]);

 const sendMessage = async () => {
  if (!user) return;

  if (!text.trim() && !attachment) return;

  setUploading(true);

  try {
    let attachmentUrl = "";
    let attachmentName = "";
    let attachmentType = "";

    if (attachment) {
      const uploaded = await uploadFile(attachment);

      attachmentUrl = uploaded.url;
      attachmentName = uploaded.fileName;
      attachmentType = attachment.type;
    }

    await addDoc(
      collection(
        db,
        "conversations",
        id as string,
        "messages"
      ),
      {
        senderId: user.uid,

        text,

        attachmentUrl,

        attachmentName,

        attachmentType,

        createdAt: serverTimestamp(),
      }
    );

    await updateDoc(
  doc(db, "conversations", id as string),
  {
    lastMessage:
      text ||
      (attachment
        ? `📎 ${attachment.name}`
        : ""),

    lastMessageAt: serverTimestamp(),
  }
);

    setText("");
    setAttachment(null);

  } catch (err) {
    console.error(err);
    alert("Failed to send message.");
  }

  setUploading(false);
};

  return (
    <div className="h-screen bg-zinc-950 text-white flex flex-col overflow-hidden">

    <div className="sticky top-0 z-40 bg-[#0A0A0A]/95 backdrop-blur-xl border-b border-[#2A3A34]">

 <div className="max-w-7xl mx-auto px-8 py-3">

    {/* Back Button */}

    <button
      onClick={() => router.back()}
      className="
      flex
      items-center
      gap-3
      border
      border-[#2A3A34]
      px-5
      py-2
      text-sm
      tracking-[0.25em]
      uppercase
      text-zinc-400
      hover:border-[#C7AD74]
      hover:text-[#F5F3EC]
      transition
      "
    >
      ← Back
    </button>

    <div className="mt-3 flex items-center justify-between">

      <div className="max-w-3xl">

        <p className="uppercase tracking-[0.4em] text-[11px] text-[#9C8248] font-mono">

          Business Conversation

        </p>

        <h1 className="mt-1 font-serif text-3xl font-light text-[#F5F3EC]">

          Secure Workspace

        </h1>

        <p className="mt-2 max-w-xl text-xs leading-6 text-zinc-500">

          Everything related to this order lives here.
          Messages, revisions, files and delivery are securely stored
          in one conversation.

        </p>

      </div>

     <div className="flex items-center gap-4">

        <button
          onClick={() => setShowReportModal(true)}
          className="
          border
          border-[#7A2E2E]
          px-5
          py-2
          uppercase
          tracking-[0.25em]
          text-[11px]
          text-red-400
          hover:bg-red-500
          hover:text-white
          transition
          "
        >
          Report User
        </button>

        <div className="flex gap-4">

         <div className="border border-[#2A3A34] px-4 py-2">

            <p className="uppercase text-[10px] tracking-[0.25em] text-zinc-600">

              Encryption

            </p>

            <p className="mt-2 text-[#F5F3EC]">

              Active

            </p>

          </div>

          <div className="border border-[#2A3A34] px-5 py-3">

            <p className="uppercase text-[10px] tracking-[0.25em] text-zinc-600">

              Status

            </p>

            <p className="mt-2 text-[#C7AD74]">

              Live

            </p>

          </div>

        </div>

      </div>

    </div>

  </div>

</div>

    {/* closes sticky header */}

  <div className="flex-1 min-h-0 grid grid-cols-[230px_minmax(0,1fr)] overflow-hidden">

    {/* LEFT PANEL */}

    <aside className="border-r border-[#2A3A34] bg-[#0D0D0D] overflow-y-auto">

       

<div className="sticky top-0 p-6">

<p className="uppercase tracking-[0.35em] text-[10px] text-[#9C8248]">
Order Overview
</p>

<h2 className="mt-4 font-serif text-3xl text-[#F5F3EC]">
Current Project
</h2>

{conversation && (
<>
<img
src={conversation.serviceImage || "/placeholder.png"}
className="w-full h-52 object-cover mt-6 border border-[#2A3A34]"
/>

<div className="space-y-6 mt-8">

<div className="space-y-5 mt-6">

  <div>
    <p className="uppercase text-[10px] tracking-[0.25em] text-zinc-600">
      Service
    </p>

    <p className="mt-2 text-[#F5F3EC] text-sm leading-6">
      {conversation.serviceTitle}
    </p>
  </div>

  <div className="grid grid-cols-2 gap-4">

    <div>
      <p className="uppercase text-[10px] tracking-[0.25em] text-zinc-600">
        Package
      </p>

      <p className="mt-2 text-white text-sm">
        {conversation.selectedPackage}
      </p>
    </div>

    <div>
      <p className="uppercase text-[10px] tracking-[0.25em] text-zinc-600">
        Price
      </p>

      <p className="mt-2 text-[#C7AD74] font-semibold text-lg">
        ${conversation.price}
      </p>
    </div>

  </div>

  <div>
    <p className="uppercase text-[10px] tracking-[0.25em] text-zinc-600">
      Status
    </p>

    <span
      className={`inline-flex mt-2 px-3 py-1 rounded-full text-[11px] uppercase tracking-[0.18em]
      ${
        conversation.status === "Completed"
          ? "bg-emerald-500/20 text-emerald-400"
          : conversation.status === "Pending"
          ? "bg-yellow-500/20 text-yellow-300"
          : conversation.status === "Cancelled"
          ? "bg-red-500/20 text-red-300"
          : "bg-blue-500/20 text-blue-300"
      }`}
    >
      {conversation.status}
    </span>
  </div>

  <div>
    <p className="uppercase text-[10px] tracking-[0.25em] text-zinc-600">
      Seller
    </p>

    <p className="mt-2 text-sm text-white">
      {conversation.sellerName}
    </p>
  </div>

  <div>
    <p className="uppercase text-[10px] tracking-[0.25em] text-zinc-600">
      Buyer
    </p>

    <p className="mt-2 text-sm text-white">
      {conversation.buyerName}
    </p>
  </div>

  {order && (
    <>
      <div>
        <p className="uppercase text-[10px] tracking-[0.25em] text-zinc-600">
          Delivery
        </p>

        <p className="mt-2 text-sm text-white">
          {order.deliveryTime}
        </p>
      </div>

      <button
        onClick={() => router.push(`/orders/${order.id}`)}
        className="
        w-full
        mt-2
        py-3
        border
        border-[#C7AD74]
        uppercase
        tracking-[0.22em]
        text-[11px]
        text-[#C7AD74]
        hover:bg-[#C7AD74]
        hover:text-black
        transition
        "
      >
        View Full Order
      </button>
    </>
  )}

</div>

</div>
</>
)}

</div>



    </aside>

    {/* RIGHT SIDE */}

    <section className="flex flex-col min-h-0">

        {/* Messages */}

        <div className="flex-1 overflow-y-auto">

            <div className="max-w-7xl mx-auto px-16 py-16 space-y-8">

                {messages.map((message)=>(

                    <ChatMessage
                        key={message.id}
                        mine={message.senderId===user?.uid}
                        senderId={message.senderId}
                        type={(message as any).type}
                        event={(message as any).event}
                        text={message.text}
                        createdAt={message.createdAt}
                        attachmentUrl={message.attachmentUrl}
                        attachmentName={message.attachmentName}
                        attachmentType={message.attachmentType}
                    />

                ))}

                <div ref={bottomRef}/>

            </div>

        </div>

        {/* Composer */}

        <div className="border-t border-[#2A3A34] bg-[#0A0A0A] px-10 py-7">

            <div
className="
max-w-6xl
mx-auto
rounded-2xl
border
border-white/10
bg-[#111111]
shadow-[0_20px_60px_rgba(0,0,0,.45)]
px-6
py-5
flex
items-center
gap-6
"
>

<label
  className="bg-zinc-900 hover:bg-zinc-800 rounded-2xl px-5 flex items-center justify-center cursor-pointer transition"
>

  📎

  <input
    type="file"
    hidden
    onChange={(e) =>
      setAttachment(
        e.target.files?.[0] || null
      )
    }
  />

</label>

{attachment && (

<div className="px-4 py-2 bg-zinc-800 rounded-xl">

📄 {attachment.name}



</div>

)}



        <input
          value={text}
          onChange={(e) =>
            setText(e.target.value)
          }
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              sendMessage();
            }
          }}
          placeholder="Type a message..."
          className="
flex-1
bg-transparent
text-[#F5F3EC]
placeholder:text-zinc-600
outline-none
text-base
"
        />

        <button
          onClick={sendMessage}
          className="
border
border-[#9C8248]
px-8
py-3
uppercase
tracking-[0.25em]
text-[11px]
text-[#C7AD74]
hover:bg-[#C7AD74]
hover:text-black
transition
"
        >
          Send
               </button>

      </div> 

        </div>

    </section>

</div>

  <ReportModal
    open={showReportModal}
    onClose={() => setShowReportModal(false)}
    onSubmit={async (reason, description) => {
      if (!conversation || !user) return;

      await reportUser({
        reporterId: user.uid,
        reportedUserId:
          conversation.sellerId === user.uid
            ? conversation.buyerId
            : conversation.sellerId,
        conversationId: conversation.id,
        orderId: conversation.orderId,
        serviceId: conversation.serviceId,
        reason,
        description,
      });

      alert("✅ Report submitted successfully.");
    }}
  />

</div> 

);
}