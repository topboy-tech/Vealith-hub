// app/profile/page.tsx
'use client';
import { sendNotification } from "@/lib/sendNotification";
import DashboardSidebar from "@/components/DashboardSidebar";
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { User, Save, Target, Award, TrendingUp, MessageSquare, LogOut, Briefcase } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { db } from '@/lib/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { uploadFile } from "@/lib/uploadFiles";
import { deleteImage } from "@/lib/deleteImage";
export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  

  const [selectedImage, setSelectedImage] =
useState<string | null>(null);
  const [uploadingPortfolio, setUploadingPortfolio] = useState(false);
const [saving, setSaving] = useState(false);

const [saved, setSaved] = useState(false);
const [previewIndex, setPreviewIndex] = useState(0);
 type PortfolioImage = {
  url: string;
  publicId: string;
  fileName: string;
};

  const [profile, setProfile] = useState({
  displayName: "",
  photoURL: "",
  photoPublicId: "",

  bio: "",
  skills: "",
  targetIncome: "",
  industry: "",
  experienceLevel: "Beginner",

  location: "",
  experience: "",

  portfolio: "",

  portfolioImages: [] as {
    url: string;
    publicId: string;
    fileName: string;
  }[],

  certifications: "",

  website: "",
});

const trustScore = useMemo(() => {
  let score = 0;

  if (profile.displayName) score += 10;
  if (profile.bio) score += 15;
  if (profile.skills) score += 15;
  if (profile.location) score += 10;
  if (profile.website) score += 10;
  if (profile.portfolio) score += 15;
  if (profile.certifications) score += 10;
  if (profile.experience) score += 10;
  if (profile.targetIncome) score += 5;

  return Math.min(score, 100);
}, [profile]);

const profileChecklist = useMemo(() => [
  {
    label: "Display Name",
    completed: !!profile.displayName,
  },
  {
    label: "Profile Photo",
    completed: !!profile.photoURL,
  },
  {
    label: "Bio",
    completed: !!profile.bio,
  },
  {
    label: "Skills",
    completed: !!profile.skills,
  },
  {
    label: "Location",
    completed: !!profile.location,
  },
  {
    label: "Website",
    completed: !!profile.website,
  },
  {
    label: "Portfolio",
    completed: !!profile.portfolio,
  },
  {
    label: "Certifications",
    completed: !!profile.certifications,
  },
], [profile]);

const level =
  trustScore >= 90
    ? "🏆 Elite Freelancer"
    : trustScore >= 75
    ? "🚀 Professional"
    : trustScore >= 50
    ? "🌱 Growing Talent"
    : "👋 Beginner";

  const loadProfile = async () => {
  if (!user) return;

  const docRef = doc(db, 'users', user.uid);
  const docSnap = await getDoc(docRef);

 

  if (docSnap.exists()) {
  setProfile({
  displayName: "",
  photoURL: "",
  photoPublicId: "",

  bio: "",
  skills: "",
  targetIncome: "",
  industry: "",
  experienceLevel: "Beginner",

  location: "",
  experience: "",

  portfolio: "",

  portfolioImages: [],

  certifications: "",

  website: "",

  ...docSnap.data(),
});
  }
};

useEffect(() => {

if (
previewIndex >= profile.portfolioImages.length
&& profile.portfolioImages.length > 0
){
setPreviewIndex(0);
}

},[
profile.portfolioImages,
previewIndex
]);

useEffect(() => {

if(!selectedImage) return;

const handleKey=(e:KeyboardEvent)=>{

if(e.key==="Escape"){
setSelectedImage(null);
}

if(
profile.portfolioImages.length>1
){

if(e.key==="ArrowRight"){

setPreviewIndex(prev=>

prev===profile.portfolioImages.length-1

?0

:prev+1

);

}

if(e.key==="ArrowLeft"){

setPreviewIndex(prev=>

prev===0

?profile.portfolioImages.length-1

:prev-1

);

}

}

};

window.addEventListener("keydown",handleKey);

return()=>window.removeEventListener("keydown",handleKey);

},[
selectedImage,
profile.portfolioImages.length
]);

useEffect(()=>{

if(!selectedImage) return;

const wheel=(e:WheelEvent)=>{

if(profile.portfolioImages.length<2) return;

if(e.deltaY>0){

setPreviewIndex(prev=>

prev===profile.portfolioImages.length-1

?0

:prev+1

);

}else{

setPreviewIndex(prev=>

prev===0

?profile.portfolioImages.length-1

:prev-1

);

}

};

window.addEventListener("wheel",wheel);

return()=>window.removeEventListener("wheel",wheel);

},[
selectedImage,
profile.portfolioImages.length
]);

  useEffect(() => {
  if (!loading && !user) {
    router.push('/login');
    return;
  }

  if (user) {
    loadProfile();
  }
}, [user, loading, router]);
  if (loading) return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">Loading profile...</div>;
  if (!user) return null;


  const uploadPortfolioImage = async (
  e: React.ChangeEvent<HTMLInputElement>
) => {

  const file = e.target.files?.[0];

  if (!file) return;

  setUploadingPortfolio(true);

  try {

    const uploaded = await uploadFile(file);

    const updatedProfile = {
      ...profile,
      portfolioImages: [
        ...(profile.portfolioImages || []),
        uploaded,
      ],
    };

    setProfile(updatedProfile);

    await setDoc(
      doc(db, "users", user.uid),
      updatedProfile,
      { merge: true }
    );

  } catch (err) {

    console.error(err);

    alert("Failed to upload portfolio image.");

  }

  setUploadingPortfolio(false);

};



const removePortfolioImage = async (image: any) => {

  try {

    await deleteImage(image.publicId);

    const updatedImages =
      profile.portfolioImages.filter(
        (img: any) => img.publicId !== image.publicId
      );

    const updatedProfile = {
      ...profile,
      portfolioImages: updatedImages,
    };

    setProfile(updatedProfile);

    await setDoc(
      doc(db, "users", user.uid),
      updatedProfile,
      { merge: true }
    );

  } catch (err) {

    console.error(err);

    alert("Failed to delete image.");

  }

};

 

  

  const handleSave = async () => {
  if (!user) return;

  setSaving(true);

  try {
   await setDoc(
    doc(db, "users", user.uid),
    profile,
    { merge: true }
);

    setSaving(false);
    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 3000);

  } catch (error) {
    console.error(error);
    setSaving(false);
  }
};
  
  return (
  <div className="min-h-screen bg-zinc-950 text-white">

    <DashboardSidebar profile={profile} />

<div className="ml-72">

  {/* Main Profile Content */}
 <main className="px-16 py-14">

<div className="mx-auto max-w-[1700px] space-y-14">

{/* HERO */}

<section className="relative overflow-hidden rounded-[40px] border border-[#262626] bg-[#111111]">

<div className="relative h-72 bg-gradient-to-r from-[#171717] via-[#202020] to-[#111111]">

<div className="absolute inset-0 bg-[radial-gradient(circle_at_right,rgba(59,130,246,.15),transparent_55%)]"/>

</div>

<div className="relative px-16 pb-14 -mt-20 flex items-end justify-between"> 

<div className="flex items-end gap-8">

<div className="relative group h-44 w-44 overflow-hidden rounded-[32px]">

<img
  src={
    profile.photoURL ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      profile.displayName || "User"
    )}`
  }
  onClick={() =>
    profile.photoURL &&
    setSelectedImage(profile.photoURL)
  }
  className="
    h-full
    w-full
    object-cover
    transition-all
    duration-700
    group-hover:scale-1.15
    group-hover:blur-[2px]
  "
/>

<input
  id="profile-image-upload"
  type="file"
  accept="image/*"
  hidden
  onChange={async (e) => {

    const file = e.target.files?.[0];

    if (!file) return;

    try {

      const uploaded = await uploadFile(file);

      if (profile.photoPublicId) {
        await deleteImage(profile.photoPublicId);
      }

      const updatedProfile = {
        ...profile,
        photoURL: uploaded.url,
        photoPublicId: uploaded.publicId
      };

      setProfile(updatedProfile);

      await setDoc(
        doc(db, "users", user.uid),
        updatedProfile,
        { merge: true }
      );

    } catch (err) {
      console.error(err);
    }

  }}
/>

<div
className="
absolute
inset-0
bg-black/0
backdrop-blur-0
group-hover:bg-black/25
group-hover:backdrop-blur-md
transition-all
duration-700
flex
items-center
justify-center
pointer-events-none
"
/>

<label
  htmlFor="profile-image-upload"
  className="
    absolute
    left-3
    right-3
    bottom-3
    cursor-pointer
    opacity-0
    translate-y-5
    group-hover:translate-y-0
    group-hover:opacity-100
    transition-all
    duration-500
  "
>

<div
className="
h-14
rounded-2xl
bg-black/55
backdrop-blur-2xl
border
border-white/10
shadow-2xl
flex
items-center
justify-between
px-4
hover:bg-black/65
transition
">

<div className="flex flex-col">

<span className="text-sm font-semibold text-white">

Change Photo

</span>

<span className="text-[11px] text-zinc-400">

Click to upload

</span>

</div>

<div
className="
w-9
h-9
rounded-xl
bg-gradient-to-br
from-blue-500
to-cyan-400
flex
items-center
justify-center
text-white
font-bold
shadow-lg
"
>

↑

</div>

</div>

</label>

</div>

<div>
  <h1 className="font-serif text-7xl leading-none tracking-tight">

{profile.displayName || "Your Name"}

</h1>

<p className="mt-4 text-xl text-zinc-400">

  

{profile.industry || "Professional"}

</p>

<div className="flex gap-3 mt-5">

<span className="px-4 py-2 rounded-full bg-blue-500/10 text-blue-400">

{level}

</span>

<span className="px-4 py-2 rounded-full bg-emerald-500/10 text-emerald-400">

Trust {trustScore}%

</span>

</div>

</div>

</div>

<motion.button

whileTap={{scale:.96}}

whileHover={{scale:1.03}}

onClick={handleSave}

className={`
px-8
py-4
rounded-2xl
font-semibold
transition-all
duration-300
${
saved

?

"bg-emerald-600 shadow-lg shadow-emerald-600/30"

:

"bg-blue-600 hover:bg-blue-500"

}
`}
>

{saving
?

"Saving..."

:

saved

?

"✓ Saved Successfully"

:

"Save Profile"

}

</motion.button>

</div>

</section>

{/* BODY */}

<div className="grid grid-cols-12 gap-10 items-start">

{/* LEFT */}

<div className="col-span-8 space-y-10">



<div className="rounded-3xl border border-white/10 bg-[#121212] p-8">

<h2 className="text-2xl font-bold mb-8">

Personal Information

</h2>


<div className="grid grid-cols-2 gap-8">

  <div className="space-y-3">

    <label className="text-sm uppercase tracking-wider text-zinc-500">
      Display Name
    </label>

    <input
      value={profile.displayName}
      onChange={(e)=>
        setProfile({
          ...profile,
          displayName:e.target.value
        })
      }
      className="w-full h-16 rounded-2xl bg-[#181818] border border-white/10 px-6 text-lg focus:border-blue-500 outline-none"
    />

  </div>

  <div className="space-y-3">

    <label className="text-sm uppercase tracking-wider text-zinc-500">
      Location
    </label>

    <input
      value={profile.location}
      onChange={(e)=>
        setProfile({
          ...profile,
          location:e.target.value
        })
      }
      className="w-full h-16 rounded-2xl bg-[#181818] border border-white/10 px-6 text-lg focus:border-blue-500 outline-none"
    />

  </div>

  <div className="col-span-2 space-y-3">

    <label className="text-sm uppercase tracking-wider text-zinc-500">
      Website
    </label>

    <input
      value={profile.website}
      onChange={(e)=>
        setProfile({
          ...profile,
          website:e.target.value
        })
      }
      className="w-full h-16 rounded-2xl bg-[#181818] border border-white/10 px-6 text-lg focus:border-blue-500 outline-none"
    />

  </div>

</div>



</div>



{/* Professional */}

<div className="rounded-3xl border border-white/10 bg-[#121212] p-8">

<h2 className="text-2xl font-bold mb-8">

Professional Information

</h2>

<div className="grid grid-cols-2 gap-8">

<div className="space-y-3">

<label className="text-sm uppercase tracking-wider text-zinc-500">
Industry
</label>

<input
value={profile.industry}
onChange={(e)=>
setProfile({
...profile,
industry:e.target.value
})
}
className="w-full h-16 rounded-2xl bg-[#181818] border border-white/10 px-6"
/>

</div>

<div className="space-y-3">

<label className="text-sm uppercase tracking-wider text-zinc-500">
Experience
</label>

<select
value={profile.experienceLevel}
onChange={(e)=>
setProfile({
...profile,
experienceLevel:e.target.value
})
}
className="w-full h-16 rounded-2xl bg-[#181818] border border-white/10 px-6"
>

<option>Beginner</option>
<option>Intermediate</option>
<option>Advanced</option>
<option>Expert</option>

</select>

</div>

<div className="space-y-3">

<label className="text-sm uppercase tracking-wider text-zinc-500">
Years
</label>

<input
value={profile.experience}
onChange={(e)=>
setProfile({
...profile,
experience:e.target.value
})
}
className="w-full h-16 rounded-2xl bg-[#181818] border border-white/10 px-6"
/>

</div>

<div className="space-y-3">

<label className="text-sm uppercase tracking-wider text-zinc-500">
Income Goal
</label>

<input
type="number"
value={profile.targetIncome}
onChange={(e)=>
setProfile({
...profile,
targetIncome:e.target.value
})
}
className="w-full h-16 rounded-2xl bg-[#181818] border border-white/10 px-6"
/>

</div>

</div>

</div>

{/* Bio */}

<div className="rounded-3xl border border-white/10 bg-[#121212] p-8">

<h2 className="text-2xl font-bold mb-8">

Biography

</h2>

<textarea
value={profile.bio}
onChange={(e)=>
setProfile({
...profile,
bio:e.target.value
})
}
placeholder="Tell clients about yourself..."
className="w-full h-64 rounded-3xl bg-[#181818] border border-white/10 p-8 text-lg resize-none outline-none focus:border-blue-500"
/>

<div className="flex justify-between mt-5 text-sm text-zinc-500">

<span>
Professional summary
</span>

<span>
{profile.bio.length}/500
</span>

</div>

</div>

{/* Skills */}

<div className="rounded-3xl border border-white/10 bg-[#121212] p-8">

<h2 className="text-2xl font-bold mb-8">

Skills

</h2>

<input
value={profile.skills}
onChange={(e)=>
setProfile({
...profile,
skills:e.target.value
})
}
placeholder="React, Firebase, UI Design..."
className="w-full h-16 rounded-2xl bg-[#181818] border border-white/10 px-6"
/>

<div className="flex flex-wrap gap-4 mt-8">

{profile.skills
.split(",")
.map(skill=>skill.trim())
.filter(Boolean)
.map((skill,index)=>(

<div
key={index}
className="px-5 py-3 rounded-full bg-blue-500/10 border border-blue-500/20"
>

{skill}

</div>

))}

</div>

</div>

{/* Portfolio */}

<div className="rounded-3xl border border-white/10 bg-[#121212] p-8">

<h2 className="text-2xl font-bold mb-8">

Portfolio

</h2>

<div className="space-y-10">

  {/* Header */}
  <div className="max-w-2xl">

    <p className="text-xs uppercase tracking-[0.28em] text-zinc-500">
      Showcase
    </p>

    <h2 className="mt-3 text-4xl font-serif">
      Portfolio Collection
    </h2>

    <p className="mt-5 text-lg leading-8 text-zinc-400">
      Upload selected work that represents your best projects.
      A curated portfolio builds trust much faster than a long description.
    </p>

  </div>

  {/* Upload Area */}

  <input
    id="portfolio-upload"
    type="file"
    accept="image/*"
    className="hidden"
    onChange={uploadPortfolioImage}
  />

  <label
    htmlFor="portfolio-upload"
    className="
      group
      block
      cursor-pointer
      rounded-[32px]
      border
      border-dashed
      border-zinc-700
      bg-[#181818]
      hover:border-blue-500
      hover:bg-[#1c1c1c]
      transition-all
      duration-300
      px-14
      py-24
    "
  >

    <div className="flex flex-col items-center text-center">

      <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center text-5xl group-hover:scale-[1.15] transition">

        ⬆️

      </div>

      <h3 className="mt-10 text-3xl font-semibold">

        {uploadingPortfolio
          ? "Uploading..."
          : "Drop images here"}

      </h3>

      <p className="mt-4 max-w-xl text-zinc-500 leading-8">

        Drag & drop screenshots, completed projects,
        UI designs, branding work or click here
        to browse your computer.

      </p>

      <div className="mt-10 rounded-full border border-blue-500 bg-blue-500/10 px-8 py-4 text-blue-300">

        Select Images

      </div>

    </div>

  </label>

  {/* Gallery */}

  {profile.portfolioImages.length > 0 && (

    <div className="grid grid-cols-2 xl:grid-cols-3 gap-8">

      {profile.portfolioImages.map((image,index)=>(

        <motion.div

          key={index}

          whileHover={{ y:-8 }}

          className="group relative"

        >

         <motion.img

whileHover={{
scale:1.03
}}

whileTap={{
scale:.98
}}

src={image.url}

onClick={() =>
setSelectedImage(image.url)
}

className="
h-72
w-full
rounded-[28px]
object-cover
cursor-pointer
"
/>

          <div className="
            absolute
            inset-0
            rounded-[28px]
            bg-black/0
            group-hover:bg-black/30
            transition
          " />

          <button

            onClick={()=>removePortfolioImage(image)}

            className="
              absolute
              top-5
              right-5
              w-12
              h-12
              rounded-full
              bg-red-600
              opacity-0
              group-hover:opacity-100
              transition
            "

          >

            ✕

          </button>

        </motion.div>

      ))}

    </div>

  )}

  {/* Empty State */}

  {profile.portfolioImages.length === 0 && (

    <div className="rounded-[32px] border border-white/10 bg-[#161616] p-16">

      <div className="max-w-xl">

        <p className="text-6xl">

          🖼️

        </p>

        <h3 className="mt-8 text-3xl font-semibold">

          Your gallery is empty

        </h3>

        <p className="mt-5 text-zinc-500 leading-8">

          Upload polished work that demonstrates your
          expertise. Clients are much more likely to
          hire freelancers with visual proof of experience.

        </p>

      </div>

    </div>

  )}

</div>

</div>

{/* Certifications */}

<div className="rounded-3xl border border-white/10 bg-[#121212] p-8">

<h2 className="text-2xl font-bold mb-8">

Certifications

</h2>

<textarea
value={profile.certifications}
onChange={(e)=>
setProfile({
...profile,
certifications:e.target.value
})
}
className="w-full h-52 rounded-3xl bg-[#181818] border border-white/10 p-8 resize-none"
/>

</div>

</div>

{/* RIGHT */}

<div className="col-span-4 space-y-10 sticky top-10 self-start">

<div className="rounded-3xl border border-white/10 bg-[#121212] p-8">

<h3 className="text-xl font-bold">

Profile Strength

</h3>

<div className="mt-6 h-3 rounded-full bg-zinc-800 overflow-hidden">

<motion.div

initial={{width:0}}

animate={{width:`${trustScore}%`}}

transition={{

duration:1,

ease:"easeOut"

}}

className="h-full bg-blue-500 rounded-full"

/>

</div>

<div className="text-5xl font-bold mt-5">

{trustScore}%

</div>

<div className="mt-10 space-y-5">

{profileChecklist.map(item=>(

<div
key={item.label}
className="flex justify-between items-center"
>

<span className="text-zinc-400">

{item.label}

</span>

<span>

{item.completed ? "✓" : "○"}

</span>

</div>

))}

</div>

</div>

<div className="rounded-3xl border border-white/10 bg-[#121212] p-8">

<h3 className="text-xl font-bold mb-6">

Quick Actions

</h3>

<div className="rounded-[32px] border border-white/10 bg-[#121212] p-10">

<div className="max-w-sm">

<p className="uppercase tracking-[0.25em] text-xs text-zinc-500">

Workspace

</p>

<h3 className="mt-3 text-3xl font-serif">

Quick Actions

</h3>

<p className="mt-5 text-zinc-400 leading-8">

Jump directly into the tools you use most often.

</p>

</div>

<div className="space-y-5 mt-12">

<motion.button

whileHover={{x:8}}

onClick={()=>router.push("/services/create")}

className="w-full flex justify-between items-center rounded-2xl bg-[#181818] border border-white/10 px-7 py-6 hover:border-blue-500 transition"

>

<div>

<h4 className="font-semibold text-lg">

Create Service

</h4>

<p className="text-zinc-500 text-sm mt-1">

Start selling a new service

</p>

</div>

<span className="text-2xl">

→

</span>

</motion.button>

<motion.button

whileHover={{x:8}}

onClick={()=>window.open(`/profile/${user.uid}`,"_blank")}

className="w-full flex justify-between items-center rounded-2xl bg-[#181818] border border-white/10 px-7 py-6 hover:border-blue-500 transition"

>

<div>

<h4 className="font-semibold text-lg">

Preview Profile

</h4>

<p className="text-zinc-500 text-sm mt-1">

See what clients see

</p>

</div>

<span className="text-2xl">

↗

</span>

</motion.button>

<motion.button

whileHover={{x:8}}

onClick={async()=>{

const url=`${window.location.origin}/profile/${user.uid}`;

await navigator.clipboard.writeText(url);

alert("Profile copied.");

}}

className="w-full flex justify-between items-center rounded-2xl bg-[#181818] border border-white/10 px-7 py-6 hover:border-blue-500 transition"

>

<div>

<h4 className="font-semibold text-lg">

Share Profile

</h4>

<p className="text-zinc-500 text-sm mt-1">

Copy your public link

</p>

</div>

<span className="text-2xl">

🔗

</span>

</motion.button>

<motion.button

whileHover={{x:8}}

onClick={()=>router.push("/analytics")}

className="w-full flex justify-between items-center rounded-2xl bg-[#181818] border border-white/10 px-7 py-6 hover:border-blue-500 transition"

>

<div>

<h4 className="font-semibold text-lg">

Analytics

</h4>

<p className="text-zinc-500 text-sm mt-1">

Track profile performance

</p>

</div>

<span className="text-2xl">

📈

</span>

</motion.button>

</div>

</div>

</div>

<div className="rounded-3xl border border-white/10 bg-[#121212] p-8">

<h3 className="text-xl font-bold mb-6">

Portfolio Preview

</h3>

<div className="rounded-[32px] border border-white/10 bg-[#121212] overflow-hidden">

<div className="px-10 pt-10">

<p className="uppercase tracking-[0.25em] text-xs text-zinc-500">

Gallery

</p>

<h3 className="mt-3 text-3xl font-serif">

Portfolio Preview

</h3>

<p className="mt-5 text-zinc-400 leading-8">

Your public showcase.

</p>

</div>

{profile.portfolioImages.length>0?(

<>

<motion.img
    key={previewIndex}
    initial={{ opacity: 0, x: 30 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: .35 }}
src={profile.portfolioImages[previewIndex].url}
onClick={() =>
  setSelectedImage(profile.portfolioImages[previewIndex].url)
}
className="
mt-10
w-full
h-72
object-cover
cursor-pointer
hover:scale-[1.02]
transition
"
/>
{profile.portfolioImages.length > 1 && (

<div className="flex justify-between items-center px-8 py-6">

<button
onClick={()=>
setPreviewIndex(
previewIndex===0
? profile.portfolioImages.length-1
: previewIndex-1
)
}
className="
w-12
h-12
rounded-full
bg-white/5
hover:bg-white/10
border
border-white/10
transition
text-xl
"
>
←
</button>

<div className="flex gap-2">

{profile.portfolioImages.map((_,i)=>(

<div
key={i}
className={`
h-2
rounded-full
transition-all
duration-300
${
i===previewIndex
?
"w-8 bg-blue-500"
:
"w-2 bg-zinc-600"
}
`}
/>

))}

</div>

<button
onClick={()=>
setPreviewIndex(
previewIndex===profile.portfolioImages.length-1
?0
:previewIndex+1
)
}
className="
w-12
h-12
rounded-full
bg-white/5
hover:bg-white/10
border
border-white/10
transition
text-xl
"
>
→
</button>

</div>

)}

<div className="p-10">

<div className="flex justify-between items-center">

<div>

<h4 className="text-xl font-semibold">

Featured Project

</h4>

<p className="text-zinc-500 mt-2">

{profile.portfolioImages.length} uploaded images

</p>

</div>

<div className="text-right">

<div className="text-4xl font-bold">

{profile.portfolioImages.length}

</div>

<div className="text-zinc-500 text-sm">

Projects

</div>

</div>

</div>

{profile.portfolio &&(

<a

href={profile.portfolio}

target="_blank"

className="mt-8 inline-flex rounded-full bg-blue-600 px-7 py-4 hover:bg-blue-500 transition"

>

Visit Website →

</a>

)}

</div>

</>

):(

<div className="px-10 py-24">

<div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center text-5xl">

🖼️

</div>

<h4 className="mt-8 text-3xl font-semibold">

Nothing to preview

</h4>

<p className="mt-5 text-zinc-500 leading-8">

Once you upload projects they will appear here.

</p>

<div className="mt-8 flex items-center justify-between">

<div>

<div className="text-4xl font-bold">

0

</div>

<div className="text-zinc-500">

Projects

</div>

</div>

<label

htmlFor="portfolio-upload"

className="

cursor-pointer

rounded-full

bg-blue-600

hover:bg-blue-500

transition

px-7

py-4

"

>

Upload Project

</label>

</div>

</div>

)}

</div>

</div>

</div>

</div>

</div>

</main>

{selectedImage && (

<div
className="
fixed
inset-0
z-[9999]
bg-black/95
backdrop-blur-xl
flex
items-center
justify-center
p-10
"
onClick={() => setSelectedImage(null)}
>

<button

onClick={() => setSelectedImage(null)}

className="
absolute
top-8
right-8
w-14
h-14
rounded-full
bg-white/10
hover:bg-white/20
text-3xl
"

>

×

</button>

<motion.img

initial={{
opacity:0,
scale:.9
}}

animate={{
opacity:1,
scale:1
}}

exit={{
opacity:0
}}

src={selectedImage}

onClick={(e)=>e.stopPropagation()}

className="
max-h-[90vh]
max-w-[90vw]
rounded-[32px]
shadow-[0_0_100px_rgba(0,0,0,.8)]
"

/>

</div>

)}
      </div>

      
    </div>
  );
}