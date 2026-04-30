'use client';

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#f9f9f9] text-[#1a1a1a] font-sans">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md flex justify-between items-center w-full px-8 h-20 sticky top-0 z-50 border-b border-[#e2e2e2]">
        <div className="flex items-center gap-6">
          <span className="material-symbols-outlined text-[#1a1a1a] cursor-pointer hover:bg-zinc-100 p-2 rounded-full transition-colors">menu</span>
          <span className="font-serif text-2xl font-black tracking-tight">Nokri</span>
        </div>
        <div className="h-10 w-10 rounded-full overflow-hidden border-2 border-white shadow-sm ring-1 ring-zinc-200 cursor-pointer active:scale-95 transition-transform">
          <img alt="User profile" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDszi03bA27w1Q7J1BUoqEyIUFHpsTwWD67995-zm4zwpNBqvo91m-9yJqZrtTVxh_s0l_MonyzPlhzp0zRFLQCzuw0d8Lo-yPvAjN9i53u27iQBCSw1xiIHIDoeXMzS1YuBitjPXWeIuDHHgKgb6jqZltYZdIC7s-m8JWuGaD5OWj4SjgIuJ2yjvf5ccbk1zCnzkIDO9gKKKi7uR_8Cii_39zZ_QMKIq6SDqnRAiDOH1x32xvbPTIV2sAyJHrcxvsPclGJGDjO" />
        </div>
      </header>

      <main className="max-w-[1024px] mx-auto px-8 py-12 flex flex-col gap-10">
        {/* Header Section */}
        <section className="flex flex-col gap-2">
          <p className="text-[12px] tracking-[0.15em] uppercase font-bold text-zinc-400">Overview</p>
          <h1 className="font-serif text-5xl font-medium tracking-tight">Dashboard</h1>
        </section>

        {/* Search Velocity Chart */}
        <section className="bg-white border border-[#e2e2e2] p-8 rounded-[1.5rem] shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] flex flex-col gap-8">
          <div className="flex justify-between items-start">
            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-semibold tracking-tight">Search Velocity</h3>
              <p className="text-sm text-zinc-500">Weekly application volume</p>
            </div>
            <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-full text-emerald-600 font-bold text-xs">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>trending_up</span>
              <span>+12% vs last month</span>
            </div>
          </div>
          <div className="h-40 flex items-end justify-between gap-4 pt-4">
            {[
              { label: 'W1', height: '40%' },
              { label: 'W2', height: '65%' },
              { label: 'W3', height: '55%' },
              { label: 'W4', height: '85%', active: true },
              { label: 'W5', height: '30%' },
              { label: 'W6', height: '70%' },
            ].map((week) => (
              <div key={week.label} className="flex-1 flex flex-col items-center gap-3">
                <div
                  className={`w-full rounded-t-lg transition-all duration-500 ${week.active ? 'bg-[#000]' : 'bg-zinc-100 hover:bg-zinc-200'}`}
                  style={{ height: week.height }}
                ></div>
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{week.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Pipeline Status Cards */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: 'Interviews', value: '5', icon: 'calendar_today', suffix: 'This month' },
            { label: 'Offers', value: '2', icon: 'workspace_premium', suffix: 'Pending' },
            { label: 'Active', value: '14', icon: 'near_me', suffix: 'Live apps' },
            { label: 'Leads', value: '32', icon: 'explore', suffix: 'Discovery' },
          ].map((card) => (
            <div key={card.label} className="bg-white p-6 rounded-[1rem] border border-[#e2e2e2] shadow-sm flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-zinc-400">{card.label}</span>
                <span className="material-symbols-outlined text-zinc-300 text-lg">{card.icon}</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black">{card.value}</span>
                <span className="text-[11px] text-zinc-500 font-medium">{card.suffix}</span>
              </div>
            </div>
          ))}
        </section>

        {/* Recent Evaluations */}
        <section className="flex flex-col gap-6">
          <div className="flex justify-between items-center px-2">
            <h2 className="text-xl font-bold tracking-tight">Recent Evaluations</h2>
            <a href="/cv-lab" className="text-zinc-500 text-[11px] font-bold uppercase tracking-widest border-b-2 border-zinc-100 hover:border-zinc-300 transition-all pb-0.5">View All</a>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {[
              { title: 'Senior UX Architect', company: 'Stripe', time: '2d ago', grade: 'A', status: 'High Growth' },
              { title: 'Product Lead', company: 'Linear', time: '4d ago', grade: 'B', status: 'Elite Tier' },
              { title: 'Frontend Engineer', company: 'Vercel', time: '1w ago', grade: 'A', status: 'Fast Track' },
              { title: 'Systems Designer', company: 'Adobe', time: '1w ago', grade: 'D', status: 'Low Match' },
            ].map((item) => (
              <a key={item.title} href="/evaluation" className="bg-white p-5 rounded-[1.25rem] border border-[#e2e2e2] flex items-center justify-between hover:shadow-md hover:border-zinc-300 transition-all cursor-pointer group">
                <div className="flex items-center gap-5">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-serif text-2xl font-black border-2 ${item.grade === 'D' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-zinc-50 text-zinc-900 border-zinc-100 group-hover:bg-zinc-900 group-hover:text-white transition-colors'}`}>
                    {item.grade}
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-base font-bold tracking-tight">{item.title}</span>
                    <div className="flex items-center gap-2">
                       <span className="text-xs text-zinc-500">{item.company} • {item.time}</span>
                       <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-widest ${item.grade === 'D' ? 'bg-red-50 text-red-500' : 'bg-zinc-100 text-zinc-500'}`}>{item.status}</span>
                    </div>
                  </div>
                </div>
                <span className="material-symbols-outlined text-zinc-300 group-hover:text-zinc-900 group-hover:translate-x-1 transition-all">chevron_right</span>
              </a>
            ))}
          </div>
        </section>
      </main>

      {/* Navigation - Bottom for Mobile, hidden for Desktop usually but keep for consistency */}
      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-xl border border-zinc-200 shadow-2xl rounded-full h-16 flex items-center justify-around px-8 gap-10 z-50">
        <a href="/dashboard" className="flex flex-col items-center gap-1 text-black font-bold">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>dashboard</span>
        </a>
        <a href="/evaluation" className="flex flex-col items-center gap-1 text-zinc-400 hover:text-black transition-colors">
          <span className="material-symbols-outlined">analytics</span>
        </a>
        <a href="/cv-lab" className="flex flex-col items-center gap-1 text-zinc-400 hover:text-black transition-colors">
          <span className="material-symbols-outlined">edit_note</span>
        </a>
        <a href="/tracker" className="flex flex-col items-center gap-1 text-zinc-400 hover:text-black transition-colors">
          <span className="material-symbols-outlined">assignment</span>
        </a>
      </nav>

      {/* FAB - Adjusted position for new nav */}
      <button className="fixed bottom-32 right-8 w-14 h-14 bg-black text-white rounded-full flex items-center justify-center shadow-lg active:scale-90 hover:scale-105 transition-all z-40">
        <span className="material-symbols-outlined">add</span>
      </button>
    </div>
  );
}
