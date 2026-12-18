#!/usr/bin/env python
# coding: utf-8

# # De l'optimisation linéaire au Mixed Integer Programming avec Gurobi : un même problème, quatre modèles
# 
# On reprend **le même problème de production** et on le modélise de plus en plus fidèlement :
# 
# | Étape | Modèle | Ce qu'on ajoute |
# |---|---|---|
# | 1 | **LP** | prix fixes, coûts linéaires |
# | 2 | **QP** | le prix baisse quand on inonde le marché |
# | 3 | **NLP** | le coût machine croît plus vite que les heures (usure, énergie) |
# | 4 | **MIP** | coûts de lancement par produit et production par lots entiers |
# 
# **Le juge de paix** : chaque solution est évaluée avec la même fonction `profit_reel(q)`, qui simule la réalité (prix réels, coûts réels, lots entiers, coûts de lancement). Un modèle peut se promettre un gros profit et en réalité perdre de l'argent : on verra que c'est exactement ce qui arrive au LP.
# 
# **Où ça tourne** : cette version utilise **Gurobi en local** (sur ton PC ou sur Colab), via Pyomo (`SolverFactory("gurobi_direct")`).
# 
# - `pip install gurobipy` fournit une **licence restreinte gratuite** (environ 2 000 variables et 2 000 contraintes), largement suffisante ici. Pour des modèles plus gros, il faut une licence académique ou commerciale.
# - Gurobi résout le LP, le QP, le MILP et les problèmes **coniques du second ordre** (SOCP, MISOCP). Le coût machine $h^{3/2}$ n'est pas quadratique, mais on peut le **réécrire exactement avec deux contraintes coniques** : le NLP devient un SOCP, et le MINLP un MISOCP, que Gurobi résout à l'optimum global.
# 
# *Version open source (HiGHS, Ipopt, Couenne, NEOS) : `optimisation_LP_QP_NLP_MIP.ipynb`.*

# ## 0. Installation et configuration

# %%


# Dépendances (une fois) : pip install pyomo gurobipy pandas matplotlib


# %%


import math, itertools
import pandas as pd
import matplotlib.pyplot as plt
import pyomo.environ as pyo

# --- Gurobi local, via son API Python (gurobipy) --------------------------------
# Sans fichier de licence, gurobipy tourne avec sa licence restreinte gratuite.
# Avec une licence académique/commerciale (gurobi.lic), aucune ligne à changer.
GUROBI = pyo.SolverFactory("gurobi_direct")
print("Gurobi local :", "disponible" if GUROBI.available(exception_flag=False) else "absent")
import gurobipy
print("Version :", ".".join(map(str, gurobipy.gurobi.version())))


# ## 1. Le problème et la « réalité »
# 
# Une usine fabrique trois produits $j \in \{A, B, C\}$ sur deux machines $m \in \{M_1, M_2\}$. On choisit les quantités $q_j \ge 0$.
# 
# **Ce qui se passe vraiment :**
# 
# - **Prix de vente** : il baisse avec la quantité mise sur le marché, $p_j(q_j) = a_j - b_j\, q_j$.
# - **Coût variable** : $c_j$ par unité.
# - **Heures machine** : $h_m = \sum_j t_{jm}\, q_j \le H_m$.
# - **Coût d'exploitation machine** (énergie, usure, heures supplémentaires) : il est *convexe*, $g_m(h_m) = \kappa_m\, h_m^{3/2} / \sqrt{\bar H_m}$, et vaut $\kappa_m$ €/h au régime nominal $\bar H_m$.
# - **Lancement** d'un produit : coût fixe $F_j$ dès que $q_j > 0$.
# - **Lots** : on ne vend que des lots complets de taille $L_j$, donc la quantité réellement vendue est $Q_j = L_j \lfloor q_j / L_j \rfloor$.
# 
# $$
# \text{profit réel}(q) = \sum_j \big(a_j - b_j Q_j - c_j\big) Q_j \;-\; \sum_m g_m(h_m(Q)) \;-\; \sum_j F_j\, \mathbb{1}[Q_j > 0]
# $$

# %%


P = ["A", "B", "C"]          # produits
M = ["M1", "M2"]             # machines

a = {"A": 120, "B": 100, "C": 90}        # prix « catalogue » (prix à faible volume), €/u
b = {"A": 0.20, "B": 0.15, "C": 0.30}    # baisse du prix par unité vendue
c = {"A": 40, "B": 35, "C": 45}          # coût variable, €/u
D = {"A": 300, "B": 400, "C": 200}       # taille du marché, u
t = {("A","M1"): 1.0, ("B","M1"): 0.8, ("C","M1"): 1.5,     # h machine / u
     ("A","M2"): 0.5, ("B","M2"): 1.2, ("C","M2"): 0.7}
H     = {"M1": 400, "M2": 400}           # capacité, h
kappa = {"M1": 8,   "M2": 10}            # coût machine au régime nominal, €/h
Hnom  = {"M1": 120, "M2": 120}           # régime nominal, h
F = {"A": 2000, "B": 1500, "C": 2500}    # coût de lancement, €
L = {"A": 20,   "B": 25,   "C": 10}      # taille de lot, u

def cout_machine(m, h):
    return kappa[m] * h**1.5 / math.sqrt(Hnom[m])

def profit_reel(q):
    # Simule la réalité pour un plan de production q (dict produit -> quantité).
    Q = {j: L[j] * math.floor(q[j] / L[j] + 1e-6) for j in P}          # lots complets seulement
    h = {m: sum(t[j, m] * Q[j] for j in P) for m in M}
    marge   = sum((a[j] - b[j] * Q[j] - c[j]) * Q[j] for j in P)
    machine = sum(cout_machine(m, h[m]) for m in M)
    lancement = sum(F[j] for j in P if Q[j] > 0)
    return marge - machine - lancement, Q

resultats = []   # on y range chaque étape
def enregistrer(etape, solveur, m, q):
    reel, Q = profit_reel(q)
    promis = pyo.value(m.obj)
    resultats.append({"étape": etape, "solveur": solveur, **{f"q_{j}": round(q[j], 1) for j in P},
                      "profit promis par le modèle": round(promis), "profit réel": round(reel)})
    print(f"{etape} [{solveur}]  q = { {j: round(q[j],1) for j in P} }")
    print(f"   lots vendus = {Q}")
    print(f"   profit promis : {promis:10,.0f} €   |   profit réel : {reel:10,.0f} €")


# ### Outils de résolution
# 
# `resoudre(m)` lance Gurobi et vérifie que l'optimum est prouvé.
# 
# **Le coût machine en forme conique.** Gurobi n'accepte pas $h^{3/2}$ tel quel via Pyomo, mais cette fonction convexe se réécrit **exactement** avec deux contraintes quadratiques convexes (cônes de second ordre), grâce à une variable auxiliaire $s \ge 0$ :
# 
# $$
# z \ge h^{3/2}
# \iff
# \exists\, s \ge 0 :\quad s^2 \le h, \qquad h^2 \le s\, z .
# $$
# 
# En effet, si $s > 0$, $s \le \sqrt h$ donne $z \ge h^2 / s \ge h^2/\sqrt h = h^{3/2}$ ; si $s = 0$, $h^2 \le 0$ impose $h = 0$ et $z \ge 0 = h^{3/2}$. Réciproquement, $s = \sqrt h$ convient. Comme $z$ est un coût (coefficient $-\kappa_m/\sqrt{\bar H_m} < 0$ dans un max), l'optimiseur le pousse vers le bas : à l'optimum, $z = h^{3/2}$ exactement. Ce n'est **pas** une approximation. Gurobi reconnaît $h^2 \le s z$ (avec $s, z \ge 0$) comme un cône de second ordre « tourné ».

# %%


def resoudre(m):
    res = GUROBI.solve(m)
    tc = res.solver.termination_condition
    assert tc == pyo.TerminationCondition.optimal, f"Gurobi n'a pas trouvé l'optimum : {tc}"
    return res

def cout_machine_conique(m):
    # Ajoute z_m >= h_m^1.5 (exact, 2 cônes) et renvoie le coût machine sum_m kappa_m z_m / sqrt(Hnom_m)
    m.z = pyo.Var(M, bounds=(0, None))
    m.s = pyo.Var(M, bounds=(0, None))
    m.cone_s = pyo.Constraint(M, rule=lambda m, k: m.s[k]**2 <= m.h[k])
    m.cone_z = pyo.Constraint(M, rule=lambda m, k: m.h[k]**2 <= m.s[k] * m.z[k])
    return sum(kappa[k] / math.sqrt(Hnom[k]) * m.z[k] for k in M)


# ### Approximation externe (Kelley), utilisée à l'étape 4a
# 
# Pour comparer, on garde aussi la voie « tout linéaire ». Les non-linéarités sont **séparables** : le revenu est concave et le coût machine convexe. On remplace chacune par une variable d'épigraphe, contrainte par des **tangentes** :
# 
# $$
# r_j \le R_j(\hat q) + R_j'(\hat q)\,(q_j - \hat q), \qquad
# z_m \ge g_m(\hat h) + g_m'(\hat h)\,(h_m - \hat h).
# $$
# 
# On résout le MILP obtenu avec Gurobi, on ajoute des tangentes au point trouvé, et on recommence jusqu'à ce que l'approximation coïncide avec les vraies fonctions **au point trouvé**. C'est le principe des solveurs MINLP de type *outer approximation*, comme Bonmin-OA.
# 
# **Pourquoi ça donne une borne valide.** $R_j$ est concave : chaque tangente est **au-dessus** de sa courbe, donc $r_j \le$ tangentes autorise au moins $r_j = R_j(q_j)$. $g_m$ est convexe : chaque tangente est **en dessous**, donc $z_m \ge$ tangentes autorise au moins $z_m = g_m(h_m)$. Le problème approché est une **relaxation** du vrai problème : son optimum est un majorant du vrai profit optimal.
# 
# **Pourquoi on peut s'arrêter, et pourquoi ça s'arrête.** L'`ecart` calculé dans le code vaut (profit promis par la relaxation) $-$ (vrai profit au point trouvé) $\ge 0$. S'il est nul, le point trouvé est réalisable pour le vrai problème et atteint le majorant : il est **optimal**. Sinon, la nouvelle tangente est exacte au point $(\hat q, \hat h)$ et l'élimine. Quand $q_j = L_j n_j$ (étape 4a), $h$ ne prend qu'un nombre fini de valeurs : l'algorithme termine en un nombre fini d'itérations. En variables continues, la convergence n'est qu'asymptotique (Kelley, 1960), d'où la tolérance `tol`.

# %%


def ajouter_tangentes(m, q_hat, h_hat):
    for j in P:
        R  = (a[j] - b[j] * q_hat[j] - c[j]) * q_hat[j]
        dR = a[j] - c[j] - 2 * b[j] * q_hat[j]
        m.coupes.add(m.r[j] <= R + dR * (m.q[j] - q_hat[j]))
    for k in M:
        hh = max(h_hat[k], 1e-3)
        g  = cout_machine(k, hh)
        dg = 1.5 * kappa[k] * math.sqrt(hh) / math.sqrt(Hnom[k])
        m.coupes.add(m.z[k] >= g + dg * (m.h[k] - hh))

def approximation_externe(m, tol=1e-6, max_iter=100):
    # m doit contenir : q, h, r (revenu net approché), z (coût machine approché), coupes, obj
    for frac in (0.25, 0.5, 0.75, 1.0):           # quelques tangentes initiales
        ajouter_tangentes(m, {j: frac * D[j] for j in P}, {k: frac * H[k] for k in M})
    for it in range(1, max_iter + 1):
        resoudre(m)
        q_hat = {j: pyo.value(m.q[j]) for j in P}
        h_hat = {k: pyo.value(m.h[k]) for k in M}
        ecart = sum(pyo.value(m.r[j]) - (a[j] - b[j]*q_hat[j] - c[j]) * q_hat[j] for j in P) \
              + sum(cout_machine(k, h_hat[k]) - pyo.value(m.z[k]) for k in M)
        if ecart < tol * max(1, abs(pyo.value(m.obj))):
            break
        ajouter_tangentes(m, q_hat, h_hat)
    print(f"Approximation externe : {it} itérations, écart final {ecart:.2e} €")


# ## 2. Étape 1 : programmation linéaire (LP)
# 
# Hypothèses simplificatrices : on vend au prix catalogue $a_j$ tant qu'il y a de la demande, et une heure machine coûte toujours $\kappa_m$.
# 
# $$
# \begin{aligned}
# \max_{q}\quad & \sum_j (a_j - c_j)\, q_j \;-\; \sum_m \kappa_m h_m \\
# \text{s.c.}\quad & h_m = \textstyle\sum_j t_{jm} q_j \le H_m, \qquad 0 \le q_j \le D_j .
# \end{aligned}
# $$

# %%


def modele_base():
    m = pyo.ConcreteModel()
    m.q = pyo.Var(P, bounds=lambda m, j: (0, D[j]))
    m.h = pyo.Var(M, bounds=lambda m, k: (0, H[k]))
    m.def_h = pyo.Constraint(M, rule=lambda m, k: m.h[k] == sum(t[j, k] * m.q[j] for j in P))
    return m

m_lp = modele_base()
m_lp.obj = pyo.Objective(expr=sum((a[j] - c[j]) * m_lp.q[j] for j in P)
                              - sum(kappa[k] * m_lp.h[k] for k in M), sense=pyo.maximize)
resoudre(m_lp)
q_lp = {j: pyo.value(m_lp.q[j]) for j in P}
enregistrer("1. LP", "Gurobi (local)", m_lp, q_lp)


# Le LP promet environ 26 000 € mais **perd de l'argent en réalité** : il sature la demande de A comme si le prix ne bougeait pas, alors qu'à 300 unités le prix réel de A tombe de 120 € à 60 €.

# ## 3. Étape 2 : programmation quadratique (QP)
# 
# On intègre l'élasticité-prix : le revenu $(a_j - b_j q_j)\, q_j$ est **quadratique concave**. Maximiser $f$ revient à minimiser $-f = \sum_j b_j q_j^2 - \dots$, dont la hessienne $Q = 2\,\mathrm{diag}(b)$ est définie positive ($b_j > 0$) : c'est un **QP convexe** (objectif convexe, contraintes linéaires). Tout minimum local y est global, et la stricte convexité le rend unique, donc Gurobi le résout à l'optimum global.
# 
# $$
# \max_{q}\ \sum_j (a_j - b_j q_j - c_j)\, q_j - \sum_m \kappa_m h_m
# \quad \text{s.c. mêmes contraintes.}
# $$

# %%


m_qp = modele_base()
m_qp.obj = pyo.Objective(expr=sum((a[j] - b[j] * m_qp.q[j] - c[j]) * m_qp.q[j] for j in P)
                              - sum(kappa[k] * m_qp.h[k] for k in M), sense=pyo.maximize)
resoudre(m_qp)
q_qp = {j: pyo.value(m_qp.q[j]) for j in P}
enregistrer("2. QP", "Gurobi (local)", m_qp, q_qp)


# On produit moins et on ne casse plus les prix : le profit réel redevient positif.
# 
# Ici aucune contrainte n'est active ($h_{M_1} \approx 357$ h, $h_{M_2} \approx 300$ h $< 400$ h, $q_j < D_j$) : l'optimum est simplement le sommet de chaque parabole, où la dérivée s'annule, $q_j^* = \dfrac{a_j - c_j - \sum_m \kappa_m t_{jm}}{2 b_j}$, soit $67/0{,}4 = 167{,}5$ pour A, $46{,}6/0{,}3 \approx 155{,}3$ pour B et $26/0{,}6 \approx 43{,}3$ pour C.
# 
# Mais le modèle sous-estime encore le coût machine : le vrai coût vaut $\kappa_m h_m \sqrt{h_m/\bar H_m}$, soit environ $1{,}7$ fois le coût linéaire à 357 h.

# ## 4. Étape 3 : programmation non linéaire (NLP)
# 
# On remplace le coût machine linéaire par le vrai coût convexe $g_m(h_m) = \kappa_m h_m^{3/2}/\sqrt{\bar H_m}$ :
# 
# $$
# \max_{q}\ \sum_j (a_j - b_j q_j - c_j)\, q_j - \sum_m \kappa_m \frac{h_m^{3/2}}{\sqrt{\bar H_m}}
# \quad \text{s.c. mêmes contraintes.}
# $$
# 
# Il est **convexe** : $g_m''(h) = \tfrac34 \kappa_m h^{-1/2}/\sqrt{\bar H_m} > 0$, donc l'objectif (revenu concave moins coût convexe) est concave sur un polyèdre. Le problème n'est plus quadratique, mais grâce à la **forme conique** du coût machine c'est un **SOCP** : Gurobi le résout par sa méthode barrière (points intérieurs), et comme il est convexe, l'optimum trouvé est global.

# %%


m_nlp = modele_base()
cout = cout_machine_conique(m_nlp)
m_nlp.obj = pyo.Objective(expr=sum((a[j] - b[j] * m_nlp.q[j] - c[j]) * m_nlp.q[j] for j in P) - cout,
                          sense=pyo.maximize)
resoudre(m_nlp)
q_nlp = {j: pyo.value(m_nlp.q[j]) for j in P}
enregistrer("3. NLP (SOCP)", "Gurobi barrière (local)", m_nlp, q_nlp)


# Le plan est plus prudent sur les heures machine et le profit réel progresse encore. Pourtant, les trois produits sont toujours lancés, et chacun coûte 1 500 à 2 500 € de lancement pour une marge parfois faible. **Aucun modèle continu ne peut voir ce coût fixe** : il faut une décision binaire.

# ## 5. Étape 4 : programmation en nombres entiers mixtes (MIP)
# 
# On ajoute ce qu'aucun modèle continu ne peut représenter :
# 
# - $y_j \in \{0,1\}$ : lance-t-on le produit $j$ ?
# - $n_j \in \mathbb{Z}_+$ : nombre de lots, avec $q_j = L_j n_j$.
# 
# $$
# \begin{aligned}
# \max_{q, n, y}\quad & \sum_j (a_j - b_j q_j - c_j)\, q_j \;-\; \sum_m \kappa_m \frac{h_m^{3/2}}{\sqrt{\bar H_m}} \;-\; \sum_j F_j\, y_j \\
# \text{s.c.}\quad & q_j = L_j\, n_j, \qquad n_j \le \lfloor D_j / L_j \rfloor \, y_j, \\
# & h_m = \textstyle\sum_j t_{jm} q_j \le H_m, \qquad n_j \in \mathbb{Z}_+,\ y_j \in \{0,1\}.
# \end{aligned}
# $$
# 
# **Ce que fait la contrainte $n_j \le N_j^{\max} y_j$**, avec $N_j^{\max} = \lfloor D_j/L_j \rfloor$ : si $y_j = 0$, elle force $n_j = 0$, donc $q_j = 0$ ; si $y_j = 1$, elle redonne $n_j \le N_j^{\max}$, borne déjà imposée par $q_j \le D_j$. Elle traduit donc exactement « produire $\Rightarrow$ payer $F_j$ » sans rien interdire d'autre. ($y_j = 1$ avec $n_j = 0$ reste possible, mais jamais optimal puisque $F_j > 0$.) C'est un *big-M* **serré** : $N_j^{\max}$ est le plus petit $M$ valide si l'on ne regarde que la demande (avec la capacité de $M_2$, B ne peut pas dépasser 13 lots : $M_B = 13$ serait encore plus serré). Dans la relaxation continue, $y_j \ge n_j / N_j^{\max}$ fait payer au moins $F_j\, n_j / N_j^{\max}$ ; avec un $M$ plus grand on paierait moins, la borne serait plus lâche et le branch-and-bound plus long.
# 
# Ce modèle est un **MINLP**, qu'on résout de deux façons :
# 
# - **4a. MILP local** : on linéarise. Le revenu est remplacé par ses **cordes entre deux lots consécutifs** : $r_j \le$ chaque corde. $R_j$ étant concave, la droite d'une corde est sous la courbe entre ses deux lots et au-dessus ailleurs, donc le minimum des cordes est l'interpolation affine par morceaux de $R_j$, **égale à $R_j$ en chaque multiple de $L_j$**. Comme $q_j = L_j n_j$, c'est exact, sans approximation. Le coût machine est approché par des tangentes ajoutées itérativement. Gurobi résout chaque MILP par branch-and-cut.
# - **4b. MINLP exact** : on garde le revenu quadratique et le coût machine sous **forme conique**. Le modèle devient un **MISOCP** (MIP avec cônes), que Gurobi résout par branch-and-bound à l'optimum global, en une seule résolution.

# %%


def modele_mip():
    m = modele_base()
    Nmax = {j: D[j] // L[j] for j in P}
    m.n = pyo.Var(P, domain=pyo.NonNegativeIntegers, bounds=lambda m, j: (0, Nmax[j]))
    m.y = pyo.Var(P, domain=pyo.Binary)
    m.lots     = pyo.Constraint(P, rule=lambda m, j: m.q[j] == L[j] * m.n[j])
    m.lancement = pyo.Constraint(P, rule=lambda m, j: m.n[j] <= Nmax[j] * m.y[j])   # big-M serré
    return m, Nmax

# ---- 4a. MILP linéarisé, résolu en local par Gurobi ----
m_milp, Nmax = modele_mip()
m_milp.r = pyo.Var(P); m_milp.z = pyo.Var(M, bounds=(0, None))
m_milp.coupes = pyo.ConstraintList()
R = lambda j, q: (a[j] - b[j] * q - c[j]) * q
for j in P:                                    # cordes exactes entre lots consécutifs
    for k in range(Nmax[j]):
        q0, q1 = L[j] * k, L[j] * (k + 1)
        pente = (R(j, q1) - R(j, q0)) / L[j]
        m_milp.coupes.add(m_milp.r[j] <= R(j, q0) + pente * (m_milp.q[j] - q0))
m_milp.obj = pyo.Objective(expr=sum(m_milp.r[j] for j in P) - sum(m_milp.z[k] for k in M)
                                - sum(F[j] * m_milp.y[j] for j in P), sense=pyo.maximize)
approximation_externe(m_milp)
q_milp = {j: pyo.value(m_milp.q[j]) for j in P}
enregistrer("4a. MILP linéarisé", "Gurobi branch-and-cut (local)", m_milp, q_milp)


# %%


# ---- 4b. MINLP exact = MISOCP, résolu par Gurobi (global) ----
m_minlp, _ = modele_mip()
cout = cout_machine_conique(m_minlp)
m_minlp.obj = pyo.Objective(expr=sum((a[j] - b[j] * m_minlp.q[j] - c[j]) * m_minlp.q[j] for j in P)
                                 - cout - sum(F[j] * m_minlp.y[j] for j in P), sense=pyo.maximize)
resoudre(m_minlp)
q_minlp = {j: max(0.0, pyo.value(m_minlp.q[j])) for j in P}   # max : supprime un -0.0 numérique
enregistrer("4b. MINLP exact (MISOCP)", "Gurobi branch-and-bound (local)", m_minlp, q_minlp)


# Le MIP **abandonne le produit C** : sa marge ne couvre pas ses 2 500 € de lancement. Il concentre la capacité sur A et B, en lots complets. C'est le seul modèle dont le profit promis correspond (aux arrondis près) au profit réel, parce que c'est le seul qui décrit vraiment la réalité.
# 
# **Comment lire l'écart promis / réel.** Pour tout plan $q$ réalisable, le profit réel est la valeur de l'objectif du MINLP au point $(Q, n, y = \mathbb{1}[Q > 0])$ : le meilleur profit réel possible est donc l'optimum du MINLP, 4 006 €. Le NLP est une **relaxation** du MINLP (on oublie l'intégrité et les coûts fixes $F_j \ge 0$) : sa promesse de 7 554 € est un vrai **majorant**, et l'écart de 3 548 € mesure ce que coûtent les décisions discrètes. Le LP et le QP ne sont pas des relaxations (le coût machine linéaire surestime le vrai coût sous $\bar H_m$ et le sous-estime au-dessus) : leur promesse ne borne rien, c'est une pure erreur de modèle.

# ## 6. Synthèse

# %%


df = pd.DataFrame(resultats).set_index("étape")
print(df.to_string())

fig, ax = plt.subplots(figsize=(9, 4.5))
x = range(len(df))
ax.bar([i - 0.2 for i in x], df["profit promis par le modèle"], width=0.4, label="promis par le modèle", color="#b8c4d6")
ax.bar([i + 0.2 for i in x], df["profit réel"], width=0.4, label="réel", color="#2f5d8a")
for i, v in zip(x, df["profit réel"]):
    ax.annotate(f"{v:,.0f} €", (i + 0.2, v), ha="center", va="bottom" if v >= 0 else "top", fontsize=9)
ax.axhline(0, color="black", lw=0.8)
ax.set_xticks(list(x)); ax.set_xticklabels(df.index)
ax.set_ylabel("€"); ax.set_title("Profit promis vs profit réel à chaque raffinement")
ax.legend(); ax.spines[["top", "right"]].set_visible(False)
plt.tight_layout(); plt.show()


# ### Vérification par énumération exhaustive
# 
# Le problème est assez petit (16 × 17 × 21 combinaisons de lots) pour tester toutes les solutions et confirmer que le MIP a bien trouvé l'optimum réel.

# %%


meilleur = max(
    (profit_reel(q)[0], q)
    for n in itertools.product(*[range(D[j] // L[j] + 1) for j in P])
    for q in [{j: n[i] * L[j] for i, j in enumerate(P)}]
    if all(sum(t[j, k] * q[j] for j in P) <= H[k] + 1e-9 for k in M)
)
print(f"Optimum par énumération : {meilleur[0]:,.0f} €  avec q = {meilleur[1]}")
print(f"MIP (étape 4b)          : {profit_reel(q_minlp)[0]:,.0f} €  avec q = { {j: round(q_minlp[j]) for j in P} }")
print(f"MIP (étape 4a)          : {profit_reel(q_milp)[0]:,.0f} €  avec q = { {j: round(q_milp[j]) for j in P} }")


# ## 7. À retenir
# 
# 1. **Un modèle plus riche donne une meilleure décision**, pas forcément un meilleur objectif *affiché*. Le LP affiche le plus gros profit et donne le pire résultat réel.
# 2. **Les décisions discrètes** (lancer ou non un produit, produire par lots) ne se voient qu'avec des variables entières. Ici, elles multiplient le profit réel par près de 3 (de 1 387 € à 4 006 €).
# 3. **Reformuler plutôt qu'approcher** : une fonction convexe comme $h^{3/2}$ s'écrit exactement avec des cônes de second ordre. Le NLP devient un SOCP et le MINLP un MISOCP, que Gurobi résout à l'optimum global, sans tangentes ni solveur non linéaire.
# 4. **Gurobi en local** : `pip install gurobipy` suffit pour des modèles de cette taille (licence restreinte gratuite). Au-delà, il faut une licence académique (gratuite) ou commerciale. Changer de solveur ne change pas le modèle Pyomo : comparer avec `optimisation_LP_QP_NLP_MIP.ipynb` (HiGHS, Ipopt, Couenne).
# 
# **Pour aller plus loin** : Gurobi 12+ accepte aussi des fonctions non linéaires générales (via `gurobipy` directement, `addGenConstrNL`). Augmente les coûts de lancement $F_j$ pour voir le MIP abandonner B, ou ajoute une variable binaire « équipe de nuit » qui augmente $H_m$ moyennant un coût fixe.
