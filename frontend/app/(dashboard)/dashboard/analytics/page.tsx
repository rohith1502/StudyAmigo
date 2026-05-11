'use client';

import React, { useEffect, useState } from 'react';
import { StatCard, Card } from '@/components/ui';
import api from '@/lib/api';
import { DashboardStats } from '@/types';
import toast from 'react-hot-toast';

/**
 * Analytics page
 * Displays detailed study statistics and progress charts
 */
export default function AnalyticsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await api.get('/analytics/dashboard');
      setStats(response.data.analytics);
    } catch (error) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="h-8 w-48 bg-cream-mid rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-cream-mid rounded-[14px] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-navy-light">Failed to load analytics data</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-sora text-2xl font-bold text-navy">Analytics</h1>
        <p className="text-navy-light mt-1">Track your learning progress and performance</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          value={stats.totalDocuments}
          label="Total Documents"
        />
        <StatCard
          value={stats.totalFlashcards}
          label="Flashcards Created"
        />
        <StatCard
          value={`${stats.averageScore}%`}
          label="Quiz Average"
        />
        <StatCard
          value={stats.quizzesTaken}
          label="Quizzes Taken"
        />
      </div>

      {/* Additional Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="cream" className="p-6">
          <h3 className="font-sora text-lg font-semibold text-navy mb-4">Study Activity</h3>
          <p className="text-navy-light text-sm">
            {stats.recentActivity.length} recent activities recorded
          </p>
        </Card>

        <Card variant="cream" className="p-6">
          <h3 className="font-sora text-lg font-semibold text-navy mb-4">Performance</h3>
          <p className="text-navy-light text-sm">
            Keep taking quizzes to improve your average score!
          </p>
        </Card>
      </div>
    </div>
  );
}
