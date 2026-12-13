'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Play, BookOpen, Layers, CheckCircle2 } from 'lucide-react';
import { compileAndRunSylheti, PipelineReport } from '@/compiler/pipeline';
import { SYLHETI_SAMPLES, SampleProgram } from '@/compiler/samples';
import TopHeader from '@/components/TopHeader';
import SampleSidebar from '@/components/SampleSidebar';
import CodeCanvas from '@/components/CodeCanvas';
import InspectorPanel from '@/components/InspectorPanel';
import DocsSection from '@/components/DocsSection';
import SyntaxDrawer from '@/components/SyntaxDrawer';
import SiteFooter from '@/components/SiteFooter';

export default function SylhetiStudioPage() {
  const [activeSample, setActiveSample] = useState<SampleProgram>(SYLHETI_SAMPLES[0]);
  const [code, setCode] = useState<string>(SYLHETI_SAMPLES[0].code);
  const [report, setReport] = useState<PipelineReport | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const workbenchRef = useRef<HTMLElement>(null);

  const executeSource = (source: string) => {
    const out = compileAndRunSylheti(source);
    setReport(out);
  };

  useEffect(() => {
    executeSource(SYLHETI_SAMPLES[0].code);
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const handleSelectSample = (sample: SampleProgram) => {
    setActiveSample(sample);
    setCode(sample.code);
    executeSource(sample.code);
    notify(`Loaded ${sample.filename}`);
  };

  const handleReset = () => {
    setCode(activeSample.code);
    executeSource(activeSample.code);
    notify(`Reset ${activeSample.filename}`);
  };

  const handleLoadFromDocs = (docCode: string) => {
    setCode(docCode);
    executeSource(docCode);
    notify('Example loaded into IDE Workbench');
    workbenchRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-workbench-base text-workbench-ink">
      <TopHeader
        onRun={() => executeSource(code)}
        onOpenGuide={() => setGuideOpen(true)}
        lastRunMs={report?.totalTimeMs}
        hasError={Boolean(report?.error)}
      />

      {/* CENTERED HERO WITH USER-SPECIFIED UNSPLASH BACKDROP */}
      <section className="sylheti-hero-backdrop border-b border-workbench-line py-16 md:py-20 px-4 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-workbench-panel/80 border border-workbench-emerald/35 text-workbench-mint text-xs font-semibold backdrop-blur-sm">
            <Layers className="w-3.5 h-3.5 text-workbench-amber" />
            <span>CSE 3202 Compiler Design Sessional · 6-Stage Architecture</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight font-bangla">
            ক্রিকেটের ভাষায় কোডিং,{' '}
            <span className="bg-gradient-to-r from-amber-300 via-orange-400 to-rose-500 bg-clip-text text-transparent">
              নিজস্ব ৬-ধাপের কম্পাইলার
            </span>
          </h1>

          <p className="text-sm sm:text-base text-workbench-muted max-w-2xl mx-auto leading-relaxed font-bangla">
            <strong>CricketLang</strong> হলো ক্রিকেট উপভাষাভিত্তিক একটি স্বতন্ত্র প্রোগ্রামিং ভাষা—যেখানে রয়েছে সিঙ্গেল-পাস স্ক্যানার, Pratt Parser, স্ট্যাটিক Semantic Checker, Three-Address Code (TAC) IR জেনারেটর এবং বিল্ট-ইন StdLib সমৃদ্ধ CricketVM
          </p>

          {/* 6-Stage Pipeline Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-[11px] font-mono">
            {['1. Scanner', '2. Pratt AST', '3. Semantic Check', '4. TAC IR', '5. ES6 Emit', '6. CricketVM'].map(
              (stage) => (
                <span
                  key={stage}
                  className="px-2.5 py-1 rounded-lg bg-workbench-panel/85 border border-workbench-line text-workbench-mint"
                >
                  {stage}
                </span>
              )
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => workbenchRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="px-6 py-3 rounded-xl bg-workbench-emerald hover:bg-workbench-mint text-workbench-base font-extrabold text-sm flex items-center gap-2 shadow-xl shadow-workbench-emerald/25 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Open IDE Workbench</span>
            </button>
            <a
              href="#docs"
              className="px-5 py-3 rounded-xl bg-workbench-panel/90 hover:bg-workbench-surface border border-workbench-line text-white font-bold text-sm flex items-center gap-2 transition-all"
            >
              <BookOpen className="w-4 h-4 text-workbench-amber" />
              <span>Example Docs Cards</span>
            </a>
          </div>
        </div>
      </section>

      {/* 3-ZONE IDE WORKBENCH */}
      <section ref={workbenchRef} id="workbench" className="py-10 px-4 lg:px-6 max-w-[1440px] mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:h-[680px]">
          <div className="lg:col-span-3 h-[320px] lg:h-full min-h-0 overflow-hidden">
            <SampleSidebar
              samples={SYLHETI_SAMPLES}
              activeId={activeSample.id}
              onSelect={handleSelectSample}
            />
          </div>

          <div className="lg:col-span-4 h-[460px] lg:h-full min-h-0 overflow-hidden">
            <CodeCanvas
              filename={activeSample.filename}
              code={code}
              onChange={setCode}
              onRun={() => executeSource(code)}
              onReset={handleReset}
            />
          </div>

          <div className="lg:col-span-5 h-[520px] lg:h-full min-h-0 overflow-hidden">
            <InspectorPanel
              report={report}
              onClearConsole={() => setReport((prev) => (prev ? { ...prev, consoleLines: [] } : null))}
            />
          </div>
        </div>
      </section>

      {/* SECTION 3: CARD VIEW FOR EXAMPLE DOCS CODE */}
      <DocsSection onLoadCode={handleLoadFromDocs} />

      <SiteFooter />
      <SyntaxDrawer open={guideOpen} onClose={() => setGuideOpen(false)} />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-workbench-panel border border-workbench-emerald/50 text-workbench-mint text-xs font-semibold shadow-2xl">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
