import { Card } from '@/app/components/ui/card';
import { Avatar } from '@/app/components/ui/avatar';
import { Badge } from '@/app/components/ui/badge';
import { Trophy, TrendingUp } from 'lucide-react';
import { LeaderboardEntry } from '@/app/types';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  loading?: boolean;
}

export function Leaderboard({ entries, loading }: LeaderboardProps) {
  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-5 h-5 text-yellow-500" />
          <h2 className="font-semibold">Top Contributors (24h)</h2>
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-24 mb-1"></div>
                  <div className="h-3 bg-gray-200 rounded w-16"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-yellow-500 text-white';
      case 2:
        return 'bg-gray-400 text-white';
      case 3:
        return 'bg-amber-700 text-white';
      default:
        return 'bg-gray-200 text-gray-700';
    }
  };

  const getRankEmoji = (rank: number) => {
    switch (rank) {
      case 1:
        return '🥇';
      case 2:
        return '🥈';
      case 3:
        return '🥉';
      default:
        return `#${rank}`;
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="w-5 h-5 text-yellow-500" />
        <h2 className="font-semibold">Top Contributors (24h)</h2>
      </div>
      
      <div className="space-y-3">
        {entries.map((entry) => (
          <div
            key={entry.user.id}
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Badge
              className={`w-8 h-8 flex items-center justify-center shrink-0 ${getRankColor(entry.rank)}`}
            >
              {entry.rank <= 3 ? getRankEmoji(entry.rank) : entry.rank}
            </Badge>
            
            <Avatar className="w-8 h-8 shrink-0">
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-400 to-pink-400 text-white text-sm font-medium">
                {entry.user.username[0].toUpperCase()}
              </div>
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate">
                {entry.user.username}
              </div>
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <TrendingUp className="w-3 h-3" />
                <span>{entry.karmaLast24h} karma</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4 pt-4 border-t text-xs text-gray-500">
        <p>Rankings based on karma earned in the last 24 hours</p>
        <p className="mt-1">Post like = 5 karma • Comment like = 1 karma</p>
      </div>
    </Card>
  );
}
