import React, { useMemo } from 'react';
import { User, QuizAttempt } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { Clock, CheckCircle, TrendingUp, BookOpen } from 'lucide-react';
import { storageService } from '../services/storageService';

interface DashboardProps {
  user: User;
}

export const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const attempts = useMemo(() => storageService.getAttempts(user.id), [user.id]);

  const stats = useMemo(() => {
    if (attempts.length === 0) return null;

    const totalQuizzes = attempts.length;
    const avgScore = Math.round(attempts.reduce((acc, curr) => acc + curr.score, 0) / totalQuizzes);
    const totalQuestions = attempts.reduce((acc, curr) => acc + curr.totalQuestions, 0);
    
    // Group by category for chart
    const categoryMap = new Map<string, { total: number, count: number }>();
    attempts.forEach(a => {
      const curr = categoryMap.get(a.category) || { total: 0, count: 0 };
      categoryMap.set(a.category, { 
        total: curr.total + a.score, 
        count: curr.count + 1 
      });
    });

    const chartData = Array.from(categoryMap.entries()).map(([name, data]) => ({
      name: name.split(' ')[0], // Shorten name
      score: Math.round(data.total / data.count)
    }));

    return { totalQuizzes, avgScore, totalQuestions, chartData };
  }, [attempts]);

  const StatCard = ({ icon: Icon, title, value, color }: any) => (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center">
      <div className={`p-4 rounded-lg ${color} mr-4`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{title}</p>
        <p className="text-2xl font-bold text-slate-800 dark:text-white">{value}</p>
      </div>
    </div>
  );

  if (!stats) {
    return (
      <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full mb-4">
          <BookOpen className="w-8 h-8 text-slate-400 dark:text-slate-300" />
        </div>
        <h3 className="text-lg font-medium text-slate-900 dark:text-white">No Activity Yet</h3>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Complete your first quiz to see your progress statistics.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={BookOpen} title="Total Quizzes" value={stats.totalQuizzes} color="bg-blue-500" />
        <StatCard icon={CheckCircle} title="Average Score" value={`${stats.avgScore}%`} color="bg-emerald-500" />
        <StatCard icon={TrendingUp} title="Questions Answered" value={stats.totalQuestions} color="bg-purple-500" />
        <StatCard icon={Clock} title="Last Active" value={new Date(attempts[attempts.length -1].date).toLocaleDateString()} color="bg-amber-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-6">Performance by Category</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.3} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f1f5f9', opacity: 0.1}} 
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: '#1e293b', color: '#fff'}} 
                />
                <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                  {stats.chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'][index % 4]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {attempts.slice().reverse().slice(0, 5).map((attempt) => (
              <div key={attempt.id} className="flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors border border-slate-100 dark:border-slate-700">
                <div className="flex items-center">
                  <div className={`w-2 h-10 rounded-full mr-3 ${
                    attempt.score >= 80 ? 'bg-emerald-500' : 
                    attempt.score >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                  }`} />
                  <div>
                    <p className="font-medium text-slate-800 dark:text-slate-200">{attempt.category}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{attempt.difficulty} • {new Date(attempt.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="block font-bold text-slate-800 dark:text-slate-100">{attempt.score}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};