'use client';

import { useState } from 'react';
import Link from 'next/link';
import { JobCard, JobListing } from '@/components/pipeline/JobCard';

export default function DashboardPage() {
  const [loading] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Demo data for integration check
  const demoJobs: JobListing[] = [
    {
      id: 1,
      title: 'Senior UX Architect',
      company: 'Stripe',
      location: 'San Francisco, CA',
      job_type: 'Full-time',
      jd_text: 'We are looking for a Senior UX Architect to join our team. You will be responsible for designing complex payment flows used by millions of businesses. Requirements: 10 years exp...',
      source: 'Direct',
      date_posted: '2d ago',
      red_flags: {
        unpaid_probation: false,
        fake_remote: true,
        fake_remote_evidence: 'Listed as remote but requires 3 days in office per week',
        vague_scope: false,
        excessive_experience: true,
        excessive_experience_evidence: '15 years of React experience required (React is 11 years old)',
        unpaid_trial_task: false,
        salary_hidden: true,
        overall_risk_score: 45,
        flags_count: 3
      }
    },
    {
      id: 2,
      title: 'Frontend Engineer',
      company: 'Linear',
      location: 'Remote',
      job_type: 'Full-time',
      jd_text: 'Linear is looking for high-quality frontend engineers to help us build the best issue tracker in the world.',
      source: 'JobSpy',
      date_posted: '4d ago',
      red_flags: {
        flags_count: 0,
        overall_risk_score: 0,
        salary_hidden: false,
        unpaid_probation: false,
        fake_remote: false,
        vague_scope: false,
        excessive_experience: false,
        unpaid_trial_task: false
      }
    }
  ];

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      {/* Header */}
      <header className="bg-[#fafaf8] text-[#1a1916] flex justify-between items-center w-full px-6 h-16 sticky top-0 z-50 border-b border-[#e8e6e0]">
        <div className="flex items-center gap-4">
          <span className="material-symbols-outlined text-[#1a1916] cursor-pointer active:opacity-80">menu</span>
          <span className="font-serif text-xl font-black text-[#1a1916]">Nokri</span>
        </div>
        <div className="relative">
          <div
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="w-8 h-8 rounded-full overflow-hidden border border-[#e8e6e0] cursor-pointer active:opacity-80"
          >
            <img alt="User profile" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDszi03bA27w1Q7J1BUoqEyIUFHpsTwWD67995-zm4zwpNBqvo91m-9yJqZrtTVxh_s0l_MonyzPlhzp0zRFLQCzuw0d8Lo-yPvAjN9i53u27iQBCSw1xiIHIDoeXMzS1YuBitjPXWeIuDHHgKgb6jqZltYZdIC7s-m8JWuGaD5OWj4SjgIuJ2yjvf5ccbk1zCnzkIDO9gKKKi7uR_8Cii_39zZ_QMKIq6SDqnRAiDOH1x32xvbPTIV2sAyJHrcxvsPclGJGDjO" />
          </div>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white border border-[#e8e6e0] shadow-xl z-[100] py-2 animate-in fade-in zoom-in duration-150">
              <Link href="/profile" className="flex items-center gap-3 px-4 py-2 text-[13px] text-[#494740] hover:bg-[#fafaf8]">
                <span className="material-symbols-outlined text-[18px]">person</span>
                Profile
              </Link>
              <Link href="/settings" className="flex items-center gap-3 px-4 py-2 text-[13px] text-[#494740] hover:bg-[#fafaf8]">
                <span className="material-symbols-outlined text-[18px]">settings</span>
                Settings
              </Link>
              <div className="h-px bg-[#e8e6e0] my-2"></div>
              <Link href="/onboarding" className="flex items-center gap-3 px-4 py-2 text-[13px] text-[#494740] hover:bg-[#fafaf8]">
                <span className="material-symbols-outlined text-[18px]">rocket_launch</span>
                Redo Onboarding
              </Link>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-[960px] mx-auto px-6 py-8 flex flex-col gap-8">
        {/* Header Section */}
        <section className="flex flex-col gap-1">
          <p className="text-[11px] tracking-[0.1em] uppercase text-[#494740]">Overview</p>
          <h1 className="font-serif text-[42px] leading-none" style={{ fontFamily: 'Newsreader, serif', fontWeight: 400 }}>Dashboard</h1>
        </section>

        {/* Discovery Feed */}
        <section className="flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <h2 className="text-[15px] font-medium text-primary">Discover New Leads</h2>
            <div className="flex gap-2">
               <span className="text-[11px] tracking-[0.1em] uppercase text-[#9a978f]">Filter: Red Flags</span>
               <span className="material-symbols-outlined text-sm text-[#9a978f]">filter_list</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {demoJobs.map(job => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </section>

        {/* Search Velocity Chart */}
        <section className="bg-white border border-[#e8e6e0] p-6 flex flex-col gap-6">
          <div className="flex justify-between items-end">
            <div className="flex flex-col">
              <h3 className="text-[15px] font-medium text-primary">Search Velocity</h3>
              <p className="text-[13px] text-[#494740]">Applications submitted per week</p>
            </div>
            <div className="flex items-center gap-1 text-[#4ade80]">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>trending_up</span>
              <span className="text-[11px] tracking-[0.1em]">+12%</span>
            </div>
          </div>
          <div className="h-32 flex items-end justify-between gap-2 pt-4">
            {[
              { label: 'W1', height: '40%' },
              { label: 'W2', height: '65%' },
              { label: 'W3', height: '55%' },
              { label: 'W4', height: '85%', active: true },
              { label: 'W5', height: '30%' },
              { label: 'W6', height: '70%' },
            ].map((week) => (
              <div key={week.label} className="flex-1 flex flex-col items-center gap-2">
                <div
                  className={`w-full h-[${week.height}] ${week.active ? 'bg-[#000]' : 'bg-[#e7e2d8]'}`}
                  style={{ height: week.height }}
                ></div>
                <span className="text-[9px] tracking-[0.1em]">{week.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Pipeline Status Cards */}
        <section className="grid grid-cols-2 gap-px bg-[#e8e6e0] border border-[#e8e6e0]">
          {[
            { label: 'Interviews', value: '5', icon: 'calendar_today', suffix: 'Scheduled this month' },
            { label: 'Offers', value: '2', icon: 'workspace_premium', suffix: 'Pending review' },
            { label: 'Active', value: '14', icon: 'near_me', suffix: 'Live applications' },
            { label: 'Leads', value: '32', icon: 'explore', suffix: 'In discovery' },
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
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full bg-[#fafaf8] flex justify-around items-center h-16 z-50 border-t border-[#e8e6e0]">
        <Link href="/dashboard" className="flex flex-col items-center gap-1 text-[#1a1916] font-bold">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>dashboard</span>
          <span className="text-[10px] uppercase tracking-widest font-semibold">Dash</span>
        </Link>
        <Link href="/evaluation" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">analytics</span>
          <span className="text-[10px] uppercase tracking-widest font-semibold">Eval</span>
        </Link>
        <Link href="/cv-lab" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">edit_note</span>
          <span className="text-[10px] uppercase tracking-widest font-semibold">Lab</span>
        </Link>
        <Link href="/tracker" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">assignment</span>
          <span className="text-[10px] uppercase tracking-widest font-semibold">Track</span>
        </Link>
      </nav>

      {/* FAB */}
      <button className="fixed bottom-20 right-6 w-14 h-14 bg-[#000] text-white rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-transform z-40">
        <span className="material-symbols-outlined">add</span>
      </button>
    </div>
  );
}
