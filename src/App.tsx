/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import VideoGrid from "./components/VideoGrid";
import WatchPage from "./components/WatchPage";
import ShortsPlayer from "./components/ShortsPlayer";
import CreateModal from "./components/CreateModal";
import { Video, PageType } from "./types";
import { INITIAL_VIDEOS, INITIAL_SHORTS } from "./data/mockData";
import { Sparkles, Trash2, Video as VideoIcon, Users, Heart } from "lucide-react";
import { formatViews } from "./components/VideoCard";

export default function App() {
  const [activePage, setActivePage] = useState<PageType>("home");
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [hasGeminiKey, setHasGeminiKey] = useState(true);

  // Core collections stored in state
  const [videos, setVideos] = useState<Video[]>([]);
  const [historyIds, setHistoryIds] = useState<string[]>([]);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [subscribedChannels, setSubscribedChannels] = useState<string[]>([]);

  // Initial setup: Load state from localStorage or mock data
  useEffect(() => {
    // Check if videos are already cached, else seed
    const cachedVideos = localStorage.getItem("youtube_videos");
    if (cachedVideos) {
      setVideos(JSON.parse(cachedVideos));
    } else {
      setVideos(INITIAL_VIDEOS);
      localStorage.setItem("youtube_videos", JSON.stringify(INITIAL_VIDEOS));
    }

    // Load user interaction arrays
    const cachedHistory = localStorage.getItem("youtube_history");
    if (cachedHistory) setHistoryIds(JSON.parse(cachedHistory));

    const cachedLiked = localStorage.getItem("youtube_liked");
    if (cachedLiked) setLikedIds(JSON.parse(cachedLiked));

    const cachedSubscribed = localStorage.getItem("youtube_subscribed");
    if (cachedSubscribed) setSubscribedChannels(JSON.parse(cachedSubscribed));

    // Fast probe to check if Gemini endpoint is active/key exists
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => {
        // Just checking connectivity
        console.log("[YouTube Replica] Connected to full-stack Express server.");
      })
      .catch((err) => {
        console.warn("[YouTube Replica] Run local client-only or server failed.", err);
      });
  }, []);

  // Save changes to local storage when videos state is updated
  const saveVideos = (newVideos: Video[]) => {
    setVideos(newVideos);
    localStorage.setItem("youtube_videos", JSON.stringify(newVideos));
  };

  // Page tracking and navigation wrappers
  const handlePageChange = (page: PageType) => {
    setActivePage(page);
    setSelectedVideo(null); // Clear active video when switching tabs
    setSearchQuery(""); // Clear searches when navigating tabs
    setSelectedCategory("All");
  };

  const handleVideoClick = (video: Video) => {
    // Record in History array (prevent duplicates, move to top)
    const updatedHistory = [video.id, ...historyIds.filter((id) => id !== video.id)];
    setHistoryIds(updatedHistory);
    localStorage.setItem("youtube_history", JSON.stringify(updatedHistory));

    // Update views counter locally
    const updatedVideos = videos.map((v) => {
      if (v.id === video.id) {
        return { ...v, views: v.views + 1 };
      }
      return v;
    });
    saveVideos(updatedVideos);

    const activeVideoWithUpdatedViews = updatedVideos.find((v) => v.id === video.id) || video;
    setSelectedVideo(activeVideoWithUpdatedViews);
    setActivePage("watch");
  };

  const handleSaveCustomVideo = (newVideo: Video) => {
    const updatedVideos = [newVideo, ...videos];
    saveVideos(updatedVideos);
    // Auto play uploaded video
    handleVideoClick(newVideo);
  };

  const clearHistory = () => {
    setHistoryIds([]);
    localStorage.removeItem("youtube_history");
  };

  // Subscribed lists, Liked lists, Custom lists
  const likedVideos = videos.filter((v) => likedIds.includes(v.id));
  const watchedVideos = historyIds
    .map((id) => videos.find((v) => v.id === id))
    .filter((v): v is Video => !!v);
  const customVideos = videos.filter((v) => v.isCustom);

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white flex flex-col font-sans">
      {/* Top Banner Navigation */}
      <Navbar
        onSearch={(query) => {
          setSearchQuery(query);
          if (activePage !== "home") {
            setActivePage("home");
            setSelectedVideo(null);
          }
        }}
        onUploadClick={() => setIsUploadOpen(true)}
        onMenuToggle={() => setSidebarExpanded(!sidebarExpanded)}
        onLogoClick={() => handlePageChange("home")}
        hasGeminiKey={hasGeminiKey}
      />

      {/* Main workspace frame */}
      <div className="flex flex-1 pt-14">
        {/* Sidebar navigation */}
        <Sidebar
          activePage={activePage}
          onPageChange={handlePageChange}
          isExpanded={sidebarExpanded}
        />

        {/* Content View Routing */}
        <main className={`flex-1 flex flex-col transition-all duration-300 ${sidebarExpanded ? "pl-0 md:pl-60" : "pl-0 md:pl-[72px]"}`}>
          {activePage === "home" && (
            <VideoGrid
              videos={videos}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onVideoClick={handleVideoClick}
              searchQuery={searchQuery}
            />
          )}

          {activePage === "watch" && selectedVideo && (
            <WatchPage
              video={selectedVideo}
              onBack={() => handlePageChange("home")}
              onRecommendClick={handleVideoClick}
              allVideos={videos}
            />
          )}

          {activePage === "shorts" && (
            <ShortsPlayer shorts={INITIAL_SHORTS} />
          )}

          {/* History Page View */}
          {activePage === "history" && (
            <div className="flex-1 px-6 py-6 space-y-6 max-w-4xl" id="history-page">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div>
                  <h1 className="text-xl font-bold font-sans">Watch History</h1>
                  <p className="text-xs text-zinc-500 font-mono">Recently played videos on this device</p>
                </div>
                {watchedVideos.length > 0 && (
                  <button
                    onClick={clearHistory}
                    className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 bg-zinc-900 border border-zinc-800/80 hover:bg-zinc-800 py-1.5 px-3.5 rounded-full cursor-pointer transition-colors active:scale-95 select-none"
                    id="clear-history-btn"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear history</span>
                  </button>
                )}
              </div>

              {watchedVideos.length > 0 ? (
                <div className="space-y-4" id="history-list">
                  {watchedVideos.map((video) => (
                    <div
                      key={video.id}
                      onClick={() => handleVideoClick(video)}
                      className="flex gap-4 p-2 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900/90 rounded-2xl cursor-pointer active:scale-98 transition-all group"
                    >
                      <div className="w-40 sm:w-48 aspect-video bg-zinc-950 rounded-xl overflow-hidden relative flex-shrink-0">
                        <img
                          src={`https://img.youtube.com/vi/${video.id}/mqdefault.jpg`}
                          alt={video.title}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform"
                        />
                        <span className="absolute bottom-1.5 right-1.5 bg-black/80 font-mono text-[10px] px-1.5 py-0.5 rounded-md font-semibold">
                          {video.duration}
                        </span>
                      </div>
                      <div className="flex flex-col min-w-0 flex-1 justify-center">
                        <h3 className="font-semibold text-sm leading-snug text-zinc-100 group-hover:text-white line-clamp-2">
                          {video.title}
                        </h3>
                        <span className="text-zinc-400 text-xs mt-1.5 font-sans">{video.channelName}</span>
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 font-mono mt-0.5">
                          <span>{formatViews(video.views)} views</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-24 text-zinc-500 space-y-2">
                  <Sparkles className="w-12 h-12 text-zinc-700 mx-auto animate-pulse" />
                  <p className="text-sm font-sans">Your watch history is empty. Go play some videos!</p>
                </div>
              )}
            </div>
          )}

          {/* Liked Videos Page View */}
          {activePage === "liked" && (
            <div className="flex-1 px-6 py-6 space-y-6 max-w-4xl" id="liked-page">
              <div className="border-b border-zinc-800 pb-3">
                <h1 className="text-xl font-bold font-sans">Liked Videos</h1>
                <p className="text-xs text-zinc-500 font-mono">Videos you tagged with thumbs up</p>
              </div>

              {likedVideos.length > 0 ? (
                <div className="space-y-4" id="liked-list">
                  {likedVideos.map((video) => (
                    <div
                      key={video.id}
                      onClick={() => handleVideoClick(video)}
                      className="flex gap-4 p-2 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900/90 rounded-2xl cursor-pointer active:scale-98 transition-all group"
                    >
                      <div className="w-40 sm:w-48 aspect-video bg-zinc-950 rounded-xl overflow-hidden relative flex-shrink-0">
                        <img
                          src={`https://img.youtube.com/vi/${video.id}/mqdefault.jpg`}
                          alt={video.title}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform"
                        />
                        <span className="absolute bottom-1.5 right-1.5 bg-black/80 font-mono text-[10px] px-1.5 py-0.5 rounded-md font-semibold">
                          {video.duration}
                        </span>
                      </div>
                      <div className="flex flex-col min-w-0 flex-1 justify-center">
                        <h3 className="font-semibold text-sm leading-snug text-zinc-100 group-hover:text-white line-clamp-2">
                          {video.title}
                        </h3>
                        <span className="text-zinc-400 text-xs mt-1.5 font-sans">{video.channelName}</span>
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 font-mono mt-0.5">
                          <span>{formatViews(video.views)} views</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-24 text-zinc-500 space-y-2">
                  <Heart className="w-12 h-12 text-zinc-700 mx-auto" />
                  <p className="text-sm font-sans">You haven't liked any videos yet.</p>
                </div>
              )}
            </div>
          )}

          {/* Custom Uploads Page View */}
          {activePage === "your-videos" && (
            <div className="flex-1 px-6 py-6 space-y-6 max-w-4xl" id="your-videos-page">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div>
                  <h1 className="text-xl font-bold font-sans">Your Videos</h1>
                  <p className="text-xs text-zinc-500 font-mono">Custom videos you registered in this sandbox</p>
                </div>
                <button
                  onClick={() => setIsUploadOpen(true)}
                  className="flex items-center gap-1.5 text-xs font-bold text-black bg-white hover:bg-zinc-200 py-1.5 px-3.5 rounded-full cursor-pointer transition-colors active:scale-95 select-none"
                >
                  <VideoIcon className="w-3.5 h-3.5 text-black" />
                  <span>Add video</span>
                </button>
              </div>

              {customVideos.length > 0 ? (
                <div className="space-y-4" id="custom-videos-list">
                  {customVideos.map((video) => (
                    <div
                      key={video.id}
                      onClick={() => handleVideoClick(video)}
                      className="flex gap-4 p-2 bg-zinc-900/40 border border-zinc-900 hover:bg-zinc-900/90 rounded-2xl cursor-pointer active:scale-98 transition-all group"
                    >
                      <div className="w-40 sm:w-48 aspect-video bg-zinc-950 rounded-xl overflow-hidden relative flex-shrink-0">
                        <img
                          src={`https://img.youtube.com/vi/${video.id}/mqdefault.jpg`}
                          alt={video.title}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform"
                        />
                        <span className="absolute bottom-1.5 right-1.5 bg-black/80 font-mono text-[10px] px-1.5 py-0.5 rounded-md font-semibold">
                          {video.duration}
                        </span>
                      </div>
                      <div className="flex flex-col min-w-0 flex-1 justify-center">
                        <h3 className="font-semibold text-sm leading-snug text-zinc-100 group-hover:text-white line-clamp-2">
                          {video.title}
                        </h3>
                        <span className="text-zinc-400 text-xs mt-1.5 font-sans">{video.channelName}</span>
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 font-mono mt-0.5">
                          <span>{formatViews(video.views)} views</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-24 text-zinc-500 space-y-2">
                  <VideoIcon className="w-12 h-12 text-zinc-700 mx-auto" />
                  <p className="text-sm font-sans">You haven't uploaded any custom sandbox videos. Click "Add video" to begin!</p>
                </div>
              )}
            </div>
          )}

          {/* Subscriptions Page View */}
          {activePage === "subscriptions" && (
            <div className="flex-1 px-6 py-6 space-y-6 max-w-4xl" id="subscriptions-page">
              <div className="border-b border-zinc-800 pb-3">
                <h1 className="text-xl font-bold font-sans">Subscriptions</h1>
                <p className="text-xs text-zinc-500 font-mono">Creators you follow for updates</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="subscriptions-list">
                <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center gap-4">
                  <img src="https://images.unsplash.com/photo-1518806118471-f28b20a1d79d?w=100&h=100&fit=crop" className="w-12 h-12 rounded-full object-cover" />
                  <div>
                    <h3 className="font-bold text-sm">Lofi Girl</h3>
                    <p className="text-xs text-zinc-500 font-mono">14.3M subscribers</p>
                  </div>
                  <button className="ml-auto text-xs font-semibold py-1 px-3 bg-zinc-800 text-zinc-300 rounded-full">Subscribed</button>
                </div>
                <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center gap-4">
                  <img src="https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=100&h=100&fit=crop" className="w-12 h-12 rounded-full object-cover" />
                  <div>
                    <h3 className="font-bold text-sm">Scenic Relaxation</h3>
                    <p className="text-xs text-zinc-500 font-mono">3.2M subscribers</p>
                  </div>
                  <button className="ml-auto text-xs font-semibold py-1 px-3 bg-zinc-800 text-zinc-300 rounded-full">Subscribed</button>
                </div>
                <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-2xl flex items-center gap-4">
                  <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop" className="w-12 h-12 rounded-full object-cover" />
                  <div>
                    <h3 className="font-bold text-sm">TechCraft</h3>
                    <p className="text-xs text-zinc-500 font-mono">450K subscribers</p>
                  </div>
                  <button className="ml-auto text-xs font-semibold py-1 px-3 bg-zinc-800 text-zinc-300 rounded-full">Subscribed</button>
                </div>
              </div>

              <div className="space-y-3 pt-6">
                <h2 className="font-bold font-sans text-sm text-zinc-300">Videos from Subscriptions</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {videos.slice(0, 4).map((video) => (
                    <div
                      key={video.id}
                      onClick={() => handleVideoClick(video)}
                      className="cursor-pointer group active:scale-98"
                    >
                      <div className="aspect-video bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden relative">
                        <img src={`https://img.youtube.com/vi/${video.id}/mqdefault.jpg`} className="w-full h-full object-cover group-hover:scale-102 transition-transform" />
                        <span className="absolute bottom-1 right-1 bg-black/80 font-mono text-[9px] px-1 py-0.2 rounded text-white">{video.duration}</span>
                      </div>
                      <h4 className="font-semibold text-xs leading-tight text-zinc-200 group-hover:text-white line-clamp-1 mt-2">{video.title}</h4>
                      <span className="text-[10px] text-zinc-500 font-sans mt-0.5 block">{video.channelName}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Floating Upload Dialog Modal */}
      <CreateModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onSave={handleSaveCustomVideo}
      />
    </div>
  );
}
