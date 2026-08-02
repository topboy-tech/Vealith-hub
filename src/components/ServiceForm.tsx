'use client';

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";


type Props = {
  showCreate: boolean;
  editingId: string;
  error: string;
  publishing: boolean;
  newService: any;
  setNewService: any;
  createService: () => void;
  updateService: () => void;
  setShowCreate: (value: boolean) => void;
  setEditingId: (value: string) => void;
  setError: (value: string) => void;
  selectedImage: File | null;
setSelectedImage: (file: File | null) => void;
portfolioFiles: File[];
setPortfolioFiles: (files: File[]) => void;
};

export default function ServiceForm({
  showCreate,
  editingId,
  error,
  publishing,
  newService,
  setNewService,
  createService,
  updateService,
  setShowCreate,
  setEditingId,
  setError,
  selectedImage,
setSelectedImage,
portfolioFiles,
setPortfolioFiles,
}: Props) {
  if (!showCreate) return null;

  const [step, setStep] = useState(1);

  return (
    <div
    className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50"
    onClick={() => {

    const discard = window.confirm(
        "Discard this service draft?"
    );

    if (!discard) return;

    setShowCreate(false);
    setEditingId("");
    setError("");

}}
>
      <motion.div
    initial={{ opacity: 0, scale: 0.95, y: 20 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.95, y: 20 }}
    transition={{ duration: 0.25 }}
    onClick={(e) => e.stopPropagation()}
    className="bg-zinc-900 rounded-3xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-white/10 shadow-2xl"
>
       <h2 className="text-4xl font-bold bg-gradient-to-r from-[#E7D29A] via-[#C7AD74] to-[#F3E3B3] bg-clip-text text-transparent">
  {editingId ? "Edit Service" : "Create Service"}
</h2>

<p className="mt-2 text-zinc-400">
  Build your service in four simple steps.
</p>

{/* Progress Indicator */}

<div className="mb-12 mt-8">

    <div className="flex justify-between text-[11px] uppercase tracking-[0.25em] text-zinc-500">

        <span>Basic</span>

        <span>Packages</span>

        <span>Gallery</span>

        <span>Publish</span>

    </div>

    <div className="mt-5 h-[3px] bg-[#2A2A2A] rounded-full overflow-hidden">

        <motion.div
    className="h-full bg-[#C7AD74]"
    animate={{
        width: `${step * 25}%`
    }}
    transition={{
        duration: .35
    }}
/>

    </div>

</div>

{error && (
  <div className="mb-4 mt-6 p-4 rounded-2xl bg-red-500/20 border border-red-500 text-red-300">
    {error}
  </div>
)}
<AnimatePresence mode="wait">
{step === 1 && (
  <motion.div
    key="step1"
    initial={{ opacity: 0, x: 40 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -40 }}
    transition={{ duration: 0.3 }}
>
<div className="space-y-5">


<input
  placeholder="Service Title"
  value={newService.title}
  onChange={(e) =>
    setNewService({
      ...newService,
      title: e.target.value,
    })
  }
  className="
w-full
rounded-2xl
bg-[#161616]
border
border-zinc-700
px-5
py-4
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
/>



<textarea
  placeholder="Description"
  value={newService.description}
  onChange={(e) =>
    setNewService({
      ...newService,
      description: e.target.value,
    })
  }
  className="
w-full
rounded-2xl
bg-[#161616]
border
border-zinc-700
px-5
py-4
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
/>

<select
  value={newService.category}
  onChange={(e) =>
    setNewService({
      ...newService,
      category: e.target.value,
    })
  }
  className="
w-full
rounded-2xl
bg-[#161616]
border
border-zinc-700
px-5
py-4
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
>
  <option>Development</option>
  <option>Design</option>
  <option>Marketing</option>
  <option>Writing</option>
  <option>AI Services</option>
</select>

<input
  placeholder="Tags (comma separated)"
  value={newService.tags.join(', ')}
  onChange={(e) =>
    setNewService({
      ...newService,
      tags: e.target.value
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag !== ''),
    })
  }
  className="
w-full
rounded-2xl
bg-[#161616]
border
border-zinc-700
px-5
py-4
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
/>

<div className="flex justify-end mt-10">
    <motion.button
    whileHover={{
        scale:1.04
    }}
    whileTap={{
        scale:.97
    }}
    onClick={() => setStep(2)}
    className="..."
>
        Continue
    </motion.button>
</div>

</div>
</motion.div>

)}


{step === 2 && (
  <motion.div
    key="step2"
    initial={{ opacity: 0, x: 40 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -40 }}
    transition={{ duration: 0.3 }}
>
<div className="space-y-5">
<h3 className="text-xl font-semibold mb-4">
  Basic Package
</h3>

<div className="relative mb-4">
  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
    $
  </span>

  <input
    type="number"
    min="1"
    step="0.01"
    placeholder="50"
    value={newService.packages.basic.price}
    onChange={(e) =>
      setNewService({
        ...newService,
        packages: {
          ...newService.packages,
          basic: {
            ...newService.packages.basic,
            price: e.target.value,
          },
        },
      })
    }
    className="
w-full
pl-10
p-4
bg-[#161616]
border
border-zinc-700
rounded-2xl
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
  />
</div>

<input
  placeholder="Delivery Time (e.g. 3 Days)"
  value={newService.packages.basic.deliveryTime}
  onChange={(e) =>
    setNewService({
      ...newService,
      packages: {
        ...newService.packages,
        basic: {
          ...newService.packages.basic,
          deliveryTime: e.target.value,
        },
      },
    })
  }
  className="
w-full
p-4
mb-4
bg-[#161616]
border
border-zinc-700
rounded-2xl
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
/>

<input
  type="number"
  placeholder="Revisions"
  value={newService.packages.basic.revisions}
  onChange={(e) =>
    setNewService({
      ...newService,
      packages: {
        ...newService.packages,
        basic: {
          ...newService.packages.basic,
          revisions: Number(e.target.value),
        },
      },
    })
  }
  className="
w-full
p-4
mb-6
bg-[#161616]
border
border-zinc-700
rounded-2xl
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
/>

<h3 className="text-xl font-semibold mb-4">
  Standard Package
</h3>

<div className="relative mb-4">
  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
    $
  </span>

  <input
    type="number"
    min="1"
    step="0.01"
    placeholder="100"
    value={newService.packages.standard.price}
    onChange={(e) =>
      setNewService({
        ...newService,
        packages: {
          ...newService.packages,
          standard: {
            ...newService.packages.standard,
            price: e.target.value,
          },
        },
      })
    }
    className="
w-full
pl-10
p-4
bg-[#161616]
border
border-zinc-700
rounded-2xl
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
  />
</div>

<input
  placeholder="Delivery Time"
  value={newService.packages.standard.deliveryTime}
  onChange={(e) =>
    setNewService({
      ...newService,
      packages: {
        ...newService.packages,
        standard: {
          ...newService.packages.standard,
          deliveryTime: e.target.value,
        },
      },
    })
  }
  className="
w-full
p-4
mb-4
bg-[#161616]
border
border-zinc-700
rounded-2xl
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
/>

<input
  type="number"
  placeholder="Revisions"
  value={newService.packages.standard.revisions}
  onChange={(e) =>
    setNewService({
      ...newService,
      packages: {
        ...newService.packages,
        standard: {
          ...newService.packages.standard,
          revisions: Number(e.target.value),
        },
      },
    })
  }
  className="
w-full
p-4
mb-6
bg-[#161616]
border
border-zinc-700
rounded-2xl
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
/>

<h3 className="text-xl font-semibold mb-4">
  Premium Package
</h3>

<div className="relative mb-4">
  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
    $
  </span>

  <input
    type="number"
    min="1"
    step="0.01"
    placeholder="200"
    value={newService.packages.premium.price}
    onChange={(e) =>
      setNewService({
        ...newService,
        packages: {
          ...newService.packages,
          premium: {
            ...newService.packages.premium,
            price: e.target.value,
          },
        },
      })
    }
    className="
w-full
pl-10
p-4
bg-[#161616]
border
border-zinc-700
rounded-2xl
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
  />
</div>

<input
  placeholder="Delivery Time"
  value={newService.packages.premium.deliveryTime}
  onChange={(e) =>
    setNewService({
      ...newService,
      packages: {
        ...newService.packages,
        premium: {
          ...newService.packages.premium,
          deliveryTime: e.target.value,
        },
      },
    })
  }
  className="
w-full
p-4
mb-4
bg-[#161616]
border
border-zinc-700
rounded-2xl
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
/>

<input
  type="number"
  placeholder="Revisions"
  value={newService.packages.premium.revisions}
  onChange={(e) =>
    setNewService({
      ...newService,
      packages: {
        ...newService.packages,
        premium: {
          ...newService.packages.premium,
          revisions: Number(e.target.value),
        },
      },
    })
  }
  className="
w-full
p-4
mb-6
bg-[#161616]
border
border-zinc-700
rounded-2xl
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
/>

<div className="flex justify-between mt-10">

    <button
        onClick={() => setStep(1)}
        className="
px-8
py-4
border
border-zinc-700
rounded-xl
"
    >
        Back
    </button>

    <button
        onClick={() => setStep(3)}
        className="
px-10
py-4
bg-[#C7AD74]
text-black
rounded-xl
"
    >
        Continue
    </button>

</div>

</div>
</motion.div>
)}


{step === 3 && (
  <motion.div
    key="step3"
    initial={{ opacity: 0, x: 40 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -40 }}
    transition={{ duration: 0.3 }}
>
<div className="space-y-5">

<h3 className="text-lg font-semibold mt-4 mb-2">
  Service Image
</h3>

<input
  type="file"
  accept="image/*"
  onChange={(e) => {
    if (e.target.files?.[0]) {
      setSelectedImage(e.target.files[0]);
    }
  }}
  className="
w-full
p-4
mb-4
bg-[#161616]
border
border-zinc-700
rounded-2xl
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
/>

<p className="text-sm text-zinc-400 mb-4">
  Or paste an image URL below
</p>

<input
  placeholder="Image URL (optional)"
  value={newService.imageUrl}
  onChange={(e) =>
    setNewService({
      ...newService,
      imageUrl: e.target.value,
    })
  }
  className="
w-full
p-4
mb-6
bg-[#161616]
border
border-zinc-700
rounded-2xl
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
/>

<h3 className="text-xl font-semibold mb-4">
  Portfolio Images
</h3>

<input
  type="file"
  multiple
  accept="image/*"
  onChange={(e) => {
    setPortfolioFiles(
      Array.from(e.target.files || [])
    );
  }}
  className="
w-full
p-4
mb-6
bg-[#161616]
border
border-zinc-700
rounded-2xl
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
/>

<p className="text-sm text-zinc-400">
  {portfolioFiles.length} image(s) selected
</p>







<div className="flex justify-between mt-10">

    <motion.button
    whileHover={{
        scale:1.04
    }}
    whileTap={{
        scale:.97
    }}
    onClick={() => setStep(2)}
    className="..."
>
        Back
   </motion.button>

    <motion.button
    whileHover={{
        scale:1.04
    }}
    whileTap={{
        scale:.97
    }}
    onClick={() => setStep(4)}
    className="px-10 py-4 bg-[#C7AD74] text-black rounded-xl"
    >
        Continue
    </motion.button>

</div>

</div>
</motion.div>
)}

{step === 4 && (
  <motion.div
    key="step4"
    initial={{ opacity: 0, x: 40 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -40 }}
    transition={{ duration: 0.3 }}
>
<div className="space-y-5">

<textarea
  placeholder="What should the buyer provide before you start?"
  value={newService.requirements}
  onChange={(e) =>
    setNewService({
      ...newService,
      requirements: e.target.value,
    })
  }
  className="
w-full
p-4
mb-6
bg-[#161616]
border
border-zinc-700
rounded-2xl
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
/>

<select
  value={newService.status}
  onChange={(e) =>
    setNewService({
      ...newService,
      status: e.target.value as 'Active' | 'Paused',
    })
  }
  className="
w-full
p-4
mb-6
bg-[#161616]
border
border-zinc-700
rounded-2xl
outline-none
transition-all
duration-300
focus:border-[#C7AD74]
focus:ring-4
focus:ring-[#C7AD74]/20
placeholder:text-zinc-500
"
>
  <option value="Active">Active</option>
  <option value="Paused">Paused</option>
</select>

<div className="flex gap-4">
  <button
  onClick={editingId ? updateService : createService}
  disabled={publishing}
 className="flex-1 bg-[#C7AD74] text-black py-4 rounded-2xl font-semibold hover:scale-[1.02] transition"
>
  {publishing
    ? editingId
      ? 'Updating...'
      : 'Publishing...'
    : editingId
      ? 'Update'
      : 'Publish'}
</button>

  <button
    onClick={() => {
      setShowCreate(false);
      setEditingId('');
      setError('');
    }}
    className="flex-1 border border-white/20 rounded-2xl"
  >
    Cancel
  </button>
</div>

<div className="flex justify-between mt-10">

    <motion.button
    whileHover={{
        scale:1.04
    }}
    whileTap={{
        scale:.97
    }}
    onClick={() => setStep(3)}
    className="..."
>
        Back
   </motion.button>

</div>

</div>
</motion.div>
)}
</AnimatePresence>


      
   </motion.div>
   </div>
  );
}