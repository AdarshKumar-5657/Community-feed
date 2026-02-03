import { useState } from 'react';
import { Card } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Avatar } from '@/app/components/ui/avatar';
import { Heart, MessageCircle, Clock } from 'lucide-react';
import { Post } from '@/app/types';
import { formatDistanceToNow } from 'date-fns';

interface PostCardProps {
  post: Post;
  onLike: (postId: number) => void;
  onUnlike: (postId: number) => void;
  onViewComments: (postId: number) => void;
  liking?: boolean;
}

export function PostCard({ post, onLike, onUnlike, onViewComments, liking }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.likedByCurrentUser);
  const [likes, setLikes] = useState(post.likes);

  const handleLikeClick = async () => {
    if (liking) return;

    const previousLiked = isLiked;
    const previousLikes = likes;

    // Optimistic update
    setIsLiked(!isLiked);
    setLikes(isLiked ? likes - 1 : likes + 1);

    try {
      if (isLiked) {
        await onUnlike(post.id);
      } else {
        await onLike(post.id);
      }
    } catch (error) {
      // Revert on error
      setIsLiked(previousLiked);
      setLikes(previousLikes);
      console.error('Failed to like/unlike post:', error);
    }
  };

  return (
    <Card className="p-6 hover:shadow-md transition-shadow">
      {/* Author info */}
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

      {/* Post content */}
      <div className="mb-4">
        <p className="text-gray-900 leading-relaxed">{post.content}</p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <Button
          variant={isLiked ? 'default' : 'ghost'}
          size="sm"
          onClick={handleLikeClick}
          disabled={liking}
          className={`flex items-center gap-2 ${
            isLiked ? 'bg-red-500 hover:bg-red-600 text-white' : ''
          }`}
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
          <span>{likes}</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onViewComments(post.id)}
          className="flex items-center gap-2"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{post.commentCount}</span>
        </Button>
      </div>
    </Card>
  );
}
