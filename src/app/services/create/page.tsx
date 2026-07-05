'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import ServiceHeader from '@/components/ServiceHeader';
import { useEffect } from 'react';

import {
  addDoc,
  collection,
  serverTimestamp,
} from 'firebase/firestore';

import { db } from '@/lib/firebase';

export default function CreateServicePage() {
  const { user } = useAuth();
  const router = useRouter();
  useEffect(() => {
  if (!user) {
    router.push('/login');
  }
}, [user, router]);
  
const [loading, setLoading] = useState(false);
 const [service, setService] = useState({
  title: '',
  description: '',
  category: 'Development',
  price: '',
  deliveryTime: '',
  tags: '',
  imageUrl: '',
});

  const createService = async () => {
    if (!user) return;
setLoading(true);
   if (
  !service.title ||
  !service.description ||
  !service.price
) {
      alert('Please complete all fields.');
      
      return;
    }

await addDoc(collection(db, 'services'), {
  ...service,
  price: Number(service.price),
  tags: service.tags
    .split(',')
    .map(tag => tag.trim()),
  userId: user.uid,
  providerName: user.email?.split('@')[0],
  providerEmail: user.email,
  createdAt: serverTimestamp(),
});
    alert('Service created successfully.');

    router.push('/services');
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-black text-white p-10">
      <div className="max-w-3xl mx-auto">

         <ServiceHeader />

        <h1 className="text-5xl font-bold mb-8">
          Create Service
        </h1>

        <input
          placeholder="Service Title"
          className="w-full p-4 mb-4 bg-zinc-900 rounded-xl"
          value={service.title}
          onChange={(e) =>
            setService({
              ...service,
              title: e.target.value,
            })
          }
        />

        <textarea
          placeholder="Description"
          className="w-full p-4 mb-4 bg-zinc-900 rounded-xl"
          rows={5}
          value={service.description}
          onChange={(e) =>
            setService({
              ...service,
              description: e.target.value,
            })
          }
        />

        <input
          placeholder="Category"
          className="w-full p-4 mb-4 bg-zinc-900 rounded-xl"
          value={service.category}
          onChange={(e) =>
            setService({
              ...service,
              category: e.target.value,
            })
          }
        />

        <input
          placeholder="Price"
          className="w-full p-4 mb-4 bg-zinc-900 rounded-xl"
          value={service.price}
          onChange={(e) =>
            setService({
              ...service,
              price: e.target.value,
            })
          }
        />

        <input
  placeholder="Image URL"
  className="w-full p-4 mb-4 bg-zinc-900 rounded-xl"
  value={service.imageUrl}
  onChange={(e) =>
    setService({
      ...service,
      imageUrl: e.target.value,
    })
  }
/>

  <input
  placeholder="Image URL"
  className="w-full p-4 mb-4 bg-zinc-900 rounded-xl"
  value={service.imageUrl}
  onChange={(e) =>
    setService({
      ...service,
      imageUrl: e.target.value,
    })
  }
/>

{service.imageUrl && (
  <img
    src={service.imageUrl}
    alt="Preview"
    className="w-full h-64 object-cover rounded-xl mb-4"
  />
)}

        <input
          placeholder="Delivery Time"
          className="w-full p-4 mb-4 bg-zinc-900 rounded-xl"
          value={service.deliveryTime}
          onChange={(e) =>
            setService({
              ...service,
              deliveryTime: e.target.value,
            })
          }
        />

        <input
          placeholder="Tags (comma separated)"
          className="w-full p-4 mb-8 bg-zinc-900 rounded-xl"
          value={service.tags}
          onChange={(e) =>
            setService({
              ...service,
              tags: e.target.value,
            })
          }
        />

        <button
  onClick={createService}
  disabled={loading}
  className="bg-emerald-600 px-8 py-4 rounded-xl font-semibold disabled:opacity-50"
>
  {loading ? 'Publishing...' : 'Publish Service'}
</button>

      </div>
    </div>
  );
}