import { User, Post, Comment, LeaderboardEntry } from '@/app/types';

// Mock users
const users: User[] = [
  { id: 1, username: 'alice_dev', karma: 1250 },
  { id: 2, username: 'bob_coder', karma: 980 },
  { id: 3, username: 'charlie_tech', karma: 1100 },
  { id: 4, username: 'diana_eng', karma: 750 },
  { id: 5, username: 'eve_builder', karma: 890 },
  { id: 6, username: 'frank_designer', karma: 620 },
  { id: 7, username: 'grace_pm', karma: 540 },
];

// Mock posts with realistic content
export const mockPosts: Post[] = [
  {
    id: 1,
    author: users[0],
    content: 'Just shipped a major refactor of our authentication system! Moved from session-based to JWT tokens. The migration was smoother than expected. Happy to share insights if anyone is considering a similar move.',
    likes: 42,
    likedByCurrentUser: false,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    commentCount: 8,
  },
  {
    id: 2,
    author: users[1],
    content: 'Hot take: Writing tests is not a waste of time. Debugging production issues at 3 AM because you skipped tests IS a waste of time. 🎯',
    likes: 128,
    likedByCurrentUser: true,
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
    commentCount: 15,
  },
  {
    id: 3,
    author: users[2],
    content: 'Does anyone have experience optimizing N+1 queries in Django? Our API is making 100+ database queries for a single endpoint. Looking for best practices.',
    likes: 35,
    likedByCurrentUser: false,
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), // 8 hours ago
    commentCount: 12,
  },
  {
    id: 4,
    author: users[3],
    content: 'Built a real-time collaborative editor using WebSockets and CRDTs. The synchronization logic was challenging but incredibly rewarding. Open to questions!',
    likes: 67,
    likedByCurrentUser: false,
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
    commentCount: 9,
  },
];

// Mock comments with nested structure (like Reddit)
export const mockComments: Record<number, Comment[]> = {
  1: [
    {
      id: 101,
      postId: 1,
      parentId: null,
      author: users[1],
      content: 'Great work! How did you handle token refresh? Did you implement refresh tokens or just rely on short-lived access tokens?',
      likes: 8,
      likedByCurrentUser: false,
      createdAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(),
      replies: [
        {
          id: 102,
          postId: 1,
          parentId: 101,
          author: users[0],
          content: 'We went with the refresh token approach. Access tokens expire after 15 minutes, refresh tokens after 7 days. Stored refresh tokens in httpOnly cookies for security.',
          likes: 5,
          likedByCurrentUser: true,
          createdAt: new Date(Date.now() - 1.3 * 60 * 60 * 1000).toISOString(),
          replies: [
            {
              id: 103,
              postId: 1,
              parentId: 102,
              author: users[1],
              content: 'Smart choice! HttpOnly cookies prevent XSS attacks. Did you implement token rotation as well?',
              likes: 3,
              likedByCurrentUser: false,
              createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
              replies: [
                {
                  id: 104,
                  postId: 1,
                  parentId: 103,
                  author: users[0],
                  content: 'Yes! Every time a refresh token is used, we issue a new one and invalidate the old one. It adds complexity but significantly improves security.',
                  likes: 4,
                  likedByCurrentUser: false,
                  createdAt: new Date(Date.now() - 0.8 * 60 * 60 * 1000).toISOString(),
                  replies: [],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 105,
      postId: 1,
      parentId: null,
      author: users[2],
      content: 'Did you run into any issues with existing users during the migration?',
      likes: 2,
      likedByCurrentUser: false,
      createdAt: new Date(Date.now() - 1.2 * 60 * 60 * 1000).toISOString(),
      replies: [
        {
          id: 106,
          postId: 1,
          parentId: 105,
          author: users[0],
          content: 'We did a phased rollout. First, we supported both auth methods simultaneously for 2 weeks. Then gradually migrated users. Communication was key!',
          likes: 6,
          likedByCurrentUser: false,
          createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          replies: [],
        },
      ],
    },
    {
      id: 107,
      postId: 1,
      parentId: null,
      author: users[4],
      content: 'This is exactly what we need to do! Any resources you\'d recommend for learning JWT best practices?',
      likes: 1,
      likedByCurrentUser: false,
      createdAt: new Date(Date.now() - 0.5 * 60 * 60 * 1000).toISOString(),
      replies: [],
    },
  ],
  2: [
    {
      id: 201,
      postId: 2,
      parentId: null,
      author: users[2],
      content: '💯 Agreed! Tests are documentation that never lies. Plus, they make refactoring so much less scary.',
      likes: 15,
      likedByCurrentUser: true,
      createdAt: new Date(Date.now() - 4.5 * 60 * 60 * 1000).toISOString(),
      replies: [
        {
          id: 202,
          postId: 2,
          parentId: 201,
          author: users[3],
          content: 'Exactly! Tests give you confidence to make changes. Without them, every change feels like walking on eggshells.',
          likes: 7,
          likedByCurrentUser: false,
          createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          replies: [],
        },
      ],
    },
    {
      id: 203,
      postId: 2,
      parentId: null,
      author: users[5],
      content: 'Counterpoint: not all code needs the same level of testing. Testing CRUD operations vs complex business logic requires different approaches.',
      likes: 9,
      likedByCurrentUser: false,
      createdAt: new Date(Date.now() - 4.2 * 60 * 60 * 1000).toISOString(),
      replies: [
        {
          id: 204,
          postId: 2,
          parentId: 203,
          author: users[1],
          content: 'Fair point! I focus heavily on testing business logic and integration points. Simple getters/setters can be skipped.',
          likes: 11,
          likedByCurrentUser: false,
          createdAt: new Date(Date.now() - 3.8 * 60 * 60 * 1000).toISOString(),
          replies: [
            {
              id: 205,
              postId: 2,
              parentId: 204,
              author: users[2],
              content: 'Agreed. Test coverage % is a vanity metric. What matters is testing the critical paths and edge cases.',
              likes: 8,
              likedByCurrentUser: false,
              createdAt: new Date(Date.now() - 3.5 * 60 * 60 * 1000).toISOString(),
              replies: [],
            },
          ],
        },
      ],
    },
  ],
  3: [
    {
      id: 301,
      postId: 3,
      parentId: null,
      author: users[0],
      content: 'Use select_related() and prefetch_related()! They can reduce your queries dramatically. select_related for ForeignKey, prefetch_related for ManyToMany.',
      likes: 12,
      likedByCurrentUser: false,
      createdAt: new Date(Date.now() - 7.5 * 60 * 60 * 1000).toISOString(),
      replies: [
        {
          id: 302,
          postId: 3,
          parentId: 301,
          author: users[2],
          content: 'Thanks! I\'m using select_related but still seeing issues. Could it be related to serializer depth?',
          likes: 3,
          likedByCurrentUser: false,
          createdAt: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
          replies: [
            {
              id: 303,
              postId: 3,
              parentId: 302,
              author: users[0],
              content: 'Yes! DRF serializers can cause N+1 even with proper queryset optimization. Use SerializerMethodField carefully and consider using django-debug-toolbar to track queries.',
              likes: 9,
              likedByCurrentUser: false,
              createdAt: new Date(Date.now() - 6.5 * 60 * 60 * 1000).toISOString(),
              replies: [],
            },
          ],
        },
      ],
    },
    {
      id: 304,
      postId: 3,
      parentId: null,
      author: users[4],
      content: 'Check out django-auto-prefetch. It automatically adds prefetch_related calls based on your serializer structure. Game changer!',
      likes: 6,
      likedByCurrentUser: false,
      createdAt: new Date(Date.now() - 7.2 * 60 * 60 * 1000).toISOString(),
      replies: [],
    },
  ],
};

// Mock leaderboard - top 5 users by karma earned in last 24h
export const mockLeaderboard: LeaderboardEntry[] = [
  { user: users[0], karmaLast24h: 185, rank: 1 }, // alice_dev: 37 post likes (37*5) + 0 comment likes
  { user: users[1], karmaLast24h: 165, rank: 2 }, // bob_coder: 30 post likes (30*5) + 15 comment likes
  { user: users[2], karmaLast24h: 142, rank: 3 }, // charlie_tech: 25 post likes (25*5) + 17 comment likes
  { user: users[3], karmaLast24h: 98, rank: 4 },  // diana_eng: 18 post likes (18*5) + 8 comment likes
  { user: users[4], karmaLast24h: 73, rank: 5 },  // eve_builder: 13 post likes (13*5) + 8 comment likes
];

// Simulated API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock API functions
export const api = {
  // Get all posts
  async getPosts(): Promise<Post[]> {
    await delay(300);
    return mockPosts;
  },

  // Get comments for a post
  async getComments(postId: number): Promise<Comment[]> {
    await delay(200);
    return mockComments[postId] || [];
  },

  // Like a post
  async likePost(postId: number): Promise<Post> {
    await delay(150);
    const post = mockPosts.find(p => p.id === postId);
    if (!post) throw new Error('Post not found');
    
    if (!post.likedByCurrentUser) {
      post.likes++;
      post.likedByCurrentUser = true;
      post.author.karma += 5; // 1 post like = 5 karma
    }
    return post;
  },

  // Unlike a post
  async unlikePost(postId: number): Promise<Post> {
    await delay(150);
    const post = mockPosts.find(p => p.id === postId);
    if (!post) throw new Error('Post not found');
    
    if (post.likedByCurrentUser) {
      post.likes--;
      post.likedByCurrentUser = false;
      post.author.karma -= 5;
    }
    return post;
  },

  // Like a comment
  async likeComment(commentId: number, postId: number): Promise<Comment> {
    await delay(150);
    const comments = mockComments[postId];
    if (!comments) throw new Error('Comments not found');

    // Recursive function to find and update comment
    const findAndUpdateComment = (commentList: Comment[]): Comment | null => {
      for (const comment of commentList) {
        if (comment.id === commentId) {
          if (!comment.likedByCurrentUser) {
            comment.likes++;
            comment.likedByCurrentUser = true;
            comment.author.karma += 1; // 1 comment like = 1 karma
          }
          return comment;
        }
        if (comment.replies.length > 0) {
          const found = findAndUpdateComment(comment.replies);
          if (found) return found;
        }
      }
      return null;
    };

    const updatedComment = findAndUpdateComment(comments);
    if (!updatedComment) throw new Error('Comment not found');
    return updatedComment;
  },

  // Unlike a comment
  async unlikeComment(commentId: number, postId: number): Promise<Comment> {
    await delay(150);
    const comments = mockComments[postId];
    if (!comments) throw new Error('Comments not found');

    const findAndUpdateComment = (commentList: Comment[]): Comment | null => {
      for (const comment of commentList) {
        if (comment.id === commentId) {
          if (comment.likedByCurrentUser) {
            comment.likes--;
            comment.likedByCurrentUser = false;
            comment.author.karma -= 1;
          }
          return comment;
        }
        if (comment.replies.length > 0) {
          const found = findAndUpdateComment(comment.replies);
          if (found) return found;
        }
      }
      return null;
    };

    const updatedComment = findAndUpdateComment(comments);
    if (!updatedComment) throw new Error('Comment not found');
    return updatedComment;
  },

  // Get leaderboard (top 5 users by karma in last 24h)
  async getLeaderboard(): Promise<LeaderboardEntry[]> {
    await delay(250);
    return mockLeaderboard;
  },
};