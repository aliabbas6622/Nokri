'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { cache, cacheKeys, invalidateJobsCache } from '@/lib/cache';
import { supabase } from '@/lib/supabase';
import type { JobObject, UserProfile } from '@/lib/api';

// Track dev bypass at module level to avoid stale closures
let devBypassCache: boolean | null = null;

function checkDevBypass(): boolean {
  if (devBypassCache !== null) return devBypassCache;
  if (typeof document === 'undefined') {
    devBypassCache = false;
    return false;
  }
  devBypassCache = document.cookie.includes('__nokri_dev_bypass=true');
  return devBypassCache;
}

function clearDevBypassCache() {
  devBypassCache = null;
}

// Expose for login page to call
if (typeof window !== 'undefined') {
  (window as unknown as { clearDevBypassCache: typeof clearDevBypassCache }).clearDevBypassCache = clearDevBypassCache;
}

/**
 * Hook that returns cached data immediately and revalidates in background.
 * Shows stale data with loading indicator until fresh data arrives.
 */
export function useCachedJobs() {
  const [jobs, setJobs] = useState<JobObject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const skipDbRef = useRef(false);

  // Get initial data from cache
  useEffect(() => {
    const cached = cache.get<JobObject[]>(cacheKeys.jobs);
    if (cached) {
      setJobs(cached);
      setIsLoading(false);
    }
    skipDbRef.current = checkDevBypass();
    if (skipDbRef.current) {
      setIsLoading(false);
    }
  }, []);

  // Revalidate on mount and on window focus
  const revalidate = useCallback(async () => {
    if (skipDbRef.current) return;

    const isFirstLoad = isLoading && jobs.length === 0;
    if (!isFirstLoad) setIsRefreshing(true);

    try {
      const { data } = await supabase
        .from('job_listings')
        .select('*')
        .order('date_posted', { ascending: false })
        .limit(50);

      if (data) {
        const jobsData = data as unknown as JobObject[];
        setJobs(jobsData);
        cache.set(cacheKeys.jobs, jobsData, ['jobs']);
      }
    } catch (e) {
      console.error('Failed to load jobs:', e);
    }

    setIsLoading(false);
    setIsRefreshing(false);
  }, [isLoading, jobs.length]);

  useEffect(() => {
    if (skipDbRef.current) return;
    revalidate();

    const handleFocus = () => {
      if (!skipDbRef.current) revalidate();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [revalidate]);

  const refresh = useCallback(() => {
    invalidateJobsCache();
    revalidate();
  }, [revalidate]);

  return { jobs, isLoading, isRefreshing, refresh };
}

/**
 * Hook for user profile with caching
 */
export function useCachedProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const skipDbRef = useRef(false);

  useEffect(() => {
    const cached = cache.get<UserProfile>(cacheKeys.profile);
    if (cached) {
      setProfile(cached);
      setIsLoading(false);
    }
    skipDbRef.current = checkDevBypass();
    if (skipDbRef.current) {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (skipDbRef.current) return;

    async function loadProfile() {
      try {
        const { data } = await supabase
          .from('user_profiles')
          .select('*')
          .limit(1)
          .single();

        if (data) {
          const profileData = data as unknown as UserProfile;
          setProfile(profileData);
          cache.set(cacheKeys.profile, profileData, ['profile']);
        }
      } catch (e) {
        console.error('Failed to load profile:', e);
      }
      setIsLoading(false);
    }
    loadProfile();
  }, []);

  return { profile, isLoading };
}

/**
 * Hook for dashboard stats with caching
 */
export function useCachedDashboard() {
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalCVs: 0,
    trackingCount: 0,
    recentJobs: [] as JobObject[],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const skipDbRef = useRef(false);

  useEffect(() => {
    const cached = cache.get<typeof stats>(cacheKeys.dashboardStats);
    if (cached) {
      setStats(cached);
      setIsLoading(false);
    }
    skipDbRef.current = checkDevBypass();
    if (skipDbRef.current) {
      setIsLoading(false);
    }
  }, []);

  const revalidate = useCallback(async () => {
    if (skipDbRef.current) return;

    const isFirstLoad = isLoading && stats.totalJobs === 0 && stats.totalCVs === 0;
    if (!isFirstLoad) setIsRefreshing(true);

    try {
      const [{ count: jobsCount }, { data: recentJobsData }, { count: cvsCount }, { count: trackingCountData }] =
        await Promise.all([
          supabase.from('job_listings').select('*', { count: 'exact', head: true }),
          supabase
            .from('job_listings')
            .select('id, title, company, source_score, date_posted')
            .order('date_posted', { ascending: false })
            .limit(4),
          supabase.from('cvs').select('*', { count: 'exact', head: true }),
          supabase.from('application_tracking').select('*', { count: 'exact', head: true }),
        ]);

      const newStats = {
        totalJobs: jobsCount || 0,
        totalCVs: cvsCount || 0,
        trackingCount: trackingCountData || 0,
        recentJobs: (recentJobsData || []) as unknown as JobObject[],
      };

      setStats(newStats);
      cache.set(cacheKeys.dashboardStats, newStats, ['jobs', 'cvs']);
    } catch (e) {
      console.error('Failed to load dashboard stats:', e);
    }

    setIsLoading(false);
    setIsRefreshing(false);
  }, [isLoading, stats.totalJobs, stats.totalCVs]);

  useEffect(() => {
    if (skipDbRef.current) return;
    revalidate();

    const handleFocus = () => {
      if (!skipDbRef.current) revalidate();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [revalidate]);

  const refresh = useCallback(() => {
    cache.invalidate(cacheKeys.dashboardStats);
    revalidate();
  }, [revalidate]);

  return { stats, isLoading, isRefreshing, refresh };
}
