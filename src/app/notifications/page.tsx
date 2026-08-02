'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  updateDoc,
  doc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

type Notification = {
  id: string;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt?: any;
};

export default function NotificationsPage() {
  const { user } = useAuth();

  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotifications(
        snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<Notification, 'id'>),
        }))
      );
    });

    return unsubscribe;
  }, [user]);

  const markAsRead = async (id: string) => {
    await updateDoc(doc(db, 'notifications', id), {
      read: true,
    });
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-10">
      <h1 className="text-5xl font-bold mb-10">
        Notifications
      </h1>

      <div className="space-y-4">
        {notifications.length === 0 ? (
          <div className="bg-zinc-900 rounded-3xl p-8 text-zinc-400">
            No notifications yet.
          </div>
        ) : (
          notifications.map((notification) => (
            <div
              key={notification.id}
              onClick={() => markAsRead(notification.id)}
              className={`rounded-3xl p-6 cursor-pointer transition border ${
                notification.read
                  ? 'bg-zinc-900 border-zinc-800'
                  : 'bg-blue-950 border-blue-500'
              }`}
            >
              <h2 className="text-xl font-bold">
                {notification.title}
              </h2>

              <p className="mt-2 text-zinc-300">
                {notification.message}
              </p>

              {notification.createdAt && (
                <p className="mt-4 text-sm text-zinc-500">
                  {notification.createdAt
                    ?.toDate?.()
                    .toLocaleString()}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}