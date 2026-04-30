'use client';

import Link from 'next/link';

export default function TrackerPage() {
  return (
    <div className="min-h-screen bg-[#fafaf8]">
      {/* Header */}
      <header className="bg-[#fafaf8] flex justify-between items-center w-full px-6 h-16 sticky top-0 z-50 border-b border-[#e8e6e0]">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="material-symbols-outlined cursor-pointer active:opacity-80 text-[#1a1916]">arrow_back</Link>
          <h1 className="font-serif text-xl font-black text-[#1a1916]">Nokri</h1>
        </div>
        <Link href="/profile" className="w-8 h-8 rounded-full overflow-hidden border border-[#e8e6e0]">
          <img alt="User" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCghX-FfAnqxOx2V21TsfOm53iUggv5irLo63D-X9qG32Ahhjmb6fEICUyhByLpWQcN6Z3XuDmg854clpMkADhYjaQ54Baz7B08iAfAdjAIbwuEh0zyLI4GUi_tTAx1QNx4tGsLelJMSDwDJPkRaJKe0As95CoMaKbqRWmkO6B0Zscc8ZMK5ez4HHwntuh5UjsUuocembHrHdmzTsnXQkq-S522G0xAQWPdrTRhRPRVtP79qFuJ_BUbuE4E6x8wcxgKwQ0TkQIp" />
        </Link>
      </header>

      <main className="max-w-[960px] mx-auto px-6 pt-8 pb-32">
        {/* Screen Header */}
        <div className="mb-10">
          <h2 className="font-serif text-[62px] leading-tight mb-2" style={{ fontFamily: 'Newsreader, serif', fontWeight: 400 }}>Application Tracker</h2>
          <p className="text-[13px] text-[#494740] max-w-xs">Monitoring 14 active job cycles across 4 stages of evaluation.</p>
        </div>

        {/* Status Categories */}
        <div className="space-y-12">
          {/* Offer */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-full bg-[#4ade80]"></span>
              <h3 className="text-[11px] tracking-[0.1em] uppercase text-[#494740]">Offer · 1</h3>
            </div>
            <div className="grid grid-cols-1 gap-1 bg-[#e8e6e0] border border-[#e8e6e0] overflow-hidden rounded">
              <div className="bg-white p-4 flex items-center justify-between group cursor-pointer hover:bg-[#fafaf8] transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#f1edec] flex items-center justify-center rounded">
                    <span className="material-symbols-outlined text-[#7a776f]">domain</span>
                  </div>
                  <div>
                    <h4 className="text-[15px] font-medium text-[#1c1b1b]">Senior Product Designer</h4>
                    <p className="text-[13px] text-[#494740]">Linear · Sep 12</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="px-2 py-0.5 bg-[#000] text-white text-[9px] tracking-[0.1em] rounded">A+ GRADE</span>
                  <span className="material-symbols-outlined text-[#494740] group-hover:translate-x-1 transition-transform">chevron_right</span>
                </div>
              </div>
            </div>
          </section>

          {/* Onsite */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-full bg-[#000]"></span>
              <h3 className="text-[11px] tracking-[0.1em] uppercase text-[#494740]">Onsite · 3</h3>
            </div>
            <div className="grid grid-cols-1 gap-1 bg-[#e8e6e0] border border-[#e8e6e0] overflow-hidden rounded">
              {[
                { title: 'Staff Engineer', company: 'Stripe', date: 'Sep 08', grade: 'A GRADE', bg: 'bg-tag-bg' },
                { title: 'Data Architect', company: 'Snowflake', date: 'Sep 05', grade: 'B+ GRADE', bg: 'bg-tag-bg' },
              ].map((job, i) => (
                <div key={job.title} className={`bg-white p-4 flex items-center justify-between cursor-pointer hover:bg-[#fafaf8] transition-colors ${i > 0 ? 'border-t border-[#e8e6e0]' : ''}`}>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#f1edec] flex items-center justify-center rounded">
                      <span className="material-symbols-outlined text-[#7a776f]">{i === 0 ? 'token' : 'database'}</span>
                    </div>
                    <div>
                      <h4 className="text-[15px] font-medium text-[#1c1b1b]">{job.title}</h4>
                      <p className="text-[13px] text-[#494740]">{job.company} · {job.date}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`px-2 py-0.5 ${job.bg} text-[#494648] text-[9px] tracking-[0.1em] rounded`}>{job.grade}</span>
                    <span className="material-symbols-outlined text-[#494740]">chevron_right</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Technical */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-full border border-[#7a776f]"></span>
              <h3 className="text-[11px] tracking-[0.1em] uppercase text-[#494740]">Technical · 4</h3>
            </div>
            <div className="bg-white border border-[#e8e6e0] overflow-hidden rounded">
              <div className="p-4 flex items-center justify-between cursor-pointer hover:bg-[#fafaf8] transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#f1edec] flex items-center justify-center rounded">
                    <span className="material-symbols-outlined text-[#7a776f]">bolt</span>
                  </div>
                  <div>
                    <h4 className="text-[15px] font-medium text-[#1c1b1b]">Frontend Lead</h4>
                    <p className="text-[13px] text-[#494740]">Vercel · Aug 28</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="px-2 py-0.5 bg-tag-bg text-[#494648] text-[9px] tracking-[0.1em] rounded">A- GRADE</span>
                  <span className="material-symbols-outlined text-[#494740]">chevron_right</span>
                </div>
              </div>
            </div>
          </section>

          {/* Screening */}
          <section>
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2 h-2 rounded-full bg-[#ebe7e6]"></span>
              <h3 className="text-[11px] tracking-[0.1em] uppercase text-[#494740]">Screening · 6</h3>
            </div>
            <div className="bg-white border border-[#e8e6e0] overflow-hidden rounded">
              <div className="p-4 flex items-center justify-between cursor-pointer hover:bg-[#fafaf8] transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#f1edec] flex items-center justify-center rounded">
                    <span className="material-symbols-outlined text-[#7a776f]">architecture</span>
                  </div>
                  <div>
                    <h4 className="text-[15px] font-medium text-[#1c1b1b]">UX Researcher</h4>
                    <p className="text-[13px] text-[#494740]">Figma · Aug 24</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="px-2 py-0.5 bg-tag-bg text-[#494648] text-[9px] tracking-[0.1em] rounded">B GRADE</span>
                  <span className="material-symbols-outlined text-[#494740]">chevron_right</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* FAB */}
      <button className="fixed right-6 bottom-24 w-14 h-14 bg-[#000] text-white rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-transform z-40">
        <span className="material-symbols-outlined" style={{ fontVariationSettings: "'wght' 600" }}>add</span>
      </button>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full bg-[#fafaf8] border-t border-[#e8e6e0] h-16 flex items-center justify-around px-2 z-50 md:hidden">
        <Link href="/dashboard" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">dashboard</span>
          <span className="text-[10px] uppercase tracking-[0.05em]">Dashboard</span>
        </Link>
        <Link href="/evaluation" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">analytics</span>
          <span className="text-[10px] uppercase tracking-[0.05em]">Evaluation</span>
        </Link>
        <Link href="/cv-lab" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">edit_note</span>
          <span className="text-[10px] uppercase tracking-[0.05em]">CV Lab</span>
        </Link>
        <Link href="/tracker" className="flex flex-col items-center gap-1 text-[#1a1916] font-bold">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>assignment</span>
          <span className="text-[10px] uppercase tracking-[0.05em]">Tracker</span>
        </Link>
      </nav>
    </div>
  );
}
