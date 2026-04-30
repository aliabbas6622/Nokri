'use client';

import React, { useState } from 'react';
import { RedFlagReport, getRedFlagStatus, getActiveFlags } from '@/lib/ai/redflags';

interface RedFlagBadgeProps {
  report: RedFlagReport | null;
}

export function RedFlagBadge({ report }: RedFlagBadgeProps) {
  const [showPopover, setShowPopover] = useState(false);

  const status = getRedFlagStatus(report);
  if (status === 'none' || !report) return null;

  const activeFlags = getActiveFlags(report);
  const isDanger = status === 'danger';

  return (
    <div className="relative inline-block">
      <button
        onMouseEnter={() => setShowPopover(true)}
        onMouseLeave={() => setShowPopover(false)}
        onClick={() => setShowPopover(!showPopover)}
        className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase transition-colors ${
          isDanger ? 'bg-[#ffdad6] text-[#ba1a1a]' : 'bg-[#fff4d6] text-[#856404]'
        }`}
      >
        <span className="material-symbols-outlined text-[14px]">
          {isDanger ? 'report' : 'warning'}
        </span>
        {report.flags_count} {report.flags_count === 1 ? 'FLAG' : 'FLAGS'}
      </button>

      {showPopover && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-white border border-[#e8e6e0] shadow-xl z-[100] p-4 rounded-lg animate-in fade-in zoom-in duration-200">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-[11px] font-bold tracking-widest uppercase text-[#494740]">Red Flag Report</h4>
            <span className="text-[10px] font-mono bg-[#f7f3f1] px-1.5 py-0.5 rounded">RISK: {report.overall_risk_score}/100</span>
          </div>

          <div className="space-y-4 max-h-60 overflow-y-auto">
            {activeFlags.map((flag) => (
              <div key={flag.key} className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#ba1a1a]"></div>
                  <span className="text-[13px] font-medium text-[#1c1b1b]">{flag.label}</span>
                </div>
                {flag.evidence && (
                  <p className="text-[12px] text-[#65625a] leading-relaxed pl-3 italic border-l border-[#e8e6e0]">
                    "{flag.evidence}"
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="mt-3 pt-3 border-t border-[#e8e6e0]">
            <p className="text-[10px] text-[#9a978f] uppercase tracking-tighter">AI-Generated Analysis. Verify manually.</p>
          </div>

          <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-white"></div>
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-[9px] border-transparent border-t-[#e8e6e0] -z-10"></div>
        </div>
      )}
    </div>
  );
}
