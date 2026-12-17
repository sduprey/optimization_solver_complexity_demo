# Operations Research & Public Transit Optimization Showcase

Interactive visual demos, mathematical explainer PDFs, and Pyomo/Gurobi notebooks covering optimization from Linear Programming to Mixed-Integer, Conic, Stochastic/Robust, and Predict-then-Optimize pipelines.

## 1. Interactive Web Demos

### A. OptiForge — From LP to MIP (`demo/`)
- **URL (local dev)**: `http://localhost:5173/`
- **Run**: `cd demo && npm run dev`
- **What it shows**: One production factory modeled progressively as **LP → QP → NLP (SOCP) → MIP (MISOCP)** with a 3D rotatable feasible polytope, live factory floor & machine wear reactors, Promised vs. Real Profit illusion gap, Kelley outer-approximation cuts, and live sliders.

### B. TransitOR Command Suite — 5 Public Transit OR Workstreams (`transit-or-suite/`)
- **URL (local dev)**: `http://localhost:5174/`
- **Run**: `cd transit-or-suite && npm run dev`
- **5 Live Interactive Modules**:
  1. **DS #1 — Tram Driver Rostering**: 10×7 rotating driver roster matrix comparing Manual Greedy vs. OR ILP/CP (11h rest rule, max streaks, coverage, fairness equity).
  2. **Lead DS + DS #2–3 — Real-Time Bus & Rail Regulation**: Animated 10-station corridor + Marey time-space diagram showing Bus Bunching vs. Rolling-Horizon Holding, Short-Turning & TSP Priority.
  3. **DS #4 — Weather-Resilient Transport Plan**: 4-scenario climate stress test (Clear, Heatwave, Ice, Flood) comparing Deterministic vs. Two-Stage Stochastic vs. Robust CVaR fleet allocation.
  4. **DS #5 — Incident Field Staff Dispatch**: Interactive clickable 12-station 3-line city transit map comparing Nearest-Agent Greedy vs. Exact Skill-Matched Assignment MIP under SLA $T_{\max}$.
  5. **DS #6 — ML Absence Forecasting → Reserve Sizing**: 14-day probabilistic fan chart, SHAP feature attribution, Newsvendor critical fractile optimizer, and live handoff button pushing forecasted absences straight into DS #1 Tram Rostering.

### C. MathLab RO — 6 Visual Mathematical Mini-Apps (`math-lab-suite/`)
- **URL (local dev)**: `http://localhost:5175/`
- **Run**: `cd math-lab-suite && npm run dev`
- **What it shows**: A portal hosting **6 visual, KaTeX-powered interactive mini-apps** mirroring `notebooks/00_*.ipynb` through `notebooks/05_*.ipynb` 1-to-1, with live sliders dynamically updating SVG plots and LaTeX equations, expandable step-by-step proofs, complete symbol-by-symbol notation dictionaries, and direct links in every app to the matching French Math PDF and `.ipynb` notebook.

## 2. Mathematical & Algorithmic Explainer PDFs (`docs/`)

- `docs/Optimization_LP_to_MIP_Mathematical_Guide.pdf` — 6-page deep dive into Simplex, KKT QP, exact rotated SOCP for $h^{3/2}$, Kelley Outer Approximation, and MISOCP Branch-and-Bound.
- `docs/transit-or/00_Transit_OR_Suite_Master_Guide.pdf` — Unified architecture & mathematical taxonomy across all 5 transit workstreams.
- `docs/transit-or/01_Tram_Rostering_Math_Explainer.pdf` — Direct ILP, fairness linearization, Set Partitioning, Column Generation & CP-SAT.
- `docs/transit-or/02_Realtime_Regulation_Math_Explainer.pdf` — Bus bunching instability, Excess Wait Time (EWT) derivation, Rolling-Horizon MIP + Heuristics.
- `docs/transit-or/03_Weather_Robust_Math_Explainer.pdf` — Flaw of Averages, Two-Stage Stochastic Programming with Recourse, Min-Max Regret & CVaR.
- `docs/transit-or/04_Incident_Dispatch_Math_Explainer.pdf` — Bipartite Assignment MIP, Total Unimodularity vs. True MIP, Maximal Covering Location Problem (MCLP).
- `docs/transit-or/05_ML_Absence_Forecast_Math_Explainer.pdf` — Conformal Quantile ML, Newsvendor Critical Fractile derivation, Predict-then-Optimize feedback loop.

## 3. Companion French Python Notebooks (`notebooks/`)

Each French mathematical monograph (`docs/transit-or/00..05`) has a 1-to-1 executable French Jupyter notebook (`notebooks/00..05`) with all LaTeX formulas preserved, step-by-step theorem verifications in Python (Pyomo + HiGHS / Gurobi + LightGBM + SciPy), embedded Matplotlib plots, and guided experiments:

- `notebooks/00_fondements_ro.ipynb` — Géométrie LP, convexité & Hessienne, dualité & prix marginaux, KKT, coin de Nemhauser–Wolsey & Branch-and-Bound pas à pas.
- `notebooks/01_roulement_tramway_ds1.ipynb` — ILP compact 12×14, preuve numérique de la coupe de clique Nuit, Fortet 35h, Génération de Colonnes + Bellman RCSPP en direct, automate DFA.
- `notebooks/02_regulation_temps_reel_ds23.ipynb` — Dynamique Newell–Potts 2D, Monte Carlo EWT (200k voyageurs), stabilité spectrale $\gamma > \rho$, régulateur QP/MIQP MPC.
- `notebooks/03_plan_climatique_cvar_ds4.ipynb` — Inégalité de Jensen, chaîne $\text{WS} \ge \text{RP} \ge \text{EEV}$, coupes de Benders tracées itération par itération, CVaR Rockafellar–Uryasev & frontière de Pareto.
- `notebooks/04_dispatch_agents_tu_ds5.ipynb` — Floyd–Warshall, preuve numérique de Totale Unimodularité (LP pur entier), Hongrois 3×3 pas à pas, contre-exemple MCLP $\det(A) = 2$, crise 5 incidents FIFO vs MIP.
- `notebooks/05_prevision_absenteisme_newsvendor_ds6.ipynb` — Équivalence Brut/Net, Newsvendor discret entier, intégrale gaussienne, LightGBM MSE vs Pinball Loss ($q^* = 0.8434$), Prédiction Conforme, valeurs de Shapley (SHAP) exactes.

## 4. Original Python / Pyomo / Gurobi Notebooks
- `GUROBI_optimisation_LP_QP_NLP_MIP.ipynb` / `.py`
- `optimisation_LP_QP_NLP_MIP.ipynb`
- `SOLVER.md`
