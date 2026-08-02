'use client';

import { useEffect, useMemo, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

type Order = {
  id: string;
  serviceTitle?: string;
  selectedPackage?: string;
  price?: string | number;
  status?: string;
  buyerName?: string;
  sellerName?: string;
  buyerId?: string;
  sellerId?: string;
  serviceImage?: string;
  deliveryTime?: string;
  createdAt?: any;
  orderId?: string;
};

const STATUS_OPTIONS = [
  "Pending",
  "Accepted",
  "In Progress",
  "Delivered",
  "Revision Requested",
  "Completed",
  "Cancelled",
];

const shortText = (value?: string, len = 14) =>
  value && value.length > len ? `${value.slice(0, len)}…` : value || "-";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "orders"), (snapshot) => {
      const data = snapshot.docs.map((item) => ({
        id: item.id,
        ...(item.data() as Omit<Order, "id">),
      }));

      setOrders(data);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const filteredOrders = useMemo(() => {
    const q = search.toLowerCase();

    return orders.filter((order) => {
      return (
        (order.serviceTitle || "").toLowerCase().includes(q) ||
        (order.buyerName || "").toLowerCase().includes(q) ||
        (order.sellerName || "").toLowerCase().includes(q) ||
        (order.selectedPackage || "").toLowerCase().includes(q) ||
        (order.status || "").toLowerCase().includes(q)
      );
    });
  }, [orders, search]);

  const updateStatus = async (orderId: string, status: string) => {
    await updateDoc(doc(db, "orders", orderId), {
      status,
    });

    if (selectedOrder?.id === orderId) {
      setSelectedOrder((prev) =>
        prev ? { ...prev, status } : prev
      );
    }
  };

  const deleteOrder = async (orderId: string) => {
    const confirmDelete = window.confirm(
      "Delete this order?"
    );

    if (!confirmDelete) return;

    await deleteDoc(doc(db, "orders", orderId));

    if (selectedOrder?.id === orderId) {
      setSelectedOrder(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
        Loading orders...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-10">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-5xl font-bold">
          Manage Orders
        </h1>

        <p className="text-zinc-500 mt-3">
          Review and manage marketplace orders.
        </p>

        <div className="grid grid-cols-4 gap-6 mt-8 mb-8">
          <div className="bg-zinc-900 rounded-2xl p-6 border border-white/10">
            <p className="text-zinc-500">Total Orders</p>
            <h2 className="text-4xl font-bold mt-2">
              {orders.length}
            </h2>
          </div>

          <div className="bg-zinc-900 rounded-2xl p-6 border border-white/10">
            <p className="text-zinc-500">Pending</p>
            <h2 className="text-4xl font-bold mt-2">
              {orders.filter((o) => o.status === "Pending").length}
            </h2>
          </div>

          <div className="bg-zinc-900 rounded-2xl p-6 border border-white/10">
            <p className="text-zinc-500">In Progress</p>
            <h2 className="text-4xl font-bold mt-2">
              {
                orders.filter(
                  (o) =>
                    o.status === "Accepted" ||
                    o.status === "In Progress"
                ).length
              }
            </h2>
          </div>

          <div className="bg-zinc-900 rounded-2xl p-6 border border-white/10">
            <p className="text-zinc-500">Completed</p>
            <h2 className="text-4xl font-bold mt-2">
              {orders.filter((o) => o.status === "Completed").length}
            </h2>
          </div>
        </div>

        <div className="mb-8">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search orders by service, buyer, seller, status..."
            className="w-full rounded-2xl bg-zinc-900 border border-white/10 px-6 py-4 outline-none focus:border-blue-500"
          />
        </div>

        <div className="rounded-3xl overflow-hidden border border-white/10">
          <table className="w-full table-fixed">
            <thead className="bg-zinc-900">
              <tr>
                <th className="p-5 text-left">Service</th>
                <th className="p-5 text-left">Buyer</th>
                <th className="p-5 text-left">Seller</th>
                <th className="p-5 text-left">Package</th>
                <th className="p-5 text-left">Price</th>
                <th className="p-5 text-left">Status</th>
                <th className="p-5 text-left">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className="border-t border-white/5 hover:bg-zinc-900"
                >
                  <td className="p-5">
  <div className="flex items-center gap-4 min-w-0">
    <img
      src={order.serviceImage || "/placeholder.png"}
      alt={order.serviceTitle || "Service"}
      className="w-12 h-12 rounded-xl object-cover shrink-0"
    />
    <div className="min-w-0">
      <p className="font-medium truncate max-w-[180px]">
        {order.serviceTitle || "Untitled Service"}
      </p>
      <p className="text-xs text-zinc-500 truncate">
        {order.deliveryTime || "No delivery time"}
      </p>
    </div>
  </div>
</td>

                  <td className="p-5">
  <div className="max-w-[160px] truncate">
    <p className="font-medium truncate">
      {shortText(order.buyerName || order.buyerId)}
    </p>

    {order.buyerId && (
      <p className="text-xs text-zinc-500 truncate">
        {shortText(order.buyerId, 20)}
      </p>
    )}
  </div>
</td>

                  <td className="p-5">
  <div className="max-w-[160px] truncate">
    <p className="font-medium truncate">
      {shortText(order.sellerName || order.sellerId)}
    </p>

    {order.sellerId && (
      <p className="text-xs text-zinc-500 truncate">
        {shortText(order.sellerId, 20)}
      </p>
    )}
  </div>
</td>

                  <td className="p-5">
                    {order.selectedPackage || "-"}
                  </td>

                  <td className="p-5">
                    ${order.price || "-"}
                  </td>

                 <td className="p-5">
  <span
    className={`inline-flex whitespace-nowrap px-3 py-1 rounded-full text-xs font-semibold ${
      order.status === "Completed"
        ? "bg-green-600"
        : order.status === "Cancelled"
        ? "bg-red-600"
        : order.status === "Delivered"
        ? "bg-emerald-600"
        : order.status === "Revision Requested"
        ? "bg-orange-600"
        : "bg-blue-600"
    }`}
  >
    {order.status || "Pending"}
  </span>
</td>

                  <td className="p-5">
  <div className="flex flex-col gap-2 min-w-[120px]">
    <button
      onClick={() => setSelectedOrder(order)}
      className="w-full px-4 py-2 rounded-lg bg-zinc-700 hover:bg-zinc-600"
    >
      View
    </button>

    <button
      onClick={() => updateStatus(order.id, "Completed")}
      className="w-full px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500"
    >
      Complete
    </button>

    <button
      onClick={() => updateStatus(order.id, "Revision Requested")}
      className="w-full px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-500"
    >
      Revision
    </button>

    <button
      onClick={() => deleteOrder(order.id)}
      className="w-full px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500"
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

        {selectedOrder && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center">
            <div className="w-full max-w-4xl rounded-3xl bg-zinc-900 border border-white/10 p-8">
              <div className="flex justify-between items-start gap-6">
                <div>
                  <h2 className="text-3xl font-bold">
                    Order Details
                  </h2>
                  <p className="text-zinc-500 mt-2">
                    {selectedOrder.serviceTitle || "Untitled Order"}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-zinc-400 hover:text-white text-2xl"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-2 gap-8 mt-8">
                <div>
                  <img
                    src={selectedOrder.serviceImage || "/placeholder.png"}
                    alt={selectedOrder.serviceTitle || "Order"}
                    className="w-full h-72 object-cover rounded-2xl border border-white/10"
                  />
                </div>

                <div className="space-y-5">
                  <div>
                    <p className="text-zinc-500 text-sm">Buyer</p>
                    <p>{selectedOrder.buyerName || selectedOrder.buyerId || "-"}</p>
                  </div>

                  <div>
                    <p className="text-zinc-500 text-sm">Seller</p>
                    <p>{selectedOrder.sellerName || selectedOrder.sellerId || "-"}</p>
                  </div>

                  <div>
                    <p className="text-zinc-500 text-sm">Package</p>
                    <p>{selectedOrder.selectedPackage || "-"}</p>
                  </div>

                  <div>
                    <p className="text-zinc-500 text-sm">Price</p>
                    <p className="text-emerald-400 text-2xl font-bold">
                      ${selectedOrder.price || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-zinc-500 text-sm">Status</p>
                    <span
                      className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${
                        selectedOrder.status === "Completed"
                          ? "bg-green-600"
                          : selectedOrder.status === "Cancelled"
                          ? "bg-red-600"
                          : selectedOrder.status === "Delivered"
                          ? "bg-emerald-600"
                          : selectedOrder.status === "Revision Requested"
                          ? "bg-orange-600"
                          : "bg-blue-600"
                      }`}
                    >
                      {selectedOrder.status || "Pending"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <p className="text-zinc-500 text-sm mb-3">Quick Actions</p>
                <div className="flex flex-wrap gap-3">
                  {STATUS_OPTIONS.map((status) => (
                    <button
                      key={status}
                      onClick={() => updateStatus(selectedOrder.id, status)}
                      className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700"
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex gap-3">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 rounded-xl bg-zinc-700 py-3 hover:bg-zinc-600"
                >
                  Close
                </button>

                <button
                  onClick={() => deleteOrder(selectedOrder.id)}
                  className="flex-1 rounded-xl bg-red-600 py-3 hover:bg-red-500"
                >
                  Delete Order
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}