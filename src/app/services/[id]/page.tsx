'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  doc,
  getDoc,
  setDoc,
} from 'firebase/firestore';

import { db } from '@/lib/firebase';
import ServiceHeader from '@/components/ServiceHeader';

import { useAuth } from '@/context/AuthContext';

type Service = {
  id: string;
  title: string;
  description: string;
  category: string;
  price: string;

  priceType: string;
  deliveryTime: string;
  revisions: number;

  tags: string[];

  providerName: string;
  providerEmail?: string;

  userId: string;
  imageUrl?: string;

  createdAt?: any;
};

export default function ServicePage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [service, setService] =
    useState<Service | null>(null);

  const [notFound, setNotFound] =
    useState(false);

    const [savedServices, setSavedServices] =
  useState<string[]>([]);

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

  useEffect(() => {
    const loadService = async () => {
      const docRef = doc(
        db,
        'services',
        id as string
      );

      const snapshot =
        await getDoc(docRef);

      if (snapshot.exists()) {
        setService({
          id: snapshot.id,
          ...(snapshot.data() as Omit<
            Service,
            'id'
          >),
        });
      } else {
        setNotFound(true);
      }
    };

   loadService();

if (user) {
  loadSavedServices();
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
  <div className="min-h-screen bg-[#0a0a0a] flex text-white">

    {/* Sidebar */}
    <div className="w-72 bg-zinc-950 border-r border-white/10 p-8 flex flex-col fixed h-full z-50">
      <div className="flex items-center gap-4 mb-16">
        <div className="w-12 h-12 bg-linear-to-br from-blue-500 via-indigo-500 to-purple-500 rounded-3xl flex items-center justify-center text-3xl font-bold">
          OS
        </div>

        <div>
          <div className="font-bold text-3xl tracking-tighter">
            Opportunity OS
          </div>

          <p className="text-xs text-emerald-400">
            v0.1 • Alpha
          </p>
        </div>
      </div>

      <nav className="space-y-3 flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
        {/* Add your sidebar links here */}
      </nav>
    </div>

    {/* Main content */}
    <div className="flex-1 ml-72 p-10 max-w-4xl">
      <ServiceHeader />


      {service.imageUrl && (
        <img
          src={service.imageUrl}
          alt={service.title}
          className="w-full h-96 object-cover rounded-3xl mb-8"
        />
      )}

      <h1 className="text-5xl font-bold mb-4">
        {service.title}
      </h1>

      <p className="text-blue-400 mb-6">
        {service.category}
      </p>

      <p className="text-2xl text-green-400 mb-8">
        {service.price}
      </p>

      <p className="text-lg mb-8">
        {service.description}
      </p>

      <p className="text-zinc-400 mb-6">
        By {service.providerName}
      </p>

      <div className="flex gap-3 mt-4"></div>
  {service.providerEmail && (
    <a
      href={`mailto:${service.providerEmail}`}
      className="bg-blue-600 px-4 py-2 rounded-xl"
    >
      Contact Provider
    </a>
  )}

  <button
    onClick={() =>
      toggleSaveService(service.id)
    }
    className="bg-yellow-600 px-4 py-2 rounded-xl"
  >
    {savedServices.includes(service.id)
      ? 'Saved'
      : 'Save'}
  </button>
</div>
    </div>
  );
}