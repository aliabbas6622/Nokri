'use client';

import { useState } from 'react';
import Link from 'next/link';
import { generateCV, type CVRequest, type CVResponse, type UserProfile } from '@/lib/api';

const DEMO_USER: UserProfile = {
  full_name: 'Alexander Vance',
  email: 'alex.vance@example.com',
  phone: '+1 (555) 0123',
  location: 'London, UK',
  linkedin: 'linkedin.com/in/alexvance',
  github: 'github.com/alexvance',
  summary: 'Senior Software Engineer with 8+ years of experience in full-stack development. Expert in React, Node.js, and Distributed Systems. Proven track record of scaling high-traffic applications and leading engineering teams.',
  skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'AWS', 'Docker', 'Kubernetes', 'GraphQL', 'System Design', 'Team Leadership'],
  work_experience: [
    {
      title: 'Senior Software Engineer',
      company: 'TechFlow Systems',
      location: 'London, UK',
      start_date: '2021-03',
      end_date: 'Present',
      bullets: [
        'Architected and led the migration from a monolithic architecture to microservices, improving system reliability by 40%.',
        'Implemented a new real-time analytics dashboard using GraphQL and WebSockets, handling 50k+ concurrent users.',
        'Mentored 5 junior and mid-level engineers, resulting in 2 internal promotions.'
      ]
    },
    {
      title: 'Full Stack Developer',
      company: 'Innovate Digital',
      location: 'Manchester, UK',
      start_date: '2018-06',
      end_date: '2021-02',
      bullets: [
        'Developed and maintained multiple client-facing React applications, increasing user engagement by 25%.',
        'Optimized database queries and implemented Redis caching, reducing API response times by 60%.',
        'Coordinated with UX designers to implement a new design system across all company products.'
      ]
    }
  ],
  education: [
    {
      degree: 'BSc Computer Science',
      school: 'University of Manchester',
      year: '2018'
    }
  ],
  projects: [
    {
      name: 'Nokri AI',
      description: 'An AI-powered job search and automation platform built with Next.js and Python.',
      link: 'github.com/alexvance/nokri'
    }
  ],
  certifications: ['AWS Certified Solutions Architect', 'Google Professional Cloud Developer'],
  languages: ['English (Native)', 'French (Conversational)']
};

export default function CVLabPage() {
  const [jobDescription, setJobDescription] = useState('');
  const [template, setTemplate] = useState<'modern' | 'minimal' | 'classic'>('modern');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CVResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTailor = async () => {
    if (!jobDescription) {
      setError('Please provide a job description to initiate alignment.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data: CVRequest = {
        user_profile: DEMO_USER,
        job: { jd_text: jobDescription },
        template,
      };
      const response = await generateCV(data);
      setResult(response);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during tailoring.');
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = () => {
    if (!result?.pdf_base64) return;
    const linkSource = `data:application/pdf;base64,${result.pdf_base64}`;
    const downloadLink = document.createElement('a');
    const fileName = 'Tailored_CV.pdf';
    downloadLink.href = linkSource;
    downloadLink.download = fileName;
    downloadLink.click();
  };

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      {/* Header */}
      <header className="bg-[#fafaf8] border-b border-[#e8e6e0] h-16 sticky top-0 z-50 px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="material-symbols-outlined text-[#1a1916] cursor-pointer">arrow_back</Link>
          <h1 className="font-serif text-xl font-black text-[#1a1916]">Nokri</h1>
        </div>
        <Link href="/profile" className="flex items-center gap-4">
          <div className="flex -space-x-2">
            <div className="w-8 h-8 rounded-full bg-[#e8e6e0] border-2 border-[#fafaf8] flex items-center justify-center text-[10px] font-bold">JD</div>
            <div className="w-8 h-8 rounded-full bg-[#000] border-2 border-[#fafaf8] flex items-center justify-center text-[10px] font-bold text-white">AV</div>
          </div>
        </Link>
      </header>

      <main className="max-w-[960px] mx-auto py-12 px-6">
        <header className="mb-12">
          <p className="text-[11px] tracking-[0.1em] uppercase text-[#494740] mb-2">CV Lab</p>
          <h2 className="font-serif text-[54px] leading-none mb-4" style={{ fontFamily: 'Newsreader, serif', fontWeight: 400 }}>Experience Tailoring</h2>
          <p className="text-[15px] text-[#65625a] max-w-lg leading-relaxed">Align your professional history with specific job requirements using neural semantic mapping.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-[380px_1fr] gap-12 items-start">
          {/* Controls */}
          <div className="space-y-12">
            <div className="p-6 bg-white border-b border-[#e8e6e0]">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-[15px] tracking-[0.05em] uppercase text-[#494740] mb-1 font-medium">Master CV</h3>
                  <p className="text-[13px] text-[#65625a]">Your core professional source of truth.</p>
                </div>
                <button className="text-primary hover:opacity-80 transition-opacity">
                  <span className="material-symbols-outlined">edit</span>
                </button>
              </div>
              <div className="aspect-[1/1.414] bg-[#f7f3f1] border border-[#e8e6e0] rounded-lg flex flex-col p-6 overflow-hidden relative group">
                <div className="space-y-4 opacity-40">
                  <div className="h-4 bg-[#494740] w-1/3 rounded"></div>
                  <div className="h-2 bg-[#494740] w-full rounded"></div>
                  <div className="h-2 bg-[#494740] w-full rounded"></div>
                  <div className="h-2 bg-[#494740] w-2/3 rounded"></div>
                  <div className="mt-8 space-y-2">
                    <div className="h-3 bg-[#494740] w-1/4 rounded"></div>
                    <div className="h-2 bg-[#494740] w-full rounded"></div>
                  </div>
                </div>
                <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="bg-primary text-white px-4 py-2 text-[11px] tracking-[0.1em] rounded">PREVIEW MASTER</button>
                </div>
              </div>
            </div>

            {/* Tailor Interface */}
            <div className="p-6 bg-[#fffdfc]">
              <h3 className="text-[15px] tracking-[0.05em] uppercase text-[#494740] mb-4 font-medium">Tailor New Version</h3>
              <div className="space-y-4">
                <div className="group">
                  <label className="text-[11px] tracking-[0.1em] mb-2 block text-[#494740]">Job Description</label>
                  <textarea
                    className="w-full bg-[#fafaf8] border border-[#e8e6e0] p-4 text-[13px] leading-[1.6] focus:ring-0 focus:border-[#000] resize-none placeholder:text-[#cbc6bd]"
                    placeholder="Paste the job description here to initiate AI alignment..."
                    rows={6}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  />
                </div>

                <div className="flex gap-3">
                  {(['modern', 'minimal', 'classic'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTemplate(t)}
                      className={`flex-1 py-3 text-[11px] tracking-[0.1em] uppercase transition-colors ${
                        template === t
                          ? 'bg-[#000] text-white'
                          : 'bg-[#f0ede6] text-[#494740] hover:bg-[#e6e2dc]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleTailor}
                  disabled={loading}
                  className="w-full bg-[#000] text-white py-4 text-[11px] tracking-[0.1em] flex items-center justify-center gap-2 hover:bg-[#383838] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <span className="animate-spin material-symbols-outlined">progress_activity</span>
                      TAILORING...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[18px]">auto_fix</span>
                      TAILOR CV
                    </>
                  )}
                </button>
              </div>

              {error && (
                <div className="mt-4 p-4 bg-[#ffdad6] text-[#93000a] text-[13px] rounded">
                  {error}
                </div>
              )}
            </div>

            {/* Result Preview */}
            {result && (
              <div className="p-6 bg-white">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[15px] tracking-[0.05em] uppercase text-[#494740] font-medium">Active Preview</h3>
                  <div className="flex gap-2">
                    <button onClick={downloadPdf} className="p-2 border border-[#e8e6e0] hover:bg-[#fafaf8]">
                      <span className="material-symbols-outlined text-[20px]">download</span>
                    </button>
                    <button className="p-2 border border-[#e8e6e0] hover:bg-[#fafaf8]">
                      <span className="material-symbols-outlined text-[20px]">edit</span>
                    </button>
                  </div>
                </div>

                <div className="bg-white shadow-xl border border-[#e8e6e0] p-8 min-h-[400px]">
                  <header className="border-b-2 border-[#000] pb-4 mb-6">
                    <h2 className="font-serif text-2xl font-bold">{result.cv_json.full_name}</h2>
                    <p className="text-[11px] tracking-[0.1em] text-[#65625a] uppercase">{result.cv_json.summary.slice(0, 50)}...</p>
                  </header>

                  <div className="space-y-6">
                    <section>
                      <h4 className="text-[11px] tracking-[0.1em] border-b border-[#e8e6e0] mb-2 uppercase">Experience</h4>
                      <div className="space-y-4">
                        {result.cv_json.work_experience.map((exp: any, i: number) => (
                          <div key={i}>
                            <div className="flex justify-between text-[15px] font-medium">
                              <span>{exp.title} @ {exp.company}</span>
                              <span className="text-[#65625a]">{exp.start_date} — {exp.end_date}</span>
                            </div>
                            <ul className="mt-2 space-y-1">
                              {exp.bullets.map((bullet: string, j: number) => (
                                <li key={j} className="text-[12px] leading-relaxed text-[#65625a]">• {bullet}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section>
                      <h4 className="text-[11px] tracking-[0.1em] border-b border-[#e8e6e0] mb-2 uppercase">Skills</h4>
                      <div className="flex flex-wrap gap-2">
                        {result.cv_json.skills.map((skill: string, i: number) => (
                          <span key={i} className="px-2 py-1 bg-[#ebe7e6] text-[10px] font-medium">{skill}</span>
                        ))}
                      </div>
                    </section>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-[#f7f3f1] rounded text-[13px]">
                  <p className="text-[#65625a]">
                    <strong>Token Usage:</strong> {result.token_usage.total_tokens} tokens (${result.token_usage.estimated_cost_usd.toFixed(4)})
                  </p>
                </div>

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={downloadPdf}
                    className="flex-1 bg-[#000] text-white py-3 text-[11px] tracking-[0.1em] text-center hover:opacity-90"
                  >
                    DOWNLOAD PDF
                  </button>
                  <button className="flex-1 border border-[#000] text-[#000] py-3 text-[11px] tracking-[0.1em] text-center hover:bg-[#fafaf8]">
                    EDIT TEXT
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#fafaf8] border-t border-[#e8e6e0]">
        <div className="max-w-[960px] mx-auto py-12 px-6 flex flex-col gap-6 items-center">
          <div className="flex gap-6">
            <a className="text-[10px] uppercase tracking-tighter text-zinc-400 hover:text-[#1a1916]" href="#">Privacy</a>
            <a className="text-[10px] uppercase tracking-tighter text-zinc-400 hover:text-[#1a1916]" href="#">Terms</a>
            <a className="text-[10px] uppercase tracking-tighter text-zinc-400 hover:text-[#1a1916]" href="#">Support</a>
          </div>
          <p className="text-[10px] uppercase tracking-tighter text-zinc-400">© 2026 Nokri. AI Career Intelligence.</p>
        </div>
      </footer>

      {/* Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#fafaf8] border-t border-[#e8e6e0] h-20 px-6 flex items-center justify-between z-50">
        <Link href="/dashboard" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">dashboard</span>
          <span className="text-[10px] uppercase tracking-widest font-semibold">Dashboard</span>
        </Link>
        <Link href="/evaluation" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">analytics</span>
          <span className="text-[10px] uppercase tracking-widest font-semibold">Eval</span>
        </Link>
        <Link href="/cv-lab" className="flex flex-col items-center gap-1 text-[#1a1916] font-bold">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>edit_note</span>
          <span className="text-[10px] uppercase tracking-widest">Lab</span>
          <div className="w-1 h-1 rounded-full bg-[#000] mt-0.5"></div>
        </Link>
        <Link href="/tracker" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">assignment</span>
          <span className="text-[10px] uppercase tracking-widest font-semibold">Track</span>
        </Link>
      </nav>
    </div>
  );
}
