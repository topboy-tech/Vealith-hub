'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import DashboardSidebar from "@/components/DashboardSidebar";
import { motion } from 'framer-motion';
import {
  deleteDoc,
  doc,
  updateDoc,
  setDoc,
  getDoc,
} from 'firebase/firestore';
import ServiceHeader from '@/components/ServiceHeader';
import ServiceForm from '@/components/ServiceForm';
import Link from 'next/link';
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';



import { db } from '@/lib/firebase';
import { uploadFile } from "@/lib/uploadFiles";
import { deleteImage } from '@/lib/deleteImage';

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

  status: 'Active' | 'Paused';

  createdAt?: any;
};

export default function ServicesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [error, setError] = useState('');

  const [publishing, setPublishing] = useState(false);

 const deleteService = async (id: string) => {
  const service = services.find(s => s.id === id);

  if (!service) return;

  if (service.imagePublicId) {
    await deleteImage(service.imagePublicId);
  }

  await deleteDoc(doc(db, "services", id));

  loadServices();
};

const [editingId, setEditingId] = useState('');

const [savedServices, setSavedServices] =
  useState<string[]>([]);
  

  const [services, setServices] =
    useState<Service[]>([]);

    const [categoryFilter, setCategoryFilter] =
  useState('All');

  const [showCreate, setShowCreate] =
    useState(false);

  const [searchTerm, setSearchTerm] =
    useState('');

    const [selectedImage, setSelectedImage] =
  useState<File | null>(null);

  const [portfolioFiles, setPortfolioFiles] =
useState<File[]>([]);

  const filteredServices = services.filter(
  service =>
    (categoryFilter === 'All' ||
      service.category === categoryFilter) &&
    (
      service.title
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      service.description
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    )
);

   

  
const [newService, setNewService] = useState<Omit<Service, 'id' | 'providerName' | 'providerEmail' | 'userId' | 'createdAt'>>({
  title: '',
  description: '',
  category: 'Development',

  imageUrl: '',

  tags: [],

  requirements: '',

  portfolio: [],

  faq: [],

  status: 'Active' as 'Active',

  packages: {
    basic: {
      name: 'Basic',
      price: '',
      deliveryTime: '',
      revisions: 1,
    },

    standard: {
      name: 'Standard',
      price: '',
      deliveryTime: '',
      revisions: 2,
    },

    premium: {
      name: 'Premium',
      price: '',
      deliveryTime: '',
      revisions: 5,
    },
  },
});
const createService = async () => {
  if (!user) return;

  if (
    !newService.title ||
    !newService.description ||
   !newService.packages.basic.price 
  ) {
    setError(
      'Please fill in Title, Description and Price before publishing.'
    );
    return;
  }

  setError('');
  setPublishing(true);

  

let imageUrl = newService.imageUrl;
let imagePublicId = newService.imagePublicId || "";




if (selectedImage) {

  // Delete the old image from Cloudinary
  if (newService.imagePublicId) {
    await deleteImage(newService.imagePublicId);
  }

  // Upload the new image
  const result = await uploadFile(selectedImage);

  imageUrl = result.url;
  imagePublicId = result.publicId;
}

const portfolioUrls: string[] = [];

for (const file of portfolioFiles) {
  const uploaded = await uploadFile(file);

  portfolioUrls.push(uploaded.url);
}

  try {
    await addDoc(
  collection(db, 'services'),
  {
    ...newService,
    imageUrl,
    imagePublicId,
    portfolio: portfolioUrls,
    userId: user.uid,
    providerName: user.email?.split('@')[0],
    providerEmail: user.email,
    createdAt: serverTimestamp(),
  }
);

    setShowCreate(false);

    setNewService({
  title: '',
  description: '',
  category: 'Development',

  imageUrl: '',

  tags: [],
  requirements: '',
  portfolio: [],
  faq: [],

  status: 'Active',

  packages: {
    basic: {
      name: 'Basic',
      price: '',
      deliveryTime: '',
      revisions: 1,
    },

    standard: {
      name: 'Standard',
      price: '',
      deliveryTime: '',
      revisions: 2,
    },

    premium: {
      name: 'Premium',
      price: '',
      deliveryTime: '',
      revisions: 5,
    },
  },
});

setSelectedImage(null);

setPortfolioFiles([]);

    loadServices();
  } catch (error) {
    setError(
      'Something went wrong. Please try again.'
    );
  }

  setPublishing(false);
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

const updateService = async () => {
  if (!editingId) return;

  setPublishing(true);

  try {
   let imageUrl = newService.imageUrl;
let imagePublicId = newService.imagePublicId || "";
let portfolioUrls: string[] = [];

if (selectedImage) {

  // Delete the old image from Cloudinary
  if (newService.imagePublicId) {
    await deleteImage(newService.imagePublicId);
  }

  // Upload the new image
  const result = await uploadFile(selectedImage);

  imageUrl = result.url;
  imagePublicId = result.publicId;
}

for (const file of portfolioFiles) {
  const uploaded = await uploadFile(file);
  portfolioUrls.push(uploaded.url);
}

    await updateDoc(doc(db, "services", editingId), {
      title: newService.title,
      description: newService.description,
      category: newService.category,

      imageUrl,
imagePublicId,

      tags: newService.tags,
      requirements: newService.requirements,
      portfolio:
  portfolioUrls.length > 0
    ? portfolioUrls
    : newService.portfolio,
      faq: newService.faq,
      status: newService.status,
      packages: newService.packages,
    });

    setEditingId("");
    setShowCreate(false);
    setSelectedImage(null);
    setPortfolioFiles([]);

    setNewService({
      title: "",
      description: "",
      category: "Development",

      imageUrl: "",

      tags: [],
      requirements: "",
      portfolio: [],
      faq: [],

      status: "Active",

      packages: {
        basic: {
          name: "Basic",
          price: "",
          deliveryTime: "",
          revisions: 1,
        },

        standard: {
          name: "Standard",
          price: "",
          deliveryTime: "",
          revisions: 2,
        },

        premium: {
          name: "Premium",
          price: "",
          deliveryTime: "",
          revisions: 5,
        },
      },
    });

    loadServices();
  } catch (err) {
    console.error(err);
    setError("Failed to update service.");
  }

  setPublishing(false);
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

  const loadServices = async () => {
    const q = query(
      collection(db, 'services'),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);

    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<Service, 'id'>),
    }));

    setServices(data);
  };

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }

    if (user) {
  loadServices();
  loadSavedServices();
}




  }, [user, loading]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        Loading...
      </div>
    );
  }

  if (!user) return null;

 

 return (
  <div className="min-h-screen bg-[#0a0a0a] text-white">

    <DashboardSidebar profile={null} />

    <main className="ml-72 p-10">

      <div className="max-w-7xl mx-auto">

{/* =======================================================
                    LUXURY HERO
======================================================= */}

<section className="relative overflow-hidden border border-[#2A3A34] bg-gradient-to-br from-[#121212] via-[#090909] to-black p-20 mb-16">

    <div className="absolute right-0 top-0 w-[450px] h-[450px] rounded-full bg-[#C7AD74]/10 blur-[140px]" />

    <div className="relative z-10 flex justify-between items-start">

        <div className="max-w-4xl">

            <p className="uppercase tracking-[0.45em] text-[11px] text-[#C7AD74] font-mono">

                SERVICES

            </p>

            <h1 className="mt-8 font-serif text-[78px] leading-[0.95] text-[#F5F3EC]">

                Build Premium

                <br />

                Digital Services

            </h1>

            <p className="mt-10 text-zinc-400 text-xl leading-10 max-w-3xl">

                Turn your skills into premium products.

                Publish professional services,

                grow your reputation,

                and earn from clients around the world.

            </p>

            <motion.button

                whileHover={{ scale: 1.04 }}

                whileTap={{ scale: .96 }}

                onClick={() => {

                    setEditingId("");

                    setError("");

                    setShowCreate(true);

                }}

                className="mt-14 bg-[#C7AD74] text-black px-10 py-5 uppercase tracking-[0.25em]"

            >

                Create Service

            </motion.button>

        </div>

        <div className="w-[330px] border border-[#2A3A34] bg-[#101010]/80 backdrop-blur-xl p-10">

            <p className="uppercase tracking-[0.25em] text-[11px] text-[#C7AD74]">

                Marketplace Stats

            </p>

            <div className="mt-10 space-y-8">

                <div className="flex justify-between">

                    <span className="text-zinc-500">

                        Services

                    </span>

                    <span className="text-2xl font-serif">

                        {services.length}

                    </span>

                </div>

                <div className="flex justify-between">

                    <span className="text-zinc-500">

                        Active

                    </span>

                    <span className="text-2xl font-serif">

                        {

                            services.filter(

                                s => s.status === "Active"

                            ).length

                        }

                    </span>

                </div>

                <div className="flex justify-between">

                    <span className="text-zinc-500">

                        Categories

                    </span>

                    <span className="text-2xl font-serif">

                        5

                    </span>

                </div>

            </div>

        </div>

    </div>

</section>

{/* =======================================================
                    QUICK STATS
======================================================= */}

<div className="grid grid-cols-4 gap-8 mb-14">

{[
{
title:"My Services",
value:services.length
},
{
title:"Active",
value:services.filter(s=>s.status==="Active").length
},
{
title:"Categories",
value:5
},
{
title:"Saved",
value:savedServices.length
}
].map((card,index)=>(

<motion.div

key={index}

whileHover={{
y:-8,
borderColor:"#C7AD74"
}}

className="
border
border-[#2A3A34]
bg-[#111111]
p-8
transition-all
"

>

<p className="uppercase tracking-[0.25em] text-[11px] text-zinc-500">

{card.title}

</p>

<h2 className="font-serif text-5xl mt-6">

{card.value}

</h2>

</motion.div>

))}

</div>

{/* =======================================================
                    SEARCH
======================================================= */}

<div className="grid grid-cols-12 gap-6 mb-16">

<div className="col-span-6">

<input

type="text"

placeholder="Search premium services..."

value={searchTerm}

onChange={(e)=>setSearchTerm(e.target.value)}

className="
w-full
bg-[#101010]
border
border-[#2A3A34]
px-6
py-5
outline-none
focus:border-[#C7AD74]
"

/>

</div>

<div className="col-span-3">

<select

value={categoryFilter}

onChange={(e)=>setCategoryFilter(e.target.value)}

className="
w-full
bg-[#101010]
border
border-[#2A3A34]
px-6
py-5
"

>

<option>All</option>

<option>Development</option>

<option>Design</option>

<option>Marketing</option>

<option>Writing</option>

<option>AI Services</option>

</select>

</div>

<div className="col-span-3">

<select

className="
w-full
bg-[#101010]
border
border-[#2A3A34]
px-6
py-5
"

>

<option>Newest</option>

<option>Oldest</option>

<option>Price ↑</option>

<option>Price ↓</option>

</select>

</div>

</div>

  {filteredServices.map((service) => (

<motion.div

key={service.id}

whileHover={{
    y:-10,
    transition:{duration:.25}
}}

className="
relative
overflow-hidden
border
border-[#2A3A34]
bg-gradient-to-br
from-[#151515]
to-[#090909]
mb-12
group
"

>

<div className="absolute right-0 top-0 w-64 h-64 bg-[#C7AD74]/5 blur-[120px]" />

<div className="grid lg:grid-cols-[420px_1fr]">

{/* IMAGE */}

<div className="relative overflow-hidden">

{service.imageUrl ? (

<img

src={service.imageUrl}

alt={service.title}

className="
w-full
h-full
object-cover
transition-all
duration-700
group-hover:scale-105
"

/>

) : (

<div className="h-full min-h-[320px] flex items-center justify-center bg-[#111] text-zinc-500">

No Image

</div>

)}

<div className="absolute top-6 left-6 bg-black/70 backdrop-blur-xl px-5 py-2 border border-[#C7AD74]">

<span className="uppercase tracking-[0.2em] text-[11px] text-[#C7AD74]">

{service.category}

</span>

</div>

</div>

{/* CONTENT */}

<div className="p-12 flex flex-col justify-between">

<div>

<div className="flex justify-between items-start">

<div>

<h2 className="font-serif text-5xl text-[#F5F3EC]">

{service.title}

</h2>

<p className="mt-6 text-zinc-400 leading-9 max-w-3xl">

{service.description}

</p>

</div>

<div className="text-right">

<p className="uppercase tracking-[0.2em] text-[11px] text-zinc-500">

Starting At

</p>

<h3 className="font-serif text-5xl text-[#C7AD74] mt-3">

${service.packages.basic.price}

</h3>

</div>

</div>

{/* METRICS */}

<div className="grid grid-cols-4 gap-8 mt-14 border-t border-[#2A3A34] pt-10">

<div>

<p className="uppercase text-[10px] tracking-[0.25em] text-zinc-500">

Delivery

</p>

<h4 className="mt-3 text-xl">

{service.packages.basic.deliveryTime || "--"}

</h4>

</div>

<div>

<p className="uppercase text-[10px] tracking-[0.25em] text-zinc-500">

Revisions

</p>

<h4 className="mt-3 text-xl">

{service.packages.basic.revisions}

</h4>

</div>

<div>

<p className="uppercase text-[10px] tracking-[0.25em] text-zinc-500">

Provider

</p>

<h4 className="mt-3 text-xl">

{service.providerName}

</h4>

</div>

<div>

<p className="uppercase text-[10px] tracking-[0.25em] text-zinc-500">

Status

</p>

<h4

className={`

mt-3

font-semibold

${service.status==="Active"

? "text-green-400"

: "text-yellow-400"}

`}

>

● {service.status}

</h4>

</div>

</div>

</div>

{/* BUTTONS */}

<div className="flex justify-between items-center mt-14">

<div className="flex gap-4">

<Link href={`/services/${service.id}`}>

<button className="px-7 py-3 border border-[#C7AD74] hover:bg-[#C7AD74] hover:text-black transition-all">

View Service

</button>

</Link>

{service.providerEmail && (

<a href={`mailto:${service.providerEmail}`}>

<button className="px-7 py-3 bg-[#C7AD74] text-black">

Contact

</button>

</a>

)}

</div>

{service.userId===user.uid && (

<div className="flex gap-6">

<button

onClick={()=>{
setEditingId(service.id);

setNewService({

title:service.title,
description:service.description,
category:service.category,
imageUrl:service.imageUrl || "",
tags:service.tags || [],
requirements:service.requirements || "",
portfolio:service.portfolio || [],
faq:service.faq || [],
status:service.status,

packages:service.packages

});

setShowCreate(true);

}}

className="text-blue-400 hover:text-white"

>

Edit

</button>

<button

onClick={()=>deleteService(service.id)}

className="text-red-400 hover:text-red-300"

>

Delete

</button>

</div>

)}

</div>

</div>

</div>

</motion.div>

))}

  <ServiceForm
  showCreate={showCreate}
  editingId={editingId}
  error={error}
  publishing={publishing}
  newService={newService}
  setNewService={setNewService}
  createService={createService}
  updateService={updateService}
  setShowCreate={setShowCreate}
  setEditingId={setEditingId}
  setError={setError}
 selectedImage={selectedImage}
setSelectedImage={setSelectedImage}
portfolioFiles={portfolioFiles}
setPortfolioFiles={setPortfolioFiles}
/>
        </div>
       </main>
      </div>
    
  );
}
