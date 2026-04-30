'use client';

import React from 'react';
import { RedFlagBadge } from './RedFlagBadge';
import { RedFlagReport } from '@/lib/ai/redflags';

export interface JobListing {
  id: number;
  title: string;
  company: string;
  location?: string | null;
  salary_min?: number | null;
  salary_max?: number | null;
  salary_currency?: string | null;
  job_type?: string | null;
  jd_text: string;
  apply_url?: string | null;
  date_posted?: string | null;
  source?: string | null;
  source_score?: number | null;
  red_flags?: RedFlagReport | any | null;
}

interface JobCardProps {
  job: JobListing;
  onSelect?: (job: JobListing) => void;
}

export function JobCard({ job, onSelect }: JobCardProps) {
  const salaryString = job.salary_min && job.salary_max
    ? `${job.salary_currency}${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}`
    : 'Salary not disclosed';

  return (
    <div
      onClick={() => onSelect?.(job)}
      className="bg-white p-6 border border-[#e8e6e0] hover:border-[#000] transition-all cursor-pointer group relative"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex flex-col gap-1">
          <h3 className="text-[17px] font-medium text-[#1c1b1b] group-hover:underline underline-offset-4 decoration-1">
            {job.title}
          </h3>
          <p className="text-[13px] text-[#65625a]">
            {job.company} • {job.location || 'Remote'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <RedFlagBadge report={job.red_flags as RedFlagReport} />
          <div className="w-8 h-8 border border-[#e8e6e0] flex items-center justify-center rounded group-hover:bg-[#000] group-hover:text-white transition-colors">
            <span className="material-symbols-outlined text-[18px]">open_in_new</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {job.job_type && (
          <span className="px-2 py-0.5 bg-[#f7f3f1] text-[10px] font-medium uppercase tracking-wider text-[#494740]">
            {job.job_type}
          </span>
        )}
        <span className="px-2 py-0.5 bg-[#f7f3f1] text-[10px] font-medium uppercase tracking-wider text-[#494740]">
          {salaryString}
        </span>
        {job.source && (
          <span className="px-2 py-0.5 bg-[#eef2ff] text-[10px] font-medium uppercase tracking-wider text-[#4338ca]">
            SOURCE: {job.source}
          </span>
        )}
      </div>

      <p className="text-[13px] text-[#65625a] line-clamp-3 leading-relaxed mb-4">
        {job.jd_text}
      </p>

      <div className="flex items-center justify-between pt-4 border-t border-[#f7f3f1]">
        <span className="text-[11px] text-[#9a978f] uppercase tracking-tighter">
          Posted {job.date_posted || 'Recently'}
        </span>
        <button className="text-[11px] font-bold tracking-widest uppercase text-[#000] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
          View Alignment <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
        </button>
      </div>
    </div>
  );
}
