'use client';

import { useState } from 'react';

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    full_name: 'Alexander Vance',
    email: 'alex.vance@example.com',
    phone: '+1 (555) 0123',
    location: 'London, UK',
    linkedin: 'linkedin.com/in/alexvance',
    github: 'github.com/alexvance',
    website: 'alexvance.dev',
    summary: 'Senior Software Engineer with 8+ years of experience in full-stack development. Expert in React, Node.js, and Distributed Systems.',
    skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'AWS', 'Docker', 'Kubernetes'],
  });

  const handleSave = () => {
    setIsEditing(false);
    // Future: Call server action to save to DB
  };

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      {/* Header */}
      <header className="bg-[#fafaf8] text-[#1a1916] flex justify-between items-center w-full px-6 h-16 sticky top-0 z-50 border-b border-[#e8e6e0]">
        <div className="flex items-center gap-4">
          <a href="/dashboard" className="material-symbols-outlined text-[#1a1916] cursor-pointer">arrow_back</a>
          <span className="font-serif text-xl font-black text-[#1a1916]">Nokri</span>
        </div>
        <div className="flex gap-3">
          {isEditing ? (
            <button
              onClick={handleSave}
              className="bg-[#000] text-white px-4 py-2 text-[11px] tracking-[0.1em] uppercase rounded hover:bg-[#333] transition-colors"
            >
              Save Profile
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="border border-[#000] text-[#000] px-4 py-2 text-[11px] tracking-[0.1em] uppercase rounded hover:bg-[#f0ede6] transition-colors"
            >
              Edit Profile
            </button>
          )}
        </div>
      </header>

      <main className="max-w-[800px] mx-auto px-6 py-12 flex flex-col gap-12">
        {/* Profile Header */}
        <section className="flex flex-col md:flex-row gap-8 items-center md:items-start">
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-sm flex-shrink-0">
            <img alt="Profile" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDszi03bA27w1Q7J1BUoqEyIUFHpsTwWD67995-zm4zwpNBqvo91m-9yJqZrtTVxh_s0l_MonyzPlhzp0zRFLQCzuw0d8Lo-yPvAjN9i53u27iQBCSw1xiIHIDoeXMzS1YuBitjPXWeIuDHHgKgb6jqZltYZdIC7s-m8JWuGaD5OWj4SjgIuJ2yjvf5ccbk1zCnzkIDO9gKKKi7uR_8Cii_39zZ_QMKIq6SDqnRAiDOH1x32xvbPTIV2sAyJHrcxvsPclGJGDjO" />
          </div>
          <div className="flex flex-col gap-2 text-center md:text-left">
            {isEditing ? (
              <input
                className="font-serif text-4xl bg-transparent border-b border-[#cbc6bd] focus:border-[#000] outline-none"
                value={profile.full_name}
                onChange={(e) => setProfile({...profile, full_name: e.target.value})}
              />
            ) : (
              <h1 className="font-serif text-4xl leading-tight" style={{ fontFamily: 'Newsreader, serif', fontWeight: 400 }}>{profile.full_name}</h1>
            )}
            <p className="text-[15px] text-[#65625a]">{profile.location} • {profile.email}</p>
            <div className="flex gap-4 justify-center md:justify-start mt-2">
              <a href="#" className="text-[#9a978f] hover:text-[#000] transition-colors"><span className="material-symbols-outlined text-[20px]">public</span></a>
              <a href="#" className="text-[#9a978f] hover:text-[#000] transition-colors"><span className="material-symbols-outlined text-[20px]">link</span></a>
            </div>
          </div>
        </section>

        {/* Summary */}
        <section className="space-y-4">
          <h3 className="text-[11px] tracking-[0.1em] uppercase text-[#494740] font-bold border-b border-[#e8e6e0] pb-2">Professional Summary</h3>
          {isEditing ? (
            <textarea
              className="w-full bg-white border border-[#e8e6e0] p-4 text-[14px] leading-relaxed focus:border-[#000] outline-none min-h-[120px]"
              value={profile.summary}
              onChange={(e) => setProfile({...profile, summary: e.target.value})}
            />
          ) : (
            <p className="text-[15px] leading-relaxed text-[#494740]">{profile.summary}</p>
          )}
        </section>

        {/* Skills */}
        <section className="space-y-4">
          <h3 className="text-[11px] tracking-[0.1em] uppercase text-[#494740] font-bold border-b border-[#e8e6e0] pb-2">Core Skills</h3>
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((skill, i) => (
              <span key={i} className="px-3 py-1 bg-white border border-[#e8e6e0] text-[12px] text-[#494740] rounded-full">
                {skill}
              </span>
            ))}
            {isEditing && (
              <button className="px-3 py-1 border border-dashed border-[#cbc6bd] text-[12px] text-[#9a978f] rounded-full hover:border-[#000] hover:text-[#000] transition-colors">
                + Add Skill
              </button>
            )}
          </div>
        </section>

        {/* Experience Preview */}
        <section className="space-y-4">
          <div className="flex justify-between items-center border-b border-[#e8e6e0] pb-2">
            <h3 className="text-[11px] tracking-[0.1em] uppercase text-[#494740] font-bold">Experience</h3>
            <a href="/cv-lab" className="text-[10px] text-[#9a978f] hover:underline uppercase tracking-wider">Manage in CV Lab</a>
          </div>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="w-10 h-10 bg-[#f1edec] rounded flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-[#7a776f]">domain</span>
              </div>
              <div>
                <h4 className="text-[15px] font-medium text-[#1c1b1b]">Senior Software Engineer</h4>
                <p className="text-[13px] text-[#65625a]">TechFlow Systems • 2021 — Present</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-10 h-10 bg-[#f1edec] rounded flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-[#7a776f]">domain</span>
              </div>
              <div>
                <h4 className="text-[15px] font-medium text-[#1c1b1b]">Full Stack Developer</h4>
                <p className="text-[13px] text-[#65625a]">Innovate Digital • 2018 — 2021</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 w-full bg-[#fafaf8] flex justify-around items-center h-16 z-50 border-t border-[#e8e6e0] md:hidden">
        <a href="/dashboard" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">dashboard</span>
          <span className="text-[10px] uppercase tracking-widest font-semibold">Dash</span>
        </a>
        <a href="/tracker" className="flex flex-col items-center gap-1 text-zinc-500">
          <span className="material-symbols-outlined">assignment</span>
          <span className="text-[10px] uppercase tracking-widest font-semibold">Track</span>
        </a>
        <a href="/profile" className="flex flex-col items-center gap-1 text-[#1a1916] font-bold">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>person</span>
          <span className="text-[10px] uppercase tracking-widest font-semibold">Profile</span>
        </a>
      </nav>
    </div>
  );
}
