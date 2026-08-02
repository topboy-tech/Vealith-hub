'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createOrder } from "@/lib/orders";
import { sendNotification } from "@/lib/sendNotification";
import {
doc,
getDoc,
setDoc,
addDoc,
collection,
serverTimestamp,
getDocs,
query,
where,
updateDoc,
limit,
} from "firebase/firestore";

import { db } from '@/lib/firebase';
import DashboardSidebar from "@/components/DashboardSidebar";

import { useAuth } from '@/context/AuthContext';

type ServicePackage = {
  name: string;
  price: string;
  deliveryTime: string;
  revisions: number;
};

type Service = {
  id: string;

  title: string;
  description: string;
  category: string;

  providerName: string;
  providerEmail?: string;

  userId: string;

  imageUrl?: string;
  imagePublicId?: string;

  tags: string[];

  packages: {
    basic: ServicePackage;
    standard: ServicePackage;
    premium: ServicePackage;
  };

  requirements: string;

  faq: {
    question: string;
    answer: string;
  }[];

  portfolio: string[];

  status: "Active" | "Paused";

  createdAt?: any;
};

export default function ServicePage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);  const [service, setService] =
    useState<Service | null>(null);
    const [seller, setSeller] = useState<any>(null);

const [sellerRating, setSellerRating] =
useState(0);

const [reviewCount, setReviewCount] =
useState(0);

const [reviews, setReviews] =
useState<any[]>([]);

  const [notFound, setNotFound] =
    useState(false);

    const [savedServices, setSavedServices] =
  useState<string[]>([]);
  const [selectedPackage, setSelectedPackage] =
useState<"basic" | "standard" | "premium">("basic");

const [selectedImage, setSelectedImage] =
useState<string | null>(null);

const loadProfile = async () => {
  if (!user) return;

  const profileRef = doc(db, "users", user.uid);

  const profileSnap = await getDoc(profileRef);

  if (profileSnap.exists()) {
    setProfile(profileSnap.data());
  }
};

  const loadSavedServices = async () => {

  
  if (!user) return;

  const userDoc = await getDoc(
    doc(db, 'users', user.uid)
  );

  if (userDoc.exists()) {
    setSavedServices(
      userDoc.data().savedServices || []
    );
  }
};


const toggleSaveService = async (
  serviceId: string
) => {
  if (!user) return;

  let updated = [...savedServices];

  if (updated.includes(serviceId)) {
    updated = updated.filter(
      id => id !== serviceId
    );
  } else {
    updated.push(serviceId);
  }

  setSavedServices(updated);

  await setDoc(
    doc(db, 'users', user.uid),
    {
      savedServices: updated,
    },
    { merge: true }
  );
};

const contactSeller = async () => {
  if (!user || !service) return;

  try {
    // Look for an existing conversation
    const q = query(
      collection(db, "conversations"),
      where("buyerId", "==", user.uid),
      where("sellerId", "==", service.userId),
      limit(1)
    );

    const snap = await getDocs(q);

    if (!snap.empty) {
      router.push(`/messages/${snap.docs[0].id}`);
      return;
    }

    // Create a new conversation
    const conversationRef = await addDoc(
      collection(db, "conversations"),
      {
        orderId: "",

        serviceId: service.id,

        serviceTitle: service.title,

        serviceImage: service.imageUrl || "",

        sellerId: service.userId,

        buyerId: user.uid,

        sellerName:
          seller?.displayName ||
          service.providerName,

        buyerName:
          user.displayName ||
          user.email,

        members: [
          user.uid,
          service.userId,
        ],

        selectedPackage: "",

        price: "",

        status: "Chat",

        lastMessage: "",

        lastMessageAt: serverTimestamp(),

        unread: {
          [user.uid]: 0,
          [service.userId]: 0,
        },

        createdAt: serverTimestamp(),
      }
    );

    await addDoc(
      collection(
        db,
        "conversations",
        conversationRef.id,
        "messages"
      ),
      {
        senderId: "system",

        type: "system",

        event: "chat_started",

        text: `Conversation started about "${service.title}".`,

        createdAt: serverTimestamp(),
      }
    );

    router.push(`/messages/${conversationRef.id}`);

  } catch (err) {
    console.error(err);
    alert("Unable to start conversation.");
  }
};

const createOrderOld = async () => {
  if (!user || !service) return;

  try {

    // 1. Create order
    const orderRef = await addDoc(
      collection(db, "orders"),
     {
  buyerId: user.uid,

  buyerName: user.displayName || user.email || "",

  sellerId: service.userId,

  sellerName:
    seller?.displayName || service.providerName,

  serviceId: service.id,

  serviceTitle: service.title,

  serviceImage: service.imageUrl || "",

  selectedPackage,

  price: Number(
    service.packages[selectedPackage].price
  ),

  deliveryTime:
    service.packages[selectedPackage].deliveryTime,

  revisions:
    service.packages[selectedPackage].revisions,

  requirements: service.requirements || "",

  buyerRequirements: "",

  deliveryMessage: "",

  deliveryFiles: [],

  completedAt: null,

  acceptedAt: null,

  deliveredAt: null,

  cancelledAt: null,

  revisionCount: 0,

  status: "Pending",

  createdAt: serverTimestamp(),
}
    );

    // 2. Create conversation
    const conversationRef = await addDoc(
      collection(db, "conversations"),
      {
        orderId: orderRef.id,

        serviceId: service.id,

        serviceTitle: service.title,

        serviceImage: service.imageUrl || "",

        sellerId: service.userId,

        buyerId: user.uid,

        sellerName:
          seller?.displayName ||
          service.providerName,

        buyerName:
          user.displayName ||
          user.email,

        members: [
          user.uid,
          service.userId,
        ],

        selectedPackage,

        price: Number(
  service.packages[selectedPackage].price
),

        status: "Pending",

        lastMessage: "Order created",

        lastMessageAt: serverTimestamp(),

        unread: {
          [user.uid]: 0,
          [service.userId]: 1,
        },

        createdAt: serverTimestamp(),
      }
    );

    // 3. Save conversation id into order
    await updateDoc(
      doc(db, "orders", orderRef.id),
      {
        conversationId: conversationRef.id,
      }
    );

    await addDoc(
  collection(
    db,
    "conversations",
    conversationRef.id,
    "timeline"
  ),
  {
    type: "ORDER_CREATED",

    title: service.title,

    package: selectedPackage,

    price: Number(
  service.packages[selectedPackage].price
),

    createdAt: serverTimestamp(),
  }
);

    await addDoc(
  collection(
    db,
    "conversations",
    conversationRef.id,
    "messages"
  ),
  {
    type: "system",

    event: "created",

    text: `${service.title} order has been created.`,

    createdAt: serverTimestamp(),
  }
);

    // 4. Go to order page
    router.push(`/orders/${orderRef.id}`);

  } catch (err) {
    console.error(err);
    alert("Failed to create order.");
  }
};


  useEffect(() => {
    const loadService = async () => {
      const docRef = doc(
        db,
        'services',
        id as string
      );

      const snapshot =
        await getDoc(docRef);
        console.log("Service ID:", id);
console.log("Exists:", snapshot.exists());

if (snapshot.exists()) {
  console.log(snapshot.data());
}
      if (snapshot.exists()) {

  const serviceData = {
    id: snapshot.id,
    ...(snapshot.data() as Omit<Service, "id">),
  };

  setService(serviceData);

  const sellerDoc = await getDoc(
    doc(db, "users", serviceData.userId)
  );

  if (sellerDoc.exists()) {
    setSeller(sellerDoc.data());
  }

  const reviewQuery = query(
  collection(db, "reviews"),
  where("sellerId", "==", serviceData.userId)
);

const reviewSnapshot = await getDocs(reviewQuery);

const reviewData = reviewSnapshot.docs.map(doc => ({
  id: doc.id,
  ...doc.data(),
}));

setReviews(reviewData);

setReviewCount(reviewData.length);

if (reviewData.length > 0) {
  const average =
    reviewData.reduce(
      (sum: number, review: any) => sum + review.rating,
      0
    ) / reviewData.length;

  setSellerRating(average);
}

} else {
  setNotFound(true);
}
      
    };

   loadService();

if (user) {
  loadSavedServices();
  loadProfile();
}
}, [id, user]);

  if (notFound) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        Service not found.
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        Loading...
      </div>
    );
  }

  
    return (
  <div className="min-h-screen bg-[#0a0a0a] text-white">

    {/* Sidebar */}
   <DashboardSidebar profile={profile} />

   {/* Main content */}
<div className="flex-1 ml-72 p-10">

<div className="grid grid-cols-12 gap-16 mt-10">

  <div className="col-span-8 space-y-12">

{/* HERO */}

{/* HERO */}

<section className="pt-4">

  {/* Breadcrumb */}

  <div className="flex items-center gap-3 text-sm text-zinc-500">

    <span>Discover</span>

    <span>›</span>

    <span>{service.category}</span>

    <span>›</span>

    <span className="text-zinc-300 truncate">
      {service.title}
    </span>

  </div>

  {/* Heading */}

  <div className="mt-12 max-w-5xl">

    <p className="uppercase tracking-[0.35em] text-xs text-[#9C8248] font-mono">

      {service.category}

    </p>

    <h1 className="mt-6 font-serif text-7xl leading-[0.95] tracking-tight font-light text-[#F5F3EC]">

      {service.title}

    </h1>

    <p className="mt-8 max-w-3xl text-xl leading-10 text-zinc-400">

      {service.description}

    </p>

   

  </div>

  {/* Seller */}

 

</section>



{/* HERO IMAGE */}

<section className="mt-10">

   <div className="relative overflow-hidden rounded-tl-[60px]
rounded-tr-[14px]
rounded-br-[60px]
rounded-bl-[14px]">

   <div
className="
absolute
inset-0
bg-black/10
"
/>

    <img
        src={selectedImage || service.imageUrl}
        onClick={() =>
            (selectedImage || service.imageUrl) &&
            setSelectedImage(selectedImage || service.imageUrl!)
        }
        className="
            w-full
            h-[560px]
            xl:h-[650px]
            object-cover
            cursor-pointer
            transition
            duration-700
            hover:scale-[1.03]
        "
    />

    

    <div
    className="
    absolute
    bottom-0
    left-0
    right-0
    h-56
    bg-gradient-to-t
    from-[#0a0a0a]
    via-[#0a0a0a]/40
    to-transparent
    "
/>

</div>

    {/* Gallery */}

    <div className="flex gap-4 mt-6 overflow-x-auto">

        {[service.imageUrl, ...(service.portfolio || [])]
            .filter(Boolean)
            .map((image, index) => (

                <button
                    key={index}
                    onClick={() => setSelectedImage(image ?? null)}
                    className={`overflow-hidden rounded-2xl transition-all duration-300 ${
                        (selectedImage || service.imageUrl) === image
                            ? "ring-2 ring-white"
                            : "opacity-70 hover:opacity-100"
                    }`}
                >

                    <img
                        src={image}
                        className="h-20 w-32 object-cover"
                    />

                </button>

            ))}

    </div>

</section>
  {/* Seller Card */}

<section
className="
mt-24
border
border-[#2A3A34]
bg-[#1B2A24]
p-12
">

    <div className="flex justify-between items-start">

        <div className="flex gap-8">

            <img
                src={
                    seller?.photoURL ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        seller?.displayName || service.providerName
                    )}`
                }
                className="w-24 h-24 rounded-full object-cover"
            />

            <div>

                <p className="uppercase tracking-[0.35em] text-xs text-[#9C8248]">

                    Creator

                </p>

                <h2 className="mt-3 font-serif text-[42px] font-light text-[#F5F3EC]">

                    {seller?.displayName || service.providerName}

                </h2>

                <div className="flex gap-8 mt-5 text-zinc-400">

                    <span>
                        ⭐ {sellerRating.toFixed(1)}
                    </span>

                    <span>
                        {reviewCount} Reviews
                    </span>

                    <span>
                        {seller?.trustScore || 98}% Success
                    </span>

                </div>

                <p className="mt-8 max-w-2xl leading-8 text-zinc-400">

                    {seller?.bio ||
                    "Trusted creator delivering premium quality work for businesses and individuals around the world."}

                </p>

            </div>

        </div>

        <button
            onClick={contactSeller}
            className="
            h-14
            px-8
            rounded-full
            border
            border-[#9C8248]
            hover:bg-[#C7AD74]
hover:text-black
            transition
            "
        >

            Message

        </button>

    </div>

</section>
    


{/* Portfolio Gallery */}

{service.portfolio &&
service.portfolio.length > 0 && (

<div className="mt-12">

<h2 className="text-3xl font-bold mb-6">
Portfolio
</h2>

<div className="grid grid-cols-2 md:grid-cols-3 gap-6">

{service.portfolio.map((image, index) => (

<img
key={index}
src={image}
alt={`Portfolio ${index + 1}`}
onClick={() => setSelectedImage(image)}
className="rounded-2xl object-cover h-60 w-full hover:scale-105 transition cursor-pointer"
/>

))}

</div>

</div>

)}

     
 <section className="mt-24">

<div className="flex justify-between items-center">

<div>

<p className="uppercase text-xs tracking-[0.35em] text-zinc-600">

Interested?

</p>

<h2 className="mt-3 text-4xl font-light">

Save or Contact

</h2>

</div>

<div className="flex gap-5">

<button
onClick={()=>toggleSaveService(service.id)}
className="
h-14
px-8
rounded-full
border
border-zinc-700
hover:border-white
transition
"
>

{savedServices.includes(service.id)
? "Saved"
: "Save Service"}

</button>

<button
onClick={contactSeller}
className="
h-14
px-8
rounded-full
bg-white
text-black
hover:scale-105
transition
"
>

Message Seller

</button>

</div>

</div>

</section>

<div className="my-24 h-px bg-zinc-800" />
  </div>
  

<div className="col-span-3">
  <div
className="
sticky
top-14
bg-transparent
p-10
">
  <div className="space-y-10">

<div className="flex gap-2">

  {(["basic","standard","premium"] as const).map((pkg)=>(
    <button
      key={pkg}
      onClick={()=>setSelectedPackage(pkg)}
      className={`
      flex-1
      py-3
      text-sm
      uppercase
      tracking-[0.18em]
      transition
      ${
        selectedPackage===pkg
        ? "text-[#C7AD74]"
        : "text-zinc-500 hover:text-[#C7AD74]"
      }
      `}
    >

      {pkg}

    </button>
  ))}

</div>

<div className="h-px bg-zinc-800 mt-6 mb-10"/>

<div>

<p className="uppercase text-xs tracking-[0.35em] text-[#9C8248]">

Investment

</p>

<h2 className="mt-3 flex items-start">
  <span className="text-3xl mt-3">$</span>
  <span className="text-7xl font-serif font-light leading-none tracking-tight ml-1 text-[#F5F3EC]">
    {Number(service.packages[selectedPackage].price).toFixed(2)}
  </span>
</h2>

<p className="mt-3 text-zinc-500">

{selectedPackage.charAt(0).toUpperCase()+selectedPackage.slice(1)} Package

</p>

</div>

<hr className="my-6 border-white/10"/>

<div className="grid grid-cols-2 gap-12 mt-16">

<div>

<p className="text-xs uppercase tracking-[0.25em] text-zinc-600">

Delivery

</p>

<p className="mt-3 text-2xl">

{service.packages[selectedPackage].deliveryTime}

</p>

</div>

<div>

<p className="text-xs uppercase tracking-[0.25em] text-zinc-600">

Revisions

</p>

<p className="mt-3 text-2xl">

{service.packages[selectedPackage].revisions}

</p>

</div>

</div>

<hr className="my-6 border-white/10" />

<div className="mt-20">

<p className="uppercase text-xs tracking-[0.3em] text-zinc-600">

Included

</p>

<div className="mt-8 space-y-6">

{[
"Professional Work",
"Source Files",
"Commercial Use",
`${service.packages[selectedPackage].revisions} Revisions`,
`${service.packages[selectedPackage].deliveryTime} Delivery`
].map(item=>(

<div
key={item}
className="flex items-center gap-4"
>

<div className="w-1.5 h-1.5 rounded-full bg-white"/>

<p className="text-lg text-zinc-300">

{item}

</p>

</div>

))}

</div>

</div>



<div className="mt-20 space-y-5">

<button
onClick={() => {

sessionStorage.setItem(
"pendingOrder",
JSON.stringify({
serviceId: service.id,
selectedPackage,
})
);

router.push("/orders/new");

}}
className="w-full
h-16
bg-[#C7AD74]
text-black
rounded-full
text-lg
font-medium
hover:brightness-110
transition"
>

Continue

</button>

<button
onClick={contactSeller}
className="w-full
h-16
border
border-[#9C8248]
rounded-full
hover:bg-[#C7AD74]
hover:text-black
transition"
>

Message Seller

</button>

</div>

</div>

</div>
  </div>
  {selectedImage && (

<div
onClick={() => setSelectedImage(null)}
className="fixed inset-0 bg-black/90 flex items-center justify-center z-50"
>

<img
src={selectedImage}
className="max-h-[90vh] max-w-[90vw] rounded-3xl"
/>

</div>

)}
</div>
</div>
    </div>
  );
}