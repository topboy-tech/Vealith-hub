'use client';

import { collection, getDocs, updateDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function MigrateUsers() {

  const migrate = async () => {

    const snap = await getDocs(
      collection(db, "users")
    );

    for (const user of snap.docs) {

      const data = user.data();

      const updates: any = {};

      if (!data.email) {
        updates.email = "";
      }

      if (!data.status) {
        updates.status = "active";
      }

      if (!data.role) {
        updates.role = "user";
      }

      await updateDoc(
        doc(db, "users", user.id),
        updates
      );

    }

    alert("Migration Complete.");

  };

  return (

    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center">

      <h1 className="text-5xl font-bold">
        User Migration
      </h1>

      <p className="mt-4 text-zinc-500">
        Add missing fields to every user.
      </p>

      <button

        onClick={migrate}

        className="mt-10 rounded-2xl bg-blue-600 px-8 py-4 font-semibold"

      >

        Run Migration

      </button>

    </div>

  );

}