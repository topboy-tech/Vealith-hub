'use client';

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
}: Props) {
  if (!showCreate) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-zinc-900 rounded-3xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
       <h2 className="text-3xl font-bold">
  {editingId ? 'Edit Service' : 'Create Service'}
</h2>

{error && (
  <div className="mb-4 mt-6 p-4 rounded-2xl bg-red-500/20 border border-red-500 text-red-300">
    {error}
  </div>
)}

<input
  placeholder="Service Title"
  value={newService.title}
  onChange={(e) =>
    setNewService({
      ...newService,
      title: e.target.value,
    })
  }
  className="w-full p-4 mt-6 bg-zinc-800 rounded-2xl"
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
  className="w-full p-4 mt-4 bg-zinc-800 rounded-2xl"
/>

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
  className="w-full p-4 mb-4 bg-zinc-800 rounded-2xl"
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
  className="w-full p-4 mb-6 bg-zinc-800 rounded-2xl"
/>

<select
  value={newService.category}
  onChange={(e) =>
    setNewService({
      ...newService,
      category: e.target.value,
    })
  }
  className="w-full p-4 mt-4 mb-6 bg-zinc-800 rounded-2xl"
>
  <option>Development</option>
  <option>Design</option>
  <option>Marketing</option>
  <option>Writing</option>
  <option>AI Services</option>
</select>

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
    className="w-full pl-10 p-4 bg-zinc-800 rounded-2xl"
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
  className="w-full p-4 mb-4 bg-zinc-800 rounded-2xl"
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
  className="w-full p-4 mb-6 bg-zinc-800 rounded-2xl"
/><h3 className="text-xl font-semibold mb-4">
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
    className="w-full pl-10 p-4 bg-zinc-800 rounded-2xl"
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
  className="w-full p-4 mb-4 bg-zinc-800 rounded-2xl"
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
  className="w-full p-4 mb-6 bg-zinc-800 rounded-2xl"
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
    className="w-full pl-10 p-4 bg-zinc-800 rounded-2xl"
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
  className="w-full p-4 mb-4 bg-zinc-800 rounded-2xl"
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
  className="w-full p-4 mb-6 bg-zinc-800 rounded-2xl"
/>

<textarea
  placeholder="What should the buyer provide before you start?"
  value={newService.requirements}
  onChange={(e) =>
    setNewService({
      ...newService,
      requirements: e.target.value,
    })
  }
  className="w-full p-4 mb-6 bg-zinc-800 rounded-2xl h-32"
/>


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
  className="w-full p-4 mb-6 bg-zinc-800 rounded-2xl"
/>

<input
  placeholder="Portfolio links (comma separated)"
  value={newService.portfolio.join(', ')}
  onChange={(e) =>
    setNewService({
      ...newService,
      portfolio: e.target.value
        .split(',')
        .map(link => link.trim())
        .filter(link => link !== ''),
    })
  }
  className="w-full p-4 mb-6 bg-zinc-800 rounded-2xl"
/>

<select
  value={newService.status}
  onChange={(e) =>
    setNewService({
      ...newService,
      status: e.target.value as 'Active' | 'Paused',
    })
  }
  className="w-full p-4 mb-6 bg-zinc-800 rounded-2xl"
>
  <option value="Active">Active</option>
  <option value="Paused">Paused</option>
</select>



     <div className="flex gap-4">
  <button
  onClick={editingId ? updateService : createService}
  disabled={publishing}
  className="flex-1 bg-emerald-600 py-4 rounded-2xl disabled:opacity-50"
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

      </div>
    </div>
  );
}