'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { generateCV } from '@/lib/api';

export default function CVLabPage() {
  const [loading, setLoading] = useState(false);
  const [jobs, setJobs] = useState<any[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [userEmail] = useState('ali.abbas@example.com'); // In a real app, this would be from Auth
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [template, setTemplate] = useState<'modern' | 'minimal' | 'classic'>('modern');

  useEffect(() => {
    async function fetchJobs() {
      const { data } = await supabase.from('job_listings').select('*').limit(20);
      if (data) setJobs(data);
    }
    fetchJobs();
  }, []);

  const handleTailor = async () => {
    if (!selectedJobId) {
      setError('Please select a job first');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await generateCV(userEmail, selectedJobId);
      setResult(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to generate CV');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      <header className="bg-[#fafaf8] flex justify-between items-center w-full px-6 h-16 sticky top-0 z-50 border-b border-[#e8e6e0]">
        <div className="flex items-center gap-4">
          <span className="material-symbols-outlined cursor-pointer active:opacity-80">menu</span>
          <h1 className="font-serif text-xl font-black text-[#1a1916]">Nokri</h1>
        </div>
        <div className="w-8 h-8 rounded-full overflow-hidden border border-[#e8e6e0]">
           <img alt="User" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAIlA53-0l5qo9fz8zXJKHHujJt0l2H8c-Tfo_-WL0ecrUqgFj-L61bsEvDQfsUyJ_eAwI7LLaenp2Bd_zeJFCSFWt4aIwGdReJhxKwQNcDBBjAdGUvWbtQKWBDwJhBxjg1qP4sQRTJpa5ST8_4nBnwvVxmumeQc-8y96xlFjAEpLScj5VyuQ-EqZxi_CI31_s1EF8NPFGwjWnHaTejWwFeIxcPj_21VLgmzNsBC7TLPsYR5Btt7L4bQkV7_FJA8kqJ-NpWzZgF" />
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-[400px_1fr] min-h-[calc(100vh-64px)]">
        {/* Left Panel: Job Selection & Controls */}
        <div className="border-r border-[#e8e6e0] bg-[#fffdfc] p-8 space-y-8">
          <div>
            <h2 className="font-serif text-3xl mb-2">CV Lab</h2>
            <p className="text-[13px] text-[#494740]">Tailor your professional identity for specific opportunities.</p>
          </div>

          <div className="space-y-4">
            <label className="text-[11px] tracking-[0.1em] uppercase font-bold text-[#494740]">Select Target Job</label>
            <select
              className="w-full border p-3 text-sm bg-white"
              value={selectedJobId || ''}
              onChange={(e) => setSelectedJobId(Number(e.target.value))}
            >
              <option value="">Select a job from Discovery...</option>
              {jobs.map(job => (
                <option key={job.id} value={job.id}>{job.title} @ {job.company}</option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            <label className="text-[11px] tracking-[0.1em] uppercase font-bold text-[#494740]">Template</label>
            <div className="flex gap-2">
              {['modern', 'minimal', 'classic'].map(t => (
                <button
                  key={t}
                  onClick={() => setTemplate(t as any)}
                  className={`flex-1 py-2 text-[10px] tracking-widest uppercase border ${template === t ? 'bg-black text-white' : 'bg-white text-black'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleTailor}
            disabled={loading || !selectedJobId}
            className="w-full bg-black text-white py-4 text-[11px] tracking-widest uppercase disabled:opacity-50"
          >
            {loading ? 'TAILORING...' : 'GENERATE TAILORED CV'}
          </button>

          {error && <div className="text-red-500 text-sm">{error}</div>}
        </div>

        {/* Right Panel: Preview */}
        <div className="bg-[#f7f3f1] p-12 overflow-y-auto">
          {result ? (
            <div className="bg-white shadow-2xl p-12 max-w-[800px] mx-auto min-h-[1000px]">
              <h1 className="text-4xl font-serif mb-2">{result.cv_json.full_name}</h1>
              <div className="text-sm text-gray-600 mb-8 border-b pb-4">{result.cv_json.summary}</div>

              <div className="space-y-8">
                <section>
                  <h3 className="text-xs font-bold uppercase tracking-widest border-b mb-4">Experience</h3>
                  {result.cv_json.work_experience.map((exp: any, i: number) => (
                    <div key={i} className="mb-6">
                      <div className="flex justify-between font-bold">
                        <span>{exp.title}</span>
                        <span>{exp.start_date} - {exp.end_date}</span>
                      </div>
                      <div className="italic text-sm mb-2">{exp.company}</div>
                      <ul className="list-disc pl-5 text-sm space-y-1">
                        {exp.bullets.map((b: string, j: number) => <li key={j}>{b}</li>)}
                      </ul>
                    </div>
                  ))}
                </section>

                <section>
                  <h3 className="text-xs font-bold uppercase tracking-widest border-b mb-4">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.cv_json.skills.map((s: string, i: number) => (
                      <span key={i} className="bg-gray-100 px-2 py-1 text-xs">{s}</span>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400 font-serif italic">
              Select a job and click generate to see your tailored CV.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
