import { useState, useEffect } from 'react';
import { PostCard } from '@/app/components/PostCard';
import { PostDetail } from '@/app/components/PostDetail';
import { Leaderboard } from '@/app/components/Leaderboard';
import { InfoBanner } from '@/app/components/InfoBanner';
import { PostSkeleton } from '@/app/components/PostSkeleton';
import { Post, LeaderboardEntry } from '@/app/types';
import { api } from '@/app/data/mockData';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);

  useEffect(() => {
    loadPosts();
    loadLeaderboard();
  }, []);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const data = await api.getPosts();
      setPosts(data);
    } catch (error) {
      console.error('Failed to load posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLeaderboard = async () => {
    try {
      setLeaderboardLoading(true);
      const data = await api.getLeaderboard();
      setLeaderboard(data);
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
    } finally {
      setLeaderboardLoading(false);
    }
  };

  const handleLikePost = async (postId: number) => {
    try {
      await api.likePost(postId);
      setPosts([...posts]); // Trigger re-render
      loadLeaderboard(); // Update leaderboard
    } catch (error) {
      console.error('Failed to like post:', error);
      throw error;
    }
  };

  const handleUnlikePost = async (postId: number) => {
    try {
      await api.unlikePost(postId);
      setPosts([...posts]); // Trigger re-render
      loadLeaderboard(); // Update leaderboard
    } catch (error) {
      console.error('Failed to unlike post:', error);
      throw error;
    }
  };

  const handleViewComments = (postId: number) => {
    const post = posts.find(p => p.id === postId);
    if (post) {
      setSelectedPost(post);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="font-bold text-xl md:text-2xl">Playto Community</h1>
              <p className="text-xs md:text-sm text-gray-500">Engineering Challenge - Community Feed Prototype</p>
            </div>
            <div className="text-xs md:text-sm text-gray-500 text-right">
              <p>Like posts: +5 karma</p>
              <p>Like comments: +1 karma</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <InfoBanner />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Feed - 2 columns on large screens */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-semibold text-lg mb-4">Community Feed</h2>
            
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
              </div>
            ) : (
              <>
                {posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onLike={handleLikePost}
                    onUnlike={handleUnlikePost}
                    onViewComments={handleViewComments}
                  />
                ))}
              </>
            )}
          </div>

          {/* Leaderboard - 1 column on large screens */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Leaderboard entries={leaderboard} loading={leaderboardLoading} />
            </div>
          </div>
        </div>
      </main>

      {/* Post detail modal */}
      {selectedPost && (
        <PostDetail
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
          onLikePost={handleLikePost}
          onUnlikePost={handleUnlikePost}
        />
      )}

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="text-center text-sm text-gray-500">
            <p className="mb-2">
              <strong>Technical Features Demonstrated:</strong>
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <span>✓ Threaded Comments (nested like Reddit)</span>
              <span>✓ Gamification System (5 karma/post, 1 karma/comment)</span>
              <span>✓ Dynamic Leaderboard (24h window)</span>
              <span>✓ Optimistic UI Updates</span>
              <span>✓ Race Condition Prevention</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}