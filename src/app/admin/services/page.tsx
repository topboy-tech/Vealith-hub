'use client';

import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

type Service = {
  id: string;

  title?: string;

  description?: string;

  category?: string;

  price?: number;

  imageUrl?: string;

  ownerName?: string;

  ownerId?: string;

  status?: string;

  featured?: boolean;
};

export default function ManageServices() {

  const [services, setServices] = useState<Service[]>([]);

  const [search, setSearch] = useState("");
  const [selectedService, setSelectedService] =
  useState<Service | null>(null);

  useEffect(() => {

    const unsubscribe = onSnapshot(

      collection(db, "services"),

      snapshot => {

        const data = snapshot.docs.map(doc => ({

          id: doc.id,

          ...(doc.data() as Omit<Service,"id">)

        }));

        setServices(data);

      }

    );

    return unsubscribe;

  }, []);

  const filtered = services.filter(service =>
    (service.title || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const approveService = async (id: string) => {
  await updateDoc(doc(db, "services", id), {
    status: "Approved",
  });
};

const rejectService = async (id: string) => {
  await updateDoc(doc(db, "services", id), {
    status: "Rejected",
  });
};

const featureService = async (
  id: string,
  featured: boolean
) => {
  await updateDoc(doc(db, "services", id), {
    featured: !featured,
  });
};

const deleteService = async (id: string) => {
  if (!confirm("Delete this service?")) return;

  await deleteDoc(doc(db, "services", id));
};

  return (

    <div className="min-h-screen bg-zinc-950 text-white p-10">

      <h1 className="text-5xl font-bold">

        Manage Services

      </h1>

      <p className="text-zinc-500 mt-3">

        Moderate every marketplace listing.

      </p>

      <div className="mt-8">

<input

value={search}

onChange={(e)=>setSearch(e.target.value)}

placeholder="Search services..."

className="w-full rounded-2xl bg-zinc-900 border border-white/10 p-5 outline-none"

/>

</div>

<div className="mt-10 rounded-3xl overflow-hidden border border-white/10">

<table className="w-full">

<thead className="bg-zinc-900">

<tr>

<th className="p-5 text-left">
Service
</th>

<th className="p-5 text-left">
Owner
</th>

<th className="p-5 text-left">
Category
</th>

<th className="p-5 text-left">
Price
</th>

<th className="p-5 text-left">
Status
</th>

<th className="p-5 text-left">
Actions
</th>

</tr>

</thead>

<tbody>

{filtered.map(service=>(

<tr
key={service.id}
className="border-t border-white/5 hover:bg-zinc-900"
>

<td className="p-5">

{service.title}

</td>

<td className="p-5">

{service.ownerName}

</td>

<td className="p-5">

{service.category}

</td>

<td className="p-5">

${service.price}

</td>

<td className="p-5">

<span
className={`px-3 py-1 rounded-full text-xs font-semibold ${
  service.status === "Approved"
    ? "bg-green-600"
    : service.status === "Rejected"
    ? "bg-red-600"
    : "bg-yellow-600"
}`}
>
  {service.status || "Pending"}
</span>

</td>

<td className="p-5">

<div className="flex flex-wrap gap-2">

    <button
  onClick={() => setSelectedService(service)}
  className="px-3 py-2 rounded-lg bg-zinc-700 hover:bg-zinc-600"
>
  View
</button>

<button
onClick={() => approveService(service.id)}
className="px-3 py-2 rounded-lg bg-green-600 hover:bg-green-500"
>
Approve
</button>

<button
onClick={() => rejectService(service.id)}
className="px-3 py-2 rounded-lg bg-orange-600 hover:bg-orange-500"
>
Reject
</button>

<button
onClick={() =>
featureService(
service.id,
service.featured || false
)
}
className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500"
>
{service.featured ? "Unfeature" : "Feature"}
</button>

<button
onClick={() => deleteService(service.id)}
className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-500"
>
Delete
</button>

</div>

</td>

</tr>

))}

</tbody>

</table>

</div>

{selectedService && (

<div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">

<div className="bg-zinc-900 rounded-3xl w-[850px] p-8 border border-white/10">

<div className="flex justify-between items-start">

<h2 className="text-3xl font-bold">

Service Details

</h2>

<button

onClick={() => setSelectedService(null)}

className="text-zinc-400 hover:text-white text-2xl"

>

✕

</button>

</div>

<div className="grid grid-cols-2 gap-8 mt-8">

<div>

<img

src={selectedService.imageUrl || "/placeholder.png"}

className="rounded-2xl w-full h-72 object-cover"

/>

</div>

<div>

<h3 className="text-3xl font-bold">

{selectedService.title}

</h3>

<p className="text-zinc-500 mt-3">

{selectedService.description}

</p>

<div className="mt-8 space-y-4">

<div>

<p className="text-zinc-500">

Owner

</p>

<p>

{selectedService.ownerName}

</p>

</div>

<div>

<p className="text-zinc-500">

Category

</p>

<p>

{selectedService.category}

</p>

</div>

<div>

<p className="text-zinc-500">

Price

</p>

<p className="text-green-400 text-2xl font-bold">

${selectedService.price}

</p>

</div>

<div>

<p className="text-zinc-500">

Status

</p>

<span
className={`px-3 py-1 rounded-full text-xs ${
selectedService.status==="Approved"
? "bg-green-600"
: selectedService.status==="Rejected"
? "bg-red-600"
: "bg-yellow-600"
}`}
>

{selectedService.status || "Pending"}

</span>

</div>

<div>

<p className="text-zinc-500">

Featured

</p>

<p>

{selectedService.featured
? "⭐ Featured"
: "No"}

</p>

</div>

</div>

</div>

</div>

<div className="flex gap-3 mt-10">

<button

onClick={() => approveService(selectedService.id)}

className="flex-1 rounded-xl bg-green-600 py-4 hover:bg-green-500"

>

Approve

</button>

<button

onClick={() => rejectService(selectedService.id)}

className="flex-1 rounded-xl bg-orange-600 py-4 hover:bg-orange-500"

>

Reject

</button>

<button

onClick={() => featureService(
selectedService.id,
selectedService.featured || false
)}

className="flex-1 rounded-xl bg-blue-600 py-4 hover:bg-blue-500"

>

{selectedService.featured
? "Unfeature"
: "Feature"}

</button>

<button

onClick={() => deleteService(selectedService.id)}

className="flex-1 rounded-xl bg-red-600 py-4 hover:bg-red-500"

>

Delete

</button>

</div>

</div>

</div>

)}

    </div>

    

  );

}