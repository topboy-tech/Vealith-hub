import {
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "@/lib/firebase";

export async function sendNotification({
  userId,
  title,
  message,
  link,
}: {
  userId: string;
  title: string;
  message: string;
  link?: string;
}) {
  if (!userId) return;

  await addDoc(
    collection(db, "notifications"),
    {
      userId,

      title,

      message,

      link: link || "",

      read: false,

      createdAt: serverTimestamp(),
    }
  );
}