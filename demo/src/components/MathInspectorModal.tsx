import React, { useMemo, useState } from 'react';
import katex from 'katex';
import { Check, Code2, Copy, Sigma, X } from 'lucide-react';
import { StageId } from '../engine/types';

interface MathInspectorModalProps {
  open: boolean;
  activeStage: StageId;
  onSelectStage: (stage: StageId) => void;
  onClose: () => void;
}

const STAGE_MATH: Record<
  StageId,
  {
    name: string;
    badge: string;
    latex: string;
    notes: string;
    pyomo: string;
  }
> = {
  LP: {
    name: 'Stage 1 · Linear Programming (LP)',
    badge: 'Simplex / Extreme Vertex',
    latex: String.raw`\begin{aligned}
\max_{q}\quad & \sum_{j \in \{A,B,C\}} (a_j - c_j)\, q_j \;-\; \sum_{m \in \{M_1,M_2\}} \kappa_m h_m \\
\text{s.t.}\quad & h_m = \sum_j t_{jm}\, q_j \le H_m, \qquad 0 \le q_j \le D_j
\end{aligned}`,
    notes:
      'Every term is linear, so the optimum always lies on an extreme vertex of the feasible polytope. It saturates demand blindly at catalog prices and ignores nonlinear wear, discrete batches, and launch fixed costs.',
    pyomo: `m_lp = modele_base()
m_lp.obj = pyo.Objective(
    expr=sum((a[j] - c[j]) * m_lp.q[j] for j in P)
         - sum(kappa[k] * m_lp.h[k] for k in M),
    sense=pyo.maximize
)
GUROBI.solve(m_lp)`,
  },
  QP: {
    name: 'Stage 2 · Quadratic Programming (QP)',
    badge: 'Concave Quadratic / Convex Dual',
    latex: String.raw`\begin{aligned}
\max_{q}\quad & \sum_{j} \big(a_j - b_j q_j - c_j\big)\, q_j \;-\; \sum_{m} \kappa_m h_m \\
\text{s.t.}\quad & h_m = \sum_j t_{jm}\, q_j \le H_m, \qquad 0 \le q_j \le D_j
\end{aligned}`,
    notes:
      'Revenue (a_j - b_j q_j) q_j is strictly concave (Hessian -2 diag(b), negative definite since b_j > 0), so this is a convex QP with a unique optimum. Gurobi finds the exact global optimum, pulling away from the LP corner so the factory stops flooding the market.',
    pyomo: `m_qp = modele_base()
m_qp.obj = pyo.Objective(
    expr=sum((a[j] - b[j] * m_qp.q[j] - c[j]) * m_qp.q[j] for j in P)
         - sum(kappa[k] * m_qp.h[k] for k in M),
    sense=pyo.maximize
)
GUROBI.solve(m_qp)`,
  },
  NLP: {
    name: 'Stage 3 · Nonlinear / Second-Order Cone (SOCP)',
    badge: 'Exact Rotated SOCP Reformulation',
    latex: String.raw`\begin{aligned}
\max_{q,h,s,z}\quad & \sum_{j} (a_j - b_j q_j - c_j)\, q_j \;-\; \sum_{m} \frac{\kappa_m}{\sqrt{\bar H_m}}\, z_m \\
\text{s.t.}\quad & h_m = \sum_j t_{jm}\, q_j \le H_m, \quad 0 \le q_j \le D_j, \\
& s_m^2 \le h_m, \quad h_m^2 \le s_m\, z_m, \quad s_m, z_m \ge 0
\end{aligned}`,
    notes:
      'The convex machine wear h^(3/2) is rewritten EXACTLY (zero approximation!) with two rotated second-order cones: z >= h^(3/2) holds if and only if some s >= 0 satisfies s^2 <= h and h^2 <= s*z, and z = h^(3/2) at the optimum since z is a cost. Solved globally by interior-point barrier.',
    pyomo: `m_nlp = modele_base()
m_nlp.z = pyo.Var(M, bounds=(0, None))
m_nlp.s = pyo.Var(M, bounds=(0, None))
m_nlp.cone_s = pyo.Constraint(M, rule=lambda m, k: m.s[k]**2 <= m.h[k])
m_nlp.cone_z = pyo.Constraint(M, rule=lambda m, k: m.h[k]**2 <= m.s[k] * m.z[k])
wear = sum(kappa[k] / math.sqrt(Hnom[k]) * m_nlp.z[k] for k in M)
m_nlp.obj = pyo.Objective(
    expr=sum((a[j] - b[j]*m_nlp.q[j] - c[j])*m_nlp.q[j] for j in P) - wear,
    sense=pyo.maximize
)
GUROBI.solve(m_nlp)`,
  },
  MIP: {
    name: 'Stage 4 · Mixed-Integer Second-Order Cone (MISOCP)',
    badge: 'Exact Global Branch-and-Bound',
    latex: String.raw`\begin{aligned}
\max_{q,n,y,s,z}\quad & \sum_{j} (a_j - b_j q_j - c_j)\, q_j \;-\; \sum_{m} \frac{\kappa_m}{\sqrt{\bar H_m}}\, z_m \;-\; \sum_{j} F_j\, y_j \\
\text{s.t.}\quad & q_j = L_j\, n_j, \quad n_j \le \lfloor D_j / L_j \rfloor\, y_j, \quad n_j \in \mathbb{Z}_+,\ y_j \in \{0,1\}, \\
& h_m = \sum_j t_{jm}\, q_j \le H_m, \quad s_m^2 \le h_m, \quad h_m^2 \le s_m\, z_m, \quad s_m, z_m \ge 0
\end{aligned}`,
    notes:
      'Binary launch switches y_j and integer lot variables n_j unlock discrete go/no-go decisions. MIP drops Product C completely, eliminates partial-batch scrap, and achieves Promised Profit === Real Profit.',
    pyomo: `m_mip, Nmax = modele_mip()
wear = cout_machine_conique(m_mip)
m_mip.obj = pyo.Objective(
    expr=sum((a[j] - b[j]*m_mip.q[j] - c[j])*m_mip.q[j] for j in P)
         - wear - sum(F[j] * m_mip.y[j] for j in P),
    sense=pyo.maximize
)
GUROBI.solve(m_mip)  # Exact MISOCP global optimum`,
  },
};

export const MathInspectorModal: React.FC<MathInspectorModalProps> = ({
  open,
  activeStage,
  onSelectStage,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  const info = STAGE_MATH[activeStage];

  const html = useMemo(() => {
    try {
      return katex.renderToString(info.latex, {
        displayMode: true,
        throwOnError: false,
      });
    } catch {
      return info.latex;
    }
  }, [info.latex]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(info.pyomo);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0a101d] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Sigma className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-100">
              Mathematical Formulation & Pyomo / Gurobi Code
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Stage Tabs */}
        <div className="flex gap-1 border-b border-slate-800 bg-slate-950/60 px-5 py-2">
          {(['LP', 'QP', 'NLP', 'MIP'] as StageId[]).map((id) => (
            <button
              key={id}
              onClick={() => onSelectStage(id)}
              className={`rounded-md px-3 py-1 font-mono text-xs font-bold transition ${
                activeStage === id
                  ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {id}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-100">{info.name}</span>
            <span className="rounded-full border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
              {info.badge}
            </span>
          </div>

          {/* KaTeX equation box */}
          <div
            className="overflow-x-auto rounded-xl border border-slate-800 bg-[#050911] px-4 py-4 text-slate-100"
            dangerouslySetInnerHTML={{ __html: html }}
          />

          <p className="text-xs leading-relaxed text-slate-300">{info.notes}</p>

          {/* Pyomo code snippet */}
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#050911]">
            <div className="flex items-center justify-between border-b border-slate-800/80 px-3.5 py-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-400">
                <Code2 className="h-3.5 w-3.5 text-emerald-400" />
                Pyomo + Gurobi{' '}
                <code className="rounded bg-slate-800/90 px-1.5 py-0.5 text-[10px] text-cyan-300">
                  gurobi_direct
                </code>
              </span>
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-300 hover:border-cyan-500/50 hover:text-cyan-200"
              >
                {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-cyan-100">
              {info.pyomo}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
