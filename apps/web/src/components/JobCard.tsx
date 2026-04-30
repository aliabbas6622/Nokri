'use client';

import type { JobObject } from '@/lib/api';

export type Job = JobObject & {
  is_already_structured?: boolean;
};

interface JobCardProps {
  job: Job;
  onTailor: (job: Job) => void;
}

export default function JobCard({ job, onTailor }: JobCardProps) {
  return (
    <div className="bg-white border border-[#e8e6e0] rounded-lg p-6 flex flex-col gap-4 group hover:border-[#1a1916] transition-all duration-200 shadow-sm">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <h3 className="font-serif text-xl font-bold text-[#1a1916] leading-tight group-hover:underline cursor-pointer">
            {job.title}
          </h3>
          <p className="text-[14px] text-[#494740] font-medium">
            {job.company} &bull; {job.location || 'Location TBD'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {typeof job.source_score === 'number' && (
            <div className="bg-[#f0ede6] px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider text-[#6b6860]">
              Match: {Math.round(job.source_score)}%
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 text-[12px] text-[#6b6860]">
        <div className="flex items-center gap-1">
          <span className="material-symbols-outlined text-[16px]">schedule</span>
          <span>{job.date_posted || 'Recently'}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="material-symbols-outlined text-[16px]">public</span>
          <span>{job.source || 'Direct'}</span>
        </div>
      </div>

      <div className="mt-2 flex gap-3">
        <button
          onClick={() => onTailor(job)}
          className="flex-1 bg-[#1a1916] text-white rounded py-2.5 text-[13px] font-bold uppercase tracking-widest hover:bg-transparent hover:text-[#1a1916] hover:border-[1px] hover:border-[#1a1916] active:scale-95 transition-all duration-200"
        >
          Tailor CV
        </button>
        <button className="px-3 border border-[#e8e6e0] rounded text-[#1a1916] hover:bg-[#fafaf8] hover:border-[#1a1916] active:scale-95 transition-all duration-200">
          <span className="material-symbols-outlined text-[20px]">bookmark</span>
        </button>
      </div>
    </div>
  );
}
