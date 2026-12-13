'use client';

import React, { useState } from 'react';
import { Copy, Check, ArrowUpRight, Sparkles } from 'lucide-react';

interface DocExampleCard {
  id: string;
  group: 'Core' | 'Control Flow' | 'Functions & Lists' | 'StdLib';
  badge: string;
  title: string;
  summary: string;
  code: string;
  outputPreview: string;
}

const DOC_CARDS: DocExampleCard[] = [
  {
    id: 'program-bounds',
    group: 'Core',
    badge: 'matchShuru / matchShesh',
    title: 'প্রোগ্রামের শুরু ও সমাপ্তি',
    summary: 'প্রতিটি CricketLang প্রোগ্রাম matchShuru দিয়ে শুরু হয়ে matchShesh দিয়ে শেষ হয়।',
    code: `matchShuru\n  scoreboard "প্লে বল! CricketLang-এ স্বাগতম!";\nmatchShesh`,
    outputPreview: 'প্লে বল! CricketLang-এ স্বাগতম!',
  },
  {
    id: 'variables',
    group: 'Core',
    badge: 'player / += / -=',
    title: 'ভ্যারিয়েবল ও কম্পাউন্ড অ্যাসাইনমেন্ট',
    summary: 'নতুন মান রাখতে player এবং মান আপডেট করতে =, += বা -= ব্যবহার করুন।',
    code: `matchShuru\n  player runs = 120;\n  runs += 6;\n  scoreboard runs;\nmatchShesh`,
    outputPreview: '126',
  },
  {
    id: 'booleans',
    group: 'Core',
    badge: 'six / wicket / noball',
    title: 'বুলিয়ান ও নাল ভ্যালু',
    summary: 'সত্য বোঝাতে six, মিথ্যা বোঝাতে wicket এবং খালি/নাল বোঝাতে noball।',
    code: `matchShuru\n  player batting = six;\n  player dismissed = wicket;\n  scoreboard batting;\n  scoreboard dismissed;\nmatchShesh`,
    outputPreview: 'true | false',
  },
  {
    id: 'if-else',
    group: 'Control Flow',
    badge: 'review / otherwise',
    title: 'শর্তসাপেক্ষ শাখা (If-Else)',
    summary: 'যৌক্তিক শর্ত যাচাইয়ে review এবং বিকল্প ব্লকের জন্য otherwise ব্যবহার হয়।',
    code: `matchShuru\n  player runs = 120;\n  review (runs >= 100 and runs % 2 == 0) {\n    scoreboard "সেঞ্চুরি! দারুণ ইনিংস!";\n  } otherwise {\n    scoreboard "আরও রান দরকার!";\n  }\nmatchShesh`,
    outputPreview: 'সেঞ্চুরি! দারুণ ইনিংস!',
  },
  {
    id: 'while-loop',
    group: 'Control Flow',
    badge: 'over / out / dot',
    title: 'লুপ ও কন্ট্রোল ফ্লো',
    summary: 'বারবার করার জন্য over, থামাতে out এবং ধাপ স্কিপ করতে dot।',
    code: `matchShuru\n  player ball = 1;\n  over (ball <= 6) {\n    review (ball == 4) { out; }\n    scoreboard ball;\n    ball += 1;\n  }\nmatchShesh`,
    outputPreview: '1 | 2 | 3',
  },
  {
    id: 'functions',
    group: 'Functions & Lists',
    badge: 'strategy / deliver',
    title: 'ফাংশন ও রিটার্ন স্টেটমেন্ট',
    summary: 'কাজ আলাদা করতে strategy এবং ফলাফল ফেরত দিতে deliver।',
    code: `matchShuru\n  strategy totalRuns(overs, rpo) {\n    deliver overs * rpo;\n  }\n  scoreboard totalRuns(20, 8);\nmatchShesh`,
    outputPreview: '160',
  },
  {
    id: 'arrays',
    group: 'Functions & Lists',
    badge: 'List [ ... ]',
    title: 'লিস্ট / অ্যারে ইনডেক্সিং',
    summary: 'একাধিক মান একসাথে রাখতে স্কয়ার ব্র্যাকেট [ ] এবং ইনডেক্স দিয়ে অ্যাক্সেস।',
    code: `matchShuru\n  player squad = ["তামিম", "সাকিব", "মুশফিক"];\n  scoreboard squad[0];\n  scoreboard squad[2];\nmatchShesh`,
    outputPreview: 'তামিম | মুশফিক',
  },
  {
    id: 'stdlib',
    group: 'StdLib',
    badge: 'size / append / joinWith',
    title: 'বিল্ট-ইন স্ট্যান্ডার্ড লাইব্রেরি',
    summary: 'লিস্ট ও স্ট্রিং ম্যানিপুলেশনের জন্য CricketLang-এর নিজস্ব বিল্ট-ইন ফাংশন।',
    code: `matchShuru\n  player squad = ["Tamim", "Shakib"];\n  append(squad, "Mushfiq");\n  scoreboard size(squad);\n  scoreboard joinWith(squad, " - ");\nmatchShesh`,
    outputPreview: '3 | Tamim - Shakib - Mushfiq',
  },
];

const KEYWORD_GLOSSARY = [
  { kw: 'matchShuru / matchShesh', role: 'Program Entry & Exit', js: 'module start / end' },
  { kw: 'player', role: 'Variable Declaration', js: 'let' },
  { kw: 'scoreboard / commentary', role: 'Console Output', js: 'console.log()' },
  { kw: 'review / otherwise', role: 'Conditional Branch', js: 'if / else' },
  { kw: 'over', role: 'While Loop', js: 'while' },
  { kw: 'strategy / deliver', role: 'Function & Return', js: 'function / return' },
  { kw: 'out / dot', role: 'Break & Continue', js: 'break / continue' },
  { kw: 'six / wicket / noball', role: 'True / False / Null', js: 'true / false / null' },
  { kw: 'and / or / not', role: 'Logical AND / OR / NOT', js: '&& / || / !' },
  { kw: 'size / append / joinWith', role: 'StdLib Array & String', js: '.length / .push / .join' },
];

interface DocsSectionProps {
  onLoadCode: (code: string) => void;
}

export default function DocsSection({ onLoadCode }: DocsSectionProps) {
  const [group, setGroup] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const groups = ['All', 'Core', 'Control Flow', 'Functions & Lists', 'StdLib'];
  const visibleCards = group === 'All' ? DOC_CARDS : DOC_CARDS.filter((c) => c.group === group);

  const handleCopy = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <section id="docs" className="border-t border-workbench-line bg-workbench-panel/40 py-16 px-4 lg:px-8">
      <div className="max-w-[1440px] mx-auto space-y-12">
        {/* Header + Filter Pills */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-workbench-emerald/15 border border-workbench-emerald/30 text-workbench-mint text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Interactive Language Reference</span>
            </div>
            <h2 className="text-3xl font-extrabold text-white font-bangla">
              উদাহরণসহ ক্রিকেট কোড ডকুমেন্টেশন কার্ডস
            </h2>
            <p className="text-sm text-workbench-muted font-bangla">
              ক্যাটাগরি অনুযায়ী ফিল্টার করে যেকোনো কার্ডের কোড কপি করুন অথবা সরাসরি IDE ওয়ার্কবেঞ্চে লোড করে TAC IR ও আউটপুট দেখুন।
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {groups.map((g) => (
              <button
                key={g}
                onClick={() => setGroup(g)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${group === g
                  ? 'bg-workbench-emerald text-workbench-base border-workbench-emerald font-bold'
                  : 'bg-workbench-base border-workbench-line text-workbench-muted hover:text-white'
                  }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visibleCards.map((card) => (
            <article
              key={card.id}
              className="bg-workbench-panel border border-workbench-line hover:border-workbench-emerald/60 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all shadow-lg"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-workbench-surface border border-workbench-line font-mono text-[11px] font-semibold text-workbench-amber">
                    {card.badge}
                  </span>
                  <button
                    onClick={() => handleCopy(card.id, card.code)}
                    className="px-2.5 py-1 rounded-lg bg-workbench-base hover:bg-workbench-surface border border-workbench-line text-[11px] text-workbench-muted hover:text-white flex items-center gap-1"
                  >
                    {copiedId === card.id ? (
                      <>
                        <Check className="w-3 h-3 text-workbench-mint" />
                        <span className="text-workbench-mint">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white font-bangla">{card.title}</h3>
                  <p className="text-xs text-workbench-muted font-bangla mt-1 leading-relaxed">{card.summary}</p>
                </div>

                <pre className="p-3.5 rounded-xl bg-workbench-base border border-workbench-line font-mono text-xs text-workbench-ink overflow-x-auto leading-relaxed">
                  <code>{card.code}</code>
                </pre>
              </div>

              <div className="pt-3 border-t border-workbench-line/60 flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-workbench-mint truncate">
                  › {card.outputPreview}
                </span>
                <button
                  onClick={() => onLoadCode(card.code)}
                  className="px-3 py-1.5 rounded-lg bg-workbench-emerald/15 hover:bg-workbench-emerald text-workbench-mint hover:text-workbench-base border border-workbench-emerald/40 text-xs font-bold flex items-center gap-1 shrink-0 transition-all cursor-pointer"
                >
                  <span>Load in IDE</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Compact 2-Column Keyword & StdLib Glossary */}
        <div className="pt-4 space-y-4">
          <h3 className="text-xl font-bold text-white font-bangla">
            দ্রুত কী-ওয়ার্ড ও স্ট্যান্ডার্ড লাইব্রেরি রেফারেন্স
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {KEYWORD_GLOSSARY.map((item) => (
              <div
                key={item.kw}
                className="p-3.5 rounded-xl bg-workbench-panel border border-workbench-line flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-mono text-xs font-bold text-workbench-mint">{item.kw}</div>
                  <div className="text-xs text-workbench-muted mt-0.5">{item.role}</div>
                </div>
                <span className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-workbench-base border border-workbench-line text-workbench-amber shrink-0">
                  {item.js}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
