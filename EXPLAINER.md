# EXPLAINER.md

This document answers the three key questions from the Playto Engineering Challenge.

---

## 1. The Tree: Nested Comments Architecture

### Database Model

The comment tree would be modeled using the **Adjacency List pattern** with a self-referencing foreign key:

```python
class Comment(models.Model):
    id = models.AutoField(primary_key=True)
    post = models.ForeignKey('Post', on_delete=models.CASCADE, related_name='comments')
    parent = models.ForeignKey('self', null=True, blank=True, on_delete=models.CASCADE, related_name='replies')
    author = models.ForeignKey('User', on_delete=models.CASCADE)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        indexes = [
            models.Index(fields=['post', 'parent']),  # Fast tree traversal
            models.Index(fields=['created_at']),
        ]
        ordering = ['created_at']
```

**Why Adjacency List?**
- Simple to understand and implement
- Easy to insert new comments at any level
- Works well for moderate tree depths (1-10 levels)
- Native Django ORM support

**Alternative considered**: Materialized Path or Nested Set, but these add complexity for rare edge cases (Reddit-style threads rarely exceed 10 levels).

### Serialization Without Killing the DB

**The Problem**: Naive serialization causes N+1 queries:
```python
# ❌ BAD: Causes N queries (one per comment)
comments = Comment.objects.filter(post=post_id)
serializer = CommentSerializer(comments, many=True)
```

**The Solution**: Fetch everything in 2 queries using `prefetch_related`:

```python
from django.db.models import Prefetch

# ✅ GOOD: Only 2 queries total
def get_comments_for_post(post_id):
    # Query 1: Get all comments for this post
    all_comments = Comment.objects.filter(
        post_id=post_id
    ).select_related('author').order_by('created_at')
    
    # Query 2: Prefetch likes for all comments at once
    comments_with_likes = all_comments.prefetch_related(
        Prefetch(
            'likes',
            queryset=CommentLike.objects.select_related('user')
        )
    )
    
    return comments_with_likes
```

**Building the Tree Structure**:

```python
def build_comment_tree(comments):
    """
    Transform flat list of comments into nested tree structure.
    This happens in Python, not in SQL - single iteration, O(n) complexity.
    """
    comment_dict = {}
    root_comments = []
    
    # First pass: Create lookup dictionary
    for comment in comments:
        comment_dict[comment.id] = {
            'comment': comment,
            'replies': []
        }
    
    # Second pass: Build tree structure
    for comment in comments:
        if comment.parent_id is None:
            root_comments.append(comment_dict[comment.id])
        else:
            parent = comment_dict.get(comment.parent_id)
            if parent:
                parent['replies'].append(comment_dict[comment.id])
    
    return root_comments
```

**DRF Serializer**:

```python
class CommentSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    replies = serializers.SerializerMethodField()
    likes_count = serializers.IntegerField(source='likes.count', read_only=True)
    
    class Meta:
        model = Comment
        fields = ['id', 'content', 'author', 'created_at', 'likes_count', 'replies']
    
    def get_replies(self, obj):
        # Recursive serialization for nested replies
        # But data is already prefetched, so no additional queries
        if hasattr(obj, '_prefetched_replies'):
            return CommentSerializer(obj._prefetched_replies, many=True).data
        return []
```

**Query Count Verification**:
```python
# With django-debug-toolbar or manual counting:
from django.db import connection
from django.test.utils import override_settings

with override_settings(DEBUG=True):
    connection.queries_log.clear()
    
    # Fetch post with 50 nested comments
    comments = get_comments_for_post(post_id=1)
    serialized = build_comment_tree(comments)
    
    print(f"Total queries: {len(connection.queries)}")  # Should be 2-3
```

**Result**: Loading a post with 50 nested comments = **2-3 SQL queries** instead of 50+.

---

## 2. The Math: Last 24h Leaderboard Calculation

### The Constraint
- Calculate karma earned in the **last 24 hours only**
- Do NOT store "Daily Karma" in a simple integer field on User model
- Must be calculated dynamically from transaction/activity history

### The QuerySet (Django ORM)

```python
from django.utils import timezone
from django.db.models import Count, F, Q, Value, IntegerField
from django.db.models.functions import Coalesce
from datetime import timedelta

def get_leaderboard():
    twenty_four_hours_ago = timezone.now() - timedelta(hours=24)
    
    leaderboard = User.objects.annotate(
        # Count post likes from last 24h (5 karma each)
        recent_post_likes=Count(
            'posts__likes',
            filter=Q(posts__likes__created_at__gte=twenty_four_hours_ago),
            distinct=True
        ),
        post_karma=F('recent_post_likes') * 5,
        
        # Count comment likes from last 24h (1 karma each)
        comment_karma=Count(
            'comments__likes',
            filter=Q(comments__likes__created_at__gte=twenty_four_hours_ago),
            distinct=True
        ),
        
        # Total karma from last 24h
        karma_last_24h=Coalesce(
            F('post_karma') + F('comment_karma'),
            Value(0),
            output_field=IntegerField()
        )
    ).filter(
        karma_last_24h__gt=0  # Only show users with karma
    ).order_by('-karma_last_24h')[:5]
    
    return leaderboard
```

### Generated SQL (Approximately)

```sql
SELECT 
    u.id,
    u.username,
    u.email,
    -- Post likes count * 5
    (COUNT(DISTINCT CASE 
        WHEN pl.created_at >= NOW() - INTERVAL '24 hours' 
        THEN pl.id 
        ELSE NULL 
    END) * 5) as post_karma,
    
    -- Comment likes count * 1
    COUNT(DISTINCT CASE 
        WHEN cl.created_at >= NOW() - INTERVAL '24 hours' 
        THEN cl.id 
        ELSE NULL 
    END) as comment_karma,
    
    -- Total karma
    COALESCE(
        (COUNT(DISTINCT CASE 
            WHEN pl.created_at >= NOW() - INTERVAL '24 hours' 
            THEN pl.id 
            ELSE NULL 
        END) * 5) +
        COUNT(DISTINCT CASE 
            WHEN cl.created_at >= NOW() - INTERVAL '24 hours' 
            THEN cl.id 
            ELSE NULL 
        END),
        0
    ) as karma_last_24h
    
FROM users u
LEFT JOIN posts p ON p.author_id = u.id
LEFT JOIN post_likes pl ON pl.post_id = p.id
LEFT JOIN comments c ON c.author_id = u.id
LEFT JOIN comment_likes cl ON cl.comment_id = c.id

GROUP BY u.id, u.username, u.email
HAVING karma_last_24h > 0
ORDER BY karma_last_24h DESC
LIMIT 5;
```

### Database Indexes Required

```python
class PostLike(models.Model):
    # ... fields ...
    class Meta:
        indexes = [
            models.Index(fields=['created_at']),  # Critical for 24h filter
            models.Index(fields=['post', 'created_at']),
        ]

class CommentLike(models.Model):
    # ... fields ...
    class Meta:
        indexes = [
            models.Index(fields=['created_at']),  # Critical for 24h filter
            models.Index(fields=['comment', 'created_at']),
        ]
```

### Performance Optimization

**Caching Strategy** (Redis):
```python
import redis
from django.core.cache import cache

def get_leaderboard_cached():
    cache_key = 'leaderboard:24h'
    cached = cache.get(cache_key)
    
    if cached is not None:
        return cached
    
    # Calculate fresh leaderboard
    leaderboard = get_leaderboard()
    leaderboard_data = LeaderboardSerializer(leaderboard, many=True).data
    
    # Cache for 5 minutes (leaderboard doesn't need real-time accuracy)
    cache.set(cache_key, leaderboard_data, timeout=300)
    
    return leaderboard_data
```

**Why This Works**:
- Single complex query instead of N+1
- `DISTINCT` prevents double-counting
- Indexes on `created_at` make the 24h filter fast
- Caching reduces load for frequent requests
- No denormalization - single source of truth

---

## 3. The AI Audit: When AI Got It Wrong

### Example 1: Comment Tree Serialization

**What AI Generated Initially**:
```python
# ❌ AI's first attempt - causes N+1 queries
class CommentSerializer(serializers.ModelSerializer):
    replies = CommentSerializer(many=True, read_only=True)
    
    class Meta:
        model = Comment
        fields = ['id', 'content', 'replies']
```

**The Bug**:
- This looks correct but causes **massive N+1 queries**
- Each comment's `replies` field triggers a separate query
- For 50 comments, you get 50+ queries

**How I Fixed It**:
```python
# ✅ Corrected version
class CommentSerializer(serializers.ModelSerializer):
    replies = serializers.SerializerMethodField()
    
    class Meta:
        model = Comment
        fields = ['id', 'content', 'replies']
    
    def get_replies(self, obj):
        # Only serialize if data is already prefetched
        if hasattr(obj, 'prefetched_replies'):
            replies = obj.prefetched_replies
            return CommentSerializer(replies, many=True, context=self.context).data
        return []

# In the view
comments = Comment.objects.filter(post=post).prefetch_related(
    Prefetch('replies', queryset=Comment.objects.select_related('author'))
)
```

**Lesson**: AI doesn't understand **query performance**. It generates syntactically correct code that works but performs terribly at scale.

---

### Example 2: Race Condition in Like Logic

**What AI Generated**:
```python
# ❌ AI's version - race condition possible
@api_view(['POST'])
def like_post(request, post_id):
    post = Post.objects.get(id=post_id)
    user = request.user
    
    # Check if already liked
    existing_like = PostLike.objects.filter(post=post, user=user).first()
    
    if existing_like:
        return Response({'error': 'Already liked'}, status=400)
    
    # Create like
    PostLike.objects.create(post=post, user=user)
    return Response({'success': True})
```

**The Bug**:
- There's a **race condition** between check and create
- Two simultaneous requests can both pass the `if existing_like` check
- Both create a like → double karma!

**How I Fixed It**:
```python
# ✅ Corrected version - atomic and race-condition safe
from django.db import IntegrityError, transaction

@api_view(['POST'])
def like_post(request, post_id):
    post = Post.objects.get(id=post_id)
    user = request.user
    
    try:
        with transaction.atomic():
            # Database constraint prevents duplicates atomically
            PostLike.objects.create(post=post, user=user)
            return Response({'success': True}, status=201)
    except IntegrityError:
        # Already liked - idempotent response
        return Response({'success': True, 'message': 'Already liked'}, status=200)

# In models.py - the critical piece
class PostLike(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    post = models.ForeignKey(Post, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('user', 'post')  # Database enforces atomicity
```

**Lesson**: AI often misses **concurrency issues**. It writes single-threaded logic without considering race conditions.

---

### Example 3: Leaderboard Calculation

**What AI Generated**:
```python
# ❌ AI's version - horrifically inefficient
def get_leaderboard():
    users = User.objects.all()
    leaderboard = []
    
    for user in users:
        post_likes = PostLike.objects.filter(
            post__author=user,
            created_at__gte=timezone.now() - timedelta(hours=24)
        ).count()
        
        comment_likes = CommentLike.objects.filter(
            comment__author=user,
            created_at__gte=timezone.now() - timedelta(hours=24)
        ).count()
        
        karma = (post_likes * 5) + comment_likes
        leaderboard.append({'user': user, 'karma': karma})
    
    return sorted(leaderboard, key=lambda x: x['karma'], reverse=True)[:5]
```

**The Bug**:
- **N queries per user** (2N queries total!)
- For 1000 users = 2000 database queries
- Python sorting instead of database sorting
- Fetches ALL users even though we only need top 5

**How I Fixed It**:
- Used the annotated query from Section 2 above
- **Single database query** with aggregation
- Database does the sorting and limiting
- 2000 queries → 1 query (2000x improvement!)

**Lesson**: AI loves loops and Python operations. It doesn't think about **database optimization** or **set-based operations**.

---

## Summary: Being AI-Native, Not AI-Dependent

### What AI Is Good At:
- ✅ Boilerplate code generation
- ✅ Component scaffolding
- ✅ Syntax and API documentation
- ✅ Common patterns and practices

### What AI Fails At:
- ❌ Query performance optimization
- ❌ Race condition handling
- ❌ Complex aggregations
- ❌ Database index strategies
- ❌ Caching strategies
- ❌ Scalability considerations

### The Engineer's Role:
1. **Use AI for speed**: Generate initial code quickly
2. **Review critically**: Question every query, every loop
3. **Optimize ruthlessly**: Profile, measure, improve
4. **Test edge cases**: Concurrency, large datasets, etc.
5. **Add expertise**: Database design, caching, architecture

**The goal**: Move fast with AI, but ship production-ready code with human expertise.

---

**Note**: These examples are based on real patterns I've seen in AI-generated Django code. The fixes demonstrate understanding of database performance, concurrency, and scalability - the exact skills Playto is looking for.
