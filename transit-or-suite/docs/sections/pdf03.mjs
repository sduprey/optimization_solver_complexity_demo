import { I, D, wrapDoc } from './shared.mjs';

export const pdf03 = wrapDoc(
  '03 · Plan de Transport Résilient aux Aléas Climatiques — Stochastique, Benders & CVaR',
  '#10b981',
  'CHANTIER DS #4 · PLANIFICATION ROBUSTE ET ADAPTATION AUX ALÉAS CLIMATIQUES',
  'Cours mathématique d’optimisation stochastique et robuste à deux étapes : dictionnaire des notations, inégalité de Jensen (et ses hypothèses), chaîne WS ≥ RP ≥ EEV (EVPI & VSS), dérivation duale des coupes d’optimalité de Benders et des coupes de faisabilité de Farkas avec exemple chiffré, démonstration (règle de Leibniz) du théorème de Rockafellar–Uryasev (CVaR), linéarisation du regret Min-Max et code Pyomo commenté en français.',
  [
    'Preuve Jensen',
    'WS ≥ RP ≥ EEV (VSS & EVPI)',
    'Recours 2 Étapes',
    'Benders & Lemme de Farkas',
    'Preuve CVaR Leibniz',
    'Regret Min-Max',
  ],
  `
  <h2><span class="num-tag">1.</span> Problème Métier et Dictionnaire Complet des Notations</h2>
  <p>
    Face à l’intensification des aléas climatiques (canicules affectant l’autonomie des bus électriques, gel des caténaires tramway,
    inondations coupant les voiries basses), un opérateur de transport doit composer sa flotte <strong>avant</strong>
    de connaître la météo (décision d’<strong>Étape 1</strong>, dite « ici et maintenant »), puis réaffecter les véhicules
    une fois l’aléa révélé (décision de <strong>recours d’Étape 2</strong>, dite « attendre et voir »). Tous les chiffres ci-dessous proviennent
    du notebook 03 (flotte de ${I('B = 40')} véhicules, 2 corridors de demandes 62 % et 38 %).
  </p>

  <table class="flow-table">
    <thead>
      <tr><th>Symbole</th><th>Type / Domaine</th><th>Signification métier et valeurs dans la démo</th></tr>
    </thead>
    <tbody>
      <tr><td class="nowrap">${I('x = (x_{\\text{tram}}, x_{\\text{ebus}}, x_{\\text{nav}})^\\top')}</td><td>${I('\\mathcal{X} \\subset \\mathbb{Z}_+^3')}</td><td>Décision d’Étape 1 : nombre de rames Tram, Bus électriques et Navettes engagées, sous budget ${I('\\sum_k x_k \\le B')} (${I('B = 40')}).</td></tr>
      <tr><td class="nowrap">${I('\\omega \\in \\Omega,\\; p_\\omega')}</td><td>Scénario fini</td><td>Aléa climatique réalisé : ${I('\\Omega = \\{\\text{Clair},\\; \\text{Canicule},\\; \\text{Gel},\\; \\text{Crue}\\}')} de probabilités ${I('p_\\omega = 0.50,\\, 0.20,\\, 0.18,\\, 0.12')} (${I('\\sum_\\omega p_\\omega = 1')}).</td></tr>
      <tr><td class="nowrap">${I('y_\\omega \\in \\mathbb{R}_+^{n_2}')}</td><td>Recours Étape 2</td><td>Réaffectation des véhicules sur les corridors dans le scénario ${I('\\omega')}.</td></tr>
      <tr><td class="nowrap">${I('Q(x, \\omega) \\in [0, 100\\%]')}</td><td>Fonction valeur</td><td>Part de la demande servie dans le scénario ${I('\\omega')} après recours optimal ${I('y_\\omega^*(x)')} (un LP pour chaque ${I('(x,\\omega)')}).</td></tr>
      <tr><td class="nowrap">${I('\\bar{\\omega} = \\mathbb{E}[\\omega]')}</td><td>Météo moyenne</td><td>Scénario fictif obtenu en remplaçant les paramètres aléatoires (ici les capacités par véhicule) par leurs espérances.</td></tr>
      <tr><td class="nowrap">${I('\\alpha \\in ]0, 1[')}</td><td>Niveau de confiance</td><td>Seuil de risque pour la VaR et la CVaR (ex. : ${I('\\alpha = 0.85')} → on surveille les ${I('1 - \\alpha = 15\\%')} pires cas, en probabilité).</td></tr>
      <tr><td class="nowrap">${I('c,\\; A,\\; b')}</td><td>Paramètres Étape 1</td><td>Coût d’engagement (${I('c \\in \\mathbb{R}^n')}), matrice (${I('A')}) et second membre (${I('b')}) des contraintes budgétaires (${I('Ax \\le b')}).</td></tr>
      <tr><td class="nowrap">${I('q_\\omega,\\; T_\\omega,\\; W_\\omega,\\; h_\\omega')}</td><td>Paramètres Étape 2</td><td>Dans le scénario ${I('\\omega')} : utilité du recours (${I('q_\\omega')}), matrice de couplage Étape 1→2 (${I('T_\\omega')}), matrice de recours (${I('W_\\omega')}) et second membre (${I('h_\\omega')}) ; contrainte ${I('T_\\omega x + W_\\omega y_\\omega \\le h_\\omega')}.</td></tr>
      <tr><td class="nowrap">${I('\\pi_\\omega,\\; r_\\omega,\\; \\theta_\\omega')}</td><td>Variables Benders</td><td>Variables duales du sous-problème ${I('\\omega')} (${I('\\pi_\\omega \\ge 0')}), rayon extrême dual de Farkas (${I('r_\\omega')}), et variable du Maître (${I('\\theta_\\omega')}) qui approxime ${I('Q(x, \\omega)')} par au-dessus.</td></tr>
      <tr><td class="nowrap">${I('\\eta \\in \\mathbb{R},\\; v_\\omega \\ge 0')}</td><td>Variables CVaR</td><td>Seuil scalaire libre (qui vaut ${I('\\text{VaR}_\\alpha')} à l’optimum) et déficit de queue ${I('v_\\omega = (\\eta - Q(x,\\omega))_+')} dans la linéarisation de Rockafellar–Uryasev.</td></tr>
      <tr><td class="nowrap">${I('Q^*(\\omega),\\; R')}</td><td>Regret Min-Max</td><td>Meilleur service atteignable si le scénario ${I('\\omega')} était connu d’avance, et variable ${I('R')} majorant le regret ${I('Q^*(\\omega) - Q(x,\\omega)')}.</td></tr>
    </tbody>
  </table>

  <h2><span class="num-tag">2.</span> Pourquoi Optimiser sur la Moyenne Échoue : Jensen et la Chaîne WS ≥ RP ≥ EEV</h2>
  <p>
    <strong>Intuition.</strong> La tentation naturelle consiste à remplacer les 4 scénarios météo par une « météo moyenne » ${I('\\bar{\\omega}')}
    et à résoudre un seul modèle déterministe. Mais le service est <em>plafonné</em> par la demande les bons jours, alors qu’il peut s’effondrer les mauvais jours :
    les gains des bons jours ne compensent pas les pertes des mauvais. La performance moyenne réelle est alors inférieure à la performance promise sur la moyenne.
    L’inégalité de Jensen formalise ce phénomène, <strong>sous une hypothèse de concavité qu’il faut vérifier</strong>.
  </p>

  <div class="box-flow box-rose">
    <div class="box-title">Théorème 1 (Inégalité de Jensen pour une Fonction Concave) — Démonstration en 3 Étapes</div>
    <p>
      <strong>Hypothèse :</strong> pour ${I('x')} fixé, ${I('\\omega \\mapsto Q(x, \\omega)')} est concave (où ${I('\\omega')} désigne le vecteur des paramètres aléatoires).
      <strong>Rappel (sur-gradient) :</strong> une fonction concave, même non dérivable, admet en tout point ${I('\\bar{\\omega}')} au moins un vecteur
      ${I('g \\in \\partial_\\omega Q(x, \\bar{\\omega})')} (<em>sur-gradient</em>) dont l’hyperplan tangent reste <strong>au-dessus</strong> du graphe :
      ${D(`\\forall \\omega, \\qquad Q(x, \\omega) \\;\\le\\; Q(x, \\bar{\\omega}) + g^\\top (\\omega - \\bar{\\omega}).`)}
    </p>
    <ol>
      <li><strong>Prendre l’espérance des deux côtés :</strong> l’espérance est croissante (si ${I('A \\le B')} partout alors ${I('\\mathbb{E}[A] \\le \\mathbb{E}[B]')}) :
        ${D(`\\mathbb{E}_\\omega\\big[Q(x, \\omega)\\big] \\;\\le\\; \\mathbb{E}_\\omega\\Big[Q(x, \\bar{\\omega}) + g^\\top (\\omega - \\bar{\\omega})\\Big].`)}
      </li>
      <li><strong>Linéarité de l’espérance :</strong> ${I('Q(x, \\bar{\\omega})')}, ${I('g')} et ${I('\\bar{\\omega}')} sont des <em>constantes</em> (elles ne dépendent pas de la réalisation de ${I('\\omega')}) :
        ${D(`\\mathbb{E}_\\omega\\Big[Q(x, \\bar{\\omega}) + g^\\top (\\omega - \\bar{\\omega})\\Big] \\;=\\; Q(x, \\bar{\\omega}) + g^\\top \\Big(\\underbrace{\\mathbb{E}_\\omega[\\omega]}_{=\\;\\bar{\\omega}} - \\bar{\\omega}\\Big) \\;=\\; Q(x, \\bar{\\omega}).`)}
      </li>
      <li><strong>Conclusion :</strong>
        ${D(`\\mathbb{E}_\\omega\\big[Q(x, \\omega)\\big] \\;\\le\\; Q\\big(x,\\; \\mathbb{E}[\\omega]\\big). \\qquad \\blacksquare`)}
      </li>
    </ol>
    <p>
      <strong>Quand l’hypothèse est-elle vraie ?</strong> Si l’aléa n’affecte que le <strong>second membre</strong> ${I('h_\\omega')} (demandes, capacités disponibles),
      la dualité (Section 3) donne ${I('Q(x,\\omega) = \\min_{\\pi \\in \\Pi} \\pi^\\top (h_\\omega - T x)')} : un minimum de fonctions affines de ${I('h_\\omega')}, donc une fonction
      <strong>concave</strong> de ${I('h_\\omega')}. En revanche, si l’aléa modifie les <strong>rendements</strong> qui multiplient ${I('y')} (la matrice ${I('W_\\omega')}),
      la concavité <strong>n’est plus garantie</strong>. Contre-exemple : un seul véhicule, qui peut servir le corridor 1 (rendement ${I('a')}) ou le corridor 2
      (rendement ${I('b')}), sans saturation : ${I('Q = \\max(a, b)')}, fonction <em>convexe</em> de ${I('(a,b)')}.
    </p>
    <p style="margin-bottom:0;">
      <strong>Dans notre modèle</strong>, la météo change les capacités par véhicule ${I('\\text{CAP}_{k,c}(\\omega)')}, qui sont dans ${I('W_\\omega')} : le théorème ne s’applique pas
      tel quel, et l’écart de Jensen est un <strong>constat numérique</strong>. Le plan déterministe ${I('x_{\\text{det}}^* = (26, 14, 0)')}, optimisé sur les capacités moyennes,
      promet ${I('Q(x_{\\text{det}}^*, \\bar{\\omega}) = 87.82\\%')} mais ne livre en moyenne que ${I('\\mathbb{E}[Q(x_{\\text{det}}^*, \\omega)] = 78.09\\%')} : surestimation de 9,74 points.
    </p>
  </div>

  <h3>2.1. Théorème d’ordonnancement : WS ≥ RP ≥ EEV (EVPI et VSS)</h3>
  <p>Trois repères fondamentaux (ici on <strong>maximise</strong> un service) :</p>
  <ul>
    <li><strong>Wait-and-See (Information Parfaite) :</strong> ${I('\\text{WS} = \\mathbb{E}_\\omega\\big[\\max_{x \\in \\mathcal{X}} Q(x, \\omega)\\big]')} : on choisit une flotte différente <em>après</em> avoir vu la météo (irréaliste, mais c’est une borne).</li>
    <li><strong>Problème de Recours (Optimum Stochastique) :</strong> ${I('\\text{RP} = \\max_{x \\in \\mathcal{X}} \\mathbb{E}_\\omega\\big[Q(x, \\omega)\\big]')}, atteint en ${I('x_{\\text{RP}}^*')} : une seule flotte choisie <em>avant</em> la météo, en tenant compte de tous les scénarios.</li>
    <li><strong>Solution Déterministe Évaluée en Réalité :</strong> ${I('x_{\\text{det}}^* \\in \\arg\\max_{x \\in \\mathcal{X}} Q(x, \\bar{\\omega})')} et ${I('\\text{EEV} = \\mathbb{E}_\\omega\\big[Q(x_{\\text{det}}^*, \\omega)\\big]')}.</li>
  </ul>
  <p>
    <strong>Preuve de ${I('\\text{WS} \\ge \\text{RP} \\ge \\text{EEV}')} (aucune hypothèse de concavité n’est nécessaire) :</strong>
    (1) Pour tout ${I('x \\in \\mathcal{X}')} et tout scénario ${I('\\omega')}, ${I('Q(x, \\omega) \\le \\max_{x\' \\in \\mathcal{X}} Q(x\', \\omega)')} par définition du maximum.
    En prenant l’espérance, ${I('\\mathbb{E}_\\omega[Q(x, \\omega)] \\le \\text{WS}')} pour <em>tout</em> ${I('x')} ; le maximum du membre de gauche sur ${I('x')} vérifie donc aussi ${I('\\text{RP} \\le \\text{WS}')}.
    (2) ${I('x_{\\text{det}}^*')} est <em>un</em> point particulier de ${I('\\mathcal{X}')} ; sa performance espérée ne peut dépasser le maximum sur ${I('\\mathcal{X}')} :
    ${I('\\text{EEV} \\le \\max_{x} \\mathbb{E}_\\omega[Q(x, \\omega)] = \\text{RP}')}. ${I('\\blacksquare')}
  </p>
  <p>
    On en déduit ${I('\\text{VSS} = \\text{RP} - \\text{EEV} \\ge 0')} (<strong>Valeur de la Solution Stochastique</strong> : ce que l’on gagne à modéliser l’incertitude
    plutôt que la moyenne) et ${I('\\text{EVPI} = \\text{WS} - \\text{RP} \\ge 0')} (<strong>Valeur de l’Information Parfaite</strong> : le maximum qu’il vaudrait la peine
    de payer pour une prévision météo parfaite). Pour un problème de <em>minimisation</em> de coût, toutes les inégalités s’inversent
    (${I('\\text{WS} \\le \\text{RP} \\le \\text{EEV}')}), et l’on définit ${I('\\text{VSS} = \\text{EEV} - \\text{RP}')}, ${I('\\text{EVPI} = \\text{RP} - \\text{WS}')}, toujours ${I('\\ge 0')}.
  </p>

  <div class="box box-amber">
    <div class="box-title">Exemple chiffré (notebook 03)</div>
    <p style="margin-bottom:0;">
      ${I('\\text{WS} = 90.05\\%')}, ${I('\\text{RP} = 84.30\\%')} (avec ${I('x_{\\text{RP}}^* = (20, 4, 16)')}), ${I('\\text{EEV} = 78.09\\%')}.
      Donc ${I('\\text{VSS} = 84.30 - 78.09 = \\mathbf{6.21}')} points et ${I('\\text{EVPI} = 90.05 - 84.30 = \\mathbf{5.75}')} points.
      <em>Indice de non-concavité :</em> si ${I('Q')} était conjointement concave en ${I('(x, \\omega)')}, on aurait aussi
      ${I('\\text{WS} \\le Q(x_{\\text{det}}^*, \\bar{\\omega})')} ; or ${I('90.05 > 87.82')}. (Le module interactif de la Transit OR Suite utilise un modèle simplifié
      à saturation exponentielle, dont le plan « déterministe » est optimisé sur le seul jour Clair : il donne VSS ≈ 2,4 pts et EVPI ≈ 3,6 pts.)
    </p>
  </div>

  <div class="box box-slate">
    <div class="box-title">À retenir (Section 2)</div>
    <p style="margin-bottom:0;">
      ${I('\\text{WS} \\ge \\text{RP} \\ge \\text{EEV}')} est <em>toujours</em> vrai (pour une maximisation) ; VSS et EVPI sont donc toujours ${I('\\ge 0')}.
      L’inégalité de Jensen ${I('\\mathbb{E}[Q(x,\\omega)] \\le Q(x, \\bar{\\omega})')}, elle, demande la concavité en ${I('\\omega')}, garantie seulement si l’aléa est dans le second membre.
    </p>
  </div>

  <h2><span class="num-tag">3.</span> Forme Extensive et Dérivation de la Décomposition de Benders</h2>
  <p>
    En écrivant simultanément la décision d’Étape 1 (${I('x')}) et toutes les décisions de recours (${I('y_\\omega')}), on obtient
    l’<strong>Équivalent Déterministe (Forme Extensive)</strong> :
  </p>
  ${D(`\\max_{x,\\; \\{y_\\omega\\}} \\quad -c^\\top x + \\sum_{\\omega \\in \\Omega} p_\\omega\\, q_\\omega^\\top y_\\omega \\qquad \\text{s.c.} \\quad A x \\le b, \\quad T_\\omega x + W_\\omega y_\\omega \\le h_\\omega \\;\\; (\\forall \\omega \\in \\Omega), \\quad x \\in \\mathbb{Z}_+^n,\\; y_\\omega \\ge 0.`)}
  <p>
    Avec ${I('|\\Omega| = 10\\,000')} scénarios, ce bloc devient gigantesque. Mais une fois ${I('x = \\hat{x}')} fixé, les scénarios ne se parlent plus :
    chaque ${I('Q(\\hat x, \\omega)')} est un petit LP indépendant. <strong>Idée de Benders :</strong> un <em>Problème Maître</em> choisit ${I('x')} en remplaçant chaque
    ${I('Q(\\cdot, \\omega)')} par une variable ${I('\\theta_\\omega')} bornée par des <em>coupes</em> linéaires ; les sous-problèmes fournissent ces coupes.
  </p>

  <div class="box-flow box-sky">
    <div class="box-title">Dérivation Duale des Coupes d’Optimalité de Benders et des Coupes de Faisabilité de Farkas</div>
    <p>
      Fixons ${I('\\hat{x}')}. Pour chaque scénario ${I('\\omega')}, écrivons le sous-problème de recours et son <strong>dual LP</strong> (Guide 00, Section 3) :
      ${D(`\\begin{aligned}
        (\\text{Primal } \\omega) \\qquad Q(\\hat{x}, \\omega) &= \\max_{y_\\omega \\ge 0} \\Big\\{ q_\\omega^\\top y_\\omega \\;:\\; W_\\omega y_\\omega \\le h_\\omega - T_\\omega \\hat{x} \\Big\\} \\\\
        (\\text{Dual } \\omega) \\qquad D(\\hat{x}, \\omega) &= \\min_{\\pi_\\omega \\ge 0} \\Big\\{ \\pi_\\omega^\\top (h_\\omega - T_\\omega \\hat{x}) \\;:\\; W_\\omega^\\top \\pi_\\omega \\ge q_\\omega \\Big\\}.
      \\end{aligned}`)}
    </p>
    <p>
      <strong>Observation clé :</strong> le domaine dual ${I('\\Pi_\\omega = \\{\\pi_\\omega \\ge 0 : W_\\omega^\\top \\pi_\\omega \\ge q_\\omega\\}')} <strong>ne dépend pas de ${I('\\hat{x}')}</strong> ;
      changer ${I('\\hat{x}')} ne modifie que l’objectif du dual. <strong>Dualité faible :</strong> pour <em>tout</em> ${I('\\pi \\in \\Pi_\\omega')} et tout ${I('y')} primal réalisable,
      ${I('q_\\omega^\\top y \\le (W_\\omega^\\top \\pi)^\\top y = \\pi^\\top W_\\omega y \\le \\pi^\\top (h_\\omega - T_\\omega x)')} (on utilise ${I('y \\ge 0')} puis ${I('\\pi \\ge 0')}).
      Donc ${I('Q(x, \\omega) \\le \\pi^\\top (h_\\omega - T_\\omega x)')} pour tout ${I('x')} : chaque point dual fournit un <strong>majorant affine</strong> de ${I('Q(\\cdot, \\omega)')}.
      Par Minkowski–Weyl, ${I('\\Pi_\\omega')} a un nombre <em>fini</em> de sommets ${I('\\mathcal{P}_\\omega')} et de rayons extrêmes ${I('\\mathcal{R}_\\omega')}. Deux cas :
    </p>
    <ol>
      <li><strong>Cas 1 — Primal réalisable et borné (Coupe d’Optimalité) :</strong>
        par dualité forte, le minimum dual est atteint en un sommet ${I('\\pi_\\omega^* \\in \\mathcal{P}_\\omega')}, et pour tout ${I('x')} rendant le primal réalisable et borné :
        ${D(`Q(x, \\omega) \\;=\\; \\min_{\\pi \\in \\mathcal{P}_\\omega} \\pi^\\top (h_\\omega - T_\\omega x).`)}
        C’est un minimum de fonctions affines de ${I('x')}, donc une fonction <strong>concave affine par morceaux</strong> de ${I('x')} (ici ${I('x')} est bien dans le second membre).
        Le sommet ${I('\\pi_\\omega^*')} trouvé en ${I('\\hat{x}')} donne une inégalité <strong>valable pour tout ${I('x')}</strong> (dualité faible) et <strong>exacte en ${I('\\hat{x}')}</strong> (dualité forte) :
        ${D(`\\theta_\\omega \\;\\le\\; (\\pi_\\omega^*)^\\top (h_\\omega - T_\\omega x) \\qquad (\\text{Coupe d’Optimalité de Benders}).`)}
      </li>
      <li><strong>Cas 2 — Primal infaisable pour ${I('\\hat{x}')} (Coupe de Faisabilité via Farkas) :</strong>
        <em>Lemme de Farkas :</em> le système ${I('W_\\omega y \\le h_\\omega - T_\\omega \\hat{x},\\; y \\ge 0')} n’a <strong>aucune solution</strong> si et seulement s’il existe
        ${I('r_\\omega \\ge 0')} avec ${I('W_\\omega^\\top r_\\omega \\ge 0')} et ${I('r_\\omega^\\top (h_\\omega - T_\\omega \\hat{x}) < 0')} (on peut prendre un rayon extrême ${I('r_\\omega \\in \\mathcal{R}_\\omega')} ;
        le dual est alors non borné vers ${I('-\\infty')} le long de ${I('\\pi_0 + t\\, r_\\omega')}, ${I('t \\to +\\infty')}).
        Inversement, si ${I('x')} rend le primal réalisable, la même chaîne d’inégalités que la dualité faible donne ${I('0 \\le r_\\omega^\\top W_\\omega y \\le r_\\omega^\\top (h_\\omega - T_\\omega x)')}. D’où la coupe :
        ${D(`r_\\omega^\\top (h_\\omega - T_\\omega x) \\;\\ge\\; 0 \\qquad (\\text{Coupe de Faisabilité de Benders / Farkas}),`)}
        qui élimine le point infaisable ${I('\\hat{x}')} sans jamais couper un ${I('x')} réalisable.
      </li>
    </ol>
    <p style="margin-bottom:0;">
      <strong>Convergence finie :</strong> le Maître est optimiste (${I('\\hat{\\theta}_\\omega \\ge Q(\\hat x, \\omega)')}). Si une itération renvoie un sommet ${I('\\pi_\\omega^*')} déjà présent dans les coupes,
      alors ${I('\\hat{\\theta}_\\omega \\le (\\pi_\\omega^*)^\\top (h_\\omega - T_\\omega \\hat{x}) = Q(\\hat{x}, \\omega)')}, donc ${I('\\hat{\\theta}_\\omega = Q(\\hat{x}, \\omega)')} et ${I('\\hat x')} est optimal.
      Chaque itération non optimale ajoute donc un sommet ou un rayon <em>nouveau</em> ; ces ensembles étant finis, Benders s’arrête en un nombre fini d’itérations
      sur l’optimum global. ${I('\\blacksquare')}
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Exemple chiffré (identique au notebook 03) : maximiser ${I('-2x + Q(x, \\text{Gel})')} pour ${I('x \\in [0, 35]')}</div>
    <p style="margin-bottom:0;">
      Prenons ${I('Q(x, \\text{Gel}) = \\max_{y \\ge 0}\\{10 y : y \\le 0.5 x,\\; y \\le 12\\}')} (chaque tram offre 0,5 unité de capacité sous gel, demande plafonnée à 12,
      valeur 10 par unité). Dual : ${I('\\min_{\\pi_1, \\pi_2 \\ge 0} \\{0.5 x\\, \\pi_1 + 12\\, \\pi_2 : \\pi_1 + \\pi_2 \\ge 10\\}')}, de sommets ${I('(10, 0)')} et ${I('(0, 10)')}.
      <strong>Itération 1 :</strong> Maître sans coupe (${I('\\theta \\le 200')}) : ${I('\\hat x = 0')}, ${I('\\hat\\theta = 200')} ; vrai ${I('Q(0) = 0')}, ${I('\\pi^* = (10, 0)')}, coupe ${I('\\theta \\le 10(0.5x) = 5x')}.
      <strong>Itération 2 :</strong> le Maître maximise ${I('-2x + 5x = 3x')} : ${I('\\hat x = 35')}, ${I('\\hat\\theta = 175')} ; vrai ${I('Q(35) = 120')} (demande saturée), ${I('\\pi^* = (0, 10)')}, coupe ${I('\\theta \\le 120')}.
      <strong>Itération 3 :</strong> le Maître maximise ${I('-2x + \\min(5x, 120)')} : ${I('\\hat x = 24')}, ${I('\\hat\\theta = 120 = Q(24)')} : convergence, profit ${I('-48 + 120 = 72')}.
      Les 2 coupes reconstruisent exactement ${I('Q(x, \\text{Gel}) = \\min(5x,\\; 120)')}.
    </p>
  </div>

  <div class="box box-slate">
    <div class="box-title">À retenir (Section 3)</div>
    <p style="margin-bottom:0;">
      Tout point dual réalisable donne un majorant affine de ${I('Q(\\cdot,\\omega)')} (dualité faible), exact au point où il a été calculé (dualité forte).
      Un rayon dual certifie l’infaisabilité (Farkas). Le domaine dual ne dépendant pas de ${I('x')}, le nombre de coupes possibles est fini.
    </p>
  </div>

  <h2><span class="num-tag">4.</span> Démonstration du Théorème de Rockafellar–Uryasev (CVaR)</h2>
  <p>
    <strong>Intuition.</strong> Maximiser la seule <em>moyenne</em> ${I('\\mathbb{E}[Q(x,\\omega)]')} accepte un plan médiocre en cas de crue tant qu’il brille par temps clair :
    le plan ${I('x_{\\text{RP}}^* = (20, 4, 16)')} sert 100 % de la demande par temps clair mais seulement 46,2 % en Crue. La CVaR répond à la question
    « <em>quel service obtient-on en moyenne dans les 15 % pires situations ?</em> ».
  </p>
  <p>
    <strong>Convention (gains, queue gauche).</strong> Soit ${I('Z = Q(x, \\omega)')} le taux de service aléatoire (plus c’est grand, mieux c’est), de fonction de répartition
    ${I('F_Z(z) = \\mathbb{P}(Z \\le z)')} et, dans le cas continu, de densité ${I('f_Z = F_Z\'')}. Les mauvais cas sont à <strong>gauche</strong>. Pour ${I('\\alpha \\in ]0, 1[')} :
  </p>
  <ul>
    <li>La <strong>Value-at-Risk</strong> est le quantile inférieur de niveau ${I('1 - \\alpha')} :
      ${I('\\text{VaR}_\\alpha(Z) = \\inf\\{z \\in \\mathbb{R} : F_Z(z) \\ge 1 - \\alpha\\}')} (le seuil sous lequel tombent les ${I('(1-\\alpha)')} pires cas).
      <em>Défaut :</em> la VaR ignore la gravité des cas sous le seuil et n’est pas une mesure de risque cohérente (elle n’est pas concave en ${I('Z')}, contrairement à la CVaR).</li>
    <li>La <strong>Conditional Value-at-Risk</strong> est la <strong>moyenne de la queue gauche de probabilité ${I('1-\\alpha')}</strong> ; dans le cas continu :
      ${D(`\\text{CVaR}_\\alpha(Z) \\;=\\; \\mathbb{E}\\big[Z \\;\\big|\\; Z \\le \\text{VaR}_\\alpha(Z)\\big] \\;=\\; \\frac{1}{1 - \\alpha} \\int_{-\\infty}^{\\text{VaR}_\\alpha(Z)} z\\, f_Z(z)\\, dz \\;\\le\\; \\text{VaR}_\\alpha(Z).`)}
      (Pour une <em>perte</em> ${I('L = -Z')}, on retrouve la convention de la finance, queue droite : ${I('\\text{CVaR}_\\alpha(L) = -\\text{CVaR}_\\alpha(Z)')}, que l’on minimise.)
    </li>
  </ul>

  <div class="box-flow box-purple">
    <div class="box-title">Théorème 2 (Rockafellar &amp; Uryasev, 2000 — Linéarisation Exacte de la CVaR) — Démonstration</div>
    <p>
      <strong>Difficulté :</strong> dans la définition intégrale, la borne ${I('\\text{VaR}_\\alpha(Z)')} dépend elle-même de la décision ${I('x')}, de façon non linéaire.
      Rockafellar et Uryasev introduisent un <strong>seuil auxiliaire libre ${I('\\eta \\in \\mathbb{R}')}</strong> et la fonction :
      ${D(`F_\\alpha(x, \\eta) \\;=\\; \\eta \\;-\\; \\frac{1}{1 - \\alpha}\\, \\mathbb{E}_\\omega\\Big[\\big(\\eta - Q(x, \\omega)\\big)_+\\Big], \\qquad (t)_+ = \\max(t, 0).`)}
      <em>Lecture :</em> ${I('\\eta')} est un seuil candidat ; on lui retire le déficit moyen sous ce seuil, amplifié par ${I('\\frac{1}{1-\\alpha}')}.
      <strong>Énoncé :</strong> pour tout ${I('x')}, ${I('F_\\alpha(x, \\cdot)')} est concave, maximale en ${I('\\eta^* = \\text{VaR}_\\alpha(Q(x, \\omega))')}, et
      ${D(`\\max_{\\eta \\in \\mathbb{R}} F_\\alpha(x, \\eta) \\;=\\; \\text{CVaR}_\\alpha\\big(Q(x, \\omega)\\big).`)}
    </p>
    <p><strong>Démonstration (cas continu) :</strong></p>
    <ol>
      <li><strong>Règle de Leibniz :</strong> si ${I('\\Phi(\\eta) = \\int_{-\\infty}^{\\eta} \\varphi(z, \\eta)\\, dz')}, alors
        ${I('\\Phi\'(\\eta) = \\varphi(\\eta, \\eta) + \\int_{-\\infty}^{\\eta} \\frac{\\partial \\varphi}{\\partial \\eta}(z, \\eta)\\, dz')} (terme de bord + dérivée sous l’intégrale).</li>
      <li><strong>Écriture intégrale :</strong> ${I('(\\eta - z)_+ = \\eta - z')} si ${I('z \\le \\eta')} et ${I('0')} sinon, donc l’intégrale s’arrête en ${I('\\eta')} :
        ${D(`F_\\alpha(x, \\eta) \\;=\\; \\eta \\;-\\; \\frac{1}{1 - \\alpha} \\int_{-\\infty}^{\\eta} (\\eta - z)\\, f_Z(z)\\, dz.`)}
      </li>
      <li><strong>Dérivée première :</strong> avec ${I('\\varphi(z, \\eta) = (\\eta - z) f_Z(z)')}, le terme de bord vaut ${I('\\varphi(\\eta, \\eta) = 0')} et
        ${I('\\partial_\\eta \\varphi = f_Z(z)')}. Donc :
        ${D(`\\frac{\\partial F_\\alpha}{\\partial \\eta}(x, \\eta) \\;=\\; 1 \\;-\\; \\frac{1}{1 - \\alpha} \\int_{-\\infty}^{\\eta} f_Z(z)\\, dz \\;=\\; 1 \\;-\\; \\frac{F_Z(\\eta)}{1 - \\alpha}.`)}
      </li>
      <li><strong>Concavité et ${I('\\eta^*')} :</strong> ${I('\\frac{\\partial^2 F_\\alpha}{\\partial \\eta^2} = -\\frac{f_Z(\\eta)}{1 - \\alpha} \\le 0')} : ${I('F_\\alpha(x,\\cdot)')} est
        <strong>concave</strong>, donc tout point critique est un maximum global. Or
        ${D(`\\frac{\\partial F_\\alpha}{\\partial \\eta}(x, \\eta^*) = 0 \\quad\\Longleftrightarrow\\quad F_Z(\\eta^*) = 1 - \\alpha \\quad\\Longleftrightarrow\\quad \\eta^* = \\text{VaR}_\\alpha(Z).`)}
      </li>
      <li><strong>Substitution :</strong> en utilisant ${I('\\int_{-\\infty}^{\\eta^*} f_Z(z)\\, dz = F_Z(\\eta^*) = 1 - \\alpha')} :
        ${D(`\\begin{aligned}
          F_\\alpha(x, \\eta^*) &= \\eta^* - \\frac{1}{1 - \\alpha}\\left(\\eta^* \\underbrace{\\int_{-\\infty}^{\\eta^*} f_Z(z)\\, dz}_{=\\;1 - \\alpha} - \\int_{-\\infty}^{\\eta^*} z\\, f_Z(z)\\, dz\\right) \\\\
          &= \\eta^* - \\eta^* + \\frac{1}{1 - \\alpha} \\int_{-\\infty}^{\\eta^*} z\\, f_Z(z)\\, dz \\;=\\; \\text{CVaR}_\\alpha(Z). \\qquad \\blacksquare
        \\end{aligned}`)}
      </li>
    </ol>
    <p>
      <strong>Cas discret (nos 4 scénarios) :</strong> ${I('F_Z')} a des sauts, et ${I('F_Z(\\eta) = 1-\\alpha')} n’a en général pas de solution. Le résultat reste vrai
      sous la forme ${I('\\text{CVaR}_\\alpha(Z) = \\max_\\eta F_\\alpha(x, \\eta)')} (Rockafellar–Uryasev, 2002) : ${I('F_\\alpha(x,\\cdot)')} est concave affine par morceaux, de pente
      ${I('1 - \\mathbb{P}(Z < \\eta)/(1-\\alpha)')} entre deux valeurs de scénario, et son maximum est atteint en la valeur de scénario où la probabilité cumulée franchit ${I('1-\\alpha')}.
    </p>
    <p style="margin-bottom:0;">
      <strong>Linéarisation en scénarios :</strong> on remplace ${I('(\\eta - Q(x, \\omega))_+')} par une variable ${I('v_\\omega \\ge 0')} avec ${I('v_\\omega \\ge \\eta - Q(x, \\omega)')}.
      Comme l’objectif ${I('\\eta - \\frac{1}{1-\\alpha}\\sum_\\omega p_\\omega v_\\omega')} est <em>maximisé</em> et pénalise ${I('v_\\omega')}, à l’optimum ${I('v_\\omega = \\max(0,\\; \\eta - Q(x, \\omega))')}.
      Maximiser conjointement en ${I('(x, \\eta, v)')} donne ${I('\\max_x \\max_\\eta F_\\alpha(x,\\eta) = \\max_x \\text{CVaR}_\\alpha(Q(x,\\omega))')} : un seul LP / MILP.
      <em>Attention :</em> si la CVaR a un poids nul dans l’objectif, ${I('\\eta')} et ${I('v')} ne sont plus optimisés et l’expression n’est qu’une borne inférieure de la CVaR.
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Exemple chiffré : CVaR à 85 % du plan déterministe ${I('x_{\\text{det}}^* = (26, 14, 0)')}</div>
    <p style="margin-bottom:0;">
      Services par scénario : Clair 94,4 %, Canicule 85,94 %, Gel 53,1 %, Crue 34,5 %. Triés du pire au meilleur : Crue (prob. 0,12), puis Gel (0,18).
      La queue de probabilité ${I('1-\\alpha = 0.15')} contient toute la Crue (0,12) et 0,03 du Gel, donc ${I('\\text{VaR}_{0.85} = 53.1\\%')} et
      ${D(`\\text{CVaR}_{0.85} = \\frac{0.12 \\times 34.5 + 0.03 \\times 53.1}{0.15} = 38.22\\%, \\qquad F_{0.85}(x, 53.1) = 53.1 - \\frac{0.12\\,(53.1 - 34.5)}{0.15} = 38.22\\%.`)}
      Les deux calculs coïncident, comme le prédit le théorème.
    </p>
  </div>

  <h2><span class="num-tag">5.</span> Tableau Comparatif, Regret Min-Max et Code Pyomo</h2>
  <p>
    <strong>Regret Min-Max (critère de Savage).</strong> Le regret dans le scénario ${I('\\omega')} est ce que l’on perd par rapport à la meilleure flotte pour ce scénario,
    ${I('Q^*(\\omega) - Q(x, \\omega)')} avec ${I('Q^*(\\omega) = \\max_{x \\in \\mathcal{X}} Q(x, \\omega)')} (ici 100 %, 95,2 %, 70,0 % et 70,11 %).
    Minimiser le pire regret ${I('\\min_x \\max_\\omega (Q^*(\\omega) - Q(x, \\omega))')} se linéarise par une variable ${I('R')} :
    ${I('\\min R')} s.c. ${I('R \\ge Q^*(\\omega) - Q(x, \\omega) \\; (\\forall \\omega)')}. En effet, ${I('R')} majore tous les regrets, et l’optimum le fait descendre jusqu’au plus grand.
  </p>
  <p>
    <strong>Compromis espérance / risque :</strong> on maximise ${I('(1-\\lambda)\\, \\mathbb{E}[Q(x,\\omega)] + \\lambda\\, \\text{CVaR}_\\alpha(Q(x,\\omega))')} pour ${I('\\lambda \\in [0, 1]')}.
    Le tableau donne trois plans de la frontière (notebook 03, ${I('\\alpha = 0.85')}, valeurs exactes recalculées a posteriori pour chaque plan) :
  </p>

  <table>
    <thead>
      <tr><th>Stratégie (Tram / E-Bus / Navettes)</th><th>Clair (50%)</th><th>Canicule (20%)</th><th>Gel (18%)</th><th>Crue (12%)</th><th>Espérance</th><th>CVaR 85%</th><th>Pire Cas</th><th>Regret Max</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Déterministe sur la moyenne (26 / 14 / 0)</strong></td><td class="num">94,4 %</td><td class="num">85,9 %</td><td class="num">53,1 %</td><td class="num" style="color:#be123c;font-weight:700;">34,5 %</td><td class="num">78,1 %</td><td class="num" style="color:#be123c;font-weight:700;">38,2 %</td><td class="num" style="color:#be123c;font-weight:700;">34,5 %</td><td class="num" style="color:#be123c;font-weight:700;">35,6 pts</td></tr>
      <tr><td><strong>Stochastique RP, λ = 0 (20 / 4 / 16)</strong></td><td class="num">100,0 %</td><td class="num">93,2 %</td><td class="num">56,2 %</td><td class="num">46,2 %</td><td class="num" style="color:#0369a1;font-weight:700;">84,3 %</td><td class="num">48,2 %</td><td class="num">46,2 %</td><td class="num" style="color:#047857;font-weight:700;">23,9 pts</td></tr>
      <tr><td><strong>Espérance + CVaR, λ = 0,5 (1 / 5 / 34)</strong></td><td class="num">73,8 %</td><td class="num">68,4 %</td><td class="num" style="color:#047857;font-weight:700;">67,1 %</td><td class="num" style="color:#047857;font-weight:700;">66,9 %</td><td class="num">70,7 %</td><td class="num" style="color:#047857;font-weight:700;">66,9 %</td><td class="num" style="color:#047857;font-weight:700;">66,9 %</td><td class="num">26,8 pts</td></tr>
    </tbody>
  </table>
  <p>
    <em>Lecture :</em> le plan stochastique domine le plan déterministe sur tous les critères ; le plan prudent (${I('\\lambda = 0.5')}) sacrifie 13,6 points d’espérance pour
    gagner 18,7 points de CVaR. Aucun plan n’est meilleur sur tout : c’est une <strong>frontière de Pareto</strong>, et le choix de ${I('\\lambda')} est une décision politique.
  </p>

  <div class="box box-slate">
    <div class="box-title">À retenir (Sections 4–5)</div>
    <p style="margin-bottom:0;">
      ${I('\\text{CVaR}_\\alpha = \\max_\\eta \\{\\eta - \\frac{1}{1-\\alpha}\\mathbb{E}[(\\eta - Q)_+]\\}')} : la moyenne des ${I('(1-\\alpha)')} pires cas devient un LP grâce à
      ${I('v_\\omega \\ge \\eta - Q(x,\\omega)')}, ${I('v_\\omega \\ge 0')}. Le regret Min-Max se linéarise de la même façon avec une seule variable ${I('R')}.
    </p>
  </div>

  <div class="algo">
    <div class="algo-hdr">PYTHON · COMPROMIS ESPÉRANCE / CVaR DE ROCKAFELLAR–URYASEV EN PYOMO</div>
<pre class="code-pre">import pyomo.environ as pyo

m = pyo.ConcreteModel("Plan_Transport_Climatique_DS4")
m.eta = pyo.Var()                                         # seuil VaR libre (scalaire réel non contraint)
m.v   = pyo.Var(Omega, domain=pyo.NonNegativeReals)       # déficit de queue (eta - Q(x, w))+

# Contrainte de linéarisation : à l'optimum (si lambda_risque > 0), v[w] = max(0, eta - Q_expr(m, w))
m.cvar_cut = pyo.Constraint(Omega, rule=lambda m, w: m.v[w] >= m.eta - Q_expr(m, w))

# Expression linéaire de la CVaR (Théorème de Rockafellar-Uryasev) et de l'espérance
cvar = m.eta - (1.0 / (1.0 - alpha)) * sum(prob[w] * m.v[w] for w in Omega)
ev   = sum(prob[w] * Q_expr(m, w) for w in Omega)

# Compromis risque / espérance piloté par lambda_risque dans [0, 1]
m.obj = pyo.Objective(expr=(1.0 - lam_risque) * ev + lam_risque * cvar, sense=pyo.maximize)
pyo.SolverFactory("gurobi_direct").solve(m)</pre>
  </div>
  `,
  '03 · DS #4 — Aléas Climatiques & CVaR (Monographie Complète FR)'
);
