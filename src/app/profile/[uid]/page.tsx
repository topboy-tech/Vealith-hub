'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { db } from '@/lib/firebase';
import Link from "next/link";
import { Star } from "lucide-react";
import { sendNotification } from "@/lib/sendNotification";

import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { limit } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { orderBy } from "firebase/firestore";
import { motion } from 'framer-motion';

export default function PublicProfile() {
const { uid } = useParams();
const { user } = useAuth();
const router = useRouter();

const [profile,setProfile]=useState<any>(null);
const [services,setServices]=useState<any[]>([]);
const [loading,setLoading]=useState(true);


const [reviews, setReviews] = useState<any[]>([]);
const [averageRating, setAverageRating] = useState(0);
const [trustScore, setTrustScore] = useState(0);
const [rating, setRating] = useState(0);
const [hoverRating, setHoverRating] = useState(0);
const [reviewText, setReviewText] = useState("");
const [submitting, setSubmitting] = useState(false);
const [replyingTo, setReplyingTo] = useState<string | null>(null);
const [replyText, setReplyText] = useState("");
const [hasReviewed, setHasReviewed] = useState(false);
useEffect(()=>{

loadProfile();

},[]);

async function loadProfile() {

  if (!uid) return;

  // Load profile
  const profileRef = doc(db, "users", uid as string);
  const profileSnap = await getDoc(profileRef);
 

  if (profileSnap.exists()) {
    setProfile(profileSnap.data());
  }

  // Load services
  const q = query(
    collection(db, "services"),
    where("userId", "==", uid)
  );

  const serviceSnap = await getDocs(q);

  setServices(
    serviceSnap.docs.map((serviceDoc) => ({
      id: serviceDoc.id,
      ...serviceDoc.data(),
    }))
  );

  // Load reviews
  const reviewQuery = query(
    collection(db, "reviews"),
    where("sellerId", "==", uid),
    orderBy("createdAt", "desc")
);

  const reviewSnap = await getDocs(reviewQuery);

  const reviewData = reviewSnap.docs.map((reviewDoc) => ({
    id: reviewDoc.id,
    ...reviewDoc.data(),
  }));

  setReviews(reviewData);

  if (reviewData.length > 0) {

    const total = reviewData.reduce(
      (sum: number, review: any) => sum + review.rating,
      0
    );

    setAverageRating(total / reviewData.length);

  }

  // Trust Score
  let score = 40;

  if (profileSnap.exists()) {

    const data = profileSnap.data();

    if (data.bio) score += 10;
    if (data.skills) score += 10;
    if (data.portfolio) score += 10;
    if (data.website) score += 10;
    if (reviewData.length >= 5) score += 10;
    if (serviceSnap.size >= 3) score += 10;
    if (data.photoURL) score += 10;

  }

  setTrustScore(Math.min(score, 100));

  setLoading(false);

}

async function submitReview() {
  if (!user) {
    alert("Please sign in.");
    return;
  }

  if (rating === 0) {
    alert("Please select a rating.");
    return;
  }

  if (!reviewText.trim()) {
    alert("Write a review first.");
    return;
  }

  setSubmitting(true);

 try {

  // Check if this user has already reviewed this seller
  const existingQuery = query(
    collection(db, "reviews"),
    where("sellerId", "==", uid),
    where("buyerId", "==", user.uid)
  );

  const existingReview = await getDocs(existingQuery);

  if (!existingReview.empty) {
    alert("You have already reviewed this freelancer.");
    setSubmitting(false);
    return;
  }

  // Create the review
 
  if (!existingReview.empty) {
  const reviewRef = doc(
    db,
    "reviews",
    existingReview.docs[0].id
  );

  await updateDoc(reviewRef, {
    rating,
    comment: reviewText,
    createdAt: serverTimestamp(),
  });

} else {

  await addDoc(collection(db, "reviews"), {

    sellerId: uid,

    buyerId: user.uid,

    buyerName: user.displayName || "Anonymous",

    buyerPhoto: user.photoURL || "",

    rating,

    comment: reviewText,

    createdAt: serverTimestamp(),

  });

}

    // Clear form
    setRating(0);
    setHoverRating(0);
    setReviewText("");

    // Reload reviews
    loadProfile();

  } catch (err) {
    console.error(err);
    alert("Failed to submit review.");
  }

  setSubmitting(false);
}

async function submitReply(reviewId: string) {

  if (!replyText.trim()) return;

  try {

   await updateDoc(doc(db, "reviews", reviewId), {
  sellerReply: replyText,
sellerReplyUpdatedAt: serverTimestamp(),
  sellerReplyAt: serverTimestamp(),

  sellerName: profile.displayName,
  sellerPhoto: profile.photoURL || "",
});

    setReplyText("");
    setReplyingTo(null);

    loadProfile();

  } catch (err) {

    console.error(err);

    alert("Failed to save reply.");

  }

}

async function startConversation() {

  if (!user) {

    alert("Please sign in first.");

    return;

  }

  if (user.uid === uid) {

    alert("You cannot message yourself.");

    return;

  }

  try {

    const existingQuery = query(

      collection(db, "conversations"),

      where("participants", "array-contains", user.uid),

      limit(20)

    );

    const snapshot = await getDocs(existingQuery);

    let conversationId = "";

    snapshot.forEach((docSnap) => {

      const data = docSnap.data();

      if (data.participants.includes(uid)) {

        conversationId = docSnap.id;

      }

    });

    if (!conversationId) {

      const newConversation = await addDoc(

        collection(db, "conversations"),

        {

          participants: [user.uid, uid],

          createdAt: serverTimestamp(),

          updatedAt: serverTimestamp(),

        }

      );

      conversationId = newConversation.id;

    }

    router.push(`/messages/${conversationId}`);

  } catch (err) {

    console.error(err);

    alert("Unable to start conversation.");

  }

}

if(loading){

return(

<div className="min-h-screen bg-zinc-950 flex items-center justify-center text-white">

Loading Seller...

</div>

)

}

if(!profile){

return(

<div className="min-h-screen bg-zinc-950 flex items-center justify-center text-red-400">

Seller not found.

</div>

)

}

return(

<div className="min-h-screen bg-zinc-950 text-white">

<div className="relative h-[340px] rounded-b-[40px] overflow-hidden">

    <img
        src={
            profile.coverPhoto ||
            "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1800"
        }
        className="w-full h-full object-cover"
    />

    <div className="absolute inset-0 bg-black/55" />

    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-black/30 to-transparent" />

</div>

<div className="max-w-7xl mx-auto px-8">

<div className="-mt-28 relative flex justify-between items-end">

<div className="flex items-end gap-8">

<div className="relative">

<img
src={
profile.photoURL ||
`https://ui-avatars.com/api/?name=${encodeURIComponent(profile.displayName || "User")}`
}
className="
w-44
h-44
rounded-full
border-[6px]
border-zinc-950
object-cover
shadow-2xl
"
/>

<div
className="
absolute
bottom-4
right-4
w-6
h-6
rounded-full
bg-emerald-500
border-4
border-zinc-950
"
/>

<div
className="
absolute
top-3
right-3
bg-[#C7AD74]
text-black
text-xs
font-bold
px-3
py-1
rounded-full
"
>

✔ VERIFIED

</div>

</div>

<div>

<p className="uppercase tracking-[0.4em] text-xs text-zinc-500">

Elite Freelancer

</p>

<h1 className="text-6xl font-black mt-2">

{profile.displayName}

</h1>

<p className="text-zinc-400 mt-3 text-lg">

{profile.industry}

</p>

<div className="flex gap-10 mt-8">

<div>

<p className="text-zinc-500 text-sm">

Experience

</p>

<p className="font-semibold">

{profile.experience || "Not provided"}

</p>

</div>

<div>

<p className="text-zinc-500 text-sm">

Location

</p>

<p className="font-semibold">

{profile.location || "Remote"}

</p>

</div>

<div>

<p className="text-zinc-500 text-sm">

Website

</p>

{profile.website ? (

<a
href={profile.website}
target="_blank"
className="text-blue-400 hover:underline"
>

Visit

</a>

) : (

<p>None</p>

)}

</div>

</div>

</div>

</div>

<div className="flex flex-col gap-4">

<button
className="
bg-[#C7AD74]
text-black
px-8
py-4
rounded-2xl
font-semibold
hover:scale-105
transition
"
>

Hire Me

</button>

<button

onClick={startConversation}

className="
bg-blue-600
hover:bg-blue-500
px-8
py-4
rounded-2xl
font-semibold
transition
"

>

Message

</button>

<button

className="
border
border-white/10
hover:bg-zinc-900
px-8
py-4
rounded-2xl
"

>

Save Freelancer

</button>

</div>

</div>

<div className="grid md:grid-cols-4 gap-7 mt-16">

<div
className="
bg-zinc-900/80
backdrop-blur-xl
border
border-white/10
rounded-3xl
p-8
hover:border-[#C7AD74]
hover:-translate-y-1
transition
"
>

<p className="text-zinc-500 text-sm">

Services

</p>

<h2 className="text-5xl font-black mt-3">

{services.length}

</h2>

<p className="text-zinc-500 mt-2">

Active Listings

</p>

</div>

<div
className="
bg-zinc-900/80
backdrop-blur-xl
border
border-white/10
rounded-3xl
p-8
hover:border-emerald-500
hover:-translate-y-1
transition
"
>

<p className="text-zinc-500 text-sm">

Trust Score

</p>

<h2 className="text-5xl font-black text-emerald-400 mt-3">

{trustScore}%

</h2>

<p className="text-zinc-500 mt-2">

Verified Profile

</p>

</div>

<div
className="
bg-zinc-900/80
backdrop-blur-xl
border
border-white/10
rounded-3xl
p-8
hover:border-blue-500
hover:-translate-y-1
transition
"
>

<p className="text-zinc-500 text-sm">

Reviews

</p>

<h2 className="text-5xl font-black mt-3">

{reviews.length}

</h2>

<p className="text-zinc-500 mt-2">

Client Feedback

</p>

</div>

<div
className="
bg-zinc-900/80
backdrop-blur-xl
border
border-white/10
rounded-3xl
p-8
hover:border-yellow-500
hover:-translate-y-1
transition
"
>

<p className="text-zinc-500 text-sm">

Rating

</p>

<h2 className="text-5xl font-black text-yellow-400 mt-3">

{reviews.length
? averageRating.toFixed(1) + " ★"
: "New"}

</h2>

<p className="text-zinc-500 mt-2">

Overall Score

</p>

</div>

</div>

<div
className="
mt-20
bg-zinc-900/70
backdrop-blur-xl
rounded-[32px]
border
border-white/10
p-10
"
>

<p className="uppercase tracking-[0.35em] text-xs text-zinc-500">

ABOUT

</p>

<h2 className="text-4xl font-black mt-4">

Who I Am

</h2>

<p
className="
mt-8
leading-9
text-lg
text-zinc-300
max-w-4xl
"
>

{profile.bio}

</p>

</div>

<div className="mt-16">

<h2 className="text-3xl font-bold mb-6">

Skills

</h2>

<div className="flex flex-wrap gap-4 mt-8">

{profile.skills?.split(',').map((skill:string)=>(

<div

key={skill}

className="
px-5
py-3
rounded-full
bg-zinc-900
border
border-[#C7AD74]/20
text-[#C7AD74]
font-medium
hover:bg-[#C7AD74]
hover:text-black
transition
cursor-default
"

>

{skill.trim()}

</div>

))}

</div>

</div>

<div className="mt-16">

<h2 className="text-3xl font-bold mb-6">
Certifications
</h2>

<div
className="
bg-zinc-900/70
backdrop-blur-xl
rounded-[32px]
border
border-white/10
p-8
"
>
{profile.certifications || "No certifications added."}
</div>

</div>

<div className="mt-12">

<h2 className="text-3xl font-bold mb-6">
Portfolio
</h2>

<div className="
bg-zinc-900/70
backdrop-blur-xl
rounded-[34px]
border
border-white/10
p-8
">

<div className="space-y-6">

  {profile.portfolioImages?.length > 0 ? (

    <>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">

        {profile.portfolioImages.map((image: any, index: number) => (

          <img
            key={index}
            src={image.url}
            alt={image.fileName || "Portfolio"}
           className="
rounded-3xl
h-64
w-full
object-cover
border
border-white/10
hover:scale-[1.03]
hover:shadow-2xl
transition
duration-300
cursor-pointer
"
          />

        ))}

      </div>

      {profile.portfolio && (

        <a
          href={profile.portfolio}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-xl"
        >
          Visit Portfolio Website →
        </a>

      )}

    </>

  ) : (

    <div className="
rounded-3xl
h-64
w-full
object-cover
border
border-white/10
hover:scale-[1.03]
hover:shadow-2xl
transition
duration-300
cursor-pointer
">

      <div className="text-6xl mb-4">
        🖼️
      </div>

      <h3 className="text-xl font-semibold">
        No Portfolio Uploads
      </h3>

      <p className="text-zinc-500 mt-2">
        This freelancer hasn't uploaded any portfolio images yet.
      </p>

    </div>

  )}

</div>

</div>

</div>

{/* Reviews */}

<div className="mt-24">

<div className="flex items-center justify-between mb-10">

<div>

<p className="uppercase tracking-[0.35em] text-xs text-zinc-500">
CLIENT FEEDBACK
</p>

<h2 className="text-5xl font-black mt-3">
Reviews
</h2>

<p className="text-zinc-500 mt-3">
Verified client experiences and seller responses.
</p>

</div>

<div
className="
bg-zinc-900
border
border-white/10
rounded-3xl
px-8
py-5
text-center
"
>

<p className="text-zinc-500 text-xs">
Average Rating
</p>

<h2 className="text-4xl font-black text-yellow-400 mt-2">
{reviews.length ? averageRating.toFixed(1) : "0.0"} ★
</h2>

</div>

</div>

<div className="
bg-zinc-900/70
backdrop-blur-xl
rounded-[34px]
border
border-white/10
p-10
shadow-xl
">

<h3 className="text-xl font-semibold mb-6">
Leave a Review
</h3>

<div className="flex gap-2 mb-6">

{[1,2,3,4,5].map((star)=>(

<Star
key={star}
size={36}
onMouseEnter={()=>setHoverRating(star)}
onMouseLeave={()=>setHoverRating(0)}
onClick={()=>setRating(star)}
className={`cursor-pointer transition-all duration-200 ${
(hoverRating || rating) >= star
? "fill-yellow-400 text-yellow-400 scale-110"
: "text-zinc-600"
}`}
/>

))}

</div>

<textarea
value={reviewText}
onChange={(e)=>setReviewText(e.target.value)}
placeholder="Share your experience working with this freelancer..."
className="
w-full
h-44
rounded-3xl
bg-zinc-950
border
border-white/10
p-6
outline-none
focus:border-[#C7AD74]
transition
resize-none
"
/>

<button

onClick={submitReview}

disabled={submitting}

className="
mt-8
bg-[#C7AD74]
text-black
font-bold
px-10
py-4
rounded-2xl
hover:scale-105
transition
disabled:opacity-50
"

>

{submitting ? "Submitting..." : "Publish Review"}

</button>

</div>

</div>

<div className="mt-10 space-y-6">

{reviews.length === 0 ? (

<div className="text-zinc-500">
No reviews yet.
</div>

) : (

reviews.map((review:any)=>(

<motion.div

key={review.id}

initial={{opacity:0,y:25}}

animate={{opacity:1,y:0}}

whileHover={{
y:-5
}}

transition={{
duration:.25
}}

className="
bg-zinc-900/80
backdrop-blur-xl
border
border-white/10
rounded-[30px]
p-8
hover:border-[#C7AD74]
shadow-lg
"

>

<div className="flex justify-between">

<div className="flex items-center gap-4">

    <img
        src={
            review.buyerPhoto ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                review.buyerName || "Anonymous"
            )}`
        }
        className="w-12 h-12 rounded-full object-cover"
    />

    <div>

        <h3 className="font-bold">
            {review.buyerName || "Anonymous"}
        </h3>

        <div className="flex">

            {[1,2,3,4,5].map((star)=>(

                <Star
                    key={star}
                    size={16}
                    className={
                        review.rating >= star
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-zinc-600"
                    }
                />

            ))}

        </div>

    </div>

</div>

<p className="text-zinc-500 text-sm">

{review.createdAt?.toDate?.().toLocaleDateString()}

</p>

</div>

<p
className="
mt-6
text-zinc-300
leading-8
text-[15px]
"
>

{review.comment}

</p>

{/* Seller Reply */}

{review.sellerReply ? (

  <div
className="
mt-8
ml-10
rounded-3xl
bg-zinc-950/60
border-l-4
border-[#C7AD74]
p-6
"
>

   <div className="flex items-center gap-4 mb-4">

  <img
    src={
      review.sellerPhoto ||
      "https://ui-avatars.com/api/?name=" +
      encodeURIComponent(review.sellerName || "Seller")
    }
    className="w-10 h-10 rounded-full object-cover"
  />

  <div>

    <p className="font-semibold text-white">
      {review.sellerName || "Seller"}
    </p>

   <p className="text-[#C7AD74] text-sm font-semibold">
Official Seller Response
</p>

  </div>

</div>

    <p className="text-zinc-300">
      {review.sellerReply}
    </p>
    <p className="text-xs text-zinc-500 mt-3">

  {review.sellerReplyAt?.toDate?.().toLocaleDateString()}

</p>
{user?.uid === uid && (

<button
    onClick={()=>{
        setReplyText(review.sellerReply);
        setReplyingTo(review.id);
    }}
    className="mt-3 text-blue-400 hover:text-blue-300 text-sm"
>
    Edit Reply
</button>

)}

  </div>

) : (

  user?.uid === uid && (

    <div className="mt-6">

      {replyingTo === review.id ? (

        <>

          <textarea
            value={replyText}
            onChange={(e)=>setReplyText(e.target.value)}
            placeholder="Write your reply..."
            className="w-full h-28 rounded-2xl bg-zinc-950 border border-white/10 p-4 outline-none"
          />

          <div className="flex gap-3 mt-4">

            <button
              onClick={()=>submitReply(review.id)}
              className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-xl font-semibold transition"
            >
              Post Reply
            </button>

            <button
              onClick={()=>{
                setReplyingTo(null);
                setReplyText("");
              }}
              className="border border-white/10 px-6 py-3 rounded-xl"
            >
              Cancel
            </button>

          </div>

        </>

      ) : (

        <button
          onClick={()=>setReplyingTo(review.id)}
          className="mt-4 text-blue-400 hover:text-blue-300 font-semibold"
        >
          Reply
        </button>

      )}

    </div>

  )

)}

</motion.div>

))

)}
</div>

<div className="mt-20">

<h2 className="text-4xl font-bold mb-10">

Services

</h2>

<div className="grid md:grid-cols-3 gap-8">

{services.map(service=>(

<Link
href={`/services/${service.id}`}
key={service.id}
className="bg-zinc-900 rounded-3xl overflow-hidden block hover:scale-[1.02] transition duration-300">

<img

src={service.imageUrl}

className="w-full h-52 object-cover"

/>

<div className="p-6">

<h3 className="text-2xl font-bold">

{service.title}

</h3>

<p className="text-zinc-400 mt-3 line-clamp-3">

{service.description}

</p>

<div className="mt-6 text-3xl font-bold">

From $

{service.packages.basic.price}

</div>

</div>

</Link>

))}

</div>


</div>



</div>

</div>

)

}