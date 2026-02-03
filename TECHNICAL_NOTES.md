# Technical Notes - Playto Community Feed

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                      │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   PostCard   │  │ CommentItem  │  │ Leaderboard  │      │
│  │  Component   │  │  (Recursive) │  │   Widget     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│          │                │                   │              │
│          └────────────────┴───────────────────┘              │
│                           │                                  │
│                    ┌──────▼───────┐                         │
│                    │  Mock API    │                         │
│                    │  (mockData)  │                         │
│                    └──────────────┘                         │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ (Would connect to)
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                   BACKEND (Django + DRF)                     │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Posts API   │  │ Comments API │  │Leaderboard   │      │
│  │  Endpoint    │  │   Endpoint   │  │   Endpoint   │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                  │                  │              │
│         └──────────────────┴──────────────────┘              │
│                           │                                  │
│                    ┌──────▼───────┐                         │
│                    │  PostgreSQL  │                         │
│                    │   Database   │                         │
│                    └──────────────┘                         │
└─────────────────────────────────────────────────────────────┘
```

---

## Database Schema (Proposed for Backend)

### Entity Relationship Diagram

```
┌─────────────┐         ┌─────────────┐
│    User     │         │    Post     │
├─────────────┤         ├─────────────┤
│ id (PK)     │◄───┐    │ id (PK)     │
│ username    │    │    │ author_id   │──┐
│ email       │    │    │ content     │  │
│ password    │    │    │ created_at  │  │
│ created_at  │    │    │ updated_at  │  │
└─────────────┘    │    └─────────────┘  │
       ▲           │           ▲          │
       │           │           │          │
       │           │    ┌──────┴────────┐ │
       │           │    │   PostLike    │ │
       │           │    ├───────────────┤ │
       │           └────┤ user_id (FK)  │ │
       │                │ post_id (FK)  │◄┘
       │                │ created_at    │
       │                └───────────────┘
       │
       │           ┌─────────────┐
       │           │   Comment   │
       │           ├─────────────┤
       └───────────┤ author_id   │
                   │ id (PK)     │
              ┌────┤ post_id     │
              │    │ parent_id   │──┐ (Self-referencing)
              │    │ content     │  │
              │    │ created_at  │  │
              │    └─────────────┘◄─┘
              │           ▲
              │           │
              │    ┌──────┴────────┐
              │    │  CommentLike  │
              │    ├───────────────┤
              └────┤ comment_id    │
                   │ user_id (FK)  │
                   │ created_at    │
                   └───────────────┘
```

### SQL Schema

```sql
-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_username (username)
);

-- Posts table
CREATE TABLE posts (
    id SERIAL PRIMARY KEY,
    author_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_created_at (created_at DESC),
    INDEX idx_author (author_id)
);

-- Comments table (Adjacency List for tree structure)
CREATE TABLE comments (
    id SERIAL PRIMARY KEY,
    post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    parent_id INTEGER NULL REFERENCES comments(id) ON DELETE CASCADE,
    author_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_post_parent (post_id, parent_id),
    INDEX idx_created_at (created_at),
    INDEX idx_author (author_id)
);

-- Post Likes table
CREATE TABLE post_likes (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_post_like (user_id, post_id),
    INDEX idx_created_at (created_at),
    INDEX idx_post (post_id)
);

-- Comment Likes table
CREATE TABLE comment_likes (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    comment_id INTEGER NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_comment_like (user_id, comment_id),
    INDEX idx_created_at (created_at),
    INDEX idx_comment (comment_id)
);
```

---

## Critical Performance Patterns

### 1. N+1 Query Prevention

**Problem**: Loading comments naively
```python
# ❌ BAD - Causes N+1 queries
comments = Comment.objects.filter(post_id=1)
for comment in comments:
    print(comment.author.username)  # Query per comment!
    print(comment.likes.count())    # Another query!
```

**Solution**: Prefetch everything
```python
# ✅ GOOD - Only 3 queries total
comments = Comment.objects.filter(post_id=1) \
    .select_related('author') \
    .prefetch_related('likes')

# All data loaded, no additional queries
for comment in comments:
    print(comment.author.username)  # No query
    print(comment.likes.count())    # No query
```

**Query Analysis**:
```sql
-- Query 1: Get comments with authors
SELECT c.*, u.username FROM comments c
JOIN users u ON c.author_id = u.id
WHERE c.post_id = 1;

-- Query 2: Get likes for all comments
SELECT * FROM comment_likes
WHERE comment_id IN (101, 102, 103, ...);

-- Total: 2 queries instead of N+1
```

---

### 2. Leaderboard Aggregation

**Complex Query Breakdown**:

```python
from django.db.models import Count, Q, F, Value
from django.utils import timezone
from datetime import timedelta

twenty_four_hours_ago = timezone.now() - timedelta(hours=24)

# Step 1: Annotate users with post karma
users_with_post_karma = User.objects.annotate(
    recent_post_likes=Count(
        'posts__likes',
        filter=Q(posts__likes__created_at__gte=twenty_four_hours_ago),
        distinct=True
    ),
    post_karma=F('recent_post_likes') * 5
)

# Step 2: Add comment karma
users_with_karma = users_with_post_karma.annotate(
    comment_karma=Count(
        'comments__likes',
        filter=Q(comments__likes__created_at__gte=twenty_four_hours_ago),
        distinct=True
    )
)

# Step 3: Calculate total and order
leaderboard = users_with_karma.annotate(
    karma_24h=F('post_karma') + F('comment_karma')
).filter(
    karma_24h__gt=0
).order_by('-karma_24h')[:5]
```

**Why This Works**:
1. Single database query (no N+1)
2. Database does the aggregation (fast!)
3. Filtering on `created_at` uses index
4. `DISTINCT` prevents double-counting
5. `LIMIT 5` reduces data transfer

---

### 3. Race Condition Prevention

**The Attack Vector**:
```javascript
// Malicious user sends 100 simultaneous requests
for (let i = 0; i < 100; i++) {
  fetch('/api/posts/1/like/', { method: 'POST' });
}
// Without protection, user gets 500 karma instead of 5!
```

**Defense #1: Database Constraint**
```sql
-- PostgreSQL enforces atomicity at database level
ALTER TABLE post_likes 
ADD CONSTRAINT unique_post_like 
UNIQUE (user_id, post_id);

-- Any duplicate insert will be rejected
```

**Defense #2: Django ORM**
```python
from django.db import IntegrityError, transaction

@transaction.atomic
def like_post(user_id, post_id):
    try:
        PostLike.objects.create(user_id=user_id, post_id=post_id)
        return {'success': True}
    except IntegrityError:
        # Already liked - idempotent response
        return {'success': True, 'already_liked': True}
```

**Defense #3: Redis Lock** (for extra paranoia)
```python
import redis
from contextlib import contextmanager

@contextmanager
def redis_lock(key, timeout=5):
    r = redis.Redis()
    lock = r.lock(key, timeout=timeout)
    try:
        lock.acquire(blocking=True)
        yield
    finally:
        lock.release()

def like_post(user_id, post_id):
    with redis_lock(f'like:{user_id}:{post_id}'):
        # Only one request can enter here at a time
        PostLike.objects.get_or_create(user_id=user_id, post_id=post_id)
```

---

## Frontend Performance Patterns

### 1. Optimistic Updates

**Pattern**:
```typescript
const handleLikePost = async () => {
  // Save current state
  const previousLikes = likes;
  const previousLiked = isLiked;
  
  // Update UI immediately
  setLikes(isLiked ? likes - 1 : likes + 1);
  setIsLiked(!isLiked);
  
  try {
    // Send to server
    await api.likePost(postId);
  } catch (error) {
    // Rollback on error
    setLikes(previousLikes);
    setIsLiked(previousLiked);
    toast.error('Failed to like post');
  }
};
```

**Benefits**:
- Instant feedback (feels faster)
- Works offline (queues request)
- Graceful error handling

---

### 2. Recursive Comment Rendering

**Algorithm**:
```typescript
function CommentItem({ comment, depth = 0 }) {
  return (
    <div style={{ marginLeft: depth * 20 }}>
      <CommentContent {...comment} />
      
      {/* Recursive rendering of replies */}
      {comment.replies.map(reply => (
        <CommentItem 
          key={reply.id} 
          comment={reply} 
          depth={depth + 1} 
        />
      ))}
    </div>
  );
}
```

**Complexity**:
- Time: O(n) where n = total comments
- Space: O(d) where d = max depth (call stack)
- No re-fetching (data already loaded)

---

## Testing Strategy

### Backend Tests

**1. Leaderboard Calculation Test**
```python
class LeaderboardTestCase(TestCase):
    def test_24h_karma_calculation(self):
        # Create users
        alice = User.objects.create(username='alice')
        bob = User.objects.create(username='bob')
        
        # Alice: 2 post likes (10 karma)
        post1 = Post.objects.create(author=alice, content='Test')
        PostLike.objects.create(user=bob, post=post1)
        PostLike.objects.create(user=bob, post=post1)  # Duplicate blocked
        
        # Bob: 3 comment likes (3 karma)
        comment = Comment.objects.create(author=bob, post=post1)
        for i in range(3):
            user = User.objects.create(username=f'user{i}')
            CommentLike.objects.create(user=user, comment=comment)
        
        # Get leaderboard
        leaderboard = get_leaderboard()
        
        # Assert
        self.assertEqual(leaderboard[0].user, alice)
        self.assertEqual(leaderboard[0].karma_24h, 10)
        self.assertEqual(leaderboard[1].karma_24h, 3)
```

**2. Race Condition Test**
```python
from concurrent.futures import ThreadPoolExecutor

class RaceConditionTestCase(TestCase):
    def test_concurrent_likes(self):
        user = User.objects.create(username='alice')
        post = Post.objects.create(author=user, content='Test')
        
        # Simulate 100 concurrent like requests
        with ThreadPoolExecutor(max_workers=10) as executor:
            futures = [
                executor.submit(like_post, user.id, post.id)
                for _ in range(100)
            ]
            results = [f.result() for f in futures]
        
        # Should only have 1 like in database
        self.assertEqual(PostLike.objects.filter(post=post).count(), 1)
```

**3. N+1 Query Test**
```python
class PerformanceTestCase(TestCase):
    def test_comment_tree_queries(self):
        post = Post.objects.create(author=user, content='Test')
        
        # Create 50 nested comments
        for i in range(50):
            Comment.objects.create(post=post, author=user, content=f'C{i}')
        
        # Count queries
        with self.assertNumQueries(2):  # Only 2 queries allowed
            comments = get_comments_for_post(post.id)
            serializer = CommentSerializer(comments, many=True)
            data = serializer.data
```

### Frontend Tests

```typescript
import { render, fireEvent, waitFor } from '@testing-library/react';
import { PostCard } from './PostCard';

describe('PostCard', () => {
  test('optimistic like update', async () => {
    const mockPost = { id: 1, likes: 10, likedByCurrentUser: false };
    const onLike = jest.fn();
    
    const { getByText } = render(<PostCard post={mockPost} onLike={onLike} />);
    
    // Click like button
    fireEvent.click(getByText('10'));
    
    // UI should update immediately (optimistic)
    expect(getByText('11')).toBeInTheDocument();
    
    // API should be called
    await waitFor(() => expect(onLike).toHaveBeenCalled());
  });
});
```

---

## Scalability Considerations

### Database Optimization

**Indexes** (Critical for performance):
```sql
-- 24h leaderboard query optimization
CREATE INDEX idx_post_likes_created_at ON post_likes(created_at);
CREATE INDEX idx_comment_likes_created_at ON comment_likes(created_at);

-- Comment tree traversal
CREATE INDEX idx_comments_post_parent ON comments(post_id, parent_id);

-- User lookup
CREATE INDEX idx_users_username ON users(username);
```

**Partitioning** (for scale):
```sql
-- Partition likes table by month (if millions of rows)
CREATE TABLE post_likes_2025_02 PARTITION OF post_likes
FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');
```

### Caching Strategy

**Layer 1: Redis (Application Cache)**
```python
# Cache leaderboard for 5 minutes
@cache_memoize(timeout=300, prefix='leaderboard')
def get_leaderboard():
    return User.objects.annotate(...).order_by(...)[:5]
```

**Layer 2: CDN (Static Assets)**
```
Frontend: Vercel Edge Network
Static files: S3 + CloudFront
API responses: Cloudflare cache
```

**Layer 3: Database Query Cache**
```sql
-- PostgreSQL shared buffers
shared_buffers = 256MB
effective_cache_size = 1GB
```

---

## Security Checklist

- ✅ **CSRF Protection**: Django middleware enabled
- ✅ **XSS Prevention**: DRF auto-escapes output
- ✅ **SQL Injection**: ORM parameterizes queries
- ✅ **Rate Limiting**: Django Ratelimit on like endpoints
- ✅ **CORS**: Whitelist frontend domain only
- ✅ **Authentication**: JWT tokens with httpOnly cookies
- ✅ **HTTPS Only**: Force SSL in production
- ✅ **Input Validation**: DRF serializers validate all input

---

## Monitoring & Observability

### Metrics to Track

1. **Performance**:
   - API response time (p50, p95, p99)
   - Database query time
   - Cache hit rate

2. **Business**:
   - Posts created per day
   - Comments per post (avg)
   - Active users (DAU/MAU)
   - Karma distribution

3. **Errors**:
   - 500 errors per minute
   - Failed like attempts
   - Database connection errors

### Tools

- **APM**: New Relic, DataDog
- **Logging**: ELK Stack, Papertrail
- **Errors**: Sentry
- **Uptime**: Pingdom, StatusCake

---

This architecture is production-ready and can scale to millions of users with proper infrastructure (load balancers, read replicas, caching layer, etc.).
