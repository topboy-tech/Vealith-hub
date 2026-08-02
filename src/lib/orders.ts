import {
addDoc,
collection,
doc,
updateDoc,
serverTimestamp,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

export async function createOrder(data:any){

const {

user,

seller,

service,

selectedPackage,

buyerRequirements,

router,

}=data;

const orderRef=await addDoc(

collection(db,"orders"),

{

buyerId:user.uid,

buyerName:user.displayName || user.email || "",

sellerId:service.userId,

sellerName:
seller?.displayName || service.providerName,

serviceId:service.id,

serviceTitle:service.title,

serviceImage:service.imageUrl || "",

selectedPackage,

price:Number(
service.packages[selectedPackage].price
),

deliveryTime:
service.packages[selectedPackage].deliveryTime,

revisions:
service.packages[selectedPackage].revisions,

requirements:service.requirements || "",

buyerRequirements,

deliveryMessage:"",

deliveryFiles:[],

completedAt:null,

acceptedAt:null,

deliveredAt:null,

cancelledAt:null,

revisionCount:0,

status:"Pending",

createdAt:serverTimestamp(),

}

);

const conversationRef=await addDoc(

collection(db,"conversations"),

{

orderId:orderRef.id,

serviceId:service.id,

serviceTitle:service.title,

serviceImage:service.imageUrl || "",

sellerId:service.userId,

buyerId:user.uid,

sellerName:
seller?.displayName ||
service.providerName,

buyerName:
user.displayName ||
user.email,

members:[

user.uid,

service.userId,

],

selectedPackage,

price:Number(
service.packages[selectedPackage].price
),

status:"Pending",

lastMessage:"Order created",

lastMessageAt:serverTimestamp(),

unread:{

[user.uid]:0,

[service.userId]:1,

},

createdAt:serverTimestamp(),

}

);

await updateDoc(

doc(db,"orders",orderRef.id),

{

conversationId:conversationRef.id,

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

type:"ORDER_CREATED",

title:service.title,

package:selectedPackage,

price:Number(
service.packages[selectedPackage].price
),

createdAt:serverTimestamp(),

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

type:"system",

event:"created",

text:`${service.title} order has been created.`,

createdAt:serverTimestamp(),

}

);

router.push(`/orders/${orderRef.id}`);

}