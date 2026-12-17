import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Radio,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Wrench,
} from 'lucide-react';
import {
  ActiveIncident,
  AgentSkill,
  DEFAULT_INCIDENTS,
  solveIncidentDispatch,
} from '../engines/incidentDispatchSolver';
import { MathStrip } from './MathStrip';

const SKILL_STYLE: Record<AgentSkill, { bg: string; color: string; short: string }> = {
  Safety: { bg: 'bg-rose-500/20 text-rose-300 border-rose-500/40', color: '#f43f5e', short: 'SAF' },
  Tech: { bg: 'bg-sky-500/20 text-sky-300 border-sky-500/40', color: '#38bdf8', short: 'TEC' },
  Info: { bg: 'bg-amber-500/20 text-amber-300 border-amber-500/40', color: '#f59e0b', short: 'INF' },
};

const STATION_INCIDENT_TEMPLATES: Record<string, { type: string; skill: AgentSkill; severity: number }> = {
  S1: { type: 'Gate Control Outage', skill: 'Info', severity: 6 },
  S2: { type: 'Escalator Safety Stop', skill: 'Safety', severity: 7 },
  S3: { type: 'Central Hub Crowd Surge', skill: 'Safety', severity: 10 },
  S4: { type: 'Ticketing Network Fault', skill: 'Info', severity: 7 },
  S5: { type: 'Switch Signal Fault', skill: 'Tech', severity: 9 },
  S6: { type: 'Stadium Crowd Surge', skill: 'Safety', severity: 10 },
  S7: { type: 'Signal Relay Failure', skill: 'Tech', severity: 8 },
  S8: { type: 'Medical Platform Assist', skill: 'Safety', severity: 9 },
  S9: { type: 'Platform Safety Alert', skill: 'Safety', severity: 8 },
  S10: { type: 'Power Sub-Station Trip', skill: 'Tech', severity: 8 },
  S11: { type: 'Passenger Info Blackout', skill: 'Info', severity: 6 },
  S12: { type: 'Airport Info Outage', skill: 'Info', severity: 7 },
};

export const IncidentDispatchModule: React.FC = () => {
  const [incidents, setIncidents] = useState<ActiveIncident[]>(DEFAULT_INCIDENTS);
  const [maxResponseMin, setMaxResponseMin] = useState<number>(12);
  const [requireSkillMatch, setRequireSkillMatch] = useState<boolean>(false);
  const [mode, setMode] = useState<'optimal' | 'greedy'>('optimal');

  const result = useMemo(
    () => solveIncidentDispatch(incidents, maxResponseMin, requireSkillMatch),
    [incidents, maxResponseMin, requireSkillMatch]
  );

  const activeSol = mode === 'optimal' ? result.optimal : result.greedy;
  const stationById = useMemo(
    () => Object.fromEntries(result.stations.map((s) => [s.id, s])),
    [result.stations]
  );

  const toggleStationIncident = (stationId: string) => {
    setIncidents((prev) => {
      const exists = prev.some((i) => i.stationId === stationId);
      if (exists) return prev.filter((i) => i.stationId !== stationId);
      if (prev.length >= 6) return prev; // keep crisp visual cap
      const tpl = STATION_INCIDENT_TEMPLATES[stationId] || {
        type: 'Line Disruption',
        skill: 'Safety' as AgentSkill,
        severity: 7,
      };
      return [
        ...prev,
        {
          stationId,
          type: tpl.type,
          requiredSkill: tpl.skill,
          severity: tpl.severity,
        },
      ];
    });
  };

  return (
    <div className="space-y-4">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="occ-panel p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Weighted Severity Covered
          </div>
          <div className="mt-1 flex items-baseline justify-between font-mono">
            <span
              className={`text-xl font-extrabold ${
                activeSol.weightedCoveragePct >= 90 ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {activeSol.weightedCoveragePct.toFixed(1)}%
            </span>
            <span className="text-[10px] text-slate-400">
              Greedy: {result.greedy.weightedCoveragePct.toFixed(0)}% → MIP: {result.optimal.weightedCoveragePct.toFixed(0)}%
            </span>
          </div>
        </div>

        <div className="occ-panel p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Skill Match Rate
          </div>
          <div className="mt-1 flex items-baseline justify-between font-mono">
            <span
              className={`text-xl font-extrabold ${
                activeSol.skillMatchPct >= 99 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {activeSol.skillMatchPct.toFixed(0)}%
            </span>
            <span className="text-[10px] text-slate-400">
              Greedy {result.greedy.skillMatchPct.toFixed(0)}% · MIP {result.optimal.skillMatchPct.toFixed(0)}%
            </span>
          </div>
        </div>

        <div className="occ-panel p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Avg Response Time
          </div>
          <div className="mt-1 flex items-baseline justify-between font-mono">
            <span className="text-xl font-extrabold text-cyan-300">
              {activeSol.avgResponseMin.toFixed(1)} min
            </span>
            <span className="text-[10px] text-slate-400">SLA ≤ {maxResponseMin} min</span>
          </div>
        </div>

        <div className="occ-panel p-3.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Incidents Covered
          </div>
          <div className="mt-1 flex items-baseline justify-between font-mono">
            <span className="text-xl font-extrabold text-slate-100">
              {activeSol.incidentsCovered} / {activeSol.totalIncidents}
            </span>
            <span className="text-[10px] text-emerald-400">
              Solved in {activeSol.solveTimeMs.toFixed(2)} ms
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Interactive 12-Station Transit Map + Dispatch Table & Controls */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Interactive City Transit Map */}
        <div className="occ-panel overflow-hidden xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-3">
            <div>
              <div className="flex items-center gap-2">
                <Radio className="h-4 w-4 text-rose-400" />
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-100">
                  Interactive 3-Line Transit Network &amp; Field Agent Dispatch
                </h2>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Click any station to trigger or clear an incident (max 6) · Compare FIFO Greedy vs Exact Assignment MIP
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-0.5">
              <button
                onClick={() => setMode('greedy')}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-bold transition ${
                  mode === 'greedy'
                    ? 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Nearest Greedy
              </button>
              <button
                onClick={() => setMode('optimal')}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-bold transition ${
                  mode === 'optimal'
                    ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Optimal MIP
              </button>
            </div>
          </div>

          <div className="p-4">
            <svg
              viewBox="0 0 600 355"
              className="h-[340px] w-full select-none rounded-xl border border-slate-800/80 bg-[#050911]"
            >
              {/* Subtle radar grid */}
              {[60, 120, 180, 240, 300].map((y) => (
                <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="rgba(148,163,184,0.05)" />
              ))}
              {[100, 200, 300, 400, 500].map((x) => (
                <line key={x} x1={x} y1="0" x2={x} y2="355" stroke="rgba(148,163,184,0.05)" />
              ))}

              {/* Network edges */}
              {result.edges.map(([u, v, w], idx) => {
                const su = stationById[u];
                const sv = stationById[v];
                const isL1 = su.lines.includes('L1') && sv.lines.includes('L1');
                const isL2 = su.lines.includes('L2') && sv.lines.includes('L2');
                const stroke = isL1 ? '#0ea5e9' : isL2 ? '#10b981' : '#f59e0b';
                return (
                  <g key={idx}>
                    <line
                      x1={su.x}
                      y1={su.y}
                      x2={sv.x}
                      y2={sv.y}
                      stroke={stroke}
                      strokeWidth="3"
                      strokeOpacity="0.32"
                    />
                    <text
                      x={(su.x + sv.x) / 2}
                      y={(su.y + sv.y) / 2 - 4}
                      textAnchor="middle"
                      fill="#475569"
                      fontSize="8.5"
                      fontFamily="JetBrains Mono"
                    >
                      {w}m
                    </text>
                  </g>
                );
              })}

              {/* Animated Dispatch Assignment Vectors */}
              {activeSol.assignments.map((asgn, idx) => {
                const from = stationById[asgn.fromStation];
                const to = stationById[asgn.toStation];
                const dx = to.x - from.x;
                const dy = to.y - from.y;
                const len = Math.hypot(dx, dy) || 1;
                // Perpendicular offset away from station text labels
                const sign = idx % 2 === 0 ? -1 : 1;
                const curveOffset = 26 * sign;
                const cx = (from.x + to.x) / 2 - (dy / len) * curveOffset;
                const cy = (from.y + to.y) / 2 + (dx / len) * curveOffset;
                // Quadratic Bezier midpoint at t=0.5
                const lx = 0.25 * from.x + 0.5 * cx + 0.25 * to.x;
                const ly = 0.25 * from.y + 0.5 * cy + 0.25 * to.y;
                const col = asgn.skillMatch ? '#34d399' : '#fb7185';
                return (
                  <g key={asgn.agentId}>
                    <path
                      d={`M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`}
                      fill="none"
                      stroke={col}
                      strokeWidth="2.4"
                      strokeDasharray="6 4"
                    />
                    <rect
                      x={lx - 24}
                      y={ly - 8}
                      width="48"
                      height="16"
                      rx="4"
                      fill="#070d19"
                      stroke={col}
                      strokeWidth="1"
                    />
                    <text
                      x={lx}
                      y={ly + 3}
                      textAnchor="middle"
                      fill={col}
                      fontSize="8.5"
                      fontWeight="700"
                      fontFamily="JetBrains Mono"
                    >
                      {asgn.agentId} · {asgn.travelMin}m
                    </text>
                  </g>
                );
              })}

              {/* Stations */}
              {result.stations.map((st) => {
                const inc = incidents.find((i) => i.stationId === st.id);
                const homeAgents = result.agents.filter((a) => a.homeStation === st.id);
                const isUncovered = activeSol.uncoveredStations.includes(st.id);

                return (
                  <g
                    key={st.id}
                    onClick={() => toggleStationIncident(st.id)}
                    className="cursor-pointer"
                  >
                    {/* Incident pulsing halo */}
                    {inc && (
                      <circle
                        cx={st.x}
                        cy={st.y}
                        r="18"
                        fill={isUncovered ? 'rgba(244,63,94,0.28)' : 'rgba(245,158,11,0.18)'}
                        stroke={isUncovered ? '#f43f5e' : '#f59e0b'}
                        strokeWidth="1.5"
                        strokeDasharray="3 2"
                      />
                    )}

                    {/* Station circle */}
                    <circle
                      cx={st.x}
                      cy={st.y}
                      r={inc ? 10 : 8}
                      fill={inc ? '#be123c' : '#0f172a'}
                      stroke={inc ? '#fda4af' : '#64748b'}
                      strokeWidth="2"
                    />
                    <text
                      x={st.x}
                      y={st.y + 3}
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize="8.5"
                      fontWeight="700"
                      fontFamily="JetBrains Mono"
                    >
                      {st.id}
                    </text>

                    {/* Station Name & Skill Requirement */}
                    <text
                      x={st.x}
                      y={st.y + 22}
                      textAnchor="middle"
                      fill={inc ? '#fecdd3' : '#94a3b8'}
                      fontSize="8.5"
                      fontWeight={inc ? '700' : '500'}
                      fontFamily="Inter"
                    >
                      {st.name}
                    </text>
                    {inc && (
                      <text
                        x={st.x}
                        y={st.y + 32}
                        textAnchor="middle"
                        fill={SKILL_STYLE[inc.requiredSkill].color}
                        fontSize="8"
                        fontWeight="700"
                        fontFamily="JetBrains Mono"
                      >
                        Need {SKILL_STYLE[inc.requiredSkill].short} (Sev {inc.severity})
                      </text>
                    )}

                    {/* Home field agent badges */}
                    {homeAgents.map((ag, idx) => (
                      <g key={ag.id} transform={`translate(${st.x - 16 + idx * 18}, ${st.y - 25})`}>
                        <rect
                          x="0"
                          y="0"
                          width="32"
                          height="14"
                          rx="4"
                          fill="#0b1324"
                          stroke={SKILL_STYLE[ag.skill].color}
                          strokeWidth="1.2"
                        />
                        <text
                          x="16"
                          y="10"
                          textAnchor="middle"
                          fill={SKILL_STYLE[ag.skill].color}
                          fontSize="7.5"
                          fontWeight="700"
                          fontFamily="JetBrains Mono"
                        >
                          {ag.id}:{SKILL_STYLE[ag.skill].short[0]}
                        </text>
                      </g>
                    ))}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right 4 cols: Controls + Live Assignment Manifest */}
        <div className="occ-panel flex flex-col justify-between p-4 xl:col-span-4">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Sliders className="h-3.5 w-3.5 text-cyan-400" />
                <span className="text-xs font-bold uppercase tracking-widest text-slate-200">
                  Dispatch Parameters
                </span>
              </div>
              <button
                onClick={() => setIncidents(DEFAULT_INCIDENTS)}
                className="occ-chip"
                title="Reset default crisis scenario"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-slate-300">Max Response SLA (T_max)</span>
                <span className="font-bold text-cyan-300">{maxResponseMin} min</span>
              </div>
              <input
                type="range"
                min={6}
                max={20}
                step={1}
                value={maxResponseMin}
                onChange={(e) => setMaxResponseMin(Number(e.target.value))}
                className="h-1.5 w-full accent-cyan-400"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-[11px]">
              <span className="text-slate-200">Strict Skill Qualification Only</span>
              <input
                type="checkbox"
                checked={requireSkillMatch}
                onChange={(e) => setRequireSkillMatch(e.target.checked)}
                className="accent-emerald-400"
              />
            </label>

            {/* Assignment Manifest */}
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase text-slate-400">
                <span>Active Dispatch Orders</span>
                <span>{activeSol.assignments.length} units deployed</span>
              </div>
              <div className="max-h-[300px] space-y-1.5 overflow-y-auto pr-1">
                {activeSol.assignments.map((a) => (
                  <div
                    key={a.agentId}
                    className={`flex items-center justify-between rounded-lg border px-2.5 py-2 font-mono text-[10px] ${
                      a.skillMatch
                        ? 'border-emerald-500/30 bg-emerald-500/8'
                        : 'border-rose-500/40 bg-rose-500/10'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 font-bold text-slate-100">
                        <span>{a.agentName}</span>
                        <span className={`rounded border px-1 text-[8.5px] ${SKILL_STYLE[a.agentSkill].bg}`}>
                          {a.agentSkill}
                        </span>
                      </div>
                      <div className="mt-0.5 text-slate-400">
                        {a.fromStation} → <strong className="text-slate-200">{a.toStation}</strong> ({a.travelMin} min)
                      </div>
                    </div>
                    {a.skillMatch ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                    )}
                  </div>
                ))}
                {activeSol.uncoveredStations.map((sid) => (
                  <div
                    key={sid}
                    className="flex items-center justify-between rounded-lg border border-dashed border-rose-500/50 bg-rose-950/20 px-2.5 py-2 font-mono text-[10px] text-rose-300"
                  >
                    <span className="flex items-center gap-1.5">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      {sid} ({stationById[sid]?.name}) UNCOVERED
                    </span>
                    <span>SLA breach</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-[10.5px] text-slate-400">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
            <span>
              MIP solves exact global skill+time matching; Greedy radio dispatch causes skill mismatches.
            </span>
          </div>
        </div>
      </div>

      <MathStrip
        title="DS #5 · Incident Staff Dispatch Formulation"
        orClass="Assignment / Max-Coverage MIP"
        latex={String.raw`\max_{x}\; \sum_{a \in A}\sum_{i \in I} \big(w_i + \beta\,\mathbb{1}[\text{skill}_a = \text{req}_i] - \gamma\, t_{ai}\big)\, x_{ai} \quad \text{s.t.}\quad \sum_{i} x_{ai} \le 1,\;\; \sum_{a} x_{ai} \le 1,\;\; t_{ai} x_{ai} \le T_{\max}`}
        caption="Binary variable x_ai dispatches field agent a to incident station i within SLA T_max, maximizing weighted severity coverage and exact skill compatibility."
      />
    </div>
  );
};
