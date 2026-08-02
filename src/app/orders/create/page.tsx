'use client';

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";

import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { createOrder } from "@/lib/orders";

export default function CreateOrderPage() {

const router = useRouter();

const params = useSearchParams();

const { user } = useAuth();

useEffect(() => {

const run = async () => {

if (!user) return;

const serviceId = params.get("serviceId");

const selectedPackage = params.get("package") as
"basic" | "standard" | "premium";

if (!serviceId) return;

const serviceSnap = await getDoc(
doc(db, "services", serviceId)
);

if (!serviceSnap.exists()) return;

const service = {
id: serviceSnap.id,
...(serviceSnap.data() as any),
};

const sellerSnap = await getDoc(
doc(db, "users", service.userId)
);

const seller = sellerSnap.exists()
? sellerSnap.data()
: null;

const buyerRequirements = JSON.parse(

sessionStorage.getItem("buyerRequirements") || "{}"

);

await createOrder({

user,

seller,

service,

selectedPackage,

buyerRequirements,

router,

});

};

run();

}, [user]);

return (

<div className="min-h-screen bg-black text-white flex items-center justify-center">

Creating your order...

</div>

);

}