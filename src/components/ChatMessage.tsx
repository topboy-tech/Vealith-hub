'use client';

import { motion } from "framer-motion";

type Props = {
  mine: boolean;

  text: string;

  createdAt?: any;

  attachmentUrl?: string;

  attachmentName?: string;

  attachmentType?: string;

  senderId?: string;

  type?: string;

  event?: string;
};

export default function ChatMessage({
  mine,
  text,
  createdAt,
  attachmentUrl,
  attachmentName,
  attachmentType,
  senderId,
  type,
  event,
}: Props){

  if (type === "system") {

  const icon =
    event === "created"
      ? "🛒"
      : event === "accepted"
      ? "🟢"
      : event === "started"
      ? "🚀"
      : event === "delivered"
      ? "📦"
      : event === "revision"
      ? "🔄"
      : event === "completed"
      ? "✅"
      : event === "review"
      ? "⭐"
      : event === "cancelled"
      ? "❌"
      : "📢";

  return (

    <div className="flex justify-center my-8">

      <div
className="
max-w-xl
rounded-[28px]
border
border-blue-500/20
bg-gradient-to-br
from-zinc-900
to-zinc-950
px-8
py-6
text-center
shadow-xl"
>

        <div className="text-4xl mb-3">

          {icon}

        </div>

        <h3 className="text-xl font-semibold tracking-wide">

          {text}

        </h3>

        <p className="text-xs text-zinc-500 mt-3">

          {createdAt?.toDate?.().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}

        </p>

        {mine && (

<div className="mt-1 text-right">

<span className="text-[11px] text-blue-200/60">

✓ Delivered

</span>

</div>

)}

      </div>

    </div>

  );

}

  const isImage =
    attachmentType?.startsWith("image/");

  const isVideo =
    attachmentType?.startsWith("video/");

  const isAudio =
    attachmentType?.startsWith("audio/");

  return (

    <motion.div
initial={{ opacity: 0, y: 20 }}
animate={{ opacity: 1, y: 0 }}
transition={{ duration: 0.25 }}
className={`
flex
mb-5
${mine ? "justify-end" : "justify-start"}
`}
>

      <div
className={`
relative
max-w-[700px] w-fit
rounded-[26px]
px-6
py-5
shadow-xl
border
transition-all
duration-300

${
mine
? `
bg-gradient-to-br
from-[#2959FF]
to-[#4A68FF]
border-blue-400/20
text-white
ml-auto
`
: `
bg-[#171717]
border-white/10
text-white
`
}
`}
>

        {text && (
          <p className="whitespace-pre-wrap">
            {text}
          </p>
        )}

        {attachmentUrl && (

          <div className="mt-4">

            {isImage ? (

              <img
                src={attachmentUrl}
                alt={attachmentName}
                className="
rounded-3xl
max-h-[420px]
w-full
object-cover
border
border-white/10
hover:scale-[1.02]
transition"
              />

            ) : isVideo ? (

              <video
                controls
                className="rounded-2xl max-h-80"
              >
                <source src={attachmentUrl} />
              </video>

            ) : isAudio ? (

              <audio
                controls
                className="w-full"
              >
                <source src={attachmentUrl} />
              </audio>

            ) : (

              <a
href={attachmentUrl}
target="_blank"
className="
flex
items-center
gap-4
rounded-2xl
border
border-white/10
bg-black/20
p-4
hover:border-blue-500/40
hover:bg-black/40
transition"
>

              <div className="w-14 h-14 rounded-2xl bg-blue-500/20 flex items-center justify-center text-2xl">
📄
</div>

                <div className="font-semibold break-all">
                  {attachmentName}
                </div>

                <p className="text-sm text-zinc-400 mt-1">
                  Download File
                </p>

              </a>

            )}

          </div>

        )}

       <div
className={`mt-4 flex items-center ${
mine ? "justify-end" : "justify-start"
}`}
>
  <span
    className={`text-[10px] ${
      mine ? "text-blue-100/70" : "text-zinc-500"
    }`}
  >
    {createdAt?.toDate?.().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}
  </span>

  {mine && (
    <span className="ml-2 text-[10px] text-blue-200">
      ✓✓
    </span>
  )}
</div>

      </div>

    </motion.div>

  );
}