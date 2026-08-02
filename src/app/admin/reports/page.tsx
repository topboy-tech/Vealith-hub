'use client';

import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

type Report = {
  id: string;
  reporterName?: string;
  reporterId?: string;
  reportedUser?: string;
  reportedUserId?: string;
  reason?: string;
  description?: string;
  status?: string;
  createdAt?: any;
};

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, "reports"),
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<Report, "id">),
        }));

        setReports(data);
      }
    );

    return unsubscribe;
  }, []);

  const resolveReport = async (id: string) => {
    await updateDoc(doc(db, "reports", id), {
      status: "Resolved",
    });
  };

  const deleteReport = async (id: string) => {
    if (!confirm("Delete this report?")) return;

    await deleteDoc(doc(db, "reports", id));
  };

  const filteredReports = reports.filter((report) => {
    const q = search.toLowerCase();

    return (
      (report.reporterName || "").toLowerCase().includes(q) ||
      (report.reportedUser || "").toLowerCase().includes(q) ||
      (report.reason || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-10">

      <h1 className="text-5xl font-bold">
        Reports Center
      </h1>

      <p className="text-zinc-500 mt-2">
        Review reports submitted by users.
      </p>

      <div className="grid grid-cols-3 gap-6 mt-8 mb-8">

        <div className="bg-zinc-900 rounded-2xl p-6">
          <p className="text-zinc-500">Total Reports</p>
          <h2 className="text-4xl font-bold">
            {reports.length}
          </h2>
        </div>

        <div className="bg-zinc-900 rounded-2xl p-6">
          <p className="text-zinc-500">Pending</p>
          <h2 className="text-4xl font-bold">
            {reports.filter(r => r.status !== "Resolved").length}
          </h2>
        </div>

        <div className="bg-zinc-900 rounded-2xl p-6">
          <p className="text-zinc-500">Resolved</p>
          <h2 className="text-4xl font-bold">
            {reports.filter(r => r.status === "Resolved").length}
          </h2>
        </div>

      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search reports..."
        className="w-full mb-8 rounded-xl bg-zinc-900 border border-white/10 px-5 py-4 outline-none"
      />

      <div className="rounded-3xl overflow-hidden border border-white/10">

        <table className="w-full">

          <thead className="bg-zinc-900">

            <tr>
              <th className="p-5 text-left">Reporter</th>
              <th className="p-5 text-left">Reported User</th>
              <th className="p-5 text-left">Reason</th>
              <th className="p-5 text-left">Status</th>
              <th className="p-5 text-left">Actions</th>
            </tr>

          </thead>

          <tbody>

            {filteredReports.map((report) => (

              <tr
                key={report.id}
                className="border-t border-white/5 hover:bg-zinc-900"
              >

                <td className="p-5">
                  {report.reporterName}
                </td>

                <td className="p-5">
                  {report.reportedUser}
                </td>

                <td className="p-5">
                  {report.reason}
                </td>

                <td className="p-5">

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      report.status === "Resolved"
                        ? "bg-green-600"
                        : "bg-orange-600"
                    }`}
                  >
                    {report.status || "Pending"}
                  </span>

                </td>

                <td className="p-5">

                  <div className="flex gap-2">

                    <button
                      onClick={() => setSelectedReport(report)}
                      className="px-4 py-2 rounded-lg bg-zinc-700 hover:bg-zinc-600"
                    >
                      View
                    </button>

                    <button
                      onClick={() => resolveReport(report.id)}
                      className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500"
                    >
                      Resolve
                    </button>

                    <button
                      onClick={() => deleteReport(report.id)}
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

      </div>

      {selectedReport && (

        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">

          <div className="bg-zinc-900 rounded-3xl w-[700px] p-8 border border-white/10">

            <h2 className="text-3xl font-bold mb-6">
              Report Details
            </h2>

            <div className="space-y-4">

              <div>
                <p className="text-zinc-500">Reporter</p>
                <p>{selectedReport.reporterName}</p>
              </div>

              <div>
                <p className="text-zinc-500">Reported User</p>
                <p>{selectedReport.reportedUser}</p>
              </div>

              <div>
                <p className="text-zinc-500">Reason</p>
                <p>{selectedReport.reason}</p>
              </div>

              <div>
                <p className="text-zinc-500">Description</p>
                <p>{selectedReport.description || "No description."}</p>
              </div>

            </div>

            <button
              onClick={() => setSelectedReport(null)}
              className="w-full mt-8 bg-red-600 hover:bg-red-500 rounded-xl py-3"
            >
              Close
            </button>

          </div>

        </div>

      )}

    </div>
  );
}