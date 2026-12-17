import { FactoryParams } from './types';
import { enumeratePolytopeVertices, getFeasibleHalfSpaces } from './solver';

export interface PolytopeFace {
  label: string;
  normal: [number, number, number];
  vertices: [number, number, number][];
}

export interface PolytopeEdge {
  a: [number, number, number];
  b: [number, number, number];
  isCapacityEdge: boolean;
}

export interface PolytopeGeometry {
  vertices: [number, number, number][];
  faces: PolytopeFace[];
  edges: PolytopeEdge[];
}

function cross(
  u: [number, number, number],
  v: [number, number, number]
): [number, number, number] {
  return [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  ];
}

function dot(u: [number, number, number], v: [number, number, number]): number {
  return u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
}

function norm(u: [number, number, number]): [number, number, number] {
  const l = Math.hypot(u[0], u[1], u[2]) || 1;
  return [u[0] / l, u[1] / l, u[2] / l];
}

/**
 * Constructs the exact 3D convex feasible polytope (faces & edges) for
 * (qA, qB, qC) bounded by demand box and machine capacities M1, M2.
 */
export function buildFeasiblePolytope(
  params: FactoryParams,
  useNightShiftCapacity = false
): PolytopeGeometry {
  const planes = getFeasibleHalfSpaces(params, useNightShiftCapacity);
  const vertices = enumeratePolytopeVertices(params, useNightShiftCapacity);
  const faces: PolytopeFace[] = [];
  const edgeMap = new Map<string, PolytopeEdge>();

  for (const plane of planes) {
    const nLen = Math.hypot(plane.n[0], plane.n[1], plane.n[2]) || 1;
    const onPlane = vertices.filter((v) => {
      const dist = Math.abs(dot(plane.n, v) - plane.rhs) / nLen;
      return dist < 1e-3;
    });
    if (onPlane.length < 3) continue;

    // Centroid of face
    const cx = onPlane.reduce((s, v) => s + v[0], 0) / onPlane.length;
    const cy = onPlane.reduce((s, v) => s + v[1], 0) / onPlane.length;
    const cz = onPlane.reduce((s, v) => s + v[2], 0) / onPlane.length;

    const unitN = norm(plane.n);
    const ref: [number, number, number] =
      Math.abs(unitN[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    const uAxis = norm(cross(unitN, ref));
    const vAxis = cross(unitN, uAxis);

    // Sort polygon vertices counter-clockwise around outward normal
    const sorted = [...onPlane].sort((p1, p2) => {
      const d1: [number, number, number] = [p1[0] - cx, p1[1] - cy, p1[2] - cz];
      const d2: [number, number, number] = [p2[0] - cx, p2[1] - cy, p2[2] - cz];
      const ang1 = Math.atan2(dot(d1, vAxis), dot(d1, uAxis));
      const ang2 = Math.atan2(dot(d2, vAxis), dot(d2, uAxis));
      return ang1 - ang2;
    });

    faces.push({
      label: plane.label,
      normal: unitN,
      vertices: sorted,
    });

    const isCap = plane.label.includes('capacity');
    for (let i = 0; i < sorted.length; i++) {
      const a = sorted[i];
      const b = sorted[(i + 1) % sorted.length];
      const ka = `${Math.round(a[0] * 10)},${Math.round(a[1] * 10)},${Math.round(a[2] * 10)}`;
      const kb = `${Math.round(b[0] * 10)},${Math.round(b[1] * 10)},${Math.round(b[2] * 10)}`;
      const key = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
      const existing = edgeMap.get(key);
      if (!existing) {
        edgeMap.set(key, { a, b, isCapacityEdge: isCap });
      } else if (isCap) {
        existing.isCapacityEdge = true;
      }
    }
  }

  return {
    vertices,
    faces,
    edges: Array.from(edgeMap.values()),
  };
}
