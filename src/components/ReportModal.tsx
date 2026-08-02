"use client";

import { motion } from "framer-motion";
import { useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit: (reason: string, description: string) => Promise<void>;
};

const reasons = [
  "Scam / Fraud",
  "Harassment",
  "Fake Service",
  "Spam",
  "Offensive Language",
  "Copyright Violation",
  "Other",
];

export default function ReportModal({
  open,
  onClose,
  onSubmit,
}: Props) {
  const [reason, setReason] = useState(reasons[0]);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const submit = async () => {
    setLoading(true);

    await onSubmit(reason, description);

    setLoading(false);

    setDescription("");

    onClose();
  };

  return (
    <div className="fixed inset-0 z-[999] bg-black/70 backdrop-blur-sm flex items-center justify-center">

      <motion.div
        initial={{ opacity: 0, scale: .95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg rounded-3xl bg-zinc-900 border border-white/10 p-8"
      >

        <h2 className="text-2xl font-bold">
          🚨 Report User
        </h2>

        <p className="text-zinc-400 mt-2">
          Tell us why you're reporting this user.
        </p>

        <div className="mt-8 space-y-3">

          {reasons.map((item) => (

            <button
              key={item}
              onClick={() => setReason(item)}
              className={`w-full rounded-2xl p-4 text-left transition ${
                reason === item
                  ? "bg-blue-600"
                  : "bg-zinc-800 hover:bg-zinc-700"
              }`}
            >
              {item}
            </button>

          ))}

        </div>

        <textarea
          placeholder="Additional details..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-6 w-full h-32 rounded-2xl bg-zinc-800 border border-white/10 p-4 outline-none"
        />

        <div className="flex justify-end gap-4 mt-8">

          <button
            onClick={onClose}
            className="px-6 py-3 rounded-2xl bg-zinc-700"
          >
            Cancel
          </button>

          <button
            disabled={loading}
            onClick={submit}
            className="px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-500"
          >
            {loading ? "Submitting..." : "Submit Report"}
          </button>

        </div>

      </motion.div>

    </div>
  );
}