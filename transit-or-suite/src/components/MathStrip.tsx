import React, { useMemo } from 'react';
import katex from 'katex';
import { Sigma } from 'lucide-react';

interface MathStripProps {
  title: string;
  orClass: string;
  latex: string;
  caption: string;
}

export const MathStrip: React.FC<MathStripProps> = ({
  title,
  orClass,
  latex,
  caption,
}) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, { displayMode: true, throwOnError: false });
    } catch {
      return latex;
    }
  }, [latex]);

  return (
    <div className="occ-panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Sigma className="h-3.5 w-3.5 text-cyan-400" />
          <span className="text-[11px] font-bold uppercase tracking-widest text-slate-200">
            {title}
          </span>
        </div>
        <span className="rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
          {orClass}
        </span>
      </div>
      <div className="flex flex-col gap-2 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="overflow-x-auto text-slate-100"
          dangerouslySetInnerHTML={{ __html: html }}
        />
        <p className="max-w-md text-[11px] leading-relaxed text-slate-400">
          {caption}
        </p>
      </div>
    </div>
  );
};
