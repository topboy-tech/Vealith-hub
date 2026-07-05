'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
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

import {
  ref,
  uploadBytes,
  getDownloadURL,
} from 'firebase/storage';

import { db, storage } from '@/lib/firebase';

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
  await deleteDoc(doc(db, 'services', id));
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

if (selectedImage) {
  const imageRef = ref(
    storage,
    `services/${user.uid}/${Date.now()}-${selectedImage.name}`
  );

  await uploadBytes(imageRef, selectedImage);

  imageUrl = await getDownloadURL(imageRef);
}

  try {
    await addDoc(
      collection(db, 'services'),
      {
  ...newService,
  imageUrl,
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
    await updateDoc(
  doc(db, 'services', editingId),
  {
    title: newService.title,
    description: newService.description,
    category: newService.category,
    imageUrl: newService.imageUrl,

    tags: newService.tags,
    requirements: newService.requirements,
    portfolio: newService.portfolio,
    faq: newService.faq,
    status: newService.status,
    packages: newService.packages,
  }
);

    setEditingId('');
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

    loadServices();
  } catch {
    setError('Failed to update service.');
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
    <div className="max-w-7xl mx-auto px-10 py-10">

      <ServiceHeader />

      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">
          Services Marketplace
        </h1>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setEditingId('');
            setError('');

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

            setShowCreate(true);
          }}
          className="bg-blue-600 px-6 py-3 rounded-xl z-50 relative"
        >
          Create Service
        </motion.button>
      </div>

    <div className="flex gap-4 mb-8">
  <input
    type="text"
    placeholder="Search services..."
    value={searchTerm}
    onChange={(e) =>
      setSearchTerm(e.target.value)
    }
    className="flex-1 bg-zinc-900 p-4 rounded-xl"
  />

  <select
    value={categoryFilter}
    onChange={(e) =>
      setCategoryFilter(e.target.value)
    }
    className="bg-zinc-900 p-4 rounded-xl"
  >
    <option>All</option>
    <option>Development</option>
    <option>Design</option>
    <option>Marketing</option>
    <option>Writing</option>
    <option>AI Services</option>
  </select>
</div>

{filteredServices.length === 0 && (
  <div className="text-center py-20 text-zinc-500">
    No services found.
  </div>
)}

    {filteredServices.map((service) => (
  <div
    key={service.id}
    className="bg-zinc-900 p-6 rounded-2xl mb-6"
  >
    <Link href={`/services/${service.id}`}>
      <div className="cursor-pointer hover:bg-zinc-800 transition rounded-2xl">
       
        <div className="w-full h-52 rounded-xl mb-4 overflow-hidden bg-zinc-800"> 
           {service.imageUrl ? ( 
               <img      src={service.imageUrl}  
                   alt={service.title}  
                       className="w-full h-full object-cover"  
                           onError={(e) => {     
                               e.currentTarget.style.display = 'none';      }}   
                                />  ) : (    <div className="w-full h-full flex items-center justify-center text-zinc-500">  
                                    No image  
                                      </div> 
                                     )}
                                     </div>

        <h2 className="text-2xl font-bold">
          {service.title}
        </h2>

        <p className="text-blue-400">
          {service.category}
        </p>

        <p className="mt-4">
          {service.description}
        </p>

      <p className="mt-4 text-green-400">
  From {service.packages.basic.price}
</p>

        <p className="text-sm text-zinc-500 mt-3">
          By {service.providerName}
        </p>
      </div>
    </Link>

    {service.providerEmail && (
      <a
        href={`mailto:${service.providerEmail}`}
        className="inline-block mt-4 bg-blue-600 px-4 py-2 rounded-xl"
      >
        Contact Provider
      </a>
    )}

    <div className="flex gap-4 mt-4">
      {service.userId === user.uid && (
        <>
          <button
            onClick={() => {
              setEditingId(service.id);

              setNewService({
  title: service.title,
  description: service.description,
  category: service.category,

  imageUrl: service.imageUrl || '',

  tags: service.tags || [],

  requirements: service.requirements || '',

  portfolio: service.portfolio || [],

  faq: service.faq || [],

  status: service.status || 'Active',

  packages: service.packages ?? {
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

              setShowCreate(true);
            }}
            className="text-blue-400"
          >
            Edit
          </button>

          <button
            onClick={() => deleteService(service.id)}
            className="text-red-400"
          >
            Delete
          </button>
        </>
      )}
    </div>
  </div>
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
/>

       </div>
  </div>
);
}
