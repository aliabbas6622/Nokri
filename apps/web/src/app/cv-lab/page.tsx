'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { generateCVStream, type CVStageEvent, type CVResponse, type UserProfile, type JobObject } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { useCachedProfile } from '@/hooks/useCache';
import { CVLabSkeleton, EmptyState } from '@/components/Skeleton';
import ProgressTracker, { type ProgressStage } from '@/components/ProgressTracker';

const DEFAULT_PROFILE: UserProfile = {
  full_name: 'Ali Abbas',
  email: 'ali.abbas@example.com',
  phone: '+92 300 1234567',
  location: 'Lahore, Pakistan',
  summary: 'Experienced Software Engineer with a focus on AI and automation.',
  skills: ['Python', 'Next.js', 'TypeScript', 'AI Agents', 'Scraping'],
  work_experience: [
    {
      company: 'Nokri AI',
      title: 'Lead Developer',
      start_date: '2023',
      end_date: 'Present',
      description: 'Building next-gen job automation tools.',
    }
  ],
  education: [],
  projects: []
};

const CV_STAGES: ProgressStage[] = [
  { id: 'analyzing', label: 'Analyzing job requirements...', icon: 'analytics' },
  { id: 'tailoring', label: 'Tailoring CV narrative...', icon: 'edit_note' },
  { id: 'structuring', label: 'Structuring content...', icon: 'data_object' },
  { id: 'rendering', label: 'Rendering PDF...', icon: 'picture_as_pdf' },
  { id: 'done', label: 'Complete', icon: 'check' },
];

export default function CVLabPage() {
  const [savedJobs, setSavedJobs] = useState<JobObject[]>([]);
  const [selectedJob, setSelectedJob] = useState<JobObject | null>(null);
  const [template, setTemplate] = useState<'modern' | 'minimal' | 'classic'>('modern');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<CVResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentStage, setCurrentStage] = useState('analyzing');
  const [completedStages, setCompletedStages] = useState<Set<string>>(new Set());
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);

  const { profile: cachedProfile, isLoading: isLoadingProfile } = useCachedProfile();
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_PROFILE);

  // Sync cached profile
  useEffect(() => {
    if (cachedProfile) {
      setUserProfile(cachedProfile);
    }
  }, [cachedProfile]);

  // Load saved jobs from DB
  useEffect(() => {
    async function loadJobs() {
      const { data } = await supabase
        .from('job_listings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (data) {
        setSavedJobs(data as unknown as JobObject[]);

        // Check localStorage for selected job
        const savedJob = localStorage.getItem('selected_job');
        if (savedJob) {
          try {
            const parsed = JSON.parse(savedJob) as JobObject;
            const exists = data.find(j => j.id === parsed.id);
            setSelectedJob((exists || data[0]) as unknown as JobObject);
          } catch {
            setSelectedJob(data[0] as unknown as JobObject);
          }
        } else if (data.length > 0) {
          setSelectedJob(data[0] as unknown as JobObject);
        }
      }
      setIsLoadingJobs(false);
    }
    loadJobs();
  }, []);

  // Persist selected job to localStorage
  useEffect(() => {
    if (selectedJob) {
      localStorage.setItem('selected_job', JSON.stringify(selectedJob));
    }
  }, [selectedJob]);

  const handleTailor = async () => {
    if (!selectedJob) {
      setError('No job selected. Please find a job in the Discovery Engine first.');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setCompletedStages(new Set());
    setCurrentStage('analyzing');
    setResult(null);

    try {
      const response = await generateCVStream(
        {
          user_profile: userProfile,
          job: selectedJob,
          template
        },
        (event: CVStageEvent) => {
          if (event.stage === 'done') {
            setCompletedStages(new Set(['analyzing', 'tailoring', 'structuring', 'rendering', 'done']));
            setCurrentStage('done');
          } else if (event.stage === 'error') {
            setError(event.message || 'CV generation failed');
            setIsGenerating(false);
          } else {
            setCurrentStage(event.stage);
            // Mark previous stages as complete
            const stageOrder = ['analyzing', 'tailoring', 'structuring', 'rendering', 'done'];
            const currentIndex = stageOrder.indexOf(event.stage);
            if (currentIndex > 0) {
              const completed = new Set(stageOrder.slice(0, currentIndex));
              setCompletedStages(completed);
            }
          }
        }
      );

      setResult(response);

      // Save CV to database (skip in dev bypass)
      if (!document.cookie.includes('__nokri_dev_bypass')) {
        await supabase.from('cvs').insert({
          job_id: selectedJob.id,
          cv_json: response.cv_json,
          pdf_base64: response.pdf_base64,
          template_used: response.template_used,
          token_usage: response.token_usage,
        });
      }

    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to generate CV');
    } finally {
      setTimeout(() => {
        setIsGenerating(false);
      }, 1000);
    }
  };

  const downloadPdf = () => {
    if (!result?.pdf_base64) return;
    const linkSource = `data:application/pdf;base64,${result.pdf_base64}`;
    const downloadLink = document.createElement('a');
    downloadLink.href = linkSource;
    downloadLink.download = `CV_Tailored_${selectedJob?.company || 'Job'}.pdf`;
    downloadLink.click();
  };

  return (
    <main className="flex-1 max-w-[1400px] mx-auto w-full px-6 py-12 flex flex-col gap-12 overflow-y-auto">
      {/* Header */}
      <section className="flex justify-between items-end border-b border-[#e8e6e0] pb-8">
        <div className="flex flex-col gap-2">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#6b6860] font-bold">Automation Lab</p>
          <h1 className="font-serif text-[48px] leading-[1.1] tracking-tight text-[#1a1916]">
            CV <span className="italic text-[#6b6860]">Tailoring</span>
          </h1>
        </div>
        <div className="flex gap-4">
          {(['modern', 'minimal', 'classic'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTemplate(t)}
              disabled={isGenerating}
              className={`px-6 py-2 text-[11px] uppercase tracking-widest font-bold border transition-all disabled:opacity-50 ${
                template === t ? 'bg-[#1a1916] text-white border-[#1a1916]' : 'text-[#6b6860] border-[#e8e6e0] hover:border-[#1a1916]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </section>

      {/* Progress Tracker */}
      {isGenerating && (
        <ProgressTracker
          stages={CV_STAGES}
          currentStageId={currentStage}
          completedStages={completedStages}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 flex-1 min-h-0">
        {/* Left: Configuration */}
        <div className="flex flex-col gap-8 h-full">
          {/* Job Context */}
          <div className="bg-white border border-[#e8e6e0] p-8 flex flex-col gap-6 shadow-sm">
            <h3 className="text-[14px] font-bold uppercase tracking-widest text-[#1a1916] flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">work</span> Target Context
            </h3>
            {isLoadingJobs ? (
              <div className="h-32 bg-[#f0ede6] animate-pulse" />
            ) : savedJobs.length > 0 ? (
              <div className="flex flex-col gap-4">
                <select
                  value={selectedJob?.id || ''}
                  onChange={(e) => {
                    const job = savedJobs.find(j => j.id === e.target.value);
                    setSelectedJob(job || null);
                  }}
                  disabled={isGenerating}
                  className="w-full border border-[#e8e6e0] p-3 text-[14px] outline-none focus:border-[#1a1916] disabled:opacity-50"
                >
                  <option value="">Select a saved job...</option>
                  {savedJobs.map(job => (
                    <option key={job.id} value={job.id}>
                      {job.title} @ {job.company}
                    </option>
                  ))}
                </select>
                {selectedJob && (
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-col">
                      <span className="text-[18px] font-bold text-[#1a1916]">{selectedJob.title}</span>
                      <span className="text-[14px] text-[#6b6860]">{selectedJob.company} • {selectedJob.location}</span>
                    </div>
                    <div className="max-h-[200px] overflow-y-auto text-[13px] text-[#494740] leading-relaxed bg-[#fafaf8] p-4 border border-[#e8e6e0]">
                      {selectedJob.jd_text}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <EmptyState
                icon="find_in_page"
                title="No jobs found"
                description="Discover jobs first to start tailoring your CV."
                action={{ label: 'Browse Jobs', href: '/search' }}
              />
            )}
          </div>

          {/* Profile Context */}
          <div className="bg-white border border-[#e8e6e0] p-8 flex flex-col gap-6 shadow-sm flex-1">
            <h3 className="text-[14px] font-bold uppercase tracking-widest text-[#1a1916] flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px]">person</span> Professional Identity
            </h3>
            {isLoadingProfile ? (
              <div className="flex flex-col gap-4">
                <div className="h-8 bg-[#f0ede6] animate-pulse" />
                <div className="h-24 bg-[#f0ede6] animate-pulse" />
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase tracking-widest text-[#a19e95] font-bold">Full Name</label>
                    <input
                      type="text"
                      value={userProfile.full_name}
                      onChange={(e) => setUserProfile({...userProfile, full_name: e.target.value})}
                      disabled={isGenerating}
                      className="border-b border-[#e8e6e0] py-1 text-[14px] outline-none focus:border-[#1a1916] disabled:opacity-50"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase tracking-widest text-[#a19e95] font-bold">Email</label>
                    <input
                      type="text"
                      value={userProfile.email}
                      onChange={(e) => setUserProfile({...userProfile, email: e.target.value})}
                      disabled={isGenerating}
                      className="border-b border-[#e8e6e0] py-1 text-[14px] outline-none focus:border-[#1a1916] disabled:opacity-50"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] uppercase tracking-widest text-[#a19e95] font-bold">Professional Summary</label>
                  <textarea
                    value={userProfile.summary}
                    onChange={(e) => setUserProfile({...userProfile, summary: e.target.value})}
                    disabled={isGenerating}
                    className="border border-[#e8e6e0] p-3 text-[13px] h-24 resize-none outline-none focus:border-[#1a1916] disabled:opacity-50"
                  />
                </div>
              </div>
            )}
            <button
              onClick={handleTailor}
              disabled={isGenerating || !selectedJob}
              className="mt-auto bg-[#1a1916] text-white py-4 font-bold uppercase tracking-widest text-[13px] hover:bg-black transition-colors disabled:opacity-50"
            >
              {isGenerating ? 'Processing Agent...' : 'Generate Tailored CV'}
            </button>
            {error && (
              <div className="bg-[#ffdad6] text-[#ba1a1a] p-4 font-medium text-[14px] flex items-center justify-between gap-4">
                <span>{error}</span>
                <button
                  onClick={() => setError(null)}
                  className="text-[#ba1a1a] hover:text-[#8b1a1a]"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Output Preview */}
        <div className="flex flex-col gap-8 h-full min-h-[600px]">
          <div className="bg-[#1a1916] text-white p-8 h-full flex flex-col relative shadow-xl overflow-hidden">
            <div className="flex justify-between items-center mb-8 relative z-10">
              <h3 className="text-[14px] font-bold uppercase tracking-widest opacity-60">Result Output</h3>
              {result && (
                <button
                  onClick={downloadPdf}
                  className="bg-white text-black px-6 py-2 text-[11px] font-bold uppercase tracking-widest hover:bg-zinc-200 transition-colors"
                >
                  Download PDF
                </button>
              )}
            </div>

            {isGenerating ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-6 relative z-10">
                <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin" />
                <div className="text-center">
                  <p className="font-serif text-2xl italic">Synthesizing Narrative...</p>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#a19e95] mt-2">Agent is aligning skills with job intent</p>
                </div>
              </div>
            ) : result ? (
              <div className="flex-1 overflow-y-auto pr-4 relative z-10 custom-scrollbar">
                <div className="bg-white text-black p-12 min-h-full shadow-inner">
                  <header className="border-b-4 border-black pb-6 mb-8">
                    <h2 className="font-serif text-3xl font-black">{result.cv_json.full_name}</h2>
                    <p className="text-[12px] uppercase tracking-widest text-[#6b6860] mt-1">{selectedJob?.title}</p>
                  </header>

                  <section className="mb-8">
                    <h4 className="text-[11px] uppercase tracking-widest font-black border-b border-black/10 mb-4 pb-1">Professional Impact</h4>
                    <p className="text-[14px] leading-relaxed text-[#1a1916]">{result.cv_json.summary}</p>
                  </section>

                  <section className="mb-8">
                    <h4 className="text-[11px] uppercase tracking-widest font-black border-b border-black/10 mb-4 pb-1">Targeted Experience</h4>
                    <div className="flex flex-col gap-6">
                      {result.cv_json.work_experience.map((exp, i) => (
                        <div key={i} className="flex flex-col gap-2">
                          <div className="flex justify-between items-baseline">
                            <span className="font-bold text-[15px]">{exp.title}</span>
                            <span className="text-[12px] italic text-[#6b6860]">{exp.company}</span>
                          </div>
                          <ul className="list-disc list-outside ml-4 space-y-1">
                            {exp.bullets.map((bullet, j) => (
                              <li key={j} className="text-[13px] leading-relaxed">{bullet}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section>
                    <h4 className="text-[11px] uppercase tracking-widest font-black border-b border-black/10 mb-4 pb-1">Key Proficiencies</h4>
                    <div className="flex flex-wrap gap-2">
                      {result.cv_json.skills.map((skill, i) => (
                        <span key={i} className="bg-[#1a1916] text-white px-2 py-1 text-[11px] font-medium">{skill}</span>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center opacity-40">
                <span className="material-symbols-outlined text-[64px]">auto_fix_high</span>
                <p className="font-serif text-xl italic max-w-[280px]">Tailor your narrative to see the generated intelligence here.</p>
              </div>
            )}

            <span className="material-symbols-outlined absolute -bottom-12 -right-12 text-[300px] opacity-[0.03] rotate-12 pointer-events-none">
              document_scanner
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
