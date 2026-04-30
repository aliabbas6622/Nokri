'use client';

import Link from 'next/link';
import { useCachedDashboard } from '@/hooks/useCache';
import { DashboardSkeleton, EmptyState } from '@/components/Skeleton';

export default function DashboardPage() {
  const { stats, isLoading, isRefreshing, refresh } = useCachedDashboard();

  return (
    <main className="flex-1 max-w-[1200px] mx-auto w-full px-6 py-12 flex flex-col gap-12 overflow-y-auto">
      {/* Header Section */}
      <section className="flex justify-between items-start">
        <div className="flex flex-col gap-2">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#6b6860] font-bold">Commander</p>
          <h1 className="font-serif text-[56px] leading-[1.1] tracking-tight text-[#1a1916]">
            Welcome back, <span className="italic text-[#6b6860]">Ali.</span>
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {isRefreshing && (
            <span className="text-[11px] text-[#6b6860] animate-pulse">Syncing...</span>
          )}
          <Link
            href="/search"
            className="bg-[#1a1916] text-white px-8 py-3.5 font-bold uppercase tracking-widest text-[12px] hover:bg-black transition-colors"
          >
            New Discovery
          </Link>
        </div>
      </section>

      {/* Grid Stats Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-[#e8e6e0] p-6 flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <span className="material-symbols-outlined text-[#6b6860]">radar</span>
            {stats.totalJobs > 0 && (
              <span className="text-[11px] tracking-[0.1em] text-[#4ade80] font-bold">Active</span>
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-[32px] font-serif font-medium">
              {isLoading ? <span className="bg-[#f0ede6] animate-pulse h-10 w-16 inline-block" /> : stats.totalJobs}
            </span>
            <span className="text-[12px] uppercase tracking-widest text-[#6b6860] font-bold">Saved Signals</span>
          </div>
        </div>
        <div className="bg-white border border-[#e8e6e0] p-6 flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <span className="material-symbols-outlined text-[#6b6860]">edit_document</span>
            {stats.totalCVs > 0 && (
              <span className="text-[11px] tracking-[0.1em] text-[#6b6860] font-bold">Tailored</span>
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-[32px] font-serif font-medium">
              {isLoading ? <span className="bg-[#f0ede6] animate-pulse h-10 w-16 inline-block" /> : stats.totalCVs}
            </span>
            <span className="text-[12px] uppercase tracking-widest text-[#6b6860] font-bold">CVs Generated</span>
          </div>
        </div>
        <div className="bg-white border border-[#e8e6e0] p-6 flex flex-col gap-4">
          <div className="flex justify-between items-start">
            <span className="material-symbols-outlined text-[#6b6860]">near_me</span>
            {stats.trackingCount > 0 && (
              <span className="text-[11px] tracking-[0.1em] text-[#6b6860] font-bold">Tracking</span>
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-[32px] font-serif font-medium">
              {isLoading ? <span className="bg-[#f0ede6] animate-pulse h-10 w-16 inline-block" /> : stats.trackingCount}
            </span>
            <span className="text-[12px] uppercase tracking-widest text-[#6b6860] font-bold">Applications</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column: Recent Activity */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="flex justify-between items-end border-b border-[#e8e6e0] pb-4">
            <h2 className="font-serif text-2xl font-medium text-[#1a1916]">Recent Signals</h2>
            <button
              onClick={refresh}
              disabled={isRefreshing}
              className="text-[11px] uppercase tracking-widest font-bold text-[#6b6860] hover:text-[#1a1916] disabled:opacity-50"
            >
              {isRefreshing ? 'Syncing...' : 'Sync'}
            </button>
          </div>

          {isLoading ? (
            <DashboardSkeleton />
          ) : stats.recentJobs.length > 0 ? (
            <div className="flex flex-col gap-px bg-[#e8e6e0] border border-[#e8e6e0]">
              {stats.recentJobs.map((job) => (
                <Link
                  key={job.id}
                  href="/search"
                  className="bg-white p-6 flex items-center justify-between group hover:bg-[#fafaf8] cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-[#f0ede6] flex items-center justify-center font-serif text-[18px] font-bold text-[#6b6860]">
                      {job.company[0]}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[15px] font-bold text-[#1a1916]">{job.title}</span>
                      <span className="text-[13px] text-[#6b6860]">{job.company}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col items-end w-16">
                      <span className="text-[15px] font-serif font-bold italic text-[#4ade80]">
                        {Math.round(job.source_score || 0)}%
                      </span>
                      <span className="text-[10px] uppercase tracking-widest text-[#a19e95]">Match</span>
                    </div>
                    <span className="material-symbols-outlined text-[#e8e6e0] group-hover:text-[#1a1916] transition-colors">chevron_right</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon="radar"
              title="No signals yet"
              description="Start discovering jobs to build your pipeline. Your saved jobs will appear here."
              action={{ label: 'Start Discovery', href: '/search' }}
            />
          )}
        </div>

        {/* Right Column: AI Insights */}
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-end border-b border-[#e8e6e0] pb-4">
            <h2 className="font-serif text-2xl font-medium text-[#1a1916]">AI Insights</h2>
          </div>
          <div className="bg-[#1a1916] text-white p-8 flex flex-col gap-6 relative overflow-hidden">
            <span className="material-symbols-outlined absolute -right-4 -top-4 text-[120px] opacity-10 rotate-12">auto_awesome</span>
            <h3 className="font-serif text-[20px] leading-tight">
              {stats.totalJobs > 0
                ? `You have ${stats.totalJobs} active signals in your pipeline.`
                : 'Start discovering to build your pipeline.'}
            </h3>
            <p className="text-[13px] text-[#a19e95] leading-relaxed">
              {stats.totalCVs > 0
                ? `You've generated ${stats.totalCVs} tailored CVs. Keep up the momentum!`
                : 'Generate your first tailored CV to get personalized insights.'}
            </p>
            {stats.totalJobs > 0 && (
              <Link
                href="/search"
                className="border border-white text-white py-2 text-[11px] font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors text-center"
              >
                View Pipeline
              </Link>
            )}
          </div>

          <div className="bg-white border border-[#e8e6e0] p-6 flex flex-col gap-4">
            <h3 className="text-[14px] font-bold uppercase tracking-widest text-[#1a1916]">Search Velocity</h3>
            <div className="flex items-end gap-1 h-20 pt-4">
              {[40, 65, 55, 85, 30, 70, 90].map((h, i) => (
                <div key={i} className="flex-1 bg-[#f0ede6] relative group cursor-pointer">
                  <div
                    className="absolute bottom-0 w-full bg-[#1a1916] transition-all duration-500 group-hover:opacity-80"
                    style={{ height: `${h}%` }}
                  />
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[#6b6860] italic">+12% increase from last week</p>
          </div>
        </div>
      </div>
    </main>
  );
}
