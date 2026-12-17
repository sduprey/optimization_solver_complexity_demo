#!/usr/bin/env python3
"""
Gurobi / Pyomo Cross-Verification Script for OptiForge Demo
-----------------------------------------------------------
Reproduces the exact 4 models (LP -> QP -> NLP/SOCP -> MIP/MISOCP)
from the notebook using Pyomo + Gurobi local (gurobipy) and verifies
against exhaustive enumeration.

Install once:
    pip install pyomo gurobipy
Run:
    python gurobi_verify.py
"""
import itertools
import math
import pyomo.environ as pyo

P = ["A", "B", "C"]
M = ["M1", "M2"]

a = {"A": 120, "B": 100, "C": 90}
b = {"A": 0.20, "B": 0.15, "C": 0.30}
c = {"A": 40, "B": 35, "C": 45}
D = {"A": 300, "B": 400, "C": 200}
t = {
    ("A", "M1"): 1.0, ("B", "M1"): 0.8, ("C", "M1"): 1.5,
    ("A", "M2"): 0.5, ("B", "M2"): 1.2, ("C", "M2"): 0.7,
}
H = {"M1": 400, "M2": 400}
kappa = {"M1": 8, "M2": 10}
Hnom = {"M1": 120, "M2": 120}
F = {"A": 2000, "B": 1500, "C": 2500}
L = {"A": 20, "B": 25, "C": 10}

GUROBI = pyo.SolverFactory("gurobi_direct")


def machine_cost(m, h):
    return kappa[m] * h ** 1.5 / math.sqrt(Hnom[m])


def real_profit(q):
    Q = {j: L[j] * math.floor(q[j] / L[j] + 1e-6) for j in P}
    h = {m: sum(t[j, m] * Q[j] for j in P) for m in M}
    margin = sum((a[j] - b[j] * Q[j] - c[j]) * Q[j] for j in P)
    mach = sum(machine_cost(m, h[m]) for m in M)
    launch = sum(F[j] for j in P if Q[j] > 0)
    return margin - mach - launch, Q


def base_model():
    m = pyo.ConcreteModel()
    m.q = pyo.Var(P, bounds=lambda m, j: (0, D[j]))
    m.h = pyo.Var(M, bounds=lambda m, k: (0, H[k]))
    m.def_h = pyo.Constraint(M, rule=lambda m, k: m.h[k] == sum(t[j, k] * m.q[j] for j in P))
    return m


def add_conic_wear(m):
    m.z = pyo.Var(M, bounds=(0, None))
    m.s = pyo.Var(M, bounds=(0, None))
    m.cone_s = pyo.Constraint(M, rule=lambda m, k: m.s[k] ** 2 <= m.h[k])
    m.cone_z = pyo.Constraint(M, rule=lambda m, k: m.h[k] ** 2 <= m.s[k] * m.z[k])
    return sum(kappa[k] / math.sqrt(Hnom[k]) * m.z[k] for k in M)


def run():
    if not GUROBI.available(exception_flag=False):
        print("Gurobi is not installed. Run: pip install pyomo gurobipy")
        return

    # 1. LP
    m_lp = base_model()
    m_lp.obj = pyo.Objective(
        expr=sum((a[j] - c[j]) * m_lp.q[j] for j in P) - sum(kappa[k] * m_lp.h[k] for k in M),
        sense=pyo.maximize,
    )
    GUROBI.solve(m_lp)
    q_lp = {j: pyo.value(m_lp.q[j]) for j in P}

    # 2. QP
    m_qp = base_model()
    m_qp.obj = pyo.Objective(
        expr=sum((a[j] - b[j] * m_qp.q[j] - c[j]) * m_qp.q[j] for j in P) - sum(kappa[k] * m_qp.h[k] for k in M),
        sense=pyo.maximize,
    )
    GUROBI.solve(m_qp)
    q_qp = {j: pyo.value(m_qp.q[j]) for j in P}

    # 3. NLP (SOCP)
    m_nlp = base_model()
    wear = add_conic_wear(m_nlp)
    m_nlp.obj = pyo.Objective(
        expr=sum((a[j] - b[j] * m_nlp.q[j] - c[j]) * m_nlp.q[j] for j in P) - wear,
        sense=pyo.maximize,
    )
    GUROBI.solve(m_nlp)
    q_nlp = {j: pyo.value(m_nlp.q[j]) for j in P}

    # 4. MIP (MISOCP)
    m_mip = base_model()
    Nmax = {j: D[j] // L[j] for j in P}
    m_mip.n = pyo.Var(P, domain=pyo.NonNegativeIntegers, bounds=lambda m, j: (0, Nmax[j]))
    m_mip.y = pyo.Var(P, domain=pyo.Binary)
    m_mip.lots = pyo.Constraint(P, rule=lambda m, j: m.q[j] == L[j] * m.n[j])
    m_mip.launch = pyo.Constraint(P, rule=lambda m, j: m.n[j] <= Nmax[j] * m.y[j])
    wear_mip = add_conic_wear(m_mip)
    m_mip.obj = pyo.Objective(
        expr=sum((a[j] - b[j] * m_mip.q[j] - c[j]) * m_mip.q[j] for j in P)
        - wear_mip
        - sum(F[j] * m_mip.y[j] for j in P),
        sense=pyo.maximize,
    )
    GUROBI.solve(m_mip)
    q_mip = {j: max(0.0, pyo.value(m_mip.q[j])) for j in P}

    for label, mod, q in [
        ("1. LP", m_lp, q_lp),
        ("2. QP", m_qp, q_qp),
        ("3. NLP (SOCP)", m_nlp, q_nlp),
        ("4. MIP (MISOCP)", m_mip, q_mip),
    ]:
        rp, Q = real_profit(q)
        print(
            f"{label:16s} | q=({q['A']:5.1f}, {q['B']:5.1f}, {q['C']:5.1f}) "
            f"| Promised={pyo.value(mod.obj):9,.2f} € | Real={rp:9,.2f} €"
        )

    best = max(
        (real_profit(q)[0], q)
        for n in itertools.product(*[range(D[j] // L[j] + 1) for j in P])
        for q in [{j: n[i] * L[j] for i, j in enumerate(P)}]
        if all(sum(t[j, k] * q[j] for j in P) <= H[k] + 1e-9 for k in M)
    )
    print(f"\nExhaustive Enumeration Optimum: {best[0]:,.2f} € with q={best[1]}")


if __name__ == "__main__":
    run()
