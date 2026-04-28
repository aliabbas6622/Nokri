'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    interviews: 0,
    offers: 0,
    active: 0,
    leads: 0,
  });
  const [recentEvaluations, setRecentEvaluations] = useState<any[]>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch stats from application_tracking
        const { data: trackingData, error: trackingError } = await supabase
          .from('application_tracking')
          .select('status, stage');

        if (trackingData) {
          const newStats = {
            interviews: trackingData.filter(t => t.stage === 'Interview').length,
            offers: trackingData.filter(t => t.status === 'Offer').length,
            active: trackingData.filter(t => t.status === 'Applied' || t.status === 'Interview').length,
            leads: 0, // Will fetch from job_listings
          };

          // Fetch leads from job_listings (jobs not yet in tracking)
          const { count: jobCount } = await supabase
            .from('job_listings')
            .select('*', { count: 'exact', head: true });

          newStats.leads = (jobCount || 0) - trackingData.length;
          setStats(newStats);
        }

        // Fetch recent evaluations (CVs)
        const { data: cvData } = await supabase
          .from('cvs')
          .select('*, job_listings(title, company)')
          .order('id', { ascending: false })
          .limit(4);

        if (cvData) {
          setRecentEvaluations(cvData);
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      {/* Header */}
      <header className="bg-[#fafaf8] text-[#1a1916] flex justify-between items-center w-full px-6 h-16 sticky top-0 z-50 border-b border-[#e8e6e0]">
        <div className="flex items-center gap-4">
          <span className="material-symbols-outlined text-[#1a1916] cursor-pointer active:opacity-80">menu</span>
          <span className="font-serif text-xl font-black text-[#1a1916]">Nokri</span>
        </div>
        <div className="w-8 h-8 rounded-full overflow-hidden border border-[#e8e6e0] cursor-pointer active:opacity-80">
          <img alt="User profile" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDszi03bA27w1Q7J1BUoqEyIUFHpsTwWD67995-zm4zwpNBqvo91m-9yJqZrtTVxh_s0l_MonyzPlhzp0zRFLQCzuw0d8Lo-yPvAjN9i53u27iQBCSw1xiIHIDoeXMzS1YuBitjPXWeIuDHHgKgb6jqZltYZdIC7s-m8JWuGaD5OWj4SjgIuJ2yjvf5ccbk1zCnzkIDO9gKKKi7uR_8Cii_39zZ_QMKIq6SDqnRAiDOH1x32xvbPTIV2sAyJHrcxvsPclGJGDjO" />
        </div>
      </header>

      <main className="max-w-[960px] mx-auto px-6 py-8 flex flex-col gap-8">
        {/* Header Section */}
        <section className="flex flex-col gap-1">
          <p className="text-[11px] tracking-[0.1em] uppercase text-[#494740]">Overview</p>
          <h1 className="font-serif text-[42px] leading-none" style={{ fontFamily: 'Newsreader, serif', fontWeight: 400 }}>Dashboard</h1>
        </section>

        {/* Pipeline Status Cards */}
        <section className="grid grid-cols-2 gap-px bg-[#e8e6e0] border border-[#e8e6e0]">
          {[
            { label: 'Interviews', value: stats.interviews.toString(), icon: 'calendar_today', suffix: 'Scheduled this month' },
            { label: 'Offers', value: stats.offers.toString(), icon: 'workspace_premium', suffix: 'Pending review' },
            { label: 'Active', value: stats.active.toString(), icon: 'near_me', suffix: 'Live applications' },
            { label: 'Leads', value: stats.leads.toString(), icon: 'explore', suffix: 'In discovery' },
          ].map((card) => (
            <div key={card.label} className="bg-white p-6 flex flex-col gap-2">
              <span className="text-[11px] tracking-[0.1em] uppercase text-[#494740]">{card.label}</span>
              <div className="flex items-baseline gap-2">
                <span className="font-serif text-[42px] leading-none">{card.value}</span>
                <span className="material-symbols-outlined text-[#615e56] text-lg">{card.icon}</span>
              </div>
              <p className="text-[13px] text-[#494740]">{card.suffix}</p>
            </div>
          ))}
        </section>

        {/* Recent Evaluations */}
        <section className="flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h2 className="text-[15px] font-medium text-primary">Recent Evaluations</h2>
            <a href="/cv-lab" className="text-[#615e56] text-[11px] tracking-[0.1em] border-b border-[#615e56] pb-px">View Lab</a>
          </div>
          <div className="flex flex-col border border-[#e8e6e0] divide-y divide-[#e8e6e0]">
            {recentEvaluations.length > 0 ? (
              recentEvaluations.map((item) => (
                <a key={item.id} href={`/evaluation?id=${item.id}`} className="bg-white p-4 flex items-center justify-between hover:bg-[#f7f3f1] transition-colors cursor-pointer">
                  <div className="flex flex-col gap-1">
                    <span className="text-[15px] font-medium text-primary">{item.job_listings?.title}</span>
                    <span className="text-[13px] text-[#494740]">{item.job_listings?.company}</span>
                  </div>
                  <div className={`w-10 h-10 border flex items-center justify-center font-serif text-lg font-bold bg-white text-[#000] border-[#e8e6e0]`}>
                    A
                  </div>
                </a>
              ))
            ) : (
              <div className="bg-white p-8 text-center text-[#494740] text-[13px]">
                No evaluations yet. Go to CV Lab to start.
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full bg-[#fafaf8] flex justify-around items-center h-16 z-50 border-t border-[#e8e6e0]">
        <a href="/dashboard" className="flex flex-col items-center gap-1 text-[#1a1916] font-bold">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>dashboard</span>
          <span className="text-[10px] uppercase tracking-widest font-semibold">Dash</span>
        </a>
        <a href="/evaluation" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">analytics</span>
          <span className="text-[10px] uppercase tracking-widest font-semibold">Eval</span>
        </a>
        <a href="/cv-lab" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">edit_note</span>
          <span className="text-[10px] uppercase tracking-widest font-semibold">Lab</span>
        </a>
        <a href="/tracker" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">assignment</span>
          <span className="text-[10px] uppercase tracking-widest font-semibold">Track</span>
        </a>
      </nav>
    </div>
  );
}
