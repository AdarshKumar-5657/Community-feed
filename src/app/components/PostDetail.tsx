import { useState, useEffect } from 'react';
import { Card } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Avatar } from '@/app/components/ui/avatar';
import { CommentItem } from '@/app/components/CommentItem';
import { X, Loader2, Heart, Clock } from 'lucide-react';
import { Post, Comment } from '@/app/types';
import { api } from '@/app/data/mockData';
import { formatDistanceToNow } from 'date-fns';

interface PostDetailProps {
  post: Post;
  onClose: () => void;
  onLikePost: (postId: number) => void;
  onUnlikePost: (postId: number) => void;
}

export function PostDetail({ post, onClose, onLikePost, onUnlikePost }: PostDetailProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(post.likedByCurrentUser);
  const [likes, setLikes] = useState(post.likes);

  useEffect(() => {
    loadComments();
  }, [post.id]);

  const loadComments = async () => {
    try {
      setLoading(true);
      const data = await api.getComments(post.id);
      setComments(data);
    } catch (error) {
      console.error('Failed to load comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLikePost = async () => {
    const previousLiked = isLiked;
    const previousLikes = likes;

    setIsLiked(!isLiked);
    setLikes(isLiked ? likes - 1 : likes + 1);

    try {
      if (isLiked) {
        await onUnlikePost(post.id);
      } else {
        await onLikePost(post.id);
      }
    } catch (error) {
      setIsLiked(previousLiked);
      setLikes(previousLikes);
      console.error('Failed to like/unlike post:', error);
    }
  };

  const handleLikeComment = async (commentId: number) => {
    try {
      const updatedComment = await api.likeComment(commentId, post.id);
      // Update local state
      setComments([...comments]); // Trigger re-render
    } catch (error) {
      console.error('Failed to like comment:', error);
    }
  };

  const handleUnlikeComment = async (commentId: number) => {
    try {
      const updatedComment = await api.unlikeComment(commentId, post.id);
      // Update local state
      setComments([...comments]); // Trigger re-render
    } catch (error) {
      console.error('Failed to unlike comment:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="font-semibold">Post Discussion</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Post */}
          <div className="mb-6">
            <div className="flex items-start gap-3 mb-4">
              <Avatar className="w-10 h-10 shrink-0">
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-purple-500 text-white font-medium">
                  {post.author.username[0].toUpperCase()}
                </div>
              </Avatar>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{post.author.username}</span>
                  <span className="text-gray-400">•</span>
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Clock className="w-3 h-3" />
                    <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
                  </div>
                </div>
                <div className="text-sm text-gray-500">{post.author.karma} karma</div>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-gray-900 leading-relaxed">{post.content}</p>
            </div>

            <div className="flex items-center gap-4">
              <Button
                variant={isLiked ? 'default' : 'ghost'}
                size="sm"
                onClick={handleLikePost}
                className={`flex items-center gap-2 ${
                  isLiked ? 'bg-red-500 hover:bg-red-600 text-white' : ''
                }`}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                <span>{likes}</span>
              </Button>
            </div>
          </div>

          {/* Comments section */}
          <div className="border-t pt-6">
            <h3 className="font-medium mb-4">
              Comments ({comments.reduce((acc, c) => acc + 1 + countReplies(c), 0)})
            </h3>

            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
              </div>
            ) : comments.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No comments yet. Be the first to comment!
              </div>
            ) : (
              <div className="space-y-1">
                {comments.map((comment) => (
                  <CommentItem
                    key={comment.id}
                    comment={comment}
                    onLike={handleLikeComment}
                    onUnlike={handleUnlikeComment}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

// Helper function to count all replies recursively
function countReplies(comment: Comment): number {
  let count = comment.replies.length;
  for (const reply of comment.replies) {
    count += countReplies(reply);
  }
  return count;
}
