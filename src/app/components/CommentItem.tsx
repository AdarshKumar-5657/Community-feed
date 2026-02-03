import { useState } from 'react';
import { Avatar } from '@/app/components/ui/avatar';
import { Button } from '@/app/components/ui/button';
import { Heart, MessageCircle, Clock } from 'lucide-react';
import { Comment } from '@/app/types';
import { formatDistanceToNow } from 'date-fns';

interface CommentItemProps {
  comment: Comment;
  onLike: (commentId: number) => void;
  onUnlike: (commentId: number) => void;
  depth?: number;
}

export function CommentItem({ comment, onLike, onUnlike, depth = 0 }: CommentItemProps) {
  const [isLiked, setIsLiked] = useState(comment.likedByCurrentUser);
  const [likes, setLikes] = useState(comment.likes);
  const [showReplies, setShowReplies] = useState(true);

  const handleLikeClick = async () => {
    const previousLiked = isLiked;
    const previousLikes = likes;

    // Optimistic update
    setIsLiked(!isLiked);
    setLikes(isLiked ? likes - 1 : likes + 1);

    try {
      if (isLiked) {
        await onUnlike(comment.id);
      } else {
        await onLike(comment.id);
      }
    } catch (error) {
      // Revert on error
      setIsLiked(previousLiked);
      setLikes(previousLikes);
      console.error('Failed to like/unlike comment:', error);
    }
  };

  // Limit nesting depth for better UX
  const maxDepth = 5;
  const isMaxDepth = depth >= maxDepth;

  return (
    <div className={`${depth > 0 ? 'ml-8 mt-3' : 'mt-4'}`}>
      {/* Vertical line for nested comments */}
      {depth > 0 && (
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
      )}

      <div className="relative">
        <div className="flex items-start gap-3">
          <Avatar className="w-8 h-8 shrink-0">
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-green-400 to-blue-500 text-white text-sm font-medium">
              {comment.author.username[0].toUpperCase()}
            </div>
          </Avatar>

          <div className="flex-1 min-w-0">
            {/* Author and timestamp */}
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium text-sm">{comment.author.username}</span>
              <span className="text-gray-400">•</span>
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <Clock className="w-3 h-3" />
                <span>{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
              </div>
            </div>

            {/* Comment content */}
            <div className="text-sm text-gray-900 mb-2">
              {comment.content}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLikeClick}
                className={`h-7 px-2 flex items-center gap-1 ${
                  isLiked ? 'text-red-500' : 'text-gray-500'
                }`}
              >
                <Heart className={`w-3 h-3 ${isLiked ? 'fill-current' : ''}`} />
                <span className="text-xs">{likes}</span>
              </Button>

              {comment.replies.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowReplies(!showReplies)}
                  className="h-7 px-2 flex items-center gap-1 text-gray-500"
                >
                  <MessageCircle className="w-3 h-3" />
                  <span className="text-xs">
                    {showReplies ? 'Hide' : 'Show'} {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
                  </span>
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Nested replies */}
        {showReplies && comment.replies.length > 0 && !isMaxDepth && (
          <div className="mt-2">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                onLike={onLike}
                onUnlike={onUnlike}
                depth={depth + 1}
              />
            ))}
          </div>
        )}

        {/* Max depth indicator */}
        {isMaxDepth && comment.replies.length > 0 && (
          <div className="ml-8 mt-2 text-xs text-gray-500 italic">
            {comment.replies.length} more {comment.replies.length === 1 ? 'reply' : 'replies'}...
          </div>
        )}
      </div>
    </div>
  );
}
