# OptiForge — From Linear to Mixed-Integer Optimization (Visual Demo)

An interactive **Industrial Factory Command Center** demonstrating how modeling fidelity transforms optimization decisions across four progressive stages:

1. **LP (Linear Programming)** — Fixed catalog prices & linear machine costs. Promises **€25,925**, yet **loses €2,305 in reality** due to market flooding, nonlinear machine wear, and fixed setup costs.
2. **QP (Quadratic Programming)** — Adds price elasticity $p_j(q_j) = a_j - b_j q_j$, halting market saturation and restoring positive real profit (**+€335**).
3. **NLP / SOCP (Second-Order Cone Programming)** — Incorporates exact convex machine wear $g_m(h_m) = \kappa_m h_m^{3/2} / \sqrt{\bar{H}_m}$ via two rotated second-order cones ($s^2 \le h, h^2 \le s z$), lifting real profit to **+€1,387**.
4. **MIP / MISOCP (Mixed-Integer Second-Order Cone)** — Introduces binary product-launch switches $y_j \in \{0,1\}$ and discrete integer batch lots $q_j = L_j n_j$. Drops Product C (saving €2,500 launch cost), eliminates partial-batch scrap, and hits the verified global optimum (**+€4,006**) with **zero illusion gap**.

## Visual Features

- **Interactive 3D Feasible Polytope & Batch Lattice**: Orbit, zoom, inspect the linear machine capacity planes ($M_1, M_2$), view all feasible integer batch combinations colored by real profit, and trace the LP → QP → NLP → MIP trajectory.
- **Live Animated Factory Floor & Machine Thermal Reactors**: Watch conveyors, discrete batch pallets vs. partial-batch scrap, binary launch breakers, and thermal wear gauges reacting at 60 FPS.
- **Promised vs. Real Profit & Reality P&L Waterfall**: Instantly exposes the "Model Illusion Gap" between what each formulation promises and what the factory actually earns.
- **Nonlinear Physics & Kelley Outer-Approximation Lab**: Explore concave quadratic revenue curves, convex $h^{3/2}$ wear curves, Kelley tangent cuts (Stage 4a), and exact rotated SOCP reformulation (Stage 4b).
- **Live Parameter Lab & Scenario Presets**: Drag sliders for launch costs, price elasticity, machine wear, batch sizes, and an optional binary **Night Shift** toggle.
- **Math & Pyomo / Gurobi Inspector**: KaTeX equations and ready-to-copy Pyomo + Gurobi snippets, plus a standalone `gurobi_verify.py` script.

## Run Locally

```bash
npm install
npm run dev
```

## Verify Browser Solver

```bash
npm run test:solver
```

## Cross-Verify with Local Gurobi / Pyomo

```bash
pip install pyomo gurobipy
python gurobi_verify.py
```
