import {
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

type Report = {
  reporterId: string;
  reportedUserId: string;
  conversationId?: string;
  orderId?: string;
  serviceId?: string;
  reason: string;
  description: string;
};

export async function reportUser(data: Report) {
  const reportRef = await addDoc(
    collection(db, "reports"),
    {
      ...data,
      status: "Pending",
      createdAt: serverTimestamp(),
    }
  );

  await addDoc(
    collection(db, "adminNotifications"),
    {
      type: "report",

      reportId: reportRef.id,

      title: "New User Report",

      message: `${data.reason}`,

      read: false,

      createdAt: serverTimestamp(),
    }
  );
}