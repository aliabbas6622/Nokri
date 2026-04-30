'use client';

export default function TrackerPage() {
  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#1a1a1a] font-sans flex flex-col">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md flex justify-between items-center w-full px-8 h-20 sticky top-0 z-50 border-b border-[#e2e2e2]">
        <div className="flex items-center gap-6">
          <a href="/dashboard" className="material-symbols-outlined cursor-pointer hover:bg-zinc-100 p-2 rounded-full transition-colors text-black no-underline">arrow_back</a>
          <span className="font-serif text-2xl font-black tracking-tight">Nokri</span>
        </div>
        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm ring-1 ring-zinc-200">
          <img alt="User" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCghX-FfAnqxOx2V21TsfOm53iUggv5irLo63D-X9qG32Ahhjmb6fEICUyhByLpWQcN6Z3XuDmg854clpMkADhYjaQ54Baz7B08iAfAdjAIbwuEh0zyLI4GUi_tTAx1QNx4tGsLelJMSDwDJPkRaJKe0As95CoMaKbqRWmkO6B0Zscc8ZMK5ez4HHwntuh5UjsUuocembHrHdmzTsnXQkq-S522G0xAQWPdrTRhRPRVtP79qFuJ_BUbuE4E6x8wcxgKwQ0TkQIp" />
        </div>
      </header>

      <main className="max-w-[1024px] mx-auto w-full px-8 py-12 flex flex-col gap-12">
        {/* Screen Header */}
        <div className="flex flex-col gap-3">
          <p className="text-[12px] tracking-[0.15em] uppercase font-bold text-zinc-400">Management</p>
          <h2 className="font-serif text-5xl font-medium tracking-tight">Application Tracker</h2>
          <p className="text-[15px] text-zinc-500 max-w-md leading-relaxed">Monitoring 14 active job cycles across 4 stages of evaluation and engagement.</p>
        </div>

        {/* Status Categories */}
        <div className="grid grid-cols-1 gap-12">
          {/* Offer */}
          <section className="flex flex-col gap-6">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]"></span>
                <h3 className="text-[11px] font-black tracking-[0.2em] uppercase text-zinc-400">Offer · 1</h3>
              </div>
            </div>
            <div className="bg-white rounded-[1.5rem] border border-[#e2e2e2] shadow-sm overflow-hidden divide-y divide-zinc-50">
              <div className="p-6 flex items-center justify-between group cursor-pointer hover:bg-zinc-50 transition-all">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 bg-zinc-100 flex items-center justify-center rounded-2xl group-hover:bg-zinc-900 group-hover:text-white transition-colors shadow-inner">
                    <span className="material-symbols-outlined text-xl">domain</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h4 className="text-base font-bold tracking-tight">Senior Product Designer</h4>
                    <div className="flex items-center gap-2">
                       <span className="text-sm text-zinc-500">Linear</span>
                       <span className="text-zinc-200 text-[10px]">•</span>
                       <span className="text-xs text-zinc-400 uppercase font-black tabular-nums">Sep 12</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <span className="hidden sm:inline-block px-3 py-1 bg-black text-white text-[9px] font-black tracking-[0.2em] rounded-full uppercase">A+ Grade</span>
                  <span className="material-symbols-outlined text-zinc-300 group-hover:text-black group-hover:translate-x-1 transition-all">chevron_right</span>
                </div>
              </div>
            </div>
          </section>

          {/* Onsite */}
          <section className="flex flex-col gap-6">
            <div className="flex items-center gap-3 px-2">
              <span className="w-3 h-3 rounded-full bg-black"></span>
              <h3 className="text-[11px] font-black tracking-[0.2em] uppercase text-zinc-400">Onsite · 3</h3>
            </div>
            <div className="bg-white rounded-[1.5rem] border border-[#e2e2e2] shadow-sm overflow-hidden divide-y divide-zinc-50">
              {[
                { title: 'Staff Engineer', company: 'Stripe', date: 'Sep 08', grade: 'A Grade', icon: 'token' },
                { title: 'Data Architect', company: 'Snowflake', date: 'Sep 05', grade: 'B+ Grade', icon: 'database' },
              ].map((job) => (
                <div key={job.title} className="p-6 flex items-center justify-between group cursor-pointer hover:bg-zinc-50 transition-all">
                  <div className="flex items-center gap-6">
                    <div className="w-14 h-14 bg-zinc-100 flex items-center justify-center rounded-2xl group-hover:bg-zinc-900 group-hover:text-white transition-colors shadow-inner">
                      <span className="material-symbols-outlined text-xl">{job.icon}</span>
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <h4 className="text-base font-bold tracking-tight">{job.title}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-zinc-500">{job.company}</span>
                        <span className="text-zinc-200 text-[10px]">•</span>
                        <span className="text-xs text-zinc-400 uppercase font-black tabular-nums">{job.date}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="hidden sm:inline-block px-3 py-1 bg-zinc-100 text-zinc-500 text-[9px] font-black tracking-[0.2em] rounded-full uppercase border border-zinc-200">{job.grade}</span>
                    <span className="material-symbols-outlined text-zinc-300 group-hover:text-black group-hover:translate-x-1 transition-all">chevron_right</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Technical */}
          <section className="flex flex-col gap-6">
            <div className="flex items-center gap-3 px-2">
              <span className="w-3 h-3 rounded-full border-2 border-zinc-300 bg-white"></span>
              <h3 className="text-[11px] font-black tracking-[0.2em] uppercase text-zinc-400">Technical · 4</h3>
            </div>
            <div className="bg-white rounded-[1.5rem] border border-[#e2e2e2] shadow-sm overflow-hidden divide-y divide-zinc-50">
              <div className="p-6 flex items-center justify-between group cursor-pointer hover:bg-zinc-50 transition-all">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 bg-zinc-100 flex items-center justify-center rounded-2xl group-hover:bg-zinc-900 group-hover:text-white transition-colors shadow-inner">
                    <span className="material-symbols-outlined text-xl">bolt</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <h4 className="text-base font-bold tracking-tight">Frontend Lead</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-zinc-500">Vercel</span>
                      <span className="text-zinc-200 text-[10px]">•</span>
                      <span className="text-xs text-zinc-400 uppercase font-black tabular-nums">Aug 28</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <span className="hidden sm:inline-block px-3 py-1 bg-zinc-100 text-zinc-500 text-[9px] font-black tracking-[0.2em] rounded-full uppercase border border-zinc-200">A- Grade</span>
                  <span className="material-symbols-outlined text-zinc-300 group-hover:text-black group-hover:translate-x-1 transition-all">chevron_right</span>
                </div>
              </div>
            </div>
          </section>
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
        <a href="/cv-lab" className="flex flex-col items-center gap-1 text-zinc-400 hover:text-black transition-colors">
          <span className="material-symbols-outlined">edit_note</span>
        </a>
        <a href="/tracker" className="flex flex-col items-center gap-1 text-black font-bold">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>assignment</span>
        </a>
      </nav>

      {/* FAB */}
      <button className="fixed bottom-32 right-8 w-14 h-14 bg-black text-white rounded-full flex items-center justify-center shadow-lg active:scale-90 hover:scale-105 transition-all z-40">
        <span className="material-symbols-outlined">add</span>
      </button>
    </div>
  );
}
