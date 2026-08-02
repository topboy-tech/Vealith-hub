'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
} from 'firebase/firestore';

import { db } from '@/lib/firebase';

import Link from 'next/link';

type Order = {
  id: string;

  serviceId: string;
  serviceTitle: string;

  buyerId: string;
  sellerId: string;

  selectedPackage: "basic" | "standard" | "premium";

  price: number;

  deliveryTime: string;

  status:
    | "Pending"
    | "Accepted"
    | "In Progress"
    | "Delivered"
    | "Completed"
    | "Cancelled";

  createdAt?: any;
};

export default function OrdersPage() {

  const { user } = useAuth();

  const [orders, setOrders] =
    useState<Order[]>([]);

  useEffect(() => {

    const loadOrders = async () => {

      if (!user) return;

      const q = query(
        collection(db, "orders"),
        where("buyerId", "==", user.uid),
        orderBy("createdAt", "desc")
      );

      const snapshot = await getDocs(q);

      setOrders(
        snapshot.docs.map(doc => ({
          id: doc.id,
          ...(doc.data() as Omit<Order, "id">)
        }))
      );

    };

    loadOrders();

  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        Please log in.
      </div>
    );
  }

  return (

    <div className="min-h-screen bg-black text-white p-10">

      <h1 className="text-5xl font-bold mb-10">
        My Orders
      </h1>

      <div className="space-y-6">

        {orders.map(order => (

          <div
            key={order.id}
            className="bg-zinc-900 rounded-3xl p-6 border border-white/10"
          >

            <div className="flex justify-between items-center">

              <div>

                <h2 className="text-2xl font-bold">
                  {order.serviceTitle}
                </h2>

                <p className="text-zinc-400">
                  {order.selectedPackage
  ? order.selectedPackage.toUpperCase()
  : "UNKNOWN"} Package
                </p>

              </div>

              <div className="text-right">

                <p className="text-emerald-400 text-2xl">
                  ${order.price}
                </p>

                <p className="text-yellow-400">
                  {order.status}
                </p>

              </div>

            </div>

            <Link
              href={`/orders/${order.id}`}
              className="inline-block mt-6 bg-blue-600 px-5 py-3 rounded-xl"
            >
              View Order
            </Link>

          </div>

        ))}

        {orders.length === 0 && (
          <div className="text-zinc-500">
            You haven't placed any orders yet.
          </div>
        )}

      </div>

    </div>

  );
}