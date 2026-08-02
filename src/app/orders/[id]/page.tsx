'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { sendNotification } from "@/lib/sendNotification";

import {

doc,
getDoc,
getDocs,
updateDoc,
setDoc,
addDoc,
collection,
serverTimestamp

} from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { uploadFile } from "@/lib/uploadFiles";

import { db } from '@/lib/firebase';
import { motion } from 'framer-motion';
import Toast from "@/components/Toast";

type Order = {
id:string;

serviceId:string;
serviceTitle:string;

buyerId:string;
sellerId:string;

package:"basic"|"standard"|"premium";

price:string;
deliveryTime:string;
reviewed?: boolean;
conversationId?: string;

status:
|"Pending"
|"Accepted"
|"In Progress"
|"Delivered"
|"Revision Requested"
|"Completed"
|"Cancelled";

 delivery?: {
    fileUrl: string;
    fileName: string;
    message: string;
    deliveredAt?: any;
 };

createdAt?:any;
};

export default function OrderPage(){

const { id } = useParams();
const router = useRouter();

const [order,setOrder]=useState<Order|null>(null);

const [loading,setLoading]=useState(true);
  
const { user } = useAuth();



const [deliveryFile, setDeliveryFile] =
  useState<File | null>(null);

const [deliveryMessage, setDeliveryMessage] =
  useState("");
const [buyerRequirements, setBuyerRequirements] = useState({
  requirements: "",
  website: "",
  deadline: "",
  extraNotes: "",
});
  const [timeline, setTimeline] = useState<any[]>([]);
  const [rating, setRating] = useState(5);

const [reviewComment, setReviewComment] =
useState("");

const [toast, setToast] = useState({
  show: false,
  message: "",
  type: "success" as "success" | "error" | "info",
});

const showToast = (
  message: string,
  type: "success" | "error" | "info" = "success"
) => {
  setToast({
    show: true,
    message,
    type,
  });

  setTimeout(() => {
    setToast(prev => ({
      ...prev,
      show: false,
    }));
  }, 3000);
};

useEffect(()=>{

const loadOrder=async()=>{

const snap=await getDoc(
doc(db,"orders",id as string)
);

if (snap.exists()) {

  const orderData = {
    id: snap.id,
    ...(snap.data() as Omit<Order, "id">),
  };

  setOrder(orderData);

 setBuyerRequirements(
(orderData as any).buyerRequirements || {
  requirements: "",
  website: "",
  deadline: "",
  extraNotes: "",
}
);

  if (orderData.conversationId) {

    const timelineSnap = await getDocs(
      collection(
        db,
        "conversations",
        orderData.conversationId,
        "timeline"
      )
    );

    setTimeline(
      timelineSnap.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }))
    );

  }

}

setLoading(false);

};



loadOrder();

}, [id]);

const updateStatus = async (
  status: Order["status"]
) => {
  if (!order) return;

  await updateDoc(
    doc(db, "orders", order.id),
    {
      status,
    }
  );
  
  

  if (status === "Accepted") {
  await sendNotification({
  userId: order.buyerId,
  title: "Order Accepted",
  message: `${order.serviceTitle} has been accepted.`,
  link: `/orders/${order.id}`,
});
}

if (status === "In Progress") {
  await sendNotification({
  userId: order.buyerId,
  title: "Seller Started Working",
  message: `${order.serviceTitle} is now in progress.`,
  link: `/orders/${order.id}`,
});
}

if (status === "Revision Requested") {
  await sendNotification({
  userId: order.sellerId,
  title: "Revision Requested",
  message: "The buyer requested revisions.",
  link: `/orders/${order.id}`,
});
}

if (status === "Completed") {
 await sendNotification({
  userId: order.sellerId,
  title: "Order Completed",
  message: `${order.serviceTitle} has been completed.`,
  link: `/orders/${order.id}`,
});
}



  if (order.conversationId) {
    await addDoc(
      collection(
        db,
        "conversations",
        order.conversationId,
        "timeline"
      ),
      {
        type: status
          .toUpperCase()
          .replace(/\s/g, "_"),

        createdAt: serverTimestamp(),
      }
    );
  }

  setOrder({
    ...order,
    status,
  });
};



const deliverOrder = async () => {
  if (!order || !deliveryFile) return;

  try {
    const uploaded = await uploadFile(deliveryFile);

    await updateDoc(doc(db, "orders", order.id), {
      status: "Delivered",

      delivery: {
        fileUrl: uploaded.url,
        fileName: uploaded.fileName,
        message: deliveryMessage,
        deliveredAt: serverTimestamp(),
      },
    });

   await sendNotification({
  userId: order.buyerId,
  title: "Files Delivered",
  message: `Your files for ${order.serviceTitle} are ready.`,
  link: `/orders/${order.id}`,
});



    if (order.conversationId) {

  await addDoc(

    collection(
      db,
      "conversations",
      order.conversationId,
      "timeline"
    ),

    {

      type: "FILES_DELIVERED",

      fileName: uploaded.fileName,

      message: deliveryMessage,

      createdAt: serverTimestamp(),

    }

  );

}

    setOrder({
      ...order,
      status: "Delivered",
      delivery: {
        fileUrl: uploaded.url,
        fileName: uploaded.fileName,
        message: deliveryMessage,
      },
    });

    setDeliveryFile(null);
    setDeliveryMessage("");

    showToast(
  "Order delivered successfully.",
  "success"
);
  } catch (err) {
    console.error(err);
    showToast(
  "Delivery failed.",
  "error"
);
  }
};

const submitReview = async () => {

if (!order || !user) return;

try {

await addDoc(collection(db,"reviews"),{

orderId: order.id,

serviceId: order.serviceId,

sellerId: order.sellerId,

buyerId: user.uid,

buyerName: user.displayName || user.email,

rating,

comment: reviewComment,

verified: true,

createdAt: serverTimestamp(),

});

await sendNotification({
  userId: order.sellerId,
  title: "New Review",
  message: `${user.displayName || user.email} left you a review.`,
  link: `/orders/${order.id}`,
});

if (order.conversationId) {

  await addDoc(

    collection(
      db,
      "conversations",
      order.conversationId,
      "timeline"
    ),

    {

      type: "REVIEW_LEFT",

      rating,

      comment: reviewComment,

      createdAt: serverTimestamp(),

    }

  );

}

await updateDoc(doc(db,"orders",order.id),{

reviewed:true,

});

setOrder({

...order,

reviewed:true,

});

showToast(
  "Review submitted successfully.",
  "success"
);

}
catch(err){

console.error(err);

showToast(
  "Failed to submit review.",
  "error"
);

}

};





if(loading){

return(

<div className="min-h-screen bg-black text-white flex items-center justify-center">

Loading...

</div>

);

}

if(!order){

return(

<div className="min-h-screen bg-black text-white flex items-center justify-center">

Order not found.

</div>

);

}

const isBuyer = user?.uid === order.buyerId;
const isSeller = user?.uid === order.sellerId;

if (!isBuyer && !isSeller) {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      You are not authorized to view this order.
    </div>
  );
}

return(

<div className="min-h-screen bg-zinc-950 text-white">

<Toast
  show={toast.show}
  message={toast.message}
  type={toast.type}
/>

  <div className="sticky top-0 z-40 bg-zinc-950 border-b border-zinc-800">
  <div className="max-w-7xl mx-auto px-8 py-5">

    <div className="flex items-center gap-5">

      <motion.button
  onClick={() => {
  if (isBuyer) {
    router.push("/orders");
  } else {
    router.push("/seller/orders");
  }
}}
  whileHover={{
    scale: 1.05,
    x: -4,
    boxShadow: "0 0 25px rgba(59,130,246,0.35)",
  }}
  whileTap={{
    scale: 0.94,
  }}
  transition={{
    type: "spring",
    stiffness: 400,
    damping: 20,
  }}
  className="group flex items-center gap-3 px-5 py-3 rounded-2xl
             bg-zinc-900/90 border border-white/10
             hover:border-blue-500/40
             backdrop-blur-md transition-all duration-300"
>
  <motion.span
    animate={{ x: [0, -3, 0] }}
    transition={{
      duration: 1.8,
      repeat: Infinity,
      ease: "easeInOut",
    }}
    className="text-lg"
  >
    ←
  </motion.span>

  <span className="font-medium tracking-wide">
    Back
  </span>
</motion.button>

      <div>
        <h1 className="text-3xl font-bold">
          Order Details
        </h1>

        <p className="text-zinc-500">
          Manage your order, delivery and communication
        </p>
      </div>

      <div className="mt-6 bg-zinc-800 rounded-2xl p-4">

<p className="text-zinc-500 text-sm">

Order ID

</p>

<p className="font-mono text-blue-400">

{order.id}

</p>

</div>

    </div>

  </div>
</div>

<div className="max-w-7xl mx-auto p-10">

<div className="bg-zinc-900 rounded-3xl p-8 space-y-6">

<div>

<p className="text-zinc-500">
Service
</p>

<h2 className="text-3xl font-bold">
{order.serviceTitle}
</h2>

</div>

<div className="grid grid-cols-2 gap-6">

<div>

<p className="text-zinc-500">
Package
</p>

<p className="text-xl">
{order.package}
</p>

</div>

<div>

<p className="text-zinc-500">
Price
</p>

<p className="text-emerald-400 text-xl">
${order.price}
</p>

</div>

<div>

<p className="text-zinc-500">
Delivery Time
</p>

<p>
{order.deliveryTime}
</p>

</div>

<div>

<p className="text-zinc-500">
Status
</p>

<div className="mt-3 flex items-center gap-2">

{[
"Pending",
"Accepted",
"In Progress",
"Delivered",
"Completed",
].map((step, index) => {

const current =
[
"Pending",
"Accepted",
"In Progress",
"Delivered",
"Completed",
].indexOf(order.status);

const active =
index <= current;

return (

<div
key={step}
className="flex items-center"
>

<div
className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
${
active
? "bg-blue-600 text-white"
: "bg-zinc-700 text-zinc-400"
}`}
>
{index + 1}
</div>

{index !== 4 && (
<div
className={`w-10 h-1
${
active
? "bg-blue-600"
: "bg-zinc-700"
}`}
/>
)}

</div>

);

})}

</div>

<p className="mt-4 text-blue-400 font-semibold">
{order.status}
</p>

</div>

</div>

</div>

<hr className="border-zinc-700" />

<button
  onClick={() => {
    if (!order.conversationId) {
      showToast(
  "Conversation not found.",
  "error"
);
      return;
    }

    router.push(`/messages/${order.conversationId}`);
  }}
  className="w-full bg-blue-600 hover:bg-blue-500 rounded-2xl py-4 text-lg font-semibold transition"
>
💬 Open Conversation


</button>

{isBuyer && (

<div className="mt-8 bg-zinc-900 rounded-3xl p-8">

<h2 className="text-2xl font-bold mb-6">
Order Status
</h2>

<div className="space-y-4">

<div className="flex justify-between">
<span className="text-zinc-500">Current Status</span>
<span className="font-semibold text-blue-400">
{order.status}
</span>
</div>

<div className="flex justify-between">
<span className="text-zinc-500">Package</span>
<span>{order.package}</span>
</div>

<div className="flex justify-between">
<span className="text-zinc-500">Delivery Time</span>
<span>{order.deliveryTime}</span>
</div>

<div className="flex justify-between">
<span className="text-zinc-500">Price</span>
<span className="text-emerald-400">
${order.price}
</span>
</div>

</div>

</div>

)}



{isSeller && (

<div className="mt-8 bg-zinc-900 rounded-3xl p-8">

<h2 className="text-2xl font-bold mb-6">
Seller Controls
</h2>

<div className="mb-8 bg-zinc-800 rounded-2xl p-5">

<h3 className="font-bold mb-3">

Buyer Requirements

</h3>

<p className="text-sm text-emerald-400 mb-5">
These requirements were submitted by the buyer before work began and cannot be edited.
</p>

<div className="space-y-4 text-zinc-300">

  <div>
    <p className="text-zinc-500 text-sm">
      Requirements
    </p>

    <p>
      {buyerRequirements.requirements ||
        "No requirements provided"}
    </p>
  </div>

  <div>
    <p className="text-zinc-500 text-sm">
      Website
    </p>

    <p>
      {buyerRequirements.website ||
        "Not provided"}
    </p>
  </div>

  <div>
    <p className="text-zinc-500 text-sm">
      Deadline
    </p>

    <p>
      {buyerRequirements.deadline ||
        "Not provided"}
    </p>
  </div>

  <div>
    <p className="text-zinc-500 text-sm">
      Extra Notes
    </p>

    <p>
      {buyerRequirements.extraNotes ||
        "None"}
    </p>
  </div>

</div>

</div>

<div className="flex flex-wrap gap-4">

{order.status === "Pending" && (

<button
onClick={() => updateStatus("Accepted")}
className="bg-green-600 px-6 py-3 rounded-xl"
>
Accept Order
</button>

)}

{order.status === "Accepted" && (

<button
onClick={() => updateStatus("In Progress")}
className="bg-blue-600 px-6 py-3 rounded-xl"
>
Start Work
</button>

)}

{order.status === "In Progress" && (

<div className="w-full mt-6 space-y-5">

<h3 className="text-xl font-bold">
Upload Finished Work
</h3>

<input
type="file"
onChange={(e) =>
setDeliveryFile(
e.target.files?.[0] || null
)
}
className="block w-full"
/>

<textarea
placeholder="Delivery message..."
value={deliveryMessage}
onChange={(e)=>
setDeliveryMessage(e.target.value)
}
className="w-full h-32 rounded-xl bg-zinc-800 border border-zinc-700 p-4"
/>

<button
disabled={!deliveryFile}
onClick={deliverOrder}
className={`px-8 py-3 rounded-xl
${
deliveryFile
? "bg-purple-600 hover:bg-purple-500"
: "bg-zinc-700 cursor-not-allowed"
}`}
>
Deliver Order
</button>



</div>

)}

</div>

</div>

)}

{isBuyer &&
(order.status === "Delivered" ||
order.status === "Completed") && (

<div className="mt-8 bg-zinc-900 rounded-3xl p-8">

<h2 className="text-2xl font-bold mb-6">
Your Delivery
</h2>



{order.delivery && (

<div className="mb-6 rounded-2xl bg-zinc-800 p-5">

<p className="text-sm text-zinc-400">
Delivered File
</p>

<p className="text-lg font-semibold mt-1">
{order.delivery.fileName}
</p>

<p className="mt-5 text-sm text-zinc-400">
Seller Message
</p>

<p className="mt-2 text-zinc-200">
{order.delivery.message}
</p>

</div>

)}

<a
href={order.delivery?.fileUrl}
target="_blank"
className="block w-full bg-green-600 hover:bg-green-500 rounded-2xl py-4 text-center font-semibold transition"
>
📥 Download Delivered Work
</a>

<button
onClick={() => updateStatus("Revision Requested")}
className="w-full mt-4 bg-yellow-600 hover:bg-yellow-500 rounded-2xl py-4 font-semibold transition"
>
🔄 Request Revision
</button>

<button
onClick={async () => {
  await updateStatus("Completed");
  window.location.href = `/orders/${order.id}/review`;
}}
className="w-full mt-4 bg-blue-600 hover:bg-blue-500 rounded-2xl py-4 font-semibold transition"
>
✅ Mark Order Completed
</button>

{order.status === "Completed" && !order.reviewed && (

<div className="mt-8 border-t border-zinc-700 pt-8">

<h3 className="text-2xl font-bold mb-6">
Leave a Verified Review
</h3>

<div className="flex gap-3 mb-6">

{[1,2,3,4,5].map((star)=>(

<button
key={star}
onClick={()=>setRating(star)}
className={`text-4xl transition ${
rating >= star
? "text-yellow-400"
: "text-zinc-600"
}`}
>

★

</button>

))}

</div>

<textarea
value={reviewComment}
onChange={(e)=>setReviewComment(e.target.value)}
placeholder="Tell future buyers about your experience..."
className="w-full h-40 rounded-2xl bg-zinc-800 border border-zinc-700 p-5 outline-none"
/>

<button
onClick={submitReview}
className="w-full mt-6 bg-green-600 hover:bg-green-500 rounded-2xl py-4 font-semibold transition"
>

⭐ Submit Verified Review

</button>

</div>



)}

{order.reviewed && (

<div className="mt-8 rounded-2xl bg-emerald-900/30 border border-emerald-500 p-6">

<p className="text-emerald-400 text-lg font-semibold">

✓ You've already reviewed this order.

</p>

</div>

)}

</div>

)}

{isSeller &&
order.status === "Revision Requested" && (

<div className="mt-8 bg-yellow-950 border border-yellow-600 rounded-3xl p-8">

<h2 className="text-2xl font-bold mb-4">
Revision Requested
</h2>

<p className="text-zinc-300 mb-6">
The buyer requested changes to the delivered work.
Upload the updated files when you're ready.
</p>

<button
onClick={() => updateStatus("In Progress")}
className="bg-blue-600 px-8 py-3 rounded-xl"
>
Continue Working
</button>

</div>

)}

{isSeller && (

<div className="mt-10 bg-zinc-900 rounded-3xl p-8">

<h2 className="text-2xl font-bold mb-6">

Order Timeline

</h2>

<div className="space-y-4">

{timeline.length===0 && (

<p className="text-zinc-500">

No activity yet.

</p>

)}

{timeline.map(item=>(

<div

key={item.id}

className="border-l-2 border-blue-500 pl-5 py-3"

>

<p className="font-semibold">

{item.type === "ACCEPTED" && "✅ Order Accepted"}

{item.type === "IN_PROGRESS" && "🛠 Work Started"}

{item.type === "FILES_DELIVERED" && "📦 Files Delivered"}

{item.type === "REVIEW_LEFT" && "⭐ Review Submitted"}

{item.type === "REVISION_REQUESTED" && "🔄 Revision Requested"}

{![
"ACCEPTED",
"IN_PROGRESS",
"FILES_DELIVERED",
"REVIEW_LEFT",
"REVISION_REQUESTED",
].includes(item.type) &&
item.type}

</p>

<p className="text-zinc-500 text-sm">

{item.createdAt?.seconds
? new Date(
item.createdAt.seconds*1000
).toLocaleString()
: ""}

</p>

</div>

))}

</div>

</div>

)}

</div>
</div>

);

}