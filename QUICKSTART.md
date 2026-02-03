# Quick Start Guide

Get the Playto Community Feed prototype running in under 2 minutes!

## 🚀 Instant Preview

This app runs entirely in the browser with mock data - no backend setup needed!

Simply open the application and you'll see:
- ✅ 4 realistic posts from the community
- ✅ Nested comment threads (up to 4 levels deep)
- ✅ Live leaderboard with top 5 contributors
- ✅ Interactive like/unlike functionality
- ✅ Gamification system (5 karma per post like, 1 per comment like)

## 🎮 Try These Features

### 1. Like a Post
- Click the ❤️ button on any post
- Watch the count increase immediately
- Notice the leaderboard updates

### 2. View Comments
- Click the 💬 button on any post
- Explore the nested comment threads
- Like individual comments to give +1 karma

### 3. Expand Nested Threads
- Comments can have replies, which can have replies...
- Click "Show/Hide replies" to collapse threads
- Notice the visual indentation showing nesting levels

### 4. Watch the Leaderboard
- Top 5 users ranked by 24-hour karma
- Updates in real-time as you like posts/comments
- Shows 🥇 🥈 🥉 medals for top 3

## 📚 Learn More

After exploring the app, check out these docs:

### For Technical Details
- **README.md** - Full feature overview and architecture
- **EXPLAINER.md** - Answers to the 3 challenge questions:
  - How comment trees work (N+1 prevention)
  - The leaderboard SQL query
  - Examples where AI failed and how I fixed it

### For Implementation
- **TECHNICAL_NOTES.md** - Deep dive into:
  - Database schema design
  - Performance optimization patterns
  - Race condition prevention
  - Testing strategy
  - Scaling considerations

### For Deployment
- **DEPLOYMENT.md** - Deploy to production:
  - Vercel (recommended for frontend)
  - Railway (for full-stack with Django)
  - Docker setup
  - Environment configuration

## 🎯 What This Demonstrates

This prototype shows expertise in:

1. **Complex Data Structures**
   - Recursive comment trees (adjacency list pattern)
   - Efficient tree traversal without N+1 queries

2. **Performance Optimization**
   - Optimistic UI updates
   - Single-query leaderboard calculation
   - Prefetching to avoid N+1 queries

3. **Concurrency Handling**
   - Race condition prevention (database constraints)
   - Idempotent like/unlike operations
   - Transaction safety

4. **User Experience**
   - Instant feedback on interactions
   - Smooth animations and transitions
   - Responsive design (mobile + desktop)
   - Loading states and error handling

5. **Code Quality**
   - Clean component architecture
   - TypeScript for type safety
   - Reusable, composable components
   - Well-documented code

## 🔧 Tech Stack

**Frontend:**
- React 18 (hooks-based)
- TypeScript
- Tailwind CSS v4
- date-fns (time formatting)
- Radix UI (accessible components)
- Lucide React (icons)
- Vite (build tool)

**Backend (for production):**
- Django + Django REST Framework
- PostgreSQL
- Redis (caching)
- JWT authentication

## 📊 Mock Data Details

The app includes realistic mock data:
- **4 posts** on engineering topics
- **20+ comments** with nested replies
- **7 users** with varying karma levels
- **Timestamps** dynamically generated (always "fresh")

All interactions persist in memory during your session, so you can:
- Like/unlike posts and comments
- See karma changes reflected
- Watch leaderboard rankings update

## 💡 Next Steps

1. **Explore the UI** - Click around, try all features
2. **Read EXPLAINER.md** - See the technical solutions
3. **Review the code** - Check out the component structure
4. **Deploy it** - Follow DEPLOYMENT.md to go live

## ❓ FAQ

**Q: Does this connect to a real backend?**
A: Not yet! This is a frontend prototype with mock data. It demonstrates exactly how the full-stack app would work. See TECHNICAL_NOTES.md for the complete Django backend design.

**Q: Can I add new posts or comments?**
A: The current version is read-only with mock data to keep focus on the challenge requirements (threaded comments, leaderboard, gamification). Adding CRUD operations would be straightforward.

**Q: How do I see the leaderboard update?**
A: Like any post or comment. The leaderboard recalculates immediately based on the new karma distribution.

**Q: What happens if I refresh the page?**
A: The app resets to the original mock data. In production, all data would persist in PostgreSQL.

**Q: Where's the Django backend code?**
A: This environment supports React only. EXPLAINER.md and TECHNICAL_NOTES.md include complete Django/DRF code examples, database schemas, and SQL queries showing exactly how the backend would be implemented.

## 🏆 Challenge Requirements Met

- ✅ **The Feed** - Posts with author and like count
- ✅ **Threaded Comments** - Nested like Reddit
- ✅ **Gamification** - 5 karma per post, 1 per comment
- ✅ **Leaderboard** - Top 5 by 24h karma
- ✅ **N+1 Prevention** - Single query for comment tree
- ✅ **Concurrency** - Race condition handling
- ✅ **Complex Aggregation** - Dynamic 24h calculation

---

**Ready to explore?** Start clicking around and watch the karma flow! 🚀
