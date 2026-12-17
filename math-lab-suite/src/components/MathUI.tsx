import React, { useMemo, useState } from 'react';
import katex from 'katex';
import { BookOpen, ChevronDown, ChevronUp, Sparkles, CheckCircle2 } from 'lucide-react';

interface TeXProps {
  tex: string;
  block?: boolean;
  className?: string;
}

/**
 * Composant KaTeX ultra-rapide pour formules en ligne ou centrées (display).
 */
export const TeX: React.FC<TeXProps> = ({ tex, block = false, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode: block,
        throwOnError: false,
        strict: false,
        trust: true,
      });
    } catch {
      return tex;
    }
  }, [tex, block]);

  if (block) {
    return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
};

interface FormulaCardProps {
  title: string;
  badge?: string;
  accent?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky' | 'violet';
  tex: string;
  liveTex?: string;
  liveLabel?: string;
  proofSteps?: string[];
  explanation?: React.ReactNode;
}

const ACCENT_MAP = {
  indigo: {
    border: 'border-indigo-200/80',
    bg: 'bg-indigo-50/45',
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    bar: 'bg-indigo-600',
    liveBg: 'bg-indigo-950 text-indigo-50',
  },
  emerald: {
    border: 'border-emerald-200/80',
    bg: 'bg-emerald-50/45',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    bar: 'bg-emerald-600',
    liveBg: 'bg-emerald-950 text-emerald-50',
  },
  amber: {
    border: 'border-amber-200/80',
    bg: 'bg-amber-50/45',
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    bar: 'bg-amber-500',
    liveBg: 'bg-amber-950 text-amber-50',
  },
  rose: {
    border: 'border-rose-200/80',
    bg: 'bg-rose-50/45',
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    bar: 'bg-rose-600',
    liveBg: 'bg-rose-950 text-rose-50',
  },
  sky: {
    border: 'border-sky-200/80',
    bg: 'bg-sky-50/45',
    badge: 'bg-sky-100 text-sky-800 border-sky-200',
    bar: 'bg-sky-600',
    liveBg: 'bg-slate-900 text-sky-50',
  },
  violet: {
    border: 'border-violet-200/80',
    bg: 'bg-violet-50/45',
    badge: 'bg-violet-100 text-violet-800 border-violet-200',
    bar: 'bg-violet-600',
    liveBg: 'bg-violet-950 text-violet-50',
  },
};

/**
 * Carte mathématique mettant en avant la formule théorique LaTeX,
 * son instantiation numérique en temps réel (liée aux curseurs),
 * et éventuellement sa démonstration pas à pas.
 */
export const FormulaCard: React.FC<FormulaCardProps> = ({
  title,
  badge,
  accent = 'indigo',
  tex,
  liveTex,
  liveLabel = 'Évaluation numérique en direct',
  proofSteps,
  explanation,
}) => {
  const [showProof, setShowProof] = useState(false);
  const style = ACCENT_MAP[accent];

  return (
    <div className={`relative overflow-hidden rounded-2xl border ${style.border} bg-white shadow-sm`}>
      <div className={`absolute inset-y-0 left-0 w-1.5 ${style.bar}`} />
      <div className="pl-5 pr-4 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            {badge && (
              <span className={`px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider rounded-full border ${style.badge}`}>
                {badge}
              </span>
            )}
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">{title}</h3>
          </div>
          {proofSteps && proofSteps.length > 0 && (
            <button
              type="button"
              onClick={() => setShowProof((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              {showProof ? 'Masquer la preuve' : 'Preuve complète'}
              {showProof ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {/* Formule symbolique principale */}
        <div className={`rounded-xl ${style.bg} border ${style.border} px-4 py-2.5 text-slate-900`}>
          <TeX tex={tex} block />
        </div>

        {/* Formule numérique synchronisée avec les curseurs */}
        {liveTex && (
          <div className={`mt-2.5 rounded-xl ${style.liveBg} px-4 py-2.5 shadow-inner`}>
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest opacity-80 mb-1">
              <Sparkles className="w-3 h-3" />
              {liveLabel}
            </div>
            <TeX tex={liveTex} block className="text-sm" />
          </div>
        )}

        {explanation && (
          <div className="mt-2.5 text-xs leading-relaxed text-slate-600">{explanation}</div>
        )}

        {/* Démonstration dépliable pas à pas */}
        {showProof && proofSteps && (
          <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Démonstration étape par étape
            </div>
            <ol className="space-y-2">
              {proofSteps.map((stepTex, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-xs bg-slate-50 border border-slate-200/70 rounded-xl px-3 py-2"
                >
                  <span className="shrink-0 w-5 h-5 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  <div className="overflow-x-auto flex-1">
                    <TeX tex={stepTex} block />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
};

export interface NotationItem {
  symbol: string;
  domain: string;
  meaning: string;
}

export const NotationAccordion: React.FC<{
  notebookFile: string;
  items: NotationItem[];
}> = ({ notebookFile, items }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center">
            <BookOpen className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">
              Dictionnaire complet des notations ({items.length} symboles — zéro variable inexpliquée)
            </div>
            <div className="text-[11px] text-slate-500 font-mono-code">
              Source miroir : notebooks/{notebookFile}
            </div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
          {open ? 'Fermer' : 'Afficher les notations'}
          {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </span>
      </button>

      {open && (
        <div className="border-t border-slate-100 p-3 bg-slate-50/50">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {items.map((it, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-white border border-slate-200/80 px-3 py-2 flex items-start gap-2.5"
              >
                <div className="shrink-0 px-2 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-950">
                  <TeX tex={it.symbol} />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    <TeX tex={it.domain} />
                  </div>
                  <div className="text-xs text-slate-700 leading-snug mt-0.5">{it.meaning}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const SliderControl: React.FC<{
  label: React.ReactNode;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  onChange: (val: number) => void;
  colorClass?: string;
}> = ({ label, value, min, max, step, displayValue, onChange, colorClass = 'text-indigo-700' }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between text-xs">
      <span className="font-medium text-slate-700 flex items-center gap-1">{label}</span>
      <span className={`font-mono-code font-bold ${colorClass}`}>{displayValue}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none"
    />
  </div>
);

export const SubTabBar: React.FC<{
  tabs: { id: string; label: string; formulaHint: string }[];
  active: string;
  onChange: (id: string) => void;
}> = ({ tabs, active, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {tabs.map((t) => {
      const isAct = t.id === active;
      return (
        <button
          key={t.id}
          type="button"
          onClick={() => onChange(t.id)}
          className={`px-3.5 py-2 rounded-xl border text-left transition-all cursor-pointer ${
            isAct
              ? 'bg-slate-900 text-white border-slate-900 shadow-md'
              : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40'
          }`}
        >
          <div className="text-xs font-bold">{t.label}</div>
          <div className={`text-[10px] mt-0.5 ${isAct ? 'text-indigo-200' : 'text-slate-500'}`}>
            <TeX tex={t.formulaHint} />
          </div>
        </button>
      );
    })}
  </div>
);
