export interface User {
  id: number;
  username: string;
  avatar?: string;
  karma: number;
}

export interface Comment {
  id: number;
  postId: number;
  parentId: number | null;
  author: User;
  content: string;
  likes: number;
  likedByCurrentUser: boolean;
  createdAt: string;
  replies: Comment[];
}

export interface Post {
  id: number;
  author: User;
  content: string;
  likes: number;
  likedByCurrentUser: boolean;
  createdAt: string;
  commentCount: number;
}

export interface LeaderboardEntry {
  user: User;
  karmaLast24h: number;
  rank: number;
}
