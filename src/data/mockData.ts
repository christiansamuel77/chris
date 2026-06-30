/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Video, Short } from "../types";

export const CATEGORIES = [
  "All",
  "Music",
  "Tech",
  "Nature",
  "Space",
  "Gaming",
  "Lofi",
  "DIY"
];

export const INITIAL_VIDEOS: Video[] = [
  {
    id: "jfKfPfyJRdk",
    title: "lofi hip hop radio 📚 beats to relax/study to [24/7 stream]",
    description: "Welcome to the original lofi hip hop radio. Kick back, grab a coffee, and study or relax with our chilled beats curated daily. Perfect for coding, writing, homework, or winding down.",
    channelName: "Lofi Girl",
    channelAvatar: "https://images.unsplash.com/photo-1518806118471-f28b20a1d79d?w=150&h=150&fit=crop&crop=faces",
    views: 142385000,
    uploadedAt: "2 years ago",
    duration: "24/7 Live",
    category: "Lofi",
    likes: 3800000,
    dislikes: 12000,
    subscribers: "14.3M"
  },
  {
    id: "S320n_m6M08",
    title: "ICELAND 4K - Scenic Relaxation Drone Film with Peaceful Music",
    description: "Experience the jaw-dropping beauty of Iceland in pristine 4K resolution. From dramatic volcanic peaks to epic black sand beaches, crystalline glaciers, and roaring waterfalls. Featuring relaxing ambient tracks composed specially for this film.",
    channelName: "Scenic Relaxation",
    channelAvatar: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=150&h=150&fit=crop",
    views: 8940000,
    uploadedAt: "6 months ago",
    duration: "15:32",
    category: "Nature",
    likes: 145000,
    dislikes: 450,
    subscribers: "3.2M"
  },
  {
    id: "V_VbQ09f30M",
    title: "My Minimalist Desk Setup & Tech Workspace Tour (2026)",
    description: "Here is a complete walk-through of my updated workspace for 2026. This setup is optimized for productivity, programming, video editing, and gaming. All tech components are listed below with buying links. Clean cable management, soft studio lighting, and ergo focus.",
    channelName: "TechCraft",
    channelAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=faces",
    views: 1250000,
    uploadedAt: "2 weeks ago",
    duration: "10:45",
    category: "Tech",
    likes: 48000,
    dislikes: 120,
    subscribers: "450K"
  },
  {
    id: "hHW1oY26kxQ",
    title: "Peaceful Piano Music & Beautiful Rain Sounds for Deep Focus",
    description: "Relaxing piano music accompanied by soft rain sounds. Perfect for stress relief, studying, sleeping, and achieving deep states of flow state. Sit back, put on headphones, and enjoy the soothing soundscape.",
    channelName: "Rainy Day Melodies",
    channelAvatar: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150&h=150&fit=crop",
    views: 5320000,
    uploadedAt: "1 year ago",
    duration: "3:00:00",
    category: "Music",
    likes: 92000,
    dislikes: 310,
    subscribers: "1.1M"
  },
  {
    id: "f12_B1B8o8g",
    title: "Earth From Space: 4K Ambient Video with Cosmic Synths",
    description: "Take a journey around our beautiful blue planet in 4K resolution. Captured from the International Space Station (ISS) and rendered with highly accurate celestial light models. Combined with deep space synthesizers to relax your soul.",
    channelName: "Cosmos Quest",
    channelAvatar: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=150&h=150&fit=crop",
    views: 2450000,
    uploadedAt: "8 months ago",
    duration: "25:00",
    category: "Space",
    likes: 68000,
    dislikes: 190,
    subscribers: "880K"
  },
  {
    id: "uX9_c3bY6Zc",
    title: "The Ultimate Custom Mechanical Keyboard Sound Test (ASMR)",
    description: "Testing out my brand new aluminum custom keyboard. Specs: Gasket mount brass plate, hand-lubed linear switches (62g), and double-shot PBT keycaps. Recorded with high-fidelity studio microphones. Incredibly creamy, poppy, and thacky sound signatures.",
    channelName: "KeebThack",
    channelAvatar: "https://images.unsplash.com/photo-1541140111813-8222e9d90981?w=150&h=150&fit=crop",
    views: 650000,
    uploadedAt: "3 weeks ago",
    duration: "08:12",
    category: "DIY",
    likes: 21000,
    dislikes: 80,
    subscribers: "120K"
  },
  {
    id: "M7lc1UVf-VE",
    title: "Introduction to HTML5 and Embedded Media - Quick Crash Course",
    description: "A fast-paced refresher on HTML5 media embedding tags, including video, audio, and iframe parameters. Learn how to optimize load times, configure aspect ratios using CSS, and build responsive containers for web layouts.",
    channelName: "CodeForge",
    channelAvatar: "https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?w=150&h=150&fit=crop&crop=faces",
    views: 310000,
    uploadedAt: "5 days ago",
    duration: "12:15",
    category: "Gaming",
    likes: 15000,
    dislikes: 40,
    subscribers: "1.8M"
  },
  {
    id: "2g811Eo7K8U",
    title: "Synthwave Cyberpunk City Drive - 1 Hour Visualizer",
    description: "Cruise down neon-soaked cybernetic streets with an immersive synthwave soundscape. Perfectly loopable, 4K neon graphics, heavy synthesizer drums, and retro-futuristic nostalgic aesthetic.",
    channelName: "RetroPulse",
    channelAvatar: "https://images.unsplash.com/photo-1515462277126-270d878326e5?w=150&h=150&fit=crop",
    views: 3120000,
    uploadedAt: "10 months ago",
    duration: "1:00:00",
    category: "Music",
    likes: 110000,
    dislikes: 540,
    subscribers: "620K"
  }
];

export const INITIAL_SHORTS: Short[] = [
  {
    id: "DPH7Wn_XNfo",
    title: "Inside a hidden deep forest waterfall 🌿",
    channelName: "GreenVibe",
    channelAvatar: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=100&h=100&fit=crop",
    likes: 245000,
    commentsCount: 1420
  },
  {
    id: "fM13oN23oDo",
    title: "Making perfect lofi background beats in 60 seconds 🎹",
    channelName: "SoundLab",
    channelAvatar: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=100&h=100&fit=crop",
    likes: 189000,
    commentsCount: 924
  },
  {
    id: "L_uX10W_a90",
    title: "How to make the creamiest iced matcha latte at home 🍵",
    channelName: "CafeCorner",
    channelAvatar: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=100&h=100&fit=crop",
    likes: 312000,
    commentsCount: 2045
  },
  {
    id: "X0e3g5-W0co",
    title: "Strolling through a rainy street in Kyoto, Japan 🇯🇵🌧️",
    channelName: "Wanderlust",
    channelAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces",
    likes: 420000,
    commentsCount: 3122
  }
];

export const DEFAULT_COMMENTS = [
  {
    id: "c1",
    author: "Alex Morgan",
    authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces",
    text: "This is exactly what I needed to finish my university coding assignment. Absolute masterpiece of a soundscape/video!",
    timestamp: "2 hours ago",
    likes: 342
  },
  {
    id: "c2",
    author: "David Chen",
    authorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces",
    text: "The audio quality is crystal clear, and the visuals are stunning. Props to the creator for putting this together!",
    timestamp: "1 day ago",
    likes: 184
  },
  {
    id: "c3",
    author: "Emma Watson",
    authorAvatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=faces",
    text: "Can we talk about how incredibly relaxing this is? I feel my heart rate slowing down instantly.",
    timestamp: "3 days ago",
    likes: 95
  }
];
