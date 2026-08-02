'use client';

import { useEffect, useState } from "react";

import Link from "next/link";

import { useAuth } from "@/context/AuthContext";

import {

collection,

query,

where,

orderBy,

getDocs,

} from "firebase/firestore";

import { db } from "@/lib/firebase";

type Order = {

id:string;

serviceTitle:string;

serviceImage?:string;

buyerName:string;

selectedPackage:"basic"|"standard"|"premium";

price:number;

status:string;

createdAt?:any;

};

export default function SellerOrdersPage(){

const { user } = useAuth();

const [orders,setOrders]=useState<Order[]>([]);

const [loading,setLoading]=useState(true);

useEffect(()=>{

const loadOrders=async()=>{

if(!user) return;

const q=query(

collection(db,"orders"),

where("sellerId","==",user.uid),

orderBy("createdAt","desc")

);

const snap=await getDocs(q);

setOrders(

snap.docs.map(doc=>({

id:doc.id,

...(doc.data() as Omit<Order,"id">),

}))

);

setLoading(false);

};

loadOrders();

},[user]);

if(loading){

return(

<div className="min-h-screen bg-black text-white flex items-center justify-center">

Loading Seller Orders...

</div>

);

}

return(

<div className="min-h-screen bg-black text-white p-10">

<h1 className="text-5xl font-bold mb-10">

Seller Orders

</h1>

<div className="space-y-6">

{orders.map(order=>(

<div

key={order.id}

className="bg-zinc-900 rounded-3xl border border-white/10 p-6"

>

<div className="flex justify-between items-center">

<div className="flex gap-5 items-center">

{order.serviceImage && (

<img

src={order.serviceImage}

className="w-20 h-20 rounded-2xl object-cover"

/>

)}

<div>

<h2 className="text-2xl font-bold">

{order.serviceTitle}

</h2>

<p className="text-zinc-400">

Buyer: {order.buyerName}

</p>

<p className="text-zinc-500">

{order.selectedPackage.toUpperCase()} Package

</p>

</div>

</div>

<div className="text-right">

<p className="text-emerald-400 text-2xl">

${order.price}

</p>

<p className="text-yellow-400">

{order.status}

</p>

<Link

href={`/orders/${order.id}`}

className="inline-block mt-4 bg-blue-600 px-5 py-2 rounded-xl"

>

View Order

</Link>

</div>

</div>

</div>

))}

{orders.length===0 && (

<div className="text-zinc-500">

No orders yet.

</div>

)}

</div>

</div>

);

}