import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, Grid3x3, Layers, Pause, Play, RotateCcw } from 'lucide-react';
import { FactoryParams, SolveBundle, StageId } from '../engine/types';
import { buildFeasiblePolytope } from '../engine/polytope';

interface Polytope3DProps {
  params: FactoryParams;
  bundle: SolveBundle;
  activeStage: StageId;
  onSelectStage: (stage: StageId) => void;
}

const STAGE_COLORS: Record<StageId, string> = {
  LP: '#f43f5e',
  QP: '#f59e0b',
  NLP: '#38bdf8',
  MIP: '#10b981',
};

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export const Polytope3D: React.FC<Polytope3DProps> = ({
  params,
  bundle,
  activeStage,
  onSelectStage,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [showLattice, setShowLattice] = useState(true);
  const [showFaces, setShowFaces] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [hoveredStage, setHoveredStage] = useState<StageId | null>(null);

  // Camera state stored in ref for smooth 60fps interaction without React re-renders
  const camRef = useRef({
    yaw: 0.68,
    pitch: 0.44,
    targetYaw: 0.68,
    targetPitch: 0.44,
    zoom: 1.0,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  // Animated cursor interpolation in normalized space
  const cursorRef = useRef<Vec3>({ x: 0, y: 0, z: 0 });
  const screenPointsRef = useRef<Record<StageId, { x: number; y: number }>>({
    LP: { x: 0, y: 0 },
    QP: { x: 0, y: 0 },
    NLP: { x: 0, y: 0 },
    MIP: { x: 0, y: 0 },
  });

  const polytope = useMemo(() => buildFeasiblePolytope(params, false), [params]);
  const nightPolytope = useMemo(
    () => (params.nightShift.enabled ? buildFeasiblePolytope(params, true) : null),
    [params]
  );

  const scaleMax = useMemo(
    () => Math.max(params.D.A, params.D.B, params.D.C, 250),
    [params.D]
  );

  // Profit color mapping for discrete batch lattice points
  const latticeRange = useMemo(() => {
    let hi = -Infinity;
    let lo = Infinity;
    for (const pt of bundle.feasibleLattice) {
      if (pt.realProfit > hi) hi = pt.realProfit;
      if (pt.realProfit < lo) lo = pt.realProfit;
    }
    return { lo: Math.min(lo, -1000), hi: Math.max(hi, 1000) };
  }, [bundle.feasibleLattice]);

  const setCameraPreset = (yaw: number, pitch: number) => {
    setAutoRotate(false);
    camRef.current.targetYaw = yaw;
    camRef.current.targetPitch = pitch;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let animId = 0;
    let lastTime = performance.now();

    const normalize = (pt: [number, number, number]): Vec3 => ({
      x: (pt[0] / scaleMax) * 1.5 - 0.65,
      y: (pt[2] / scaleMax) * 1.5 - 0.55, // Z (Product C) vertical!
      z: (pt[1] / scaleMax) * 1.5 - 0.65, // Product B depth
    });

    const project = (
      v: Vec3,
      w: number,
      h: number,
      yaw: number,
      pitch: number,
      zoom: number
    ) => {
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);

      // Rotate around Y (yaw)
      const x1 = v.x * cy - v.z * sy;
      const z1 = v.x * sy + v.z * cy;
      // Rotate around X (pitch)
      const y2 = v.y * cp - z1 * sp;
      const z2 = v.y * sp + z1 * cp;

      const fov = Math.min(w, h) * 0.72 * zoom;
      const dist = 3.2;
      const persp = fov / (dist - z2);
      return {
        sx: w * 0.52 + x1 * persp,
        sy: h * 0.55 - y2 * persp,
        depth: z2,
        scale: persp / fov,
      };
    };

    const profitColor = (p: number): string => {
      if (p < 0) return 'rgba(244, 63, 94, 0.52)';
      const t = Math.max(0, Math.min(1, p / Math.max(1, latticeRange.hi)));
      if (t > 0.85) return 'rgba(16, 185, 129, 0.92)';
      if (t > 0.55) return 'rgba(56, 189, 248, 0.68)';
      return 'rgba(148, 163, 184, 0.36)';
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const dpr = window.devicePixelRatio || 1;
      const rect = container.getBoundingClientRect();
      const w = Math.max(200, Math.floor(rect.width));
      const h = Math.max(240, Math.floor(rect.height));
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);

      // Background radial telemetry gradient
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
      bg.addColorStop(0, '#0d1626');
      bg.addColorStop(1, '#060a11');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle blueprint grid dots
      ctx.fillStyle = 'rgba(56, 189, 248, 0.06)';
      for (let gx = 20; gx < w; gx += 28) {
        for (let gy = 20; gy < h; gy += 28) {
          ctx.fillRect(gx, gy, 1.2, 1.2);
        }
      }

      const cam = camRef.current;
      if (autoRotate && !cam.dragging) {
        cam.targetYaw += dt * 0.22;
      }
      cam.yaw += (cam.targetYaw - cam.yaw) * Math.min(1, dt * 8);
      cam.pitch += (cam.targetPitch - cam.pitch) * Math.min(1, dt * 8);

      const { yaw, pitch, zoom } = cam;

      // 1. Floor reference grid on q_C = 0 plane
      const gridSteps = 5;
      ctx.lineWidth = 1;
      for (let i = 0; i <= gridSteps; i++) {
        const f = i / gridSteps;
        const p1 = project(normalize([f * params.D.A, 0, 0]), w, h, yaw, pitch, zoom);
        const p2 = project(normalize([f * params.D.A, params.D.B, 0]), w, h, yaw, pitch, zoom);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();

        const p3 = project(normalize([0, f * params.D.B, 0]), w, h, yaw, pitch, zoom);
        const p4 = project(normalize([params.D.A, f * params.D.B, 0]), w, h, yaw, pitch, zoom);
        ctx.beginPath();
        ctx.moveTo(p3.sx, p3.sy);
        ctx.lineTo(p4.sx, p4.sy);
        ctx.stroke();
      }

      // 2. Axes with glowing labels
      const origin = project(normalize([0, 0, 0]), w, h, yaw, pitch, zoom);
      const axA = project(normalize([params.D.A * 1.12, 0, 0]), w, h, yaw, pitch, zoom);
      const axB = project(normalize([0, params.D.B * 1.12, 0]), w, h, yaw, pitch, zoom);
      const axC = project(normalize([0, 0, params.D.C * 1.22]), w, h, yaw, pitch, zoom);

      const drawAxis = (
        end: { sx: number; sy: number },
        color: string,
        label: string
      ) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(origin.sx, origin.sy);
        ctx.lineTo(end.sx, end.sy);
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText(label, end.sx + 6, end.sy + 4);
      };
      drawAxis(axA, '#38bdf8', `q_A (≤${params.D.A})`);
      drawAxis(axB, '#34d399', `q_B (≤${params.D.B})`);
      drawAxis(axC, '#fbbf24', `q_C (≤${params.D.C})`);

      // 3. Optional Night Shift expanded polytope wireframe
      if (nightPolytope) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
        ctx.lineWidth = 1.1;
        for (const e of nightPolytope.edges) {
          if (!e.isCapacityEdge) continue;
          const pa = project(normalize(e.a), w, h, yaw, pitch, zoom);
          const pb = project(normalize(e.b), w, h, yaw, pitch, zoom);
          ctx.beginPath();
          ctx.moveTo(pa.sx, pa.sy);
          ctx.lineTo(pb.sx, pb.sy);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. Translucent Feasible Polytope Faces (depth sorted)
      if (showFaces) {
        const projectedFaces = polytope.faces
          .map((face) => {
            const pts = face.vertices.map((v) =>
              project(normalize(v), w, h, yaw, pitch, zoom)
            );
            const avgDepth = pts.reduce((s, p) => s + p.depth, 0) / pts.length;
            return { face, pts, avgDepth };
          })
          .sort((a, b) => a.avgDepth - b.avgDepth);

        for (const { face, pts } of projectedFaces) {
          ctx.beginPath();
          pts.forEach((p, idx) => {
            if (idx === 0) ctx.moveTo(p.sx, p.sy);
            else ctx.lineTo(p.sx, p.sy);
          });
          ctx.closePath();

          if (face.label === 'M1 capacity') {
            ctx.fillStyle = 'rgba(249, 115, 22, 0.13)';
          } else if (face.label === 'M2 capacity') {
            ctx.fillStyle = 'rgba(236, 72, 153, 0.12)';
          } else if (face.label === 'qC >= 0') {
            ctx.fillStyle = 'rgba(16, 185, 129, 0.06)';
          } else {
            ctx.fillStyle = 'rgba(56, 189, 248, 0.045)';
          }
          ctx.fill();
        }
      }

      // 5. Polytope Wireframe Edges
      for (const e of polytope.edges) {
        const pa = project(normalize(e.a), w, h, yaw, pitch, zoom);
        const pb = project(normalize(e.b), w, h, yaw, pitch, zoom);
        ctx.strokeStyle = e.isCapacityEdge
          ? 'rgba(251, 146, 60, 0.62)'
          : 'rgba(148, 163, 184, 0.30)';
        ctx.lineWidth = e.isCapacityEdge ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(pa.sx, pa.sy);
        ctx.lineTo(pb.sx, pb.sy);
        ctx.stroke();
      }

      // 6. Discrete Integer Batch Lattice
      if (showLattice) {
        const isMipFocus = activeStage === 'MIP';
        for (const pt of bundle.feasibleLattice) {
          const p = project(normalize([pt.qA, pt.qB, pt.qC]), w, h, yaw, pitch, zoom);
          const onZeroC = pt.qC === 0;
          const r = isMipFocus ? (onZeroC ? 2.1 : 1.35) : 1.25;
          ctx.fillStyle = profitColor(pt.realProfit);
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 7. Trajectory connecting LP -> QP -> NLP -> MIP
      const stageOrder: StageId[] = ['LP', 'QP', 'NLP', 'MIP'];
      const stagePts = stageOrder.map((id) => {
        const s = bundle.stages[id];
        const v3 = normalize([s.q.A, s.q.B, s.q.C]);
        const proj = project(v3, w, h, yaw, pitch, zoom);
        screenPointsRef.current[id] = { x: proj.sx, y: proj.sy };
        return { id, s, v3, proj };
      });

      // Draw connecting progression spine
      ctx.save();
      ctx.lineWidth = 2.2;
      for (let i = 0; i < stagePts.length - 1; i++) {
        const a = stagePts[i];
        const b = stagePts[i + 1];
        const grad = ctx.createLinearGradient(a.proj.sx, a.proj.sy, b.proj.sx, b.proj.sy);
        grad.addColorStop(0, STAGE_COLORS[a.id]);
        grad.addColorStop(1, STAGE_COLORS[b.id]);
        ctx.strokeStyle = grad;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(a.proj.sx, a.proj.sy);
        ctx.lineTo(b.proj.sx, b.proj.sy);
        ctx.stroke();
      }
      ctx.restore();

      // 8. Smoothly animated active reticle + vertical drop-line to q_C = 0 plane
      const activeSol = bundle.stages[activeStage];
      const targetV = normalize([activeSol.q.A, activeSol.q.B, activeSol.q.C]);
      cursorRef.current.x += (targetV.x - cursorRef.current.x) * Math.min(1, dt * 10);
      cursorRef.current.y += (targetV.y - cursorRef.current.y) * Math.min(1, dt * 10);
      cursorRef.current.z += (targetV.z - cursorRef.current.z) * Math.min(1, dt * 10);

      const curProj = project(cursorRef.current, w, h, yaw, pitch, zoom);
      const floorProj = project(
        { x: cursorRef.current.x, y: normalize([0, 0, 0]).y, z: cursorRef.current.z },
        w,
        h,
        yaw,
        pitch,
        zoom
      );
      const activeCol = STAGE_COLORS[activeStage];

      // Drop-line to q_C = 0 floor
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = activeCol;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(curProj.sx, curProj.sy);
      ctx.lineTo(floorProj.sx, floorProj.sy);
      ctx.stroke();
      ctx.fillStyle = activeCol;
      ctx.beginPath();
      ctx.arc(floorProj.sx, floorProj.sy, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Pulsing halo on active solution
      const pulse = 10 + Math.sin(now * 0.005) * 4;
      ctx.strokeStyle = activeCol;
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.arc(curProj.sx, curProj.sy, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // 9. Draw all 4 stage beacons & labels
      for (const { id, s, proj } of stagePts) {
        const isActive = id === activeStage;
        const isHover = id === hoveredStage;
        const col = STAGE_COLORS[id];
        const radius = isActive ? 7.5 : isHover ? 6.5 : 5;

        // Glow
        ctx.save();
        ctx.shadowColor = col;
        ctx.shadowBlur = isActive ? 18 : 8;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#070b12';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        // Smart non-overlapping floating tag offsets per stage
        const label = `${id}`;
        const valRounded = Math.round(s.reality.realProfit);
        const sub = `${valRounded >= 0 ? '+' : '-'}€${Math.abs(valRounded).toLocaleString('en-US')}`;

        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        const tw = Math.max(ctx.measureText(label).width, isActive ? ctx.measureText(sub).width : 0) + 14;
        const th = isActive ? 30 : 20;

        const offsetMap: Record<StageId, { dx: number; dy: number }> = {
          LP: { dx: 12, dy: -22 },
          QP: { dx: -tw - 12, dy: -20 },
          NLP: { dx: -tw - 12, dy: 14 },
          MIP: { dx: 12, dy: 16 },
        };
        const off = offsetMap[id];
        const bx = Math.max(8, Math.min(w - tw - 8, proj.sx + off.dx));
        const by = Math.max(th / 2 + 8, Math.min(h - th / 2 - 44, proj.sy + off.dy));

        // Subtle leader line from beacon to pill
        ctx.strokeStyle = isActive ? col : 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(proj.sx, proj.sy);
        ctx.lineTo(bx + (off.dx < 0 ? tw : 0), by);
        ctx.stroke();

        ctx.fillStyle = isActive ? 'rgba(9, 15, 26, 0.94)' : 'rgba(9, 15, 26, 0.82)';
        ctx.strokeStyle = isActive ? col : 'rgba(148, 163, 184, 0.3)';
        ctx.lineWidth = isActive ? 1.4 : 1;

        ctx.beginPath();
        ctx.roundRect(bx, by - th / 2, tw, th, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = col;
        ctx.fillText(label, bx + 7, by - (isActive ? 2 : -3.5));
        if (isActive) {
          ctx.fillStyle = s.reality.realProfit < 0 ? '#fda4af' : '#e2e8f0';
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.fillText(sub, bx + 7, by + 10);
        }
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [polytope, nightPolytope, bundle, activeStage, hoveredStage, showLattice, showFaces, autoRotate, params, scaleMax, latticeRange]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    // Check if clicking near one of the 4 stage beacons
    for (const id of ['MIP', 'NLP', 'QP', 'LP'] as StageId[]) {
      const p = screenPointsRef.current[id];
      if (Math.hypot(mx - p.x, my - p.y) < 18) {
        onSelectStage(id);
        return;
      }
    }

    setAutoRotate(false);
    camRef.current.dragging = true;
    camRef.current.lastX = e.clientX;
    camRef.current.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (camRef.current.dragging) {
      const dx = e.clientX - camRef.current.lastX;
      const dy = e.clientY - camRef.current.lastY;
      camRef.current.lastX = e.clientX;
      camRef.current.lastY = e.clientY;
      camRef.current.targetYaw += dx * 0.009;
      camRef.current.targetPitch = Math.max(
        -0.1,
        Math.min(1.45, camRef.current.targetPitch + dy * 0.008)
      );
      return;
    }

    let found: StageId | null = null;
    for (const id of ['MIP', 'NLP', 'QP', 'LP'] as StageId[]) {
      const p = screenPointsRef.current[id];
      if (Math.hypot(mx - p.x, my - p.y) < 18) {
        found = id;
        break;
      }
    }
    setHoveredStage(found);
  };

  const handlePointerUp = () => {
    camRef.current.dragging = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    camRef.current.zoom = Math.max(
      0.65,
      Math.min(1.8, camRef.current.zoom - e.deltaY * 0.0008)
    );
  };

  const activeSol = bundle.stages[activeStage];

  return (
    <div className="panel-card flex flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#38bdf8]" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-200">
              3D Feasible Polytope & Batch Lattice
            </h2>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Drag to orbit • Click beacons • Orange planes = Machine M1/M2 capacity cuts
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setShowLattice((v) => !v)}
            className={`telemetry-chip ${showLattice ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300' : ''}`}
            title="Toggle discrete integer batch lattice"
          >
            <Grid3x3 className="h-3 w-3" />
            Lattice
          </button>
          <button
            onClick={() => setShowFaces((v) => !v)}
            className={`telemetry-chip ${showFaces ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300' : ''}`}
            title="Toggle polytope faces"
          >
            <Layers className="h-3 w-3" />
            Planes
          </button>
          <button
            onClick={() => setAutoRotate((v) => !v)}
            className={`telemetry-chip ${autoRotate ? 'border-amber-500/50 bg-amber-500/15 text-amber-300' : ''}`}
            title="Toggle slow auto-orbit"
          >
            {autoRotate ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            Orbit
          </button>
          <button
            onClick={() => setCameraPreset(0.68, 0.44)}
            className="telemetry-chip"
            title="Reset isometric camera"
          >
            <RotateCcw className="h-3 w-3" />
            Iso
          </button>
          <button
            onClick={() => setCameraPreset(0.02, 1.38)}
            className="telemetry-chip"
            title="Top view (A-B plane)"
          >
            <Eye className="h-3 w-3" />
            A-B Top
          </button>
        </div>
      </div>

      <div ref={containerRef} className="relative h-[360px] w-full select-none">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onWheel={handleWheel}
          className={`h-full w-full ${hoveredStage ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'}`}
        />

        {/* Bottom-left coordinate readout */}
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-slate-700/70 bg-slate-950/85 px-3 py-2 backdrop-blur-md">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Active Solution Coordinate ({activeSol.shortTitle})
          </div>
          <div className="mt-1 flex items-center gap-3 font-mono text-xs">
            <span className="text-sky-400">q_A={activeSol.q.A.toFixed(1)}</span>
            <span className="text-emerald-400">q_B={activeSol.q.B.toFixed(1)}</span>
            <span className="text-amber-400">q_C={activeSol.q.C.toFixed(1)}</span>
          </div>
        </div>

        {/* Bottom-right legend */}
        <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-3 rounded-lg border border-slate-800/80 bg-slate-950/80 px-2.5 py-1.5 text-[10px] text-slate-400 backdrop-blur-md">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Loss
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-sky-400" />
            Mid
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Peak MIP ({bundle.mipFeasibleCount.toLocaleString()} lots)
          </span>
        </div>
      </div>
    </div>
  );
};
