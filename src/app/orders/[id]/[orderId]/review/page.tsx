'use client';

import { useState } from "react";
import { Star } from "lucide-react";

import { useParams, useRouter } from "next/navigation";

import {
  doc,
  getDoc,
  addDoc,
  collection,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

export default function ReviewPage() {

    const { orderId } = useParams();

const router = useRouter();

const { user } = useAuth();

const [loading, setLoading] = useState(false);

    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [comment, setComment] = useState("");


    const submitReview = async () => {
  if (!user) return;

  if (rating === 0) {
    alert("Please select a rating.");
    return;
  }

  setLoading(true);

  try {
    // Load the order
    const orderSnap = await getDoc(
      doc(db, "orders", orderId as string)
    );

    if (!orderSnap.exists()) {
      alert("Order not found.");
      return;
    }

    const order = orderSnap.data();

    if (order.buyerId !== user.uid) {
  alert("You cannot review someone else's order.");
  return;
}

    // Prevent duplicate reviews
    if (order.reviewed) {
      alert("You already reviewed this order.");
      return;
    }

    if (order.status !== "Completed") {
  alert("Only completed orders can be reviewed.");
  return;
}



    // Create review
    await addDoc(collection(db, "reviews"), {
      orderId,

      buyerId: user.uid,

      sellerId: order.sellerId,

      serviceId: order.serviceId,

      rating,

      comment,

      createdAt: serverTimestamp(),

      verified: true,
    });

    // Mark order as reviewed
    await updateDoc(
      doc(db, "orders", orderId as string),
      {
        reviewed: true,
      }
    );

    alert("Review submitted!");

    router.push(`/seller/${order.sellerId}`);

  } catch (err) {
    console.error(err);

    alert("Failed to submit review.");
  }

  setLoading(false);
};

    return (

        <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-8">

            <div className="w-full max-w-2xl bg-zinc-900 rounded-3xl p-10">

                <h1 className="text-4xl font-bold text-white mb-2">
                    Leave a Review
                </h1>

                <p className="text-zinc-400 mb-10">
                    Share your experience working with this freelancer.
                </p>

                <div className="flex gap-2 mb-8">

                    {[1,2,3,4,5].map((star)=>(

                        <button
                            key={star}
                            onClick={()=>setRating(star)}
                            onMouseEnter={()=>setHover(star)}
                            onMouseLeave={()=>setHover(0)}
                        >

                            <Star
                                size={42}
                                className={`transition ${
                                    star <= (hover || rating)
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-zinc-600"
                                }`}
                            />

                        </button>

                    ))}

                </div>

                <textarea
                    value={comment}
                    onChange={(e)=>setComment(e.target.value)}
                    placeholder="Tell future buyers about your experience..."
                    className="w-full h-44 rounded-2xl bg-zinc-800 border border-zinc-700 p-5 text-white resize-none outline-none focus:border-blue-500"
                />

                <button
onClick={submitReview}
disabled={loading}
className="mt-8 w-full rounded-2xl bg-blue-600 hover:bg-blue-500 py-4 font-semibold text-lg transition disabled:opacity-50"
>
{loading ? "Submitting..." : "Submit Review"}
</button>

            </div>

        </div>

    );

}