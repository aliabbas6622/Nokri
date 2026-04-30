'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import JobCard, { type Job } from '@/components/JobCard';
import { discoverJobsStream, type DiscoveryStageEvent } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { useCachedJobs } from '@/hooks/useCache';
import { JobCardSkeleton, EmptyState } from '@/components/Skeleton';
import ProgressTracker, { type ProgressStage } from '@/components/ProgressTracker';

const DISCOVERY_STAGES: ProgressStage[] = [
  { id: 'searching', label: 'Searching job boards...', icon: 'search' },
  { id: 'filtering', label: 'Filtering by quality...', icon: 'filter_list' },
  { id: 'scraping', label: 'Scraping job details...', icon: 'download' },
  { id: 'structuring', label: 'Structuring data...', icon: 'data_object' },
  { id: 'deduplicating', label: 'Removing duplicates...', icon: 'content_copy' },
  { id: 'done', label: 'Complete', icon: 'check' },
];

export default function DiscoveryPage() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('Remote');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [currentStage, setCurrentStage] = useState('searching');
  const [completedStages, setCompletedStages] = useState<Set<string>>(new Set());

  const { jobs, isLoading, isRefreshing, refresh } = useCachedJobs();

  const handleSearch = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query) return;

    setIsSearching(true);
    setSearchError(null);
    setCompletedStages(new Set());
    setCurrentStage('searching');

    try {
      const jobs = await discoverJobsStream(
        { query, location, limit: 10 },
        (event: DiscoveryStageEvent) => {
          // Update progress based on backend events
          if (event.stage === 'done') {
            setCompletedStages(new Set(['searching', 'filtering', 'scraping', 'structuring', 'deduplicating', 'done']));
            setCurrentStage('done');
          } else if (event.stage === 'error') {
            setSearchError(event.message || 'Search failed');
            setIsSearching(false);
          } else {
            setCurrentStage(event.stage);
            // Mark previous stages as complete
            const stageOrder = ['searching', 'filtering', 'scraping', 'structuring', 'deduplicating', 'done'];
            const currentIndex = stageOrder.indexOf(event.stage);
            if (currentIndex > 0) {
              const completed = new Set(stageOrder.slice(0, currentIndex));
              setCompletedStages(completed);
            }
          }
        }
      );

      // Save jobs to DB (skip in dev bypass mode)
      if (jobs && jobs.length > 0) {
        if (!document.cookie.includes('__nokri_dev_bypass')) {
          for (const job of jobs) {
            await supabase.from('job_listings').upsert([{
              id: job.id,
              title: job.title,
              company: job.company,
              location: job.location,
              salary_min: job.salary_min,
              salary_max: job.salary_max,
              salary_currency: job.salary_currency,
              job_type: job.job_type,
              jd_text: job.jd_text,
              apply_url: job.apply_url,
              date_posted: job.date_posted,
              source: job.source,
              source_score: job.source_score,
            }], { onConflict: 'id' });
          }
        }
        refresh();
      }
    } catch (err: unknown) {
      setSearchError(err instanceof Error ? err.message : 'Search failed. Please try again.');
    } finally {
      setTimeout(() => {
        setIsSearching(false);
      }, 1000);
    }
  }, [query, location, refresh]);

  const handleTailor = async (job: Job) => {
    // Check if we're in dev bypass mode (skip DB ops)
    const devBypass = document.cookie.includes('__nokri_dev_bypass');

    if (!devBypass) {
      try {
        const { data, error } = await supabase.from('job_listings').upsert([{
          id: job.id,
          title: job.title,
          company: job.company,
          location: job.location,
          salary_min: job.salary_min,
          salary_max: job.salary_max,
          salary_currency: job.salary_currency,
          job_type: job.job_type,
          jd_text: job.jd_text,
          apply_url: job.apply_url,
          date_posted: job.date_posted,
          source: job.source,
          source_score: job.source_score,
        }], { onConflict: 'id' }).select().single();

        if (!error && data) {
          localStorage.setItem('selected_job', JSON.stringify(data));
          router.push('/cv-lab');
          return;
        }
      } catch (e) {
        console.error('Failed to save job:', e);
      }
    }

    // Fallback or dev bypass - store in localStorage and navigate
    localStorage.setItem('selected_job', JSON.stringify(job));
    router.push('/cv-lab');
  };

  return (
    <main className="flex-1 max-w-[1200px] mx-auto w-full px-6 py-12 flex flex-col gap-12 overflow-y-auto">
      {/* Hero Search Section */}
      <section className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#6b6860] font-bold">Automation Hub</p>
          <h1 className="font-serif text-[56px] leading-[1.1] tracking-tight text-[#1a1916]">
            Discovery <span className="italic text-[#6b6860]">Engine</span>
          </h1>
          <p className="text-[18px] text-[#494740] max-w-[600px] leading-relaxed">
            Uncover high-match opportunities using our autonomous agents.
            Select any lead to instantly tailor your profile.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-px bg-[#e8e6e0] border border-[#e8e6e0] shadow-sm">
          <div className="flex-1 bg-white p-4 flex items-center gap-3">
            <span className="material-symbols-outlined text-[#615e56]">search</span>
            <input
              type="text"
              placeholder="Job Title, Keywords..."
              className="w-full bg-transparent border-none outline-none text-[15px] font-medium placeholder:text-[#a19e95]"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={isSearching}
            />
          </div>
          <div className="flex-1 bg-white p-4 flex items-center gap-3 border-l border-[#e8e6e0]">
            <span className="material-symbols-outlined text-[#615e56]">location_on</span>
            <input
              type="text"
              placeholder="Location..."
              className="w-full bg-transparent border-none outline-none text-[15px] font-medium placeholder:text-[#a19e95]"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              disabled={isSearching}
            />
          </div>
          <button
            type="submit"
            disabled={isSearching || !query}
            className="bg-[#1a1916] text-white px-10 py-4 font-bold uppercase tracking-widest text-[13px] hover:bg-black transition-colors disabled:opacity-50"
          >
            {isSearching ? 'Searching...' : 'Explore'}
          </button>
        </form>
      </section>

      {/* Progress Tracker - shown during search */}
      {isSearching && (
        <ProgressTracker
          stages={DISCOVERY_STAGES}
          currentStageId={currentStage}
          completedStages={completedStages}
        />
      )}

      {/* Results Section */}
      <section className="flex flex-col gap-6">
        <div className="flex justify-between items-end border-b border-[#e8e6e0] pb-4">
          <h2 className="font-serif text-2xl font-medium">
            {isSearching
              ? 'Processing...'
              : isLoading
              ? 'Loading...'
              : isRefreshing
              ? 'Refreshing...'
              : jobs.length > 0
              ? `${jobs.length} Saved Leads`
              : 'Saved Signals'}
          </h2>
          <div className="flex items-center gap-4 text-[11px] uppercase tracking-widest font-bold text-[#6b6860]">
            {!isSearching && jobs.length > 0 && (
              <button
                onClick={refresh}
                disabled={isRefreshing}
                className="hover:text-[#1a1916] disabled:opacity-50"
              >
                {isRefreshing ? 'Refreshing...' : 'Refresh'}
              </button>
            )}
            <span className="material-symbols-outlined text-[16px] cursor-pointer hover:text-[#1a1916]">filter_list</span>
          </div>
        </div>

        {searchError && (
          <div className="bg-[#ffdad6] text-[#ba1a1a] p-4 font-medium text-[14px]">
            {searchError}
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <JobCardSkeleton count={4} />
          </div>
        ) : jobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} onTailor={handleTailor} />
            ))}
          </div>
        ) : !isSearching ? (
          <EmptyState
            icon="radar"
            title="No signals yet"
            description="Start discovering jobs to build your pipeline. Your saved jobs will appear here."
            action={{ label: 'Start Discovery', href: undefined }}
          />
        ) : null}
      </section>
    </main>
  );
}
