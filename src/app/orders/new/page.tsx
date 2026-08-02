'use client';

import { useState } from "react";
import Toast from "@/components/Toast";
import { useRouter } from "next/navigation";

export default function NewOrderPage() {

const router = useRouter();

const [requirements,setRequirements]=useState("");

const [website,setWebsite]=useState("");

const [deadline,setDeadline]=useState("");

const [extraNotes,setExtraNotes]=useState("");

const [saving, setSaving] = useState(false);

const [toast, setToast] = useState({
  show: false,
  message: "",
  type: "success" as "success" | "error" | "info",
});

const showToast = (
  message: string,
  type: "success" | "error" | "info" = "success"
) => {
  setToast({
    show: true,
    message,
    type,
  });

  setTimeout(() => {
    setToast(prev => ({
      ...prev,
      show: false,
    }));
  }, 3000);
};

const submitRequirements = async () => {

const websiteRegex =
/^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/.*)?$/i;

const deadlineRegex =
/\b(hour|hours|day|days|week|weeks|month|months|year|years|today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i;

if(requirements.trim()===""){
showToast(
"Project requirements cannot be empty.",
"error"
);
return;
}

if(
website &&
!websiteRegex.test(website)
){
showToast(
"Please enter a valid website.",
"error"
);
return;
}

if(
deadline &&
!deadlineRegex.test(deadline)
){
showToast(
"Deadline must contain a real time value like 2 days, tomorrow or next week.",
"error"
);
return;
}

setSaving(true);

const pendingOrder = JSON.parse(
sessionStorage.getItem("pendingOrder") || "{}"
);

sessionStorage.setItem(
"buyerRequirements",
JSON.stringify({
requirements,
website,
deadline,
extraNotes,
})
);

showToast(
"Requirements saved successfully.",
"success"
);

setTimeout(() => {

router.push(
`/orders/create?serviceId=${pendingOrder.serviceId}&package=${pendingOrder.selectedPackage}`
);

},1000);

};

return(

<div className="min-h-screen bg-black text-white">

    <Toast
show={toast.show}
message={toast.message}
type={toast.type}
/>

<div className="max-w-4xl mx-auto p-10">

<div className="flex items-center justify-between mb-10">

<button
onClick={() => router.back()}
className="px-5 py-3 rounded-xl bg-zinc-900 border border-zinc-700 hover:border-blue-500 transition"
>
← Back
</button>

<div className="text-right">

<p className="text-blue-400 font-semibold">
Step 1 of 3
</p>

<p className="text-zinc-500 text-sm">
Buyer Requirements
</p>

</div>

</div>

<h1 className="text-5xl font-bold">

Buyer Requirements

</h1>

<div className="mt-8 mb-10">

<div className="w-full h-3 rounded-full bg-zinc-800 overflow-hidden">

<div
className="h-full bg-blue-600 rounded-full transition-all duration-700"
style={{
width:"33%"
}}
/>

</div>

</div>

<p className="text-zinc-500 mt-3 mb-10">

Give the seller everything needed before placing the order.

</p>

<div className="space-y-8">

<div>

<label className="block mb-3 text-lg font-semibold">

Project Requirements

<span className="text-red-500 ml-2">

*

</span>

</label>

<textarea

value={requirements}

onChange={(e)=>setRequirements(e.target.value)}

className={`w-full h-56 rounded-2xl bg-zinc-900 p-5 transition

${
requirements.trim()===""
? "border border-red-500"
: "border border-zinc-700 focus:border-blue-500"
}`}

placeholder="Describe exactly what you need..."

/>

<div className="flex justify-end mt-2">

<p
className={`text-sm ${
requirements.length > 500
? "text-red-500"
: "text-zinc-500"
}`}
>

{requirements.length}/500

</p>

</div>

</div>

<div>

<label className="block mb-3">

Website (Optional)

</label>

<input

value={website}

onChange={(e)=>setWebsite(e.target.value)}

className="w-full rounded-xl bg-zinc-900 border border-zinc-700 p-4"

placeholder="https://..."

 />

</div>

<div>

<label className="block mb-3">

Deadline Notes

</label>

<input

value={deadline}

onChange={(e)=>setDeadline(e.target.value)}

className="w-full rounded-xl bg-zinc-900 border border-zinc-700 p-4"

placeholder="Example: Needed before Friday"

 />

</div>

<div>

<label className="block mb-3">

Extra Notes

</label>

<textarea

value={extraNotes}

onChange={(e)=>setExtraNotes(e.target.value)}

className="w-full h-40 rounded-2xl bg-zinc-900 border border-zinc-700 p-5"

placeholder="Anything else..."

/>

</div>

<button
disabled={saving}
onClick={submitRequirements}
className={`w-full rounded-2xl py-5 text-xl font-bold transition

${
saving
? "bg-zinc-700 cursor-not-allowed"
: "bg-blue-600 hover:bg-blue-500"
}
`}
>

{saving
? "Saving..."
: "Continue"}

</button>

</div>

</div>

</div>

);

}