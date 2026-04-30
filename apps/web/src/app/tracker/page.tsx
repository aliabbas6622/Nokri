'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface TrackingJobListing {
  title: string | null;
  company: string | null;
  source: string | null;
}

interface TrackingRecord {
  id: string;
  status: string;
  stage: string;
  updated_at: string;
  job_listings: TrackingJobListing | TrackingJobListing[] | null;
}

const STAGES = [
  { name: 'Offer', color: 'bg-[#4ade80]' },
  { name: 'Onsite', color: 'bg-[#000]' },
  { name: 'Technical', color: 'border border-[#7a776f]' },
  { name: 'Screening', color: 'bg-[#ebe7e6]' },
] as const;

export default function TrackerPage() {
  const [trackingData, setTrackingData] = useState<TrackingRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const { data, error } = await supabase
        .from('application_tracking')
        .select(`
          id, status, stage, updated_at,
          job_listings ( title, company, source )
        `);

      if (!error && data) {
        setTrackingData(data as unknown as TrackingRecord[]);
      }
      setLoading(false);
    }
    loadData();
  }, []);

  const grouped = trackingData.reduce<Record<string, TrackingRecord[]>>((acc, curr) => {
    const stage = curr.stage || 'Unknown';
    acc[stage] = acc[stage] || [];
    acc[stage].push(curr);
    return acc;
  }, {});

  return (
    <main className="flex-1 max-w-[960px] mx-auto w-full px-6 py-12 flex flex-col gap-12 overflow-y-auto">
      <div className="flex flex-col gap-2">
        <p className="text-[11px] tracking-[0.2em] uppercase text-[#6b6860] font-bold">Logistics</p>
        <h2 className="font-serif text-[56px] leading-[1.1] tracking-tight text-[#1a1916]">
          Application <span className="italic text-[#6b6860]">Tracker</span>
        </h2>
        <p className="text-[15px] text-[#494740] max-w-xs">Monitoring active job cycles across evaluation stages.</p>
      </div>

      <div className="space-y-12">
        {loading ? (
          <div className="flex justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
          </div>
        ) : (
          STAGES.map((stageInfo) => {
            const jobs = grouped[stageInfo.name] || [];
            if (jobs.length === 0) return null;

            return (
              <section key={stageInfo.name}>
                <div className="flex items-center gap-2 mb-4">
                  <span className={`w-2 h-2 rounded-full ${stageInfo.color}`} />
                  <h3 className="text-[11px] tracking-[0.1em] uppercase text-[#494740]">
                    {stageInfo.name} &middot; {jobs.length}
                  </h3>
                </div>
                <div className="grid grid-cols-1 gap-1 bg-[#e8e6e0] border border-[#e8e6e0] overflow-hidden rounded">
                  {jobs.map((job, index) => (
                    <div
                      key={job.id}
                      className={`bg-white p-4 flex items-center justify-between cursor-pointer hover:bg-[#fafaf8] transition-colors ${
                        index > 0 ? 'border-t border-[#e8e6e0]' : ''
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#f1edec] flex items-center justify-center rounded">
                          <span className="material-symbols-outlined text-[#7a776f]">domain</span>
                        </div>
                        <div>
                          <h4 className="text-[15px] font-medium text-[#1c1b1b]">
                            {getJobListing(job.job_listings)?.title || 'Unknown Role'}
                          </h4>
                          <p className="text-[13px] text-[#494740]">
                            {getJobListing(job.job_listings)?.company || 'Unknown Company'} &middot;{' '}
                            {new Date(job.updated_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span
                          className={`px-2 py-0.5 ${
                            stageInfo.name === 'Offer' ? 'bg-[#000] text-white' : 'bg-[#f0ede6] text-[#494648]'
                          } text-[9px] tracking-[0.1em] rounded`}
                        >
                          {job.status}
                        </span>
                        <span className="material-symbols-outlined text-[#494740]">chevron_right</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>
    </main>
  );
}

function getJobListing(value: TrackingRecord['job_listings']): TrackingJobListing | null {
  return Array.isArray(value) ? value[0] || null : value;
}
