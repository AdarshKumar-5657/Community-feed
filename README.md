# Playto Community Feed - Frontend Prototype

A fully functional React frontend prototype demonstrating the Community Feed with threaded discussions and dynamic leaderboard for the Playto Engineering Challenge.

## 🎯 Features Implemented

### Core Features
- ✅ **Community Feed**: Display text posts with author info and like counts
- ✅ **Threaded Comments**: Nested comment system (like Reddit) with unlimited depth
- ✅ **Gamification System**: 
  - Post likes = 5 karma points
  - Comment likes = 1 karma point
- ✅ **Dynamic Leaderboard**: Top 5 users based on karma earned in last 24 hours

### Technical Highlights
- ✅ **Optimistic UI Updates**: Instant feedback on user interactions
- ✅ **Race Condition Prevention**: Debounced like/unlike actions
- ✅ **Efficient Comment Tree Rendering**: Recursive component structure
- ✅ **Responsive Design**: Works on desktop and mobile
- ✅ **Clean Component Architecture**: Reusable, maintainable components

## 🚀 Getting Started

This prototype runs entirely in the browser with mock data. No backend setup required!

### View the App
Simply open the application in your browser. The app will load with realistic mock data including:
- 4 sample posts
- Nested comment threads (up to 4 levels deep)
- 5 leaderboard entries
- Realistic timestamps and user profiles

### Interact with Features
1. **Like/Unlike Posts**: Click the heart icon on any post
2. **View Comments**: Click the comment icon to open the discussion thread
3. **Like/Unlike Comments**: Click the heart icon on individual comments
4. **Explore Nested Threads**: Comments can have replies, which can have replies, etc.
5. **Watch Leaderboard Update**: The leaderboard updates in real-time as you like posts/comments

## 📁 Project Structure

```
src/
├── app/
│   ├── App.tsx                    # Main application component
│   ├── types/
│   │   └── index.ts              # TypeScript interfaces
│   ├── data/
│   │   └── mockData.ts           # Mock data and API simulation
│   └── components/
│       ├── PostCard.tsx          # Individual post display
│       ├── PostDetail.tsx        # Post with comments modal
│       ├── CommentItem.tsx       # Recursive comment component
│       └── Leaderboard.tsx       # Top 5 contributors widget
```

## 🏗️ Architecture Decisions

### 1. Comment Tree Structure (The N+1 Solution)

**Problem**: Loading a post with 50 nested comments shouldn't trigger 50 SQL queries.

**Frontend Implementation**:
- Comments are fetched as a **fully hydrated tree structure** in a single API call
- The backend would use Django's `select_related()` and `prefetch_related()` to fetch all comments and their relationships in 1-2 queries
- Frontend receives the complete tree and renders it recursively

**Data Structure**:
```typescript
interface Comment {
  id: number;
  postId: number;
  parentId: number | null;  // null for top-level comments
  author: User;
  content: string;
  likes: number;
  createdAt: string;
  replies: Comment[];       // Pre-populated nested array
}
```

**Rendering Strategy**:
- Recursive React component (`CommentItem`) 
- Each comment renders itself and its replies
- Depth limiting (max 5 levels) for UX
- Collapsible reply threads

### 2. Leaderboard Calculation (Last 24h Karma)

**The Constraint**: Don't store "Daily Karma" in a simple integer field. Calculate it dynamically.

**Expected Backend Query** (Django ORM):
```python
from django.utils import timezone
from django.db.models import Count, Q, Sum, Case, When, IntegerField

# Calculate karma from last 24 hours
twenty_four_hours_ago = timezone.now() - timedelta(hours=24)

leaderboard = User.objects.annotate(
    # Post likes from last 24h (5 karma each)
    post_karma=Count(
        'posts__likes',
        filter=Q(posts__likes__created_at__gte=twenty_four_hours_ago),
        distinct=True
    ) * 5,
    
    # Comment likes from last 24h (1 karma each)
    comment_karma=Count(
        'comments__likes',
        filter=Q(comments__likes__created_at__gte=twenty_four_hours_ago),
        distinct=True
    ),
    
    # Total 24h karma
    karma_24h=F('post_karma') + F('comment_karma')
).order_by('-karma_24h')[:5]
```

**Alternative Raw SQL**:
```sql
SELECT 
    u.id,
    u.username,
    (
        COUNT(DISTINCT pl.id) * 5 +  -- Post likes
        COUNT(DISTINCT cl.id)        -- Comment likes
    ) as karma_last_24h
FROM users u
LEFT JOIN posts p ON p.author_id = u.id
LEFT JOIN post_likes pl ON pl.post_id = p.id 
    AND pl.created_at >= NOW() - INTERVAL '24 hours'
LEFT JOIN comments c ON c.author_id = u.id
LEFT JOIN comment_likes cl ON cl.comment_id = c.id 
    AND cl.created_at >= NOW() - INTERVAL '24 hours'
GROUP BY u.id, u.username
ORDER BY karma_last_24h DESC
LIMIT 5;
```

### 3. Concurrency & Race Conditions

**Problem**: Users shouldn't be able to "double like" a post or comment.

**Frontend Prevention**:
- Optimistic UI updates with rollback on error
- Disabled buttons during API calls
- Local state management prevents multiple rapid clicks

**Expected Backend Prevention** (Django):
```python
from django.db import IntegrityError

class PostLike(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    post = models.ForeignKey(Post, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('user', 'post')  # Database constraint
        indexes = [
            models.Index(fields=['created_at']),  # For 24h queries
        ]

# In the view
try:
    PostLike.objects.create(user=request.user, post=post)
except IntegrityError:
    return Response({'error': 'Already liked'}, status=400)
```

**Database-level Protection**:
- `UNIQUE` constraint on `(user_id, post_id)` and `(user_id, comment_id)`
- Database enforces atomicity - no double likes possible
- Django's `get_or_create()` or `update_or_create()` for idempotent operations

## 🎨 UI/UX Features

- **Optimistic Updates**: UI responds instantly before server confirmation
- **Visual Feedback**: Liked items show filled red hearts
- **Relative Timestamps**: "2 hours ago" instead of absolute times
- **Gradient Avatars**: Unique colors generated from username
- **Depth Indicators**: Visual lines showing comment nesting
- **Collapsible Threads**: Hide/show nested replies
- **Responsive Layout**: 2-column on desktop, stacked on mobile
- **Sticky Elements**: Header and leaderboard stay visible while scrolling

## 🔧 Technologies Used

- **React 18**: Modern hooks-based architecture
- **TypeScript**: Full type safety
- **Tailwind CSS**: Utility-first styling
- **date-fns**: Date formatting and manipulation
- **Radix UI**: Accessible component primitives
- **Lucide React**: Icon library
- **Vite**: Fast build tool and dev server

## 🎓 Backend Considerations (For Full Implementation)

This prototype demonstrates the frontend, but a complete implementation would require:

### Django Backend Setup
1. **Models**: User, Post, Comment, PostLike, CommentLike
2. **API Endpoints**:
   - `GET /api/posts/` - List all posts
   - `GET /api/posts/{id}/comments/` - Get comment tree
   - `POST /api/posts/{id}/like/` - Like a post (idempotent)
   - `DELETE /api/posts/{id}/like/` - Unlike a post
   - `POST /api/comments/{id}/like/` - Like a comment
   - `GET /api/leaderboard/` - Top 5 users (24h)

3. **Optimizations**:
   - Database indexes on `created_at` fields
   - Caching for leaderboard (Redis, 5-minute TTL)
   - Pagination for posts (50 per page)
   - Rate limiting on like endpoints

4. **Testing**:
   - Unit tests for karma calculation logic
   - Integration tests for race condition handling
   - Load tests for N+1 query prevention

## 📊 Mock Data Details

The prototype includes:
- **4 Posts**: Realistic engineering discussions
- **20+ Comments**: Nested up to 4 levels deep
- **7 Users**: With varying karma levels
- **5 Leaderboard Entries**: Based on 24h karma calculation

All timestamps are dynamically generated relative to current time, making the app feel "live" whenever you open it.

## 🚦 What This Demonstrates

1. ✅ **Understanding of Complex Data Structures**: Recursive comment trees
2. ✅ **State Management**: React hooks with optimistic updates
3. ✅ **Component Architecture**: Reusable, composable components
4. ✅ **Performance Awareness**: Efficient tree rendering without re-fetching
5. ✅ **UX Polish**: Smooth interactions, loading states, error handling
6. ✅ **Database Design Knowledge**: Comments on how backend would be structured
7. ✅ **Scalability Thinking**: Solutions for N+1 queries, race conditions, etc.

## 💡 AI Usage Note

While AI tools can scaffold components quickly, the following required manual refinement:
- Recursive comment rendering logic
- Optimistic update with rollback patterns
- Proper TypeScript types for nested structures
- Mock data structure to simulate real API responses
- State management for nested comment likes

This demonstrates being "AI-Native, not AI-Dependent" - using AI for speed but understanding and refining every line of code.

---

**Note**: This is a frontend prototype. For a production deployment, you would need to implement the Django backend with DRF, set up a PostgreSQL database, implement the endpoints described above, and deploy both frontend and backend to a cloud platform.
#   C o m m u n i t y - f e e d  
 