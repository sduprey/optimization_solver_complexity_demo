# Solvers

This page explains the solvers used in `optimisation_LP_QP_NLP_MIP.ipynb` and the main alternatives. It groups them two ways: **free or paid**, and **run on your own machine or on a server**.

## 1. Modelling language and solver

A **modelling language** is where you write the problem: variables, constraints and objective. A **solver** is the engine that computes the solution. The notebook writes every model once in **Pyomo**, and then a single line picks the solver:

```python
pyo.SolverFactory("highs").solve(m)                    # local solver
pyo.SolverManagerFactory("neos").solve(m, opt="knitro") # remote solver on NEOS
```

Changing solver therefore never means rewriting the model.

## 2. Which solver handles which problem

| Class | Description | Typical solvers |
|---|---|---|
| **LP** | linear objective, linear constraints | HiGHS, CLP, GLPK, Gurobi, CPLEX, Xpress, MOSEK |
| **QP** (convex) | quadratic objective with a positive semi-definite matrix | HiGHS, OSQP, Gurobi, CPLEX, MOSEK |
| **NLP** | smooth non-linear functions | Ipopt, Knitro, CONOPT, SNOPT |
| **MILP** | LP with some integer or binary variables | HiGHS, CBC, SCIP, Gurobi, CPLEX, Xpress |
| **MINLP** | NLP with some integer variables | Bonmin (local optimum), Couenne, SCIP, BARON (global optimum), Knitro |

**Local vs global optimum.** On a convex problem, a local optimum is also global, so Ipopt or Bonmin are enough. On a non-convex problem you need a *global* solver (Couenne, BARON, SCIP, Gurobi for non-convex quadratics) to be sure there is no better solution.

## 3. Free solvers (open source)

| Solver | Classes | Notes |
|---|---|---|
| **HiGHS** | LP, convex QP, MILP | The fastest open-source LP/MILP solver today. `pip install highspy`. **Used in the notebook.** |
| **Ipopt** (COIN-OR) | NLP | Interior-point method that finds a local optimum. **Used in the notebook.** |
| **Bonmin** (COIN-OR) | convex MINLP | Branch-and-bound or outer approximation built on Ipopt and CBC. Installed by the notebook. |
| **Couenne** (COIN-OR) | non-convex MINLP | Global optimum by spatial branch-and-bound. **Used in the notebook for step 4b.** |
| **CBC / CLP** (COIN-OR) | MILP / LP | The older open-source standard, slower than HiGHS. |
| **GLPK** | LP, MILP | Simple and widely packaged, but slow on large models. |
| **SCIP** | MILP, MINLP (global) | Under the Apache 2.0 licence since version 8, and among the best non-commercial solvers. |
| **OR-Tools** (Google) | LP, MILP, CP-SAT | CP-SAT is excellent for scheduling and combinatorial problems. |
| **OSQP, ECOS, SCS, Clarabel** | convex QP / conic | Typically called from CVXPY. |

In the notebook, `idaes get-extensions` downloads pre-compiled Ipopt, Bonmin and Couenne binaries, so nothing has to be compiled.

## 4. Paid solvers (commercial)

| Solver | Classes | Notes |
|---|---|---|
| **Gurobi** | LP, QP, MILP, MIQP, non-convex quadratic, NLP (v12+) | The market leader in MILP speed. |
| **CPLEX** (IBM) | LP, QP, MILP | A historical reference, still very strong. |
| **FICO Xpress** | LP, QP, MILP, MINLP | Strong on MILP. Also comes with a global solver. |
| **MOSEK** | LP, conic (SOCP, SDP), MILP | The best choice for conic and convex optimisation. |
| **COPT** (Cardinal) | LP, QP, MILP, SDP | Recent, and fast on LP. |
| **Knitro** (Artelys) | NLP, MINLP | The commercial reference for non-linear problems. |
| **BARON** | MINLP (global) | The reference for non-convex global optimisation. |
| **CONOPT, SNOPT, MINOS** | NLP | Often bought together with GAMS or AMPL. |

**Free ways to use paid solvers:**
- **Academic licences**: Gurobi, CPLEX, MOSEK, Xpress and Knitro are free for students and researchers, on a named, renewable licence.
- **Size-limited versions**: `pip install gurobipy` or `cplex` installs a solver capped at about 2,000 variables and constraints. That is enough for teaching.
- **NEOS Server** (see below): free remote access for non-commercial use.

Using any of them in production needs a paid licence, which can cost thousands of euros a year.

## 5. On your laptop vs on a server

### Locally: laptop or Colab

The solver runs on the same machine as Python.

- **Pros**: no network, no queue, confidential data, unlimited iterations.
- **Cons**: you have to install the binaries, and the machine's CPU and RAM set the limit.
- Installing the free solvers takes one line:
  `pip install pyomo highspy idaes-pse && idaes get-extensions`
- **Google Colab** counts as "local" here: the solver runs on the Colab virtual machine, which is free but runs your session on a temporary virtual machine. This is the setup the notebook was designed for.

### On a server: NEOS and the cloud

The model is sent over the network and the solution comes back.

- **NEOS Server** (University of Wisconsin, https://neos-server.org) is free and gives access to more than 60 solvers, including commercial ones (Knitro, BARON, CPLEX, Gurobi, Xpress, MOSEK). Its limits:
  - you must provide an e-mail address (the `NEOS_EMAIL` environment variable);
  - jobs wait in a queue;
  - run time is capped (about 8 hours);
  - the model is sent to a third party, so never send confidential data;
  - it is for non-commercial use only.
- **Commercial cloud services**: Gurobi Cloud / Instant Cloud, IBM Decision Optimization (CPLEX on watsonx / Cloud Pak), FICO Xpress Insight, and solver containers on AWS, Azure or GCP. These suit production and large models, and are billed by usage or licence.

## 6. Summary

| | **Local** (laptop / Colab) | **Server** |
|---|---|---|
| **Free** | HiGHS, Ipopt, Bonmin, Couenne, CBC, GLPK, SCIP, OR-Tools | NEOS (open-source *and* commercial solvers, academic use) |
| **Paid** | Gurobi, CPLEX, Xpress, MOSEK, Knitro, BARON (licence; free academic or size-limited versions exist) | Gurobi Cloud, IBM Decision Optimization, FICO cloud, cloud containers |

## 7. What the notebook does

| Step | Problem | Solver chosen | Where it runs |
|---|---|---|---|
| 1 | LP | HiGHS | local |
| 2 | convex QP | HiGHS | local |
| 3 | convex NLP | Ipopt | local, then NEOS, then fallback |
| 4a | linearised MILP | HiGHS (branch-and-cut) | local |
| 4b | exact MINLP | Couenne | local, then NEOS |

For the non-linear steps, `resoudre_nl(m, solver)` tries three options in turn:
1. the **local** binary installed through IDAES;
2. **NEOS**, if `NEOS_EMAIL` is set;
3. a fallback that **runs anywhere**: HiGHS with outer approximation, which adds tangent cuts until the linear model matches the real functions. This is how Bonmin-OA works.

## 8. Choosing a solver in practice

1. Start with **HiGHS** for LP, QP and MILP. It is free and fast.
2. For non-linear problems, use **Ipopt** if the problem is convex, **Couenne** or **SCIP** if it is not.
3. If the problem is too slow, try **linearising it into a MILP**. MILP solvers are far more mature than MINLP solvers.
4. If it is still too slow, try a **commercial solver**, first on NEOS or with an academic or trial licence, and buy a licence only if the speed-up is worth it.
