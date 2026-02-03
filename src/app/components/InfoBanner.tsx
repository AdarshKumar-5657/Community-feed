import { Card } from '@/app/components/ui/card';
import { Info, Code, Database, Zap } from 'lucide-react';

export function InfoBanner() {
  return (
    <Card className="mb-6 bg-blue-50 border-blue-200">
      <div className="p-6">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
          <div>
            <h3 className="font-semibold text-blue-900 mb-2">
              Frontend Prototype - Playto Engineering Challenge
            </h3>
            <p className="text-sm text-blue-800 mb-3">
              This is a fully functional React frontend demonstrating the Community Feed with threaded discussions 
              and dynamic leaderboard. The app uses mock data to simulate backend API responses.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
              <div className="flex items-start gap-2">
                <Code className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <div className="font-medium text-blue-900">Threaded Comments</div>
                  <div className="text-blue-700">Nested structure like Reddit</div>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <Zap className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <div className="font-medium text-blue-900">Gamification</div>
                  <div className="text-blue-700">Post +5 karma, Comment +1</div>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <Database className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <div className="font-medium text-blue-900">Smart Queries</div>
                  <div className="text-blue-700">N+1 prevention patterns</div>
                </div>
              </div>
            </div>
            
            <div className="mt-3 pt-3 border-t border-blue-200 text-xs text-blue-700">
              💡 See <strong>README.md</strong> and <strong>EXPLAINER.md</strong> for technical details, 
              including Django backend architecture, SQL queries, and AI audit examples.
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
