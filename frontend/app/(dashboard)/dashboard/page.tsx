'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { StatCard, Button, Card } from '@/components/ui';
import api from '@/lib/api';
import { DashboardStats, ActivityItem } from '@/types';
import toast from 'react-hot-toast';

/**
 * Dashboard home page
 * Displays analytics stats and recent activity
 */
export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/analytics/dashboard');
      setStats(response.data.analytics);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="space-y-8">
        {/* Skeleton stat cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-cream-mid rounded-[14px] animate-pulse" />
          ))}
        </div>
        
        {/* Skeleton activity feed */}
        <div className="space-y-4">
          <div className="h-8 w-48 bg-cream-mid rounded animate-pulse" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-cream-mid rounded-[14px] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-navy-light">Failed to load dashboard data</p>
        <Button variant="accent" className="mt-4" onClick={fetchDashboardData}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-sora text-2xl font-bold text-navy">Dashboard</h1>
          <p className="text-navy-light mt-1">Welcome back! Here's your study overview.</p>
        </div>
        <Link href="/dashboard/documents/upload">
          <Button variant="accent">+ Upload PDF</Button>
        </Link>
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

      {/* Recent Activity */}
      <div>
        <h2 className="font-sora text-lg font-semibold text-navy mb-4">Recent Activity</h2>
        
        {stats.recentActivity.length === 0 ? (
          <Card variant="cream" className="text-center py-8">
            <p className="text-navy-light">No activity yet. Upload your first document to get started!</p>
            <Link href="/dashboard/documents/upload">
              <Button variant="accent" className="mt-4">Upload PDF</Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-3">
            {stats.recentActivity.map((activity: ActivityItem) => (
              <Card key={activity.id} variant="cream" className="flex items-center gap-4">
                {/* Icon */}
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  activity.type === 'document' ? 'bg-sky/20' : 'bg-gold/20'
                }`}>
                  {activity.type === 'document' ? (
                    <svg className="w-5 h-5 text-sky" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <p className="font-dm text-sm font-medium text-navy">
                    {activity.type === 'document' ? 'Uploaded' : 'Completed quiz on'} {activity.title}
                  </p>
                  {activity.score !== undefined && (
                    <p className="text-xs text-navy-light">
                      Score: {activity.score}/{activity.total}
                    </p>
                  )}
                </div>

                {/* Timestamp */}
                <span className="font-dm text-xs text-cream-dark">
                  {formatDate(activity.date)}
                </span>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
