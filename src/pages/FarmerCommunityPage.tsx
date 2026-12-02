import React, { useState } from 'react';
import { Breadcrumb } from '../components/Breadcrumb';
import { useApp } from '../context/AppContext';
import { MOCK_COMMUNITY_POSTS } from '../data/mockData';
import { CommunityPost } from '../types';
import { getLocalizedCommunityPost } from '../i18n/domainContent';
import { getLocalizedDistrict, translateDbTerm } from '../i18n/domainData';
import {
  Users,
  MessageSquare,
  ThumbsUp,
  Flag,
  Send,
  PlusCircle,
  CheckCircle,
} from 'lucide-react';

const CROP_CATEGORIES = ['Ragi', 'Tomato', 'Paddy', 'Maize', 'Sugarcane', 'Arecanut', 'Cotton', 'Onion'];

export const FarmerCommunityPage: React.FC = () => {
  const { language, t, farmer } = useApp();

  const [posts, setPosts] = useState<CommunityPost[]>(() => {
    const saved = localStorage.getItem('agri_community_posts');
    return saved ? JSON.parse(saved) : MOCK_COMMUNITY_POSTS;
  });

  const [isPosting, setIsPosting] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCropTag, setNewCropTag] = useState('Ragi');
  const [reportedIds, setReportedIds] = useState<string[]>([]);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const savePosts = (updated: CommunityPost[]) => {
    setPosts(updated);
    localStorage.setItem('agri_community_posts', JSON.stringify(updated));
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      authorName: farmer.name,
      authorLocation: `${getLocalizedDistrict(farmer.district, language)}${farmer.taluk ? ` (${farmer.taluk})` : ''}`,
      title: newTitle.trim(),
      content: newContent.trim(),
      cropTag: newCropTag,
      createdAt: 'Just now',
      likes: 0,
      isLiked: false,
      comments: [],
    };

    savePosts([newPost, ...posts]);
    setNewTitle('');
    setNewContent('');
    setIsPosting(false);
    setActionNotice(t.community.postSuccess);
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleLike = (postId: string) => {
    const updated = posts.map((p) => {
      if (p.id === postId) {
        const isLiked = !p.isLiked;
        return {
          ...p,
          isLiked,
          likes: isLiked ? p.likes + 1 : Math.max(0, p.likes - 1),
        };
      }
      return p;
    });
    savePosts(updated);
  };

  const handleAddComment = (postId: string) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;

    const updated = posts.map((p) => {
      if (p.id === postId) {
        return {
          ...p,
          comments: [
            ...p.comments,
            {
              id: `c-${Date.now()}`,
              author: farmer.name,
              content: text,
              createdAt: 'Just now',
            },
          ],
        };
      }
      return p;
    });

    savePosts(updated);
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleReportPost = (postId: string) => {
    if (!reportedIds.includes(postId)) {
      setReportedIds([...reportedIds, postId]);
      setActionNotice(t.community.reportSuccess);
      setTimeout(() => setActionNotice(null), 3500);
    }
  };

  const formatTimestamp = (ts: string) => (ts === 'Just now' ? t.community.justNow : ts);

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <Breadcrumb />

      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-emerald-100 p-6 sm:p-8 mb-8 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-200">
              <Users className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                {t.community.badge}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 mt-1">
                {t.community.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {t.community.subtitle}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsPosting(!isPosting)}
            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition shadow-sm cursor-pointer self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{t.community.newPostBtn}</span>
          </button>
        </div>

        {actionNotice && (
          <div className="p-4 mb-6 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-2xl text-xs sm:text-sm flex items-center gap-2 shadow-xs">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionNotice}</span>
          </div>
        )}

        {/* Create Post Form */}
        {isPosting && (
          <form
            onSubmit={handleCreatePost}
            className="bg-white rounded-3xl border border-emerald-200 p-6 mb-8 shadow-md animate-in fade-in"
          >
            <h3 className="text-base font-bold text-emerald-950 mb-4 pb-2 border-b border-emerald-50">
              {t.community.createTitle}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.community.subjectLabel}
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={t.community.subjectPlaceholder}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.community.cropCategory}
                  </label>
                  <select
                    value={newCropTag}
                    onChange={(e) => setNewCropTag(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                  >
                    {CROP_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {translateDbTerm(c, language)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t.community.author}
                  </label>
                  <div className="px-3 py-2 text-xs sm:text-sm bg-slate-100 rounded-xl text-slate-600">
                    {farmer.name} ({getLocalizedDistrict(farmer.district, language)})
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {t.community.detailsLabel}
                </label>
                <textarea
                  rows={3}
                  required
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder={t.community.detailsPlaceholder}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPosting(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition shadow-sm cursor-pointer"
                >
                  {t.community.postBtn}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Posts List */}
        <div className="space-y-6">
          {posts.map((rawPost) => {
            const post = getLocalizedCommunityPost(rawPost, language);
            const isReported = reportedIds.includes(post.id);

            return (
              <div
                key={post.id}
                className="bg-white rounded-3xl border border-emerald-100 p-6 shadow-xs"
              >
                {/* Author Info */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-sm">
                      {post.authorName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{post.authorName}</h4>
                      <p className="text-[11px] text-slate-400">
                        {post.authorLocation} • {formatTimestamp(post.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      {translateDbTerm(post.cropTag, language)}
                    </span>
                    <button
                      onClick={() => handleReportPost(post.id)}
                      disabled={isReported}
                      className={`p-1.5 rounded-lg transition cursor-pointer ${
                        isReported ? 'text-rose-500 bg-rose-50' : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                      }`}
                      title={t.community.reportBtn}
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <h3 className="text-base font-extrabold text-emerald-950 mb-1">
                  {post.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mb-4">
                  {post.content}
                </p>

                {/* Post Actions */}
                <div className="flex items-center gap-4 py-2 border-y border-slate-100 text-xs text-slate-600">
                  <button
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center gap-1.5 font-semibold transition cursor-pointer ${
                      post.isLiked ? 'text-emerald-700' : 'hover:text-emerald-600'
                    }`}
                  >
                    <ThumbsUp className={`w-4 h-4 ${post.isLiked ? 'fill-current' : ''}`} />
                    <span>
                      {post.likes} {t.community.likes}
                    </span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-slate-400" />
                    <span>
                      {post.comments.length} {t.community.answers}
                    </span>
                  </div>
                </div>

                {/* Comments Section */}
                <div className="mt-4 space-y-2.5">
                  {post.comments.map((c) => (
                    <div
                      key={c.id}
                      className="bg-slate-50 p-3 rounded-2xl border border-slate-200/70 text-xs"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-emerald-900">{c.author}</span>
                        <span className="text-[10px] text-slate-400">{formatTimestamp(c.createdAt)}</span>
                      </div>
                      <p className="text-slate-700 leading-normal">{c.content}</p>
                    </div>
                  ))}

                  {/* Add reply input */}
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="text"
                      value={commentInputs[post.id] || ''}
                      onChange={(e) =>
                        setCommentInputs({ ...commentInputs, [post.id]: e.target.value })
                      }
                      placeholder={t.community.replyPlaceholder}
                      className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-emerald-600 outline-hidden"
                    />
                    <button
                      onClick={() => handleAddComment(post.id)}
                      className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
