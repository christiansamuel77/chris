/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { ThumbsUp, ThumbsDown, Share2, Sparkles, Send, Loader2, ArrowLeft, MessageSquare, CheckCircle } from "lucide-react";
import { Video, Comment } from "../types";
import { DEFAULT_COMMENTS, INITIAL_VIDEOS } from "../data/mockData";
import { formatViews } from "./VideoCard";

interface WatchPageProps {
  video: Video;
  onBack: () => void;
  onRecommendClick: (video: Video) => void;
  allVideos: Video[];
}

interface Message {
  role: "user" | "model";
  text: string;
}

export default function WatchPage({ video, onBack, onRecommendClick, allVideos }: WatchPageProps) {
  const [likesCount, setLikesCount] = useState(video.likes);
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  
  // Comments management
  const [comments, setComments] = useState<Comment[]>([]);
  const [newCommentText, setNewCommentText] = useState("");

  // AI Assistant States
  const [aiHistory, setAiHistory] = useState<Message[]>([
    { role: "model", text: "Hi! I am your AI Video Co-pilot. Ask me anything about this video, or choose one of the quick actions below!" }
  ]);
  const [userInput, setUserInput] = useState("");
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiError, setAiError] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Toast notice for sharing
  const [showToast, setShowToast] = useState(false);

  // Initialize/sync states when video changes
  useEffect(() => {
    setLikesCount(video.likes);
    setIsLiked(false);
    setIsDisliked(false);
    setIsSubscribed(false);
    setIsDescExpanded(false);
    
    // Load comments from localStorage, fallback to DEFAULT_COMMENTS
    const cachedComments = localStorage.getItem(`comments_${video.id}`);
    if (cachedComments) {
      setComments(JSON.parse(cachedComments));
    } else {
      setComments(DEFAULT_COMMENTS);
    }

    // Reset AI history for new video
    setAiHistory([
      { role: "model", text: `Hi! I am your AI Video Co-pilot. I have scanned **"${video.title}"** by **${video.channelName}**. Ask me any question, or choose a quick action below!` }
    ]);
    setAiError("");
  }, [video]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiHistory]);

  const handleLike = () => {
    if (isLiked) {
      setLikesCount(likesCount - 1);
      setIsLiked(false);
    } else {
      setLikesCount(likesCount + 1);
      setIsLiked(true);
      if (isDisliked) setIsDisliked(false);
    }
  };

  const handleDislike = () => {
    if (isDisliked) {
      setIsDisliked(false);
    } else {
      setIsDisliked(true);
      if (isLiked) {
        setLikesCount(likesCount - 1);
        setIsLiked(false);
      }
    }
  };

  const handleSubscribe = () => {
    setIsSubscribed(!isSubscribed);
  };

  const handleShare = () => {
    const videoUrl = `${window.location.origin}/watch?v=${video.id}`;
    navigator.clipboard.writeText(videoUrl);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const newComment: Comment = {
      id: `uc_${Date.now()}`,
      author: "Jane Doe", // Static mock user avatar/details
      authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces",
      text: newCommentText.trim(),
      timestamp: "Just now",
      likes: 0
    };

    const updated = [newComment, ...comments];
    setComments(updated);
    localStorage.setItem(`comments_${video.id}`, JSON.stringify(updated));
    setNewCommentText("");
  };

  // Trigger Gemini AI endpoint
  const sendToAi = async (messageText: string) => {
    if (!messageText.trim() || isLoadingAi) return;

    // Add user message to history
    const userMsg: Message = { role: "user", text: messageText };
    const updatedHistory = [...aiHistory, userMsg];
    setAiHistory(updatedHistory);
    setIsLoadingAi(true);
    setAiError("");

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: messageText,
          history: updatedHistory.slice(1, -1), // skip initial bot greeting, and current user msg
          videoMetadata: {
            title: video.title,
            channel: video.channelName,
            category: video.category,
            description: video.description
          }
        })
      });

      const data = await response.json();
      
      if (response.status === 503) {
        setAiError(data.error);
        setAiHistory(prev => [...prev, { 
          role: "model", 
          text: "⚠️ **API Key Missing**: Gemini is not configured. Go to **Settings > Secrets** in the panel to add `GEMINI_API_KEY`." 
        }]);
      } else if (!response.ok) {
        throw new Error(data.error || "Failed to contact Gemini endpoint.");
      } else {
        setAiHistory(prev => [...prev, { role: "model", text: data.reply }]);
      }
    } catch (err: any) {
      console.error(err);
      setAiHistory(prev => [...prev, { 
        role: "model", 
        text: "Sorry, I had trouble processing that request. Please try again in a moment." 
      }]);
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleCustomAiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim()) return;
    const query = userInput;
    setUserInput("");
    sendToAi(query);
  };

  // Recommended Sidebar excluding current video
  const recommended = allVideos.filter((v) => v.id !== video.id);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 max-w-7xl mx-auto w-full" id="watch-page-container">
      {/* Toast banner for copy links */}
      {showToast && (
        <div className="fixed bottom-6 right-6 bg-zinc-900 border border-zinc-800 text-white text-xs px-4 py-3 rounded-xl shadow-2xl z-50 animate-bounce flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-500" />
          <span>Video link copied to clipboard!</span>
        </div>
      )}

      {/* Back to Home Button (top navigation) */}
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-zinc-400 hover:text-white mb-4 text-sm font-semibold select-none cursor-pointer active:scale-95 transition-all"
        id="watch-back-btn"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to feed</span>
      </button>

      {/* Main split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (Player & Comments) - spans 8 cols */}
        <div className="lg:col-span-8 space-y-5">
          {/* Responsive Video Container */}
          <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-lg border border-zinc-900" id="video-iframe-wrapper">
            <iframe
              src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="absolute inset-0 w-full h-full border-0"
              id="youtube-player-iframe"
            ></iframe>
          </div>

          {/* Video Title */}
          <h1 className="font-sans font-bold text-lg md:text-xl text-zinc-100 leading-snug" id="watch-video-title">
            {video.title}
          </h1>

          {/* Controls Bar (Channel sub button, Likes/Dislikes, Shares) */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-zinc-800/60" id="watch-controls-bar">
            {/* Channel Details */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-zinc-800 flex-shrink-0">
                <img
                  src={video.channelAvatar}
                  alt={video.channelName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-semibold text-zinc-100 font-sans text-sm tracking-tight flex items-center gap-1">
                  {video.channelName}
                  {video.views > 1000000 && <CheckCircle className="w-3.5 h-3.5 text-zinc-400 fill-zinc-400" />}
                </span>
                <span className="text-zinc-500 text-[11px] font-mono">{video.subscribers} subscribers</span>
              </div>

              {/* Subscribe button */}
              <button
                onClick={handleSubscribe}
                className={`ml-3 px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer active:scale-95 transition-all ${
                  isSubscribed 
                    ? "bg-zinc-800 text-zinc-300 hover:bg-zinc-700" 
                    : "bg-white text-black font-bold hover:bg-zinc-200"
                }`}
                id="subscribe-button"
              >
                {isSubscribed ? "Subscribed" : "Subscribe"}
              </button>
            </div>

            {/* Interaction Badges (Likes, Shares) */}
            <div className="flex items-center gap-2">
              {/* Like / Dislike pills */}
              <div className="flex items-center bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/80">
                <button 
                  onClick={handleLike}
                  className={`flex items-center gap-1.5 px-4 py-2 hover:bg-zinc-800 text-xs font-semibold transition-colors cursor-pointer border-r border-zinc-800 ${isLiked ? 'text-blue-400 bg-zinc-800/40' : 'text-zinc-300'}`}
                  id="like-button"
                >
                  <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-blue-400 text-blue-400' : ''}`} />
                  <span>{formatViews(likesCount)}</span>
                </button>
                <button 
                  onClick={handleDislike}
                  className={`px-3.5 py-2 hover:bg-zinc-800 text-xs transition-colors cursor-pointer ${isDisliked ? 'text-red-400 bg-zinc-800/40' : 'text-zinc-400'}`}
                  id="dislike-button"
                >
                  <ThumbsDown className={`w-3.5 h-3.5 ${isDisliked ? 'fill-red-400 text-red-400' : ''}`} />
                </button>
              </div>

              {/* Share Pill */}
              <button 
                onClick={handleShare}
                className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800/85 hover:bg-zinc-800 py-2 px-4 rounded-full text-zinc-300 text-xs font-semibold cursor-pointer transition-colors active:scale-95"
                id="share-button"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
            </div>
          </div>

          {/* Description Drawer (gray box) */}
          <div className="bg-zinc-900 border border-zinc-800/80 rounded-2xl p-4 space-y-2 relative" id="watch-description-box">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
              <span>{video.views.toLocaleString()} views</span>
              <span>•</span>
              <span>{video.uploadedAt}</span>
              <span>•</span>
              <span className="text-red-500 font-mono">#{video.category}</span>
            </div>

            <p className={`text-zinc-300 text-xs leading-relaxed whitespace-pre-wrap ${!isDescExpanded ? 'line-clamp-2' : ''}`} id="watch-description-text">
              {video.description}
            </p>

            <button
              onClick={() => setIsDescExpanded(!isDescExpanded)}
              className="text-zinc-100 hover:text-white text-xs font-semibold mt-1 flex cursor-pointer"
              id="toggle-desc-btn"
            >
              {isDescExpanded ? "Show less" : "...more"}
            </button>
          </div>

          {/* Custom Interactive Comments section */}
          <div className="space-y-4 pt-2" id="comments-section">
            <div className="flex items-center gap-2 text-zinc-100 font-bold">
              <MessageSquare className="w-4 h-4 text-zinc-400" />
              <span>{comments.length} Comments</span>
            </div>

            {/* Comment Form */}
            <form onSubmit={handleAddComment} className="flex gap-3 items-start">
              <div className="w-9 h-9 rounded-full overflow-hidden border border-zinc-800 flex-shrink-0">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces"
                  alt="My avatar"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex-1 space-y-2">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  className="w-full bg-transparent border-b border-zinc-800 focus:border-white py-1.5 text-sm text-zinc-100 outline-none placeholder-zinc-500 transition-colors"
                  id="comment-input"
                />
                {newCommentText.trim() && (
                  <div className="flex justify-end gap-2 animate-fade-in">
                    <button
                      type="button"
                      onClick={() => setNewCommentText("")}
                      className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-zinc-400 hover:bg-zinc-800 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-full text-xs font-bold bg-[#3ea6ff] hover:bg-[#65b8ff] text-black cursor-pointer shadow"
                    >
                      Comment
                    </button>
                  </div>
                )}
              </div>
            </form>

            {/* Comments List */}
            <div className="space-y-5 pt-3 divide-y divide-zinc-900" id="comments-list">
              {comments.map((cmt) => (
                <div key={cmt.id} className="flex gap-3 pt-4 items-start first:pt-0">
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-zinc-800 flex-shrink-0">
                    <img src={cmt.authorAvatar} alt={cmt.author} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-zinc-200">{cmt.author}</span>
                      <span className="text-zinc-500 font-mono text-[10px]">{cmt.timestamp}</span>
                    </div>
                    <p className="text-sm text-zinc-300 font-sans leading-relaxed">{cmt.text}</p>
                    
                    {/* Comment actions */}
                    <div className="flex items-center gap-3.5 pt-1">
                      <button className="text-zinc-500 hover:text-zinc-300 flex items-center gap-1 text-xs">
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{cmt.likes}</span>
                      </button>
                      <button className="text-zinc-500 hover:text-zinc-300 text-xs">
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (AI Copilot & Recommended sidebar) - spans 4 cols */}
        <div className="lg:col-span-4 space-y-6">
          {/* AI VIDEO COPILOT INTERACTIVE COMPONENT */}
          <div className="bg-[#181818] border border-zinc-800 rounded-2xl shadow-xl overflow-hidden" id="ai-assistant-card">
            {/* AI Title bar */}
            <div className="bg-gradient-to-r from-purple-900/60 to-indigo-950/60 border-b border-zinc-800 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="bg-purple-600 p-1.5 rounded-lg flex items-center justify-center animate-pulse">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="font-bold font-sans text-sm text-white">AI Video Co-pilot</h2>
                  <p className="text-[10px] text-purple-300 font-mono leading-none">Gemini 3.5 Flash Active</p>
                </div>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="h-64 overflow-y-auto p-4 space-y-3 scrollbar-thin bg-zinc-950/50" id="ai-chat-history">
              {aiHistory.map((msg, idx) => {
                const isModel = msg.role === "model";
                return (
                  <div key={idx} className={`flex gap-2 items-start ${isModel ? 'justify-start' : 'justify-end'}`}>
                    {isModel && (
                      <div className="w-6 h-6 rounded-md bg-purple-900 flex items-center justify-center text-[10px] text-purple-200 flex-shrink-0 border border-purple-800 font-bold font-sans">
                        AI
                      </div>
                    )}
                    <div className={`rounded-xl p-2.5 max-w-[85%] text-xs leading-relaxed font-sans ${
                      isModel 
                        ? 'bg-zinc-900 border border-zinc-800/60 text-zinc-100' 
                        : 'bg-purple-600 text-white'
                    }`}>
                      {/* Formatted markdown links or bold items */}
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  </div>
                );
              })}
              {isLoadingAi && (
                <div className="flex gap-2 items-center justify-start text-zinc-500 text-xs pl-2 font-sans">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-500" />
                  <span>Analyzing video metadata...</span>
                </div>
              )}
            </div>

            {/* AI Quick Actions */}
            <div className="p-3 border-t border-zinc-800/50 bg-[#141414] grid grid-cols-2 gap-2 text-center select-none" id="ai-quick-actions">
              <button
                disabled={isLoadingAi}
                onClick={() => sendToAi("Summarize this video in 3 key bullet points.")}
                className="py-1.5 px-2 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 border border-zinc-800 text-[11px] font-sans text-zinc-300 hover:text-white rounded-lg cursor-pointer transition-all active:scale-95"
              >
                📝 Summarize
              </button>
              <button
                disabled={isLoadingAi}
                onClick={() => sendToAi("What is the main topic covered in this video, and who is the audience?")}
                className="py-1.5 px-2 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 border border-zinc-800 text-[11px] font-sans text-zinc-300 hover:text-white rounded-lg cursor-pointer transition-all active:scale-95"
              >
                💡 Explain Topic
              </button>
              <button
                disabled={isLoadingAi}
                onClick={() => sendToAi("Give me 5 actionable takeaways or highlights from this video description.")}
                className="py-1.5 px-2 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 border border-zinc-800 text-[11px] font-sans text-zinc-300 hover:text-white rounded-lg cursor-pointer transition-all active:scale-95"
              >
                🔑 Key Takeaways
              </button>
              <button
                disabled={isLoadingAi}
                onClick={() => sendToAi("Write an outline or script structure representing this topic.")}
                className="py-1.5 px-2 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 border border-zinc-800 text-[11px] font-sans text-zinc-300 hover:text-white rounded-lg cursor-pointer transition-all active:scale-95"
              >
                📂 Outline Script
              </button>
            </div>

            {/* AI Custom query form */}
            <form onSubmit={handleCustomAiSubmit} className="p-3 border-t border-zinc-800 bg-[#121212] flex gap-2">
              <input
                type="text"
                placeholder="Ask co-pilot about the video..."
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                disabled={isLoadingAi}
                className="flex-1 bg-zinc-900 border border-zinc-800/80 rounded-lg py-1.5 px-3 text-xs focus:outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600 placeholder-zinc-500 text-white"
                id="ai-user-query-input"
              />
              <button
                type="submit"
                disabled={!userInput.trim() || isLoadingAi}
                className="bg-purple-600 hover:bg-purple-500 disabled:bg-zinc-800 disabled:text-zinc-600 p-2 rounded-lg text-white cursor-pointer transition-colors"
                id="ai-send-btn"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

          {/* Recommended Videos list */}
          <div className="space-y-3" id="watch-recommended-sidebar">
            <h3 className="font-sans font-bold text-sm text-zinc-300">Up Next</h3>
            <div className="space-y-4">
              {recommended.map((rec) => (
                <div 
                  key={rec.id}
                  onClick={() => onRecommendClick(rec)}
                  className="flex gap-3 cursor-pointer group active:scale-98 select-none"
                >
                  {/* Thumbnail */}
                  <div className="w-32 aspect-video bg-zinc-900 rounded-lg overflow-hidden flex-shrink-0 border border-zinc-800 shadow-sm relative">
                    <img 
                      src={`https://img.youtube.com/vi/${rec.id}/mqdefault.jpg`} 
                      alt={rec.title} 
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform" 
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute bottom-1 right-1 bg-black/80 font-mono text-[9px] px-1 py-0.2 rounded-md font-semibold text-white">
                      {rec.duration}
                    </span>
                  </div>
                  {/* Details */}
                  <div className="flex flex-col min-w-0 flex-1">
                    <h4 className="font-sans font-semibold text-xs leading-tight text-zinc-200 group-hover:text-white line-clamp-2 transition-colors">
                      {rec.title}
                    </h4>
                    <span className="text-zinc-400 text-[10px] mt-1 font-sans">{rec.channelName}</span>
                    <span className="text-zinc-500 text-[9px] font-mono mt-0.5">{formatViews(rec.views)} views</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
