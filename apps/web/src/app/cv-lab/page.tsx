'use client';

import { useState } from 'react';
import { generateCV, type CVRequest, type CVResponse, type UserProfile } from '@/lib/api';

const DEMO_USER: UserProfile = {
  full_name: 'Alexander Vance',
  email: 'alex.vance@email.com',
  phone: '+1 (555) 123-4567',
  location: 'San Francisco, CA',
  linkedin: 'linkedin.com/in/alexvance',
  github: 'github.com/alexvance',
  website: 'alexvance.dev',
  summary: 'Product Designer & Strategist with 8+ years crafting AI-powered enterprise experiences.',
  skills: ['Systems Design', 'Figma', 'User Research', 'Prototyping', 'Design Tokens', 'Motion Design'],
  work_experience: [
    {
      company: 'TechFlow',
      title: 'Senior Product Designer',
      start_date: 'Jan 2021',
      end_date: 'Present',
      description: 'Lead designer for the core platform. Managed a team of 4 designers.'
    }
  ],
  education: [],
  projects: []
};

export default function CVLabPage() {
  const [jobDescription, setJobDescription] = useState('');
  const [template, setTemplate] = useState<'modern' | 'minimal' | 'classic'>('modern');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CVResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTailor = async () => {
    if (!jobDescription.trim()) {
      setError('Please enter a job description');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const request: CVRequest = {
        user_profile: DEMO_USER,
        job: {
          title: 'Senior Product Designer',
          company: 'Target Company',
          jd_text: jobDescription,
        },
        template,
      };

      const response = await generateCV(request);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate CV');
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = () => {
    if (!result?.pdf_base64) return;
    const byteCharacters = atob(result.pdf_base64);

    if (byteCharacters.trim().startsWith('<!DOCTYPE') || byteCharacters.trim().startsWith('<html')) {
      const blob = new Blob([byteCharacters], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
      return;
    }

    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CV_${DEMO_USER.full_name.replace(' ', '_')}.pdf`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#1a1a1a] font-sans flex flex-col">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md flex justify-between items-center w-full px-8 h-20 sticky top-0 z-50 border-b border-[#e2e2e2]">
        <div className="flex items-center gap-6">
          <a href="/dashboard" className="material-symbols-outlined cursor-pointer hover:bg-zinc-100 p-2 rounded-full transition-colors text-black no-underline">arrow_back</a>
          <span className="font-serif text-2xl font-black tracking-tight">Nokri</span>
        </div>
        <div className="h-10 w-10 rounded-full overflow-hidden border-2 border-white shadow-sm ring-1 ring-zinc-200">
          <img alt="User" src="https://lh3.googleusercontent.com/aida-public/AB6AXuD49fzm7fPtICq7YkbQc-gIMo5oudVyYwtRSJj-8ez5qnDdT0lR-z07PjXfq9VBi1zphQNQOE24hHYugiaEN1uJNXT8Ws_hwnPVmBjV7CVlDYtwM-lfTFutOh3NRtI49VORmE3xk_fzHckR4-Q1UghvfkVmOinlBB0ckV02Ww6B0EkPlGkiwNpk6WNM1tbWxzrNCCiW-KZWMg7eRbFBS8J7WJtNYqpnYdp_smz8I2lLFboQRbpBF4QFoK5vePiw5jKKeITCd4PF" />
        </div>
      </header>

      <main className="max-w-[1140px] mx-auto w-full px-8 py-12 flex flex-col gap-10">
        <section className="flex flex-col gap-2">
          <p className="text-[12px] tracking-[0.15em] uppercase font-bold text-zinc-400">Intelligence</p>
          <h1 className="font-serif text-5xl font-medium tracking-tight">CV Lab</h1>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Side: Configuration */}
          <div className="lg:col-span-4 flex flex-col gap-8">
            <div className="bg-white p-8 rounded-[1.5rem] border border-[#e2e2e2] shadow-sm flex flex-col gap-8">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-4">1. Select Aesthetic</h3>
                <div className="flex flex-col gap-2">
                  {(['modern', 'minimal', 'classic'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTemplate(t)}
                      className={`w-full py-4 px-6 text-xs font-bold uppercase tracking-widest transition-all rounded-xl border flex items-center justify-between group ${
                        template === t
                          ? 'bg-black border-black text-white shadow-lg'
                          : 'bg-zinc-50 border-zinc-100 text-zinc-500 hover:bg-white hover:border-zinc-200'
                      }`}
                    >
                      {t}
                      <span className={`material-symbols-outlined text-lg ${template === t ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'}`}>check_circle</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-4">2. Context Alignment</h3>
                <textarea
                  className="w-full bg-zinc-50 border border-zinc-100 p-5 text-sm leading-[1.6] focus:outline-none focus:bg-white focus:border-black focus:ring-4 focus:ring-zinc-100 transition-all resize-none h-[280px] rounded-[1rem] placeholder:text-zinc-300"
                  placeholder="Paste the target job description here..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
              </div>

              <button
                onClick={handleTailor}
                disabled={loading}
                className="w-full bg-black text-white py-5 rounded-full text-xs font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-zinc-800 active:scale-[0.98] transition-all disabled:opacity-30 shadow-xl"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                    Synthesizing...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>auto_fix</span>
                    Tailor Profile
                  </>
                )}
              </button>

              {error && (
                <div className="p-4 bg-red-50 text-red-600 text-xs font-medium rounded-xl border border-red-100 animate-in fade-in slide-in-from-top-2">
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* Right Side: Result / Preview */}
          <div className="lg:col-span-8">
            <div className="bg-white p-4 rounded-[2rem] border border-[#e2e2e2] shadow-sm min-h-[600px] relative flex flex-col items-center justify-center overflow-hidden">
              {!result && !loading && (
                <div className="text-center flex flex-col items-center gap-6 max-w-sm px-10">
                  <div className="w-20 h-20 bg-zinc-50 rounded-3xl flex items-center justify-center shadow-inner">
                    <span className="material-symbols-outlined text-[40px] text-zinc-200">description</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="text-lg font-bold">Waiting for input</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">Synthesize your professional history against any role to see the intelligence report here.</p>
                  </div>
                </div>
              )}

              {loading && (
                <div className="flex flex-col items-center gap-6 animate-pulse px-10">
                  <div className="w-16 h-16 border-4 border-zinc-100 border-t-black rounded-full animate-spin"></div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-500">Processing Neural Alignment</p>
                </div>
              )}

              {result && !loading && (
                <div className="w-full h-full flex flex-col animate-in fade-in duration-700">
                  <div className="p-6 border-b border-zinc-100 flex justify-between items-center w-full">
                    <div className="flex items-center gap-3">
                       <span className="text-[10px] font-bold uppercase tracking-widest bg-zinc-900 text-white px-3 py-1 rounded-full">Report Ready</span>
                       <span className="text-[10px] text-zinc-400 font-medium">Cost: ${result.token_usage.estimated_cost_usd.toFixed(4)}</span>
                    </div>
                    <button onClick={downloadPdf} className="group flex items-center gap-2 bg-zinc-100 hover:bg-black hover:text-white px-5 py-2.5 rounded-full transition-all">
                      <span className="text-xs font-bold uppercase tracking-widest">Download PDF</span>
                      <span className="material-symbols-outlined text-lg group-hover:translate-y-0.5 transition-transform">download</span>
                    </button>
                  </div>

                  <div className="p-10 flex-grow overflow-y-auto max-h-[700px] w-full max-w-[700px] mx-auto bg-white">
                    <div className="flex flex-col gap-8">
                       <header className="flex flex-col gap-2 border-b-2 border-black pb-8">
                          <h2 className="font-serif text-4xl font-bold tracking-tight">{result.cv_json.full_name}</h2>
                          <p className="text-sm text-zinc-500 leading-relaxed italic pr-12">{result.cv_json.summary}</p>
                       </header>

                       <section className="flex flex-col gap-6">
                          <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-300">Experience</h4>
                          <div className="flex flex-col gap-10">
                            {result.cv_json.work_experience.map((exp, i) => (
                              <div key={i} className="flex flex-col gap-3 relative pl-6 border-l-2 border-zinc-50 hover:border-zinc-200 transition-colors">
                                <div className="absolute left-[-2px] top-0 w-[2px] h-6 bg-black"></div>
                                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline gap-1">
                                  <span className="text-lg font-bold tracking-tight">{exp.title}</span>
                                  <span className="text-[11px] font-black tabular-nums text-zinc-400 uppercase tracking-widest">{exp.start_date} — {exp.end_date}</span>
                                </div>
                                <p className="text-xs font-bold text-zinc-900 uppercase tracking-widest">{exp.company}</p>
                                <ul className="flex flex-col gap-2.5 mt-2">
                                  {exp.bullets.map((b, j) => (
                                    <li key={j} className="text-[13px] text-zinc-600 leading-relaxed flex gap-3">
                                      <span className="text-black/20">•</span>
                                      {b}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                       </section>

                       <section className="flex flex-col gap-6 pt-4">
                          <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-300">Core Competencies</h4>
                          <div className="flex flex-wrap gap-2">
                            {result.cv_json.skills.map((s, i) => (
                              <span key={i} className="px-4 py-2 bg-zinc-50 text-zinc-600 text-[11px] font-bold rounded-lg border border-zinc-100 hover:border-zinc-300 hover:bg-white transition-all cursor-default">{s}</span>
                            ))}
                          </div>
                       </section>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Floating Navigation */}
      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-xl border border-zinc-200 shadow-2xl rounded-full h-16 flex items-center justify-around px-8 gap-10 z-50">
        <a href="/dashboard" className="flex flex-col items-center gap-1 text-zinc-400 hover:text-black transition-colors">
          <span className="material-symbols-outlined">dashboard</span>
        </a>
        <a href="/evaluation" className="flex flex-col items-center gap-1 text-zinc-400 hover:text-black transition-colors">
          <span className="material-symbols-outlined">analytics</span>
        </a>
        <a href="/cv-lab" className="flex flex-col items-center gap-1 text-black font-bold">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>edit_note</span>
        </a>
        <a href="/tracker" className="flex flex-col items-center gap-1 text-zinc-400 hover:text-black transition-colors">
          <span className="material-symbols-outlined">assignment</span>
        </a>
      </nav>
    </div>
  );
}
