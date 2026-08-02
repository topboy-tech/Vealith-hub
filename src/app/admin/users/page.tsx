'use client';

import { useEffect, useState } from "react";

import { db } from "@/lib/firebase";
import {
  collection,
  doc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from "firebase/firestore";

type UserData = {
  id: string;

  displayName?: string;

  email?: string;

  photoURL?: string;

  role?: string;

  status?: string;

  location?: string;

  industry?: string;

  bio?: string;

  skills?: string;

  targetIncome?: string;

  experienceLevel?: string;

  trustScore?: number;
};

export default function ManageUsers() {

  const [users, setUsers] = useState<UserData[]>([]);
  const [search, setSearch] = useState("");

const [selectedUser, setSelectedUser] =
  useState<UserData | null>(null);

  const filteredUsers = users.filter((user) => {
  const query = search.toLowerCase();

  return (
    (user.displayName || "")
      .toLowerCase()
      .includes(query) ||

    (user.email || "")
      .toLowerCase()
      .includes(query)
  );
});

const toggleAdmin = async (user: UserData) => {
  try {
    await updateDoc(doc(db, "users", user.id), {
      role: user.role === "admin" ? "user" : "admin",
    });
  } catch (err) {
    console.error(err);
    alert("Failed to update role.");
  }
};

const toggleSuspend = async (user: UserData) => {
  try {
    await updateDoc(doc(db, "users", user.id), {
      status:
        user.status === "active"
          ? "suspended"
          : "active",
    });
  } catch (err) {
    console.error(err);
    alert("Failed to update status.");
  }
};

const deleteUser = async (user: UserData) => {
  const confirmDelete = confirm(
    `Delete ${user.displayName || "this user"}?`
  );

  if (!confirmDelete) return;

  try {
    await deleteDoc(doc(db, "users", user.id));

    if (selectedUser?.id === user.id) {
      setSelectedUser(null);
    }

    alert("User deleted.");
  } catch (err) {
    console.error(err);
    alert("Failed to delete user.");
  }
};

useEffect(() => {

  const unsubscribe = onSnapshot(

    collection(db, "users"),

    snapshot => {

      const data = snapshot.docs.map(doc => ({

        id: doc.id,

        ...(doc.data() as Omit<UserData,"id">)

      }));

      setUsers(data);

    }

  );

  return unsubscribe;

}, []);

  return (

    <div className="min-h-screen bg-zinc-950 text-white p-10">

      <h1 className="text-5xl font-bold">
        Manage Users
      </h1>

      <p className="text-zinc-500 mt-3">
        All registered users.
      </p>

      <p className="mt-2 text-blue-400">

Total Users: {filteredUsers.length}

</p>
      
      <div className="mt-8 mb-8">

  <input
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder="Search users by name or email..."
    className="
      w-full
      rounded-2xl
      bg-zinc-900
      border
      border-white/10
      px-6
      py-4
      outline-none
      focus:border-blue-500
    "
  />

  <div className="grid grid-cols-4 gap-6 mb-8">

  <div className="bg-zinc-900 rounded-2xl p-6">
    <p className="text-zinc-500">Users</p>
    <h2 className="text-4xl font-bold">
      {users.length}
    </h2>
  </div>

  <div className="bg-zinc-900 rounded-2xl p-6">
    <p className="text-zinc-500">Admins</p>
    <h2 className="text-4xl font-bold">
      {users.filter(u => u.role === "admin").length}
    </h2>
  </div>

  <div className="bg-zinc-900 rounded-2xl p-6">
    <p className="text-zinc-500">Active</p>
    <h2 className="text-4xl font-bold">
      {users.filter(u => (u.status ?? "active") === "active").length}
    </h2>
  </div>

  <div className="bg-zinc-900 rounded-2xl p-6">
    <p className="text-zinc-500">Suspended</p>
    <h2 className="text-4xl font-bold">
      {users.filter(u => u.status === "suspended").length}
    </h2>
  </div>

</div>

</div>

      <div className="mt-10 rounded-3xl overflow-hidden border border-white/10">
      
      

        <table className="w-full">

          <thead className="bg-zinc-900">

            <tr>

              <th className="p-5 text-left">User</th>

              <th className="p-5 text-left">Email</th>

              <th className="p-5 text-left">Role</th>

              <th className="p-5 text-left">Location</th>

             <th className="p-5 text-left">Industry</th>

<th className="p-5 text-left">
  Status
</th>

<th className="p-5 text-left">
  Actions
</th>
            </tr>

          </thead>

          <tbody>

            {filteredUsers.map(user => (

              <tr
                key={user.id}
                className="border-t border-white/5 hover:bg-zinc-900"
              >

                <td className="p-5 flex items-center gap-4">

                 <img
  src={user.photoURL || "/placeholder.png"}
  alt={user.displayName || "User"}
  className="w-12 h-12 rounded-full object-cover"
/>

                  <span>

                    {user.displayName || "Unnamed User"}

                  </span>

                </td>

                <td className="p-5">

                  {user.email}

                </td>

                <td className="p-5">

                  {user.role}

                </td>

                <td className="p-5">

                  {user.location}

                </td>
                

                <td className="p-5">

                  {user.industry}

                </td>

                <td className="p-5">

  <span
    className="
      px-3
      py-1
      rounded-full
      bg-blue-600
      text-sm
    "
  >
    {user.trustScore ?? 0}%
  </span>

</td>

                <th className="p-5 text-left">
  Trust
</th>

                <td className="p-5">

  <span
    className={`px-3 py-1 rounded-full text-xs font-semibold ${
      user.status === "active"
        ? "bg-green-600"
        : "bg-red-600"
    }`}
  >
    {user.status || "active"}
  </span>

</td>

               <td className="p-5">
  <div className="flex gap-2">

    <button
      onClick={() => setSelectedUser(user)}
      className="px-4 py-2 rounded-lg bg-zinc-700 hover:bg-zinc-600"
    >
      View
    </button>

    <button
      onClick={() => toggleAdmin(user)}
      className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500"
    >
      {user.role === "admin" ? "Demote" : "Promote"}
    </button>

    <button
      onClick={() => toggleSuspend(user)}
      className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-500"
    >
      {user.status === "active"
        ? "Suspend"
        : "Unsuspend"}
    </button>

    <button
  onClick={() => deleteUser(user)}
  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500"
>
  Delete
</button>

   

  

  </div>
  </td>


</tr>

            ))}

          </tbody>

        </table>

         {selectedUser && (
  <div
  className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
  onClick={() => setSelectedUser(null)}
>

    <div className="bg-zinc-900 rounded-3xl p-8 w-[700px] border border-white/10">

      <div className="flex items-center gap-6">

        <img
          src={selectedUser.photoURL || "/placeholder.png"}
          className="w-28 h-28 rounded-full object-cover"
        />

        <div>
          <h2 className="text-3xl font-bold">
            {selectedUser.displayName}
          </h2>

          <p className="text-zinc-400">
            {selectedUser.email}
          </p>

          <span className="inline-block mt-3 px-3 py-1 rounded-full bg-blue-600 text-sm">
            {selectedUser.role}
          </span>
        </div>

      </div>

      <div className="grid grid-cols-2 gap-6 mt-8">

        <div>
          <p className="text-zinc-500">Location</p>
          <p>{selectedUser.location || "-"}</p>
        </div>

        <div>
          <p className="text-zinc-500">Industry</p>
          <p>{selectedUser.industry || "-"}</p>
        </div>

        <div>
          <p className="text-zinc-500">Experience</p>
          <p>{selectedUser.experienceLevel || "-"}</p>
        </div>

        <div>
          <p className="text-zinc-500">Target Income</p>
          <p>${selectedUser.targetIncome || "-"}</p>
        </div>

      </div>

      <div className="mt-8">
        <p className="text-zinc-500 mb-2">Bio</p>
        <p>{selectedUser.bio || "No bio provided."}</p>
      </div>

      <div className="mt-6">
        <p className="text-zinc-500 mb-2">Skills</p>
        <p>{selectedUser.skills || "No skills listed."}</p>
      </div>

      <button
        onClick={() => setSelectedUser(null)}
        className="mt-8 w-full rounded-xl bg-red-600 py-3 hover:bg-red-500"
      >
        Close
      </button>

    </div>

  </div>
)}

      </div>

    </div>

  );

}