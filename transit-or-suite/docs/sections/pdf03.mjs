import { I, D, wrapDoc } from './shared.mjs';

export const pdf03 = wrapDoc(
  '03 · Plan de Transport Résilient aux Aléas Climatiques — Stochastique, Benders & CVaR',
  '#10b981',
  'CHANTIER DS #4 · PLANIFICATION ROBUSTE ET ADAPTATION AUX ALÉAS CLIMATIQUES',
  'Chapitre de cours autonome d’optimisation stochastique et robuste à deux étapes : concavité du recours (preuves directe et duale), inégalité de Jensen avec hypothèses explicites, chaîne WS ≥ RP ≥ EEV (EVPI & VSS), coupes de Benders et de Farkas dérivées de la dualité avec preuve de convergence finie, théorème de Rockafellar–Uryasev pour lois discrètes (preuve complète), représentation duale et cohérence de la CVaR (monotonie, sur-additivité…), linéarisation du regret Min-Max, chiffres vérifiés sur le notebook 03.',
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
  <p>
    <strong>Plan du chapitre.</strong> La Section 2 montre pourquoi planifier sur la météo moyenne est trompeur et mesure la valeur du modèle stochastique.
    La Section 3 explique comment résoudre de gros modèles à scénarios par décomposition de Benders. La Section 4 introduit la CVaR, prouve qu’elle se
    calcule par un LP et qu’elle a les bonnes propriétés d’une mesure de risque. La Section 5 compare les plans et linéarise le regret Min-Max.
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
    Pour en faire un théorème, il faut d’abord comprendre la <em>forme</em> de la fonction de recours ${I('Q')}.
  </p>

  <div class="box-flow box-sky">
    <div class="box-title">Définition (problème stochastique à deux étapes)</div>
    <p style="margin-bottom:0;">
      ${D(`\\text{RP} = \\max_{x \\in \\mathcal{X}} \\; -c^\\top x + \\mathbb{E}_\\omega\\big[Q(x, \\omega)\\big], \\qquad Q(x, \\omega) = \\max_{y \\ge 0} \\big\\{ q_\\omega^\\top y \\;:\\; W_\\omega y \\le h_\\omega - T_\\omega x \\big\\}.`)}
      Dans le notebook : ${I('c = 0')}, ${I('\\mathcal{X} = \\{x \\in \\mathbb{Z}_+^3 : \\sum_k x_k \\le 40\\}')}, ${I('y')} = véhicules affectés à chaque corridor et services ${I('s_1, s_2')},
      avec ${I('y_{k,1} + y_{k,2} \\le x_k')}, ${I('s_c \\le \\sum_k \\text{CAP}_{k,c}(\\omega)\\, y_{k,c}')}, ${I('s_c \\le D_c')} et ${I('q^\\top y = s_1 + s_2')}. Si le LP est infaisable, on pose
      ${I('Q = -\\infty')} (ici il ne l’est jamais : ${I('y = 0')} est toujours réalisable, on dit que le recours est <em>complet</em>).
    </p>
  </div>

  <div class="box-flow box-sky">
    <div class="box-title">Lemme 1 (Le recours est concave en la décision x) — deux preuves</div>
    <p>
      <strong>Énoncé.</strong> Pour ${I('\\omega')} fixé, ${I('x \\mapsto Q(x, \\omega)')} est concave (sur les ${I('x')} réels où le LP est réalisable), et affine par morceaux.
    </p>
    <ol>
      <li><strong>Preuve directe.</strong> Soient ${I('x_1, x_2')}, ${I('y_1, y_2')} optimaux pour ${I('Q(x_1,\\omega)')}, ${I('Q(x_2,\\omega)')}, et ${I('t \\in [0,1]')}. Le point
        ${I('y_t = t y_1 + (1-t) y_2 \\ge 0')} vérifie ${I('W y_t = t W y_1 + (1-t) W y_2 \\le t(h - T x_1) + (1-t)(h - T x_2) = h - T x_t')} avec ${I('x_t = t x_1 + (1-t) x_2')} :
        il est réalisable pour ${I('x_t')}, donc ${I('Q(x_t, \\omega) \\ge q^\\top y_t = t\\, Q(x_1,\\omega) + (1-t)\\, Q(x_2,\\omega)')}. ${I('\\blacksquare')}</li>
      <li><strong>Preuve par dualité.</strong> Par dualité forte LP (Section 3), ${I('Q(x,\\omega) = \\min_{\\pi \\in \\mathcal{P}_\\omega} \\pi^\\top (h_\\omega - T_\\omega x)')} sur un ensemble <em>fini</em>
        ${I('\\mathcal{P}_\\omega')} de sommets duaux : un minimum fini de fonctions affines de ${I('x')} est concave et affine par morceaux. ${I('\\blacksquare')}</li>
    </ol>
    <p style="margin-bottom:0;">
      <em>Attention :</em> la même preuve montre que ${I('Q')} est concave en ${I('h_\\omega')} (le <strong>second membre</strong>), mais <strong>pas</strong> en ${I('W_\\omega')} : quand l’aléa
      multiplie ${I('y')}, il n’y a plus de combinaison convexe qui marche. C’est le point clé de Jensen ci-dessous.
    </p>
  </div>

  <div class="box-flow box-rose">
    <div class="box-title">Théorème 1 (Inégalité de Jensen pour une Fonction Concave) — Hypothèses et Démonstration</div>
    <p>
      <strong>Hypothèses.</strong> (J1) ${I('\\omega')} est un vecteur aléatoire intégrable (${I('\\mathbb{E}|\\omega| < \\infty')}), de moyenne ${I('\\bar{\\omega}')} ;
      (J2) pour ${I('x')} fixé, ${I('\\omega \\mapsto Q(x, \\omega)')} est concave et finie sur un convexe contenant les valeurs de ${I('\\omega')}.
      <strong>Conclusion.</strong> ${I('\\mathbb{E}_\\omega[Q(x, \\omega)] \\le Q(x, \\bar{\\omega})')}.
    </p>
    <ol>
      <li><strong>Sur-gradient.</strong> Une fonction concave finie admet en tout point intérieur ${I('\\bar{\\omega}')} au moins un <em>sur-gradient</em> ${I('g')} : un vecteur dont
        l’hyperplan tangent reste au-dessus du graphe, ${I('Q(x, \\omega) \\le Q(x, \\bar{\\omega}) + g^\\top (\\omega - \\bar{\\omega})')} pour tout ${I('\\omega')}
        (c’est le théorème de l’hyperplan d’appui appliqué à l’hypographe, convexe).</li>
      <li><strong>Espérance.</strong> L’espérance est croissante et linéaire ; ${I('Q(x,\\bar{\\omega})')}, ${I('g')}, ${I('\\bar{\\omega}')} sont des constantes :
        ${D(`\\mathbb{E}_\\omega\\big[Q(x, \\omega)\\big] \\;\\le\\; Q(x, \\bar{\\omega}) + g^\\top \\Big(\\underbrace{\\mathbb{E}_\\omega[\\omega]}_{=\\;\\bar{\\omega}} - \\bar{\\omega}\\Big) \\;=\\; Q\\big(x,\\; \\mathbb{E}[\\omega]\\big). \\qquad \\blacksquare`)}
      </li>
    </ol>
    <p>
      <strong>Quand (J2) est-elle vraie ?</strong> Si l’aléa n’est que dans le second membre ${I('h_\\omega')} (demandes, capacités disponibles) : Lemme 1.
      <strong>Contre-exemple quand l’aléa est dans ${I('W_\\omega')} :</strong> un seul véhicule, qui peut servir le corridor 1 (rendement ${I('a')}) ou le corridor 2 (rendement ${I('b')}),
      sans saturation : ${I('Q = \\max(a, b)')}, fonction <em>convexe</em> de ${I('(a,b)')}, et Jensen s’inverse : ${I('\\mathbb{E}[\\max(a,b)] \\ge \\max(\\mathbb{E}a, \\mathbb{E}b)')}.
    </p>
    <p style="margin-bottom:0;">
      <strong>Dans notre modèle</strong>, la météo change les capacités par véhicule ${I('\\text{CAP}_{k,c}(\\omega)')}, qui sont dans ${I('W_\\omega')} : (J2) n’est pas garantie et l’écart de
      Jensen est un <strong>constat numérique</strong>. Les capacités moyennes sont Tram ${I('(2.410,\\ 0.388)')}, E-Bus ${I('(1.825,\\ 1.837)')}, Navette ${I('(1.646,\\ 1.797)')} ; le plan
      ${I('x_{\\text{det}}^* = (26, 14, 0)')}, optimal sur ces moyennes, <em>promet</em> ${I('\\text{EV} = Q(x_{\\text{det}}^*, \\bar{\\omega}) = 87.82\\%')} mais ne livre que
      ${I('\\mathbb{E}[Q(x_{\\text{det}}^*, \\omega)] = 78.09\\%')} : surestimation de 9,74 points.
    </p>
  </div>

  <h3>2.1. Théorème d’ordonnancement : WS ≥ RP ≥ EEV (EVPI et VSS)</h3>
  <p>Trois repères fondamentaux (ici on <strong>maximise</strong> un service) :</p>
  <ul>
    <li><strong>Wait-and-See (Information Parfaite) :</strong> ${I('\\text{WS} = \\mathbb{E}_\\omega\\big[\\max_{x \\in \\mathcal{X}} Q(x, \\omega)\\big]')} : on choisit une flotte différente <em>après</em> avoir vu la météo (irréaliste, mais c’est une borne).</li>
    <li><strong>Problème de Recours (Optimum Stochastique) :</strong> ${I('\\text{RP} = \\max_{x \\in \\mathcal{X}} \\mathbb{E}_\\omega\\big[Q(x, \\omega)\\big]')}, atteint en ${I('x_{\\text{RP}}^*')} : une seule flotte choisie <em>avant</em> la météo.</li>
    <li><strong>Solution Déterministe Évaluée en Réalité :</strong> ${I('x_{\\text{det}}^* \\in \\arg\\max_{x \\in \\mathcal{X}} Q(x, \\bar{\\omega})')}, ${I('\\text{EV} = Q(x_{\\text{det}}^*, \\bar{\\omega})')} (promesse) et ${I('\\text{EEV} = \\mathbb{E}_\\omega\\big[Q(x_{\\text{det}}^*, \\omega)\\big]')} (réalité).</li>
  </ul>

  <div class="box-flow box-rose">
    <div class="box-title">Théorème 2 (WS ≥ RP ≥ EEV ; EVPI ≥ 0 et VSS ≥ 0) — Démonstration</div>
    <ol>
      <li><strong>RP ≤ WS.</strong> Pour tout ${I('x \\in \\mathcal{X}')} et tout ${I('\\omega')}, ${I('Q(x, \\omega) \\le \\max_{x\' \\in \\mathcal{X}} Q(x\', \\omega)')} (définition du maximum).
        L’espérance étant croissante, ${I('\\mathbb{E}[Q(x, \\omega)] \\le \\text{WS}')} pour <em>tout</em> ${I('x')} : ${I('\\text{WS}')} majore la fonction ${I('x \\mapsto \\mathbb{E}[Q(x,\\omega)]')}, donc aussi son maximum ${I('\\text{RP}')}.</li>
      <li><strong>EEV ≤ RP.</strong> ${I('x_{\\text{det}}^* \\in \\mathcal{X}')}, donc ${I('\\mathbb{E}[Q(x_{\\text{det}}^*, \\omega)] \\le \\max_{x \\in \\mathcal{X}} \\mathbb{E}[Q(x, \\omega)]')}.</li>
      <li><strong>Conséquences.</strong> ${I('\\text{EVPI} = \\text{WS} - \\text{RP} \\ge 0')} et ${I('\\text{VSS} = \\text{RP} - \\text{EEV} \\ge 0')}. ${I('\\blacksquare')}</li>
    </ol>
    <p>
      Aucune hypothèse de concavité ni d’intégrité n’est utilisée : le théorème vaut pour notre modèle en nombres entiers. <strong>Sous (J2) pour tout ${I('x')}</strong>, on a de plus
      ${I('\\text{RP} = \\max_x \\mathbb{E}[Q(x,\\omega)] \\le \\max_x Q(x, \\bar{\\omega}) = \\text{EV}')} : la promesse du modèle moyen est un majorant optimiste ; et si ${I('Q')} est
      <em>conjointement</em> concave en ${I('(x,\\omega)')} avec ${I('\\mathcal{X}')} convexe (relaxation continue), ${I('\\omega \\mapsto \\max_x Q(x,\\omega)')} est concave et Jensen donne ${I('\\text{WS} \\le \\text{EV}')}.
    </p>
    <p style="margin-bottom:0;">
      Pour un problème de <em>minimisation</em> de coût, toutes les inégalités s’inversent (${I('\\text{WS} \\le \\text{RP} \\le \\text{EEV}')}), et l’on définit
      ${I('\\text{VSS} = \\text{EEV} - \\text{RP}')}, ${I('\\text{EVPI} = \\text{RP} - \\text{WS}')}, toujours ${I('\\ge 0')}.
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Exemple chiffré (notebook 03)</div>
    <p>
      Flottes idéales par scénario (le calcul de WS) : Clair ${I('(20, 19, 0)')} → 100 % ; Canicule ${I('(21, 0, 19)')} → 95,2 % ; Gel ${I('(0, 40, 0)')} → 70,0 % ;
      Crue ${I('(0, 0, 40)')} → 70,11 %. Chaque scénario réclame une flotte différente : c’est pourquoi l’information parfaite vaut cher.
      ${D(`\\text{WS} = 0.5(100) + 0.2(95.2) + 0.18(70.0) + 0.12(70.11) = 90.05\\%.`)}
      Le modèle stochastique donne ${I('\\text{RP} = 84.30\\%')} avec ${I('x_{\\text{RP}}^* = (20, 4, 16)')}, et le plan déterministe ${I('\\text{EEV} = 78.09\\%')}.
    </p>
    <p style="margin-bottom:0;">
      Donc ${I('\\text{VSS} = 84.30 - 78.09 = \\mathbf{6.21}')} points (gain du modèle stochastique) et ${I('\\text{EVPI} = 90.05 - 84.30 = \\mathbf{5.75}')} points (valeur maximale d’une prévision
      parfaite). Ici ${I('\\text{EV} = 87.82 \\ge \\text{RP} = 84.30')}, mais ${I('\\text{WS} = 90.05 > \\text{EV}')} : la conclusion « ${I('\\text{WS} \\le \\text{EV}')} » d’une fonction conjointement
      concave est violée, preuve numérique que ${I('Q')} n’est pas conjointement concave dans ce modèle. (Le module interactif de la Transit OR Suite utilise un modèle simplifié
      à saturation exponentielle, dont le plan « déterministe » est optimisé sur le seul jour Clair : il donne VSS ≈ 2,4 pts et EVPI ≈ 3,6 pts.)
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Pourquoi c’est utile sur le terrain</div>
    <p style="margin-bottom:0;">
      La VSS chiffre en points de service ce que coûte l’habitude de planifier « sur le cas moyen » : ici plus de 6 points de demande non servie en moyenne. L’EVPI borne
      le budget raisonnable d’un service de prévision météo : aucune prévision, même parfaite, ne peut rapporter plus de 5,75 points avec ce modèle.
    </p>
  </div>

  <h2><span class="num-tag">3.</span> Forme Extensive et Décomposition de Benders</h2>
  <div style="break-inside:avoid;">
  <p>
    En écrivant simultanément la décision d’Étape 1 (${I('x')}) et toutes les décisions de recours (${I('y_\\omega')}), on obtient
    l’<strong>Équivalent Déterministe (Forme Extensive)</strong> :
  </p>
  ${D(`\\max_{x,\\; \\{y_\\omega\\}} \\quad -c^\\top x + \\sum_{\\omega \\in \\Omega} p_\\omega\\, q_\\omega^\\top y_\\omega \\qquad \\text{s.c.} \\quad A x \\le b, \\quad T_\\omega x + W_\\omega y_\\omega \\le h_\\omega \\;\\; (\\forall \\omega \\in \\Omega), \\quad x \\in \\mathbb{Z}_+^n,\\; y_\\omega \\ge 0.`)}
  </div>
  <p>
    Avec ${I('|\\Omega| = 10\\,000')} scénarios, ce bloc devient gigantesque. Mais une fois ${I('x = \\hat{x}')} fixé, les scénarios ne se parlent plus :
    chaque ${I('Q(\\hat x, \\omega)')} est un petit LP indépendant. <strong>Idée de Benders :</strong> un <em>Problème Maître</em> choisit ${I('x')} en remplaçant chaque
    ${I('Q(\\cdot, \\omega)')} par une variable ${I('\\theta_\\omega')} bornée par des <em>coupes</em> linéaires, que les sous-problèmes fournissent un par un.
  </p>

  <div class="box-flow box-sky">
    <div class="box-title">Lemme 2 (Dualité faible et forte pour le sous-problème) — Énoncé et preuve</div>
    <p>
      Pour ${I('\\hat{x}')} fixé, le sous-problème et son <strong>dual LP</strong> (Guide 00, Section 3) sont :
      ${D(`\\begin{aligned}
        (\\text{Primal } \\omega) \\qquad Q(\\hat{x}, \\omega) &= \\max_{y \\ge 0} \\Big\\{ q_\\omega^\\top y \\;:\\; W_\\omega y \\le h_\\omega - T_\\omega \\hat{x} \\Big\\} \\\\
        (\\text{Dual } \\omega) \\qquad D(\\hat{x}, \\omega) &= \\min_{\\pi \\ge 0} \\Big\\{ \\pi^\\top (h_\\omega - T_\\omega \\hat{x}) \\;:\\; W_\\omega^\\top \\pi \\ge q_\\omega \\Big\\}.
      \\end{aligned}`)}
      <strong>Dualité faible :</strong> pour tout ${I('y')} primal réalisable et tout ${I('\\pi \\in \\Pi_\\omega = \\{\\pi \\ge 0 : W_\\omega^\\top \\pi \\ge q_\\omega\\}')},
      ${D(`q_\\omega^\\top y \\;\\le\\; (W_\\omega^\\top \\pi)^\\top y \\;=\\; \\pi^\\top W_\\omega y \\;\\le\\; \\pi^\\top (h_\\omega - T_\\omega \\hat{x}).`)}
      La première inégalité utilise ${I('y \\ge 0')} et ${I('W^\\top \\pi \\ge q')} ; la seconde ${I('\\pi \\ge 0')} et ${I('W y \\le h - T\\hat x')}. <strong>Dualité forte</strong> (théorème du Guide 00) :
      si le primal a un optimum fini, le dual aussi et ${I('Q(\\hat x, \\omega) = D(\\hat x, \\omega)')}.
    </p>
    <p style="margin-bottom:0;">
      <strong>Observation clé :</strong> ${I('\\Pi_\\omega')} <strong>ne dépend pas de ${I('\\hat{x}')}</strong> ; changer ${I('\\hat{x}')} ne modifie que l’objectif du dual. Comme ${I('\\Pi_\\omega \\subseteq \\mathbb{R}_+^m')}
      ne contient pas de droite, le théorème de Minkowski–Weyl l’écrit avec un nombre <em>fini</em> de sommets ${I('\\mathcal{P}_\\omega')} et de rayons extrêmes ${I('\\mathcal{R}_\\omega')},
      et un LP borné sur ${I('\\Pi_\\omega')} atteint son minimum en un sommet.
    </p>
  </div>

  <div class="box-flow box-sky">
    <div class="box-title">Théorème 3 (Coupes d’Optimalité et de Faisabilité) — Énoncé et preuve</div>
    <ol>
      <li><strong>Coupe d’optimalité.</strong> Si le primal est réalisable et borné en ${I('\\hat x')}, soit ${I('\\pi^*_\\omega \\in \\mathcal{P}_\\omega')} un sommet dual optimal. Alors
        ${D(`Q(x, \\omega) \\;\\le\\; (\\pi_\\omega^*)^\\top (h_\\omega - T_\\omega x) \\quad \\text{pour tout } x, \\qquad \\text{avec égalité en } x = \\hat{x}.`)}
        <em>Preuve.</em> Validité : dualité faible avec ${I('\\pi = \\pi^*_\\omega \\in \\Pi_\\omega')}, qui est dual-réalisable pour <em>tout</em> ${I('x')} puisque ${I('\\Pi_\\omega')} ne dépend pas de ${I('x')}.
        Exactitude en ${I('\\hat x')} : dualité forte. ${I('\\blacksquare')} On ajoute donc au Maître ${I('\\theta_\\omega \\le (\\pi_\\omega^*)^\\top (h_\\omega - T_\\omega x)')}.</li>
      <li><strong>Coupe de faisabilité (Farkas).</strong> <em>Lemme de Farkas :</em> ${I('\\{y \\ge 0 : W y \\le b\\}')} est vide si et seulement s’il existe ${I('r \\ge 0')} avec ${I('W^\\top r \\ge 0')}
        et ${I('r^\\top b < 0')}. Si le primal est infaisable en ${I('\\hat x')}, on obtient un tel ${I('r_\\omega')} (que l’on peut choisir rayon extrême de ${I('\\Pi_\\omega')} ; le dual est alors
        non borné le long de ${I('\\pi_0 + t r_\\omega')}, ${I('t \\to +\\infty')}). La coupe ajoutée au Maître est
        ${D(`r_\\omega^\\top (h_\\omega - T_\\omega x) \\;\\ge\\; 0.`)}
        <em>Preuve de validité.</em> Si ${I('x')} rend le primal réalisable avec un ${I('y \\ge 0')}, alors ${I('0 \\le (W^\\top r_\\omega)^\\top y = r_\\omega^\\top W y \\le r_\\omega^\\top (h_\\omega - T_\\omega x)')} :
        aucun ${I('x')} réalisable n’est coupé, alors que ${I('\\hat x')} l’est (${I('r_\\omega^\\top(h_\\omega - T_\\omega\\hat x) < 0')}). ${I('\\blacksquare')}
        <em>Sens facile de Farkas</em> : c’est exactement cette chaîne d’inégalités ; le sens réciproque découle de la dualité forte appliquée au LP ${I('\\max\\{0 : Wy \\le b, y \\ge 0\\}')}.</li>
    </ol>
  </div>

  <div class="box-flow box-sky">
    <div class="box-title">Algorithme de Benders et Théorème 4 (Convergence Finie) — Énoncé et preuve</div>
    <p>
      <strong>Maître à l’itération ${I('k')} :</strong> ${I('\\max_{x \\in \\mathcal{X},\\, \\theta} \\; -c^\\top x + \\sum_\\omega p_\\omega \\theta_\\omega')} sous les coupes déjà générées (et une borne
      ${I('\\theta_\\omega \\le \\bar\\theta')} pour démarrer). Sa solution ${I('(\\hat x, \\hat\\theta)')} donne une <strong>borne supérieure</strong> ${I('UB_k = -c^\\top\\hat x + \\sum_\\omega p_\\omega \\hat\\theta_\\omega')}
      (les coupes ne retirent aucun point du vrai problème, donc le Maître en est une relaxation). On résout les sous-problèmes en ${I('\\hat x')} : la valeur réelle
      ${I('LB_k = -c^\\top \\hat x + \\sum_\\omega p_\\omega Q(\\hat x, \\omega)')} est une <strong>borne inférieure</strong> (c’est un plan réalisable). On s’arrête si ${I('UB_k - LB_k \\le \\varepsilon')} ;
      sinon on ajoute les coupes violées.
    </p>
    <p style="margin-bottom:0;">
      <strong>Théorème.</strong> Si ${I('\\mathcal{X}')} est un polyèdre ou un ensemble fini, l’algorithme s’arrête en un nombre fini d’itérations sur un optimum global.
      <em>Preuve.</em> Supposons qu’à l’itération ${I('k')} le sous-problème ${I('\\omega')} renvoie un sommet ${I('\\pi^*_\\omega')} <em>déjà</em> présent dans les coupes. Alors le Maître respectait cette coupe :
      ${I('\\hat\\theta_\\omega \\le (\\pi^*_\\omega)^\\top (h_\\omega - T_\\omega \\hat x) = Q(\\hat x, \\omega)')}. Comme le Maître est optimiste (${I('\\hat\\theta_\\omega \\ge Q(\\hat x, \\omega)')} par validité des coupes),
      ${I('\\hat\\theta_\\omega = Q(\\hat x, \\omega)')}. Si c’est le cas pour tous les ${I('\\omega')}, ${I('UB_k = LB_k')} et ${I('\\hat x')} est optimal. De même un rayon déjà présent ne peut pas couper ${I('\\hat x')}.
      Donc chaque itération non terminale ajoute un sommet ou un rayon <em>nouveau</em> ; ${I('\\mathcal{P}_\\omega')} et ${I('\\mathcal{R}_\\omega')} étant finis, cela ne peut se produire qu’un nombre fini de fois. ${I('\\blacksquare')}
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Exemple chiffré (identique au notebook 03) : maximiser ${I('-2x + Q(x, \\text{Gel})')} pour ${I('x \\in [0, 35]')}</div>
    <p>
      ${I('Q(x, \\text{Gel}) = \\max_{y \\ge 0}\\{10 y : y \\le 0.5 x,\\; y \\le 12\\}')} (chaque tram offre 0,5 unité de capacité sous gel, demande plafonnée à 12, valeur 10 par unité).
      Dual : ${I('\\min_{\\pi_1, \\pi_2 \\ge 0} \\{0.5 x\\, \\pi_1 + 12\\, \\pi_2 : \\pi_1 + \\pi_2 \\ge 10\\}')}. Le domaine dual ${I('\\{\\pi \\ge 0 : \\pi_1 + \\pi_2 \\ge 10\\}')} a deux sommets,
      ${I('(10, 0)')} et ${I('(0, 10)')}, et deux rayons ${I('(1,0)')}, ${I('(0,1)')} ; ici le recours est complet, aucune coupe de faisabilité n’est nécessaire.
    </p>
    ${D(`\\begin{array}{c|c|c|c|c|c}
      k & \\hat x & \\hat\\theta & Q(\\hat x) & UB_k = -2\\hat x + \\hat\\theta & LB_k = -2\\hat x + Q(\\hat x) \\\\ \\hline
      1 & 0 & 200 & 0 & 200 & 0 \\\\
      2 & 35 & 175 & 120 & 105 & 50 \\\\
      3 & 24 & 120 & 120 & 72 & 72
    \\end{array}`)}
    <p style="margin-bottom:0;">
      Itération 1 : ${I('\\pi^* = (10, 0)')}, coupe ${I('\\theta \\le 5x')}. Itération 2 : le Maître maximise ${I('-2x + 5x = 3x')} → ${I('\\hat x = 35')} ; la demande sature,
      ${I('\\pi^* = (0, 10)')}, coupe ${I('\\theta \\le 120')}. Itération 3 : le Maître maximise ${I('-2x + \\min(5x, 120)')} → ${I('\\hat x = 24')} ; le sommet renvoyé ${I('(10, 0)')}
      est déjà connu et ${I('UB = LB = 72')} : arrêt, exactement comme dans la preuve du Théorème 4. Les deux coupes reconstruisent ${I('Q = \\min(5x, 120)')}, concave (Lemme 1).
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Pourquoi c’est utile sur le terrain</div>
    <p style="margin-bottom:0;">
      Avec des milliers de scénarios climatiques (ensembles de prévisions météo), la forme extensive ne tient plus en mémoire, alors que Benders ne résout jamais
      qu’un Maître de la taille de ${I('x')} plus de petits LP indépendants, parallélisables, un par scénario. L’écart ${I('UB - LB')} fournit en plus un certificat de qualité à tout moment.
    </p>
  </div>

  <h2><span class="num-tag">4.</span> La CVaR : Définition, Théorème de Rockafellar–Uryasev et Cohérence</h2>
  <p>
    <strong>Intuition.</strong> Maximiser la seule <em>moyenne</em> accepte un plan médiocre en cas de crue tant qu’il brille par temps clair :
    ${I('x_{\\text{RP}}^* = (20, 4, 16)')} sert 100 % de la demande par temps clair mais seulement 46,2 % en Crue. La CVaR répond à la question
    « <em>quel service obtient-on en moyenne dans les 15 % pires situations ?</em> ». Toute la difficulté est de l’optimiser sans trier les scénarios, ce que permet
    le théorème de Rockafellar–Uryasev.
  </p>

  <div class="box-flow box-purple">
    <div class="box-title">Définitions (convention gains, queue gauche)</div>
    <p>
      ${I('Z = Q(x,\\omega)')} est un <strong>gain</strong> (plus c’est grand, mieux c’est) ; les mauvais cas sont à <strong>gauche</strong>. ${I('F_Z(z) = \\mathbb{P}(Z \\le z)')}, ${I('\\alpha \\in\\, ]0,1[')}.
      La <strong>Value-at-Risk</strong> est le quantile de niveau ${I('1-\\alpha')} : ${I('\\text{VaR}_\\alpha(Z) = \\inf\\{z : F_Z(z) \\ge 1-\\alpha\\}')}.
      Pour une loi discrète de valeurs triées ${I('z_1 \\le z_2 \\le \\dots \\le z_n')}, de probabilités ${I('p_1, \\dots, p_n')} et de cumuls ${I('P_j = p_1 + \\dots + p_j')}, soit ${I('k')} le premier
      indice tel que ${I('P_k \\ge 1-\\alpha')} ; alors ${I('\\text{VaR}_\\alpha = z_k')}, et la <strong>CVaR</strong> est la moyenne de la queue gauche de masse exactement ${I('1-\\alpha')}
      (on prend le scénario ${I('z_k')} seulement pour la masse qui manque) :
      ${D(`\\text{CVaR}_\\alpha(Z) \\;=\\; \\frac{1}{1-\\alpha}\\Big[\\sum_{i<k} p_i z_i + \\big(1 - \\alpha - P_{k-1}\\big)\\, z_k\\Big].`)}
      Dans le cas continu, cela devient ${I('\\text{CVaR}_\\alpha(Z) = \\mathbb{E}[Z \\mid Z \\le \\text{VaR}_\\alpha(Z)] = \\frac{1}{1-\\alpha}\\int_{-\\infty}^{\\text{VaR}_\\alpha} z f_Z(z)\\, dz')}.
    </p>
    <p style="margin-bottom:0;">
      Propriétés immédiates : ${I('\\min_i z_i \\le \\text{CVaR}_\\alpha \\le \\text{VaR}_\\alpha')} et ${I('\\text{CVaR}_\\alpha \\le \\mathbb{E}[Z]')} (moyenne des pires cas ≤ moyenne de tous).
      Pour une <em>perte</em> ${I('L = -Z')}, on retrouve la convention de la finance (queue droite) : ${I('\\text{CVaR}_\\alpha(L) = -\\text{CVaR}_\\alpha(Z)')}, que l’on minimise.
    </p>
  </div>

  <div class="box-flow box-purple">
    <div class="box-title">Théorème 5 (Rockafellar &amp; Uryasev, cas discret) — Énoncé et preuve complète</div>
    <p>
      Posons ${I('F_\\alpha(\\eta) = \\eta - \\frac{1}{1-\\alpha} \\mathbb{E}\\big[(\\eta - Z)_+\\big] = \\eta - \\frac{1}{1-\\alpha} \\sum_i p_i (\\eta - z_i)_+')}, avec ${I('(t)_+ = \\max(t, 0)')}.
      <em>Lecture :</em> ${I('\\eta')} est un seuil candidat ; on lui retire le déficit moyen sous ce seuil, amplifié par ${I('\\frac{1}{1-\\alpha}')}.
      <strong>Énoncé :</strong> ${I('F_\\alpha')} est concave, atteint son maximum en ${I('\\eta^* = \\text{VaR}_\\alpha(Z) = z_k')}, et ${I('\\max_\\eta F_\\alpha(\\eta) = \\text{CVaR}_\\alpha(Z)')}.
    </p>
    <ol>
      <li><strong>Concavité.</strong> ${I('\\eta \\mapsto (\\eta - z_i)_+')} est convexe (maximum de deux fonctions affines) ; une combinaison à poids positifs de fonctions convexes est convexe ; donc
        ${I('F_\\alpha = \\eta - (\\text{convexe})')} est concave, et affine par morceaux avec des cassures aux ${I('z_i')}.</li>
      <li><strong>Pentes.</strong> Sur ${I('\\,]z_j, z_{j+1}[')}, exactement les scénarios ${I('i \\le j')} vérifient ${I('\\eta > z_i')}, donc
        ${D(`F_\\alpha\'(\\eta) = 1 - \\frac{1}{1-\\alpha} \\sum_{i \\le j} p_i = 1 - \\frac{P_j}{1-\\alpha}, \\qquad \\text{et } F_\\alpha\'(\\eta) = 1 > 0 \\text{ pour } \\eta < z_1.`)}
        La pente est ${I('> 0')} tant que ${I('P_j < 1-\\alpha')}, c’est-à-dire pour ${I('j < k')}, et ${I('\\le 0')} dès que ${I('j \\ge k')}. Une fonction concave croissante puis décroissante
        atteint son maximum au point de changement : ${I('\\eta^* = z_k = \\text{VaR}_\\alpha(Z)')} (si ${I('P_k = 1-\\alpha')} exactement, tout le segment ${I('[z_k, z_{k+1}]')} est optimal).</li>
      <li><strong>Valeur.</strong> En ${I('\\eta = z_k')}, seuls les ${I('i < k')} ont un déficit positif (${I('z_k - z_i')}) :
        ${D(`F_\\alpha(z_k) = z_k - \\frac{1}{1-\\alpha}\\sum_{i<k} p_i (z_k - z_i) = \\frac{1}{1-\\alpha}\\Big[(1-\\alpha - P_{k-1})\\, z_k + \\sum_{i<k} p_i z_i\\Big] = \\text{CVaR}_\\alpha(Z). \\qquad \\blacksquare`)}
      </li>
    </ol>
    <p style="margin-bottom:0;">
      <strong>Cas continu (règle de Leibniz).</strong> ${I('F_\\alpha(\\eta) = \\eta - \\frac{1}{1-\\alpha}\\int_{-\\infty}^{\\eta} (\\eta - z) f_Z(z)\\, dz')} ; la dérivée de ${I('\\int_{-\\infty}^\\eta \\varphi(z,\\eta)\\,dz')}
      est ${I('\\varphi(\\eta,\\eta) + \\int_{-\\infty}^\\eta \\partial_\\eta \\varphi\\, dz')}, avec ici un terme de bord ${I('(\\eta-\\eta) f_Z(\\eta) = 0')}. D’où
      ${I('F_\\alpha\'(\\eta) = 1 - \\frac{F_Z(\\eta)}{1-\\alpha}')} et ${I('F_\\alpha\'\' = -\\frac{f_Z}{1-\\alpha} \\le 0')} : concave, maximale où ${I('F_Z(\\eta^*) = 1-\\alpha')}, soit ${I('\\eta^* = \\text{VaR}_\\alpha')}.
      En substituant ${I('\\int_{-\\infty}^{\\eta^*} f_Z = 1-\\alpha')} : ${I('F_\\alpha(\\eta^*) = \\eta^* - \\eta^* + \\frac{1}{1-\\alpha}\\int_{-\\infty}^{\\eta^*} z f_Z(z)\\,dz = \\text{CVaR}_\\alpha')}. C’est la version discrète avec
      des sommes remplacées par des intégrales.
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Exemple chiffré : CVaR à 85 % du plan déterministe ${I('x_{\\text{det}}^* = (26, 14, 0)')} (notebook 03)</div>
    <p>
      Services : Crue 34,5 % (${I('p = 0.12')}), Gel 53,1 % (0,18), Canicule 85,94 % (0,20), Clair 94,4 % (0,50), déjà triés. Cumuls : ${I('P_1 = 0.12 < 0.15 \\le P_2 = 0.30')}, donc ${I('k = 2')},
      ${I('\\text{VaR}_{0.85} = 53.1\\%')} et
      ${D(`\\text{CVaR}_{0.85} = \\frac{0.12 \\times 34.5 + (0.15 - 0.12) \\times 53.1}{0.15} = 38.22\\%,`)}
      ${D(`F_{0.85}(53.1) = 53.1 - \\frac{0.12\\,(53.1 - 34.5)}{0.15} = 53.1 - 14.88 = 38.22\\%.`)}
      Aux autres cassures : ${I('F(34.5) = 34.5')}, ${I('F(85.94) = 5.38')}, ${I('F(94.4) = -14.36')} ; pentes successives ${I('1')}, ${I('1 - 0.12/0.15 = 0.2')}, ${I('1 - 0.30/0.15 = -1')}, ${I('-2.33')}, ${I('-5.67')}.
    </p>
    <svg viewBox="0 0 520 205" style="width:100%;max-width:520px;display:block;margin:0 auto;" xmlns="http://www.w3.org/2000/svg">
      <line x1="50" y1="95.5" x2="505" y2="95.5" stroke="#94a3b8" stroke-width="1"/>
      <line x1="50" y1="10" x2="50" y2="185" stroke="#94a3b8" stroke-width="1"/>
      <text x="44" y="27" font-size="9" text-anchor="end" fill="#64748b">40</text>
      <text x="44" y="98.5" font-size="9" text-anchor="end" fill="#64748b">0</text>
      <text x="44" y="170" font-size="9" text-anchor="end" fill="#64748b">−40</text>
      <polyline points="50.0,41.8 78.9,33.8 198.5,27.1 409.6,85.9 464.0,121.2 500.0,178.0" fill="none" stroke="#7c3aed" stroke-width="2.5"/>
      <g fill="#7c3aed"><circle cx="78.9" cy="33.8" r="3"/><circle cx="409.6" cy="85.9" r="3"/><circle cx="464.0" cy="121.2" r="3"/></g>
      <circle cx="198.5" cy="27.1" r="5" fill="#059669"/>
      <text x="205" y="20" font-size="10" fill="#065f46" font-weight="bold">max en η* = VaR = 53,1 ; F = CVaR = 38,22</text>
      <line x1="198.5" y1="27.1" x2="198.5" y2="185" stroke="#059669" stroke-dasharray="3 3"/>
      <text x="78.9" y="198" font-size="9" text-anchor="middle" fill="#475569">34,5</text>
      <text x="198.5" y="198" font-size="9" text-anchor="middle" fill="#475569">53,1</text>
      <text x="409.6" y="198" font-size="9" text-anchor="middle" fill="#475569">85,94</text>
      <text x="470" y="198" font-size="9" text-anchor="middle" fill="#475569">94,4</text>
      <text x="280" y="150" font-size="10" text-anchor="middle" fill="#334155">F₀,₈₅(η) pour x_det : concave, affine par morceaux</text>
    </svg>
  </div>

  <div class="box-flow box-purple">
    <div class="box-title">Lemme 3 (La linéarisation LP est exacte)</div>
    <p style="margin-bottom:0;">
      <strong>Énoncé.</strong> Pour tout ${I('x')} : ${I('\\text{CVaR}_\\alpha(Q(x,\\cdot)) = \\max_{\\eta, v} \\{\\eta - \\frac{1}{1-\\alpha}\\sum_\\omega p_\\omega v_\\omega : v_\\omega \\ge \\eta - Q(x,\\omega),\\; v_\\omega \\ge 0\\}')}.
      <em>Preuve.</em> Pour ${I('\\eta')} fixé, les contraintes disent ${I('v_\\omega \\ge (\\eta - Q(x,\\omega))_+')}, et l’objectif décroît en chaque ${I('v_\\omega')} (coefficient ${I('-p_\\omega/(1-\\alpha) < 0')}) :
      l’optimum prend ${I('v_\\omega = (\\eta - Q(x,\\omega))_+')}, et la valeur est ${I('F_\\alpha(\\eta)')}. Maximiser ensuite en ${I('\\eta')} donne la CVaR (Théorème 5). ${I('\\blacksquare')}
      Maximiser conjointement en ${I('(x, \\eta, v)')} donne donc ${I('\\max_x \\text{CVaR}_\\alpha(Q(x,\\cdot))')} en un seul LP / MILP. <em>Attention :</em> si la CVaR a un poids nul dans l’objectif,
      ${I('\\eta')} et ${I('v')} ne sont plus poussés à l’optimum et l’expression n’est qu’une <em>borne inférieure</em> de la CVaR (le notebook recalcule donc la CVaR exacte de chaque plan).
    </p>
  </div>

  <div class="box-flow box-purple">
    <div class="box-title">Théorème 6 (Représentation Duale de la CVaR) — Énoncé et preuve</div>
    <p style="margin-bottom:0;">
      ${D(`\\text{CVaR}_\\alpha(Z) \\;=\\; \\min_{\\xi} \\Big\\{ \\sum_i p_i\\, \\xi_i\\, z_i \\;:\\; 0 \\le \\xi_i \\le \\frac{1}{1-\\alpha},\\;\\; \\sum_i p_i\\, \\xi_i = 1 \\Big\\}.`)}
      <em>Lecture :</em> un « adversaire » re-pondère les scénarios (densité ${I('\\xi')}), sans pouvoir multiplier une probabilité par plus de ${I('\\frac{1}{1-\\alpha}')} ; il met donc le poids maximal sur
      les pires scénarios. <em>Preuve.</em> C’est le dual LP du Lemme 3. Lagrangien avec ${I('q_i \\ge 0')} pour ${I('\\eta - v_i \\le z_i')} :
      ${I('\\eta - \\sum_i \\frac{p_i}{1-\\alpha} v_i + \\sum_i q_i (z_i - \\eta + v_i) = \\sum_i q_i z_i + \\eta(1 - \\sum_i q_i) + \\sum_i v_i (q_i - \\frac{p_i}{1-\\alpha})')}. Le supremum en
      ${I('\\eta \\in \\mathbb{R}')} et ${I('v \\ge 0')} est fini si et seulement si ${I('\\sum_i q_i = 1')} et ${I('q_i \\le \\frac{p_i}{1-\\alpha}')}, et vaut alors ${I('\\sum_i q_i z_i')}. La dualité forte LP
      (le primal est réalisable et borné) donne l’égalité ; on pose ${I('q_i = p_i \\xi_i')}. ${I('\\blacksquare')} On vérifie que l’optimum met ${I('\\xi = \\frac{1}{1-\\alpha}')} sur les ${I('i < k')}, le reste
      de la masse sur ${I('z_k')}, et ${I('0')} ailleurs : on retrouve la formule de la définition.
    </p>
  </div>

  <div class="box-flow box-purple">
    <div class="box-title">Théorème 7 (Cohérence de la CVaR, version gains) — Énoncé et preuves</div>
    <p>
      Notons ${I('\\mathcal{C}(Z) = \\text{CVaR}_\\alpha(Z)')} et ${I('\\Xi')} l’ensemble des densités admissibles du Théorème 6 (il ne dépend pas de ${I('Z')}). Pour ${I('Z, Z_1, Z_2')} définis sur les mêmes scénarios :
    </p>
    <ol>
      <li><strong>Monotonie :</strong> ${I('Z_1 \\le Z_2')} scénario par scénario ${I('\\Rightarrow \\mathcal{C}(Z_1) \\le \\mathcal{C}(Z_2)')}. <em>Preuve :</em> pour tout ${I('\\xi \\in \\Xi')}, ${I('\\xi \\ge 0')} donne
        ${I('\\mathbb{E}[\\xi Z_1] \\le \\mathbb{E}[\\xi Z_2]')} ; le minimum préserve l’inégalité.</li>
      <li><strong>Invariance par translation :</strong> ${I('\\mathcal{C}(Z + m) = \\mathcal{C}(Z) + m')} pour une constante ${I('m')}. <em>Preuve :</em> ${I('\\mathbb{E}[\\xi (Z + m)] = \\mathbb{E}[\\xi Z] + m')} car ${I('\\mathbb{E}[\\xi] = 1')}.</li>
      <li><strong>Homogénéité positive :</strong> ${I('\\mathcal{C}(t Z) = t\\, \\mathcal{C}(Z)')} pour ${I('t \\ge 0')}. <em>Preuve :</em> ${I('\\min_\\xi t\\, \\mathbb{E}[\\xi Z] = t \\min_\\xi \\mathbb{E}[\\xi Z]')}.</li>
      <li><strong>Sur-additivité</strong> (la sous-additivité des pertes, écrite pour des gains) : ${I('\\mathcal{C}(Z_1 + Z_2) \\ge \\mathcal{C}(Z_1) + \\mathcal{C}(Z_2)')}. <em>Preuve :</em> pour le ${I('\\xi^*')}
        optimal de ${I('Z_1 + Z_2')}, ${I('\\mathcal{C}(Z_1+Z_2) = \\mathbb{E}[\\xi^* Z_1] + \\mathbb{E}[\\xi^* Z_2] \\ge \\mathcal{C}(Z_1) + \\mathcal{C}(Z_2)')}, chaque terme étant au moins le minimum. ${I('\\blacksquare')}</li>
    </ol>
    <p style="margin-bottom:0;">
      (3) et (4) donnent la <strong>concavité</strong> : ${I('\\mathcal{C}(tZ_1 + (1-t)Z_2) \\ge t\\,\\mathcal{C}(Z_1) + (1-t)\\,\\mathcal{C}(Z_2)')} : diversifier ne peut pas dégrader la CVaR.
      <strong>Corollaire :</strong> ${I('x \\mapsto \\text{CVaR}_\\alpha(Q(x,\\cdot))')} est concave. En effet ${I('Q(x_t,\\cdot) \\ge tQ(x_1,\\cdot) + (1-t)Q(x_2,\\cdot)')} (Lemme 1), puis monotonie et concavité de ${I('\\mathcal{C}')}.
      Le problème ${I('\\max_x (1-\\lambda)\\mathbb{E}[Q] + \\lambda\\, \\text{CVaR}')} est donc une maximisation concave (en ${I('x')} réel) : pas d’optimum local parasite.
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Contre-exemple : la VaR n’est pas sur-additive (diversifier peut l’aggraver)</div>
    <p style="margin-bottom:0;">
      Deux lignes indépendantes ont chacune un gain ${I('Z_i = -100')} avec probabilité 0,04 (panne) et ${I('0')} sinon ; ${I('\\alpha = 0.95')} (queue de 5 %). Pour une ligne : ${I('F(-100) = 0.04 < 0.05')},
      donc ${I('\\text{VaR}(Z_i) = 0')} et ${I('\\text{CVaR}(Z_i) = \\frac{0.04(-100) + 0.01(0)}{0.05} = -80')}. Pour la somme : ${I('\\mathbb{P}(Z_1 + Z_2 \\le -100) = 1 - 0.96^2 = 0.0784 \\ge 0.05')}, donc
      ${I('\\text{VaR}(Z_1 + Z_2) = -100 < 0 + 0')} : la VaR <em>viole</em> la sur-additivité. La CVaR la respecte : ${I('\\mathbb{P}(-200) = 0.0016')}, d’où
      ${I('\\text{CVaR}(Z_1 + Z_2) = \\frac{0.0016(-200) + 0.0484(-100)}{0.05} = -103.2 \\ge -80 - 80 = -160')}.
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Pourquoi c’est utile sur le terrain</div>
    <p style="margin-bottom:0;">
      La CVaR se lit directement (« service moyen dans les 15 % pires jours »), s’optimise par un LP au lieu d’un tri, et ses propriétés de cohérence garantissent que
      répartir la flotte entre modes ne peut pas être pénalisé artificiellement, contrairement à la VaR. C’est l’outil naturel pour inscrire un engagement de service minimal en crise.
    </p>
  </div>

  <h2><span class="num-tag">5.</span> Regret Min-Max, Frontière de Pareto et Code Pyomo</h2>
  <div class="box-flow box-sky">
    <div class="box-title">Lemme 4 (Linéarisation exacte du regret Min-Max, critère de Savage)</div>
    <p style="margin-bottom:0;">
      Le regret dans le scénario ${I('\\omega')} est ce que l’on perd par rapport à la meilleure flotte pour ce scénario, ${I('Q^*(\\omega) - Q(x, \\omega)')} avec
      ${I('Q^*(\\omega) = \\max_{x \\in \\mathcal{X}} Q(x, \\omega)')} (ici 100 %, 95,2 %, 70,0 % et 70,11 %). <strong>Énoncé :</strong>
      ${I('\\min_x \\max_\\omega (Q^*(\\omega) - Q(x,\\omega)) = \\min_{x, R} \\{R : R \\ge Q^*(\\omega) - Q(x,\\omega)\\;\\forall \\omega\\}')}.
      <em>Preuve.</em> Pour ${I('x')} fixé, les contraintes disent exactement ${I('R \\ge \\max_\\omega(\\dots)')}, et minimiser ${I('R')} le fait descendre jusqu’à ce maximum. ${I('\\blacksquare')}
      Comme ${I('Q(x,\\omega)')} est lui-même un max de LP, on remplace ${I('Q(x,\\omega)')} par ${I('q_\\omega^\\top y_\\omega')} avec ${I('y_\\omega')} réalisable : c’est valide car le minimisateur
      a intérêt à choisir le meilleur ${I('y_\\omega')}. <strong>Résultat (MILP résolu sur le modèle du notebook)</strong> : ${I('x = (11, 2, 27)')}, regret maximal ${I('R^* = 13.19')} points
      (regrets 13,04 / 13,19 / 8,73 / 12,95), espérance 77,77 %, contre 23,91 points pour ${I('x_{\\text{RP}}^*')}.
    </p>
  </div>
  <div class="algo">
    <div class="algo-hdr">PYTHON · COMPROMIS ESPÉRANCE / CVaR DE ROCKAFELLAR–URYASEV EN PYOMO</div>
<pre class="code-pre">import pyomo.environ as pyo
m = pyo.ConcreteModel("Plan_Transport_Climatique_DS4")
m.eta = pyo.Var()                                         # seuil VaR libre (scalaire réel non contraint)
m.v   = pyo.Var(Omega, domain=pyo.NonNegativeReals)       # déficit de queue (eta - Q(x, w))+
# Contrainte de linéarisation (Lemme 3) : à l'optimum (si lambda_risque > 0), v[w] = max(0, eta - Q_expr(m, w))
m.cvar_cut = pyo.Constraint(Omega, rule=lambda m, w: m.v[w] >= m.eta - Q_expr(m, w))
# Expression linéaire de la CVaR (Théorème 5) et de l'espérance
cvar = m.eta - (1.0 / (1.0 - alpha)) * sum(prob[w] * m.v[w] for w in Omega)
ev   = sum(prob[w] * Q_expr(m, w) for w in Omega)
# Compromis risque / espérance piloté par lambda_risque dans [0, 1]
m.obj = pyo.Objective(expr=(1.0 - lam_risque) * ev + lam_risque * cvar, sense=pyo.maximize)
pyo.SolverFactory("gurobi_direct").solve(m)</pre>
  </div>
  <p>
    <strong>Compromis espérance / risque :</strong> on maximise ${I('(1-\\lambda)\\, \\mathbb{E}[Q(x,\\omega)] + \\lambda\\, \\text{CVaR}_\\alpha(Q(x,\\omega))')} pour ${I('\\lambda \\in [0, 1]')}.
    Le tableau donne des plans de la frontière (notebook 03, ${I('\\alpha = 0.85')}, valeurs exactes recalculées a posteriori pour chaque plan) :
  </p>

  <table>
    <thead>
      <tr><th>Stratégie (Tram / E-Bus / Navettes)</th><th>Clair (50%)</th><th>Canicule (20%)</th><th>Gel (18%)</th><th>Crue (12%)</th><th>Espérance</th><th>CVaR 85%</th><th>Pire Cas</th><th>Regret Max</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Déterministe sur la moyenne (26 / 14 / 0)</strong></td><td class="num">94,4 %</td><td class="num">85,9 %</td><td class="num">53,1 %</td><td class="num" style="color:#be123c;font-weight:700;">34,5 %</td><td class="num">78,1 %</td><td class="num" style="color:#be123c;font-weight:700;">38,2 %</td><td class="num" style="color:#be123c;font-weight:700;">34,5 %</td><td class="num" style="color:#be123c;font-weight:700;">35,6 pts</td></tr>
      <tr><td><strong>Stochastique RP, λ = 0 (20 / 4 / 16)</strong></td><td class="num">100,0 %</td><td class="num">93,2 %</td><td class="num">56,2 %</td><td class="num">46,2 %</td><td class="num" style="color:#0369a1;font-weight:700;">84,3 %</td><td class="num">48,2 %</td><td class="num">46,2 %</td><td class="num">23,9 pts</td></tr>
      <tr><td><strong>Regret Min-Max (11 / 2 / 27)</strong></td><td class="num">87,0 %</td><td class="num">82,0 %</td><td class="num">61,3 %</td><td class="num">57,2 %</td><td class="num">77,8 %</td><td class="num">58,0 %</td><td class="num">57,2 %</td><td class="num" style="color:#047857;font-weight:700;">13,2 pts</td></tr>
      <tr><td><strong>Espérance + CVaR, λ = 0,5 (1 / 5 / 34)</strong></td><td class="num">73,8 %</td><td class="num">68,4 %</td><td class="num" style="color:#047857;font-weight:700;">67,1 %</td><td class="num" style="color:#047857;font-weight:700;">66,9 %</td><td class="num">70,7 %</td><td class="num" style="color:#047857;font-weight:700;">66,9 %</td><td class="num" style="color:#047857;font-weight:700;">66,9 %</td><td class="num">26,8 pts</td></tr>
    </tbody>
  </table>
  <p>
    <em>Lecture :</em> le plan stochastique domine le plan déterministe dans <em>chaque</em> scénario (VSS > 0, Théorème 2). Le plan prudent (${I('\\lambda = 0.5')}) sacrifie 13,6 points
    d’espérance pour gagner 18,7 points de CVaR ; le plan Min-Max regret est un compromis intermédiaire. Aucun plan n’est meilleur sur tous les critères : c’est une
    <strong>frontière de Pareto</strong>, et le choix de ${I('\\lambda')} (ou du critère) est une décision politique, que les mathématiques rendent explicite et chiffrée.
  </p>

  <div class="box box-slate">
    <div class="box-title">À retenir</div>
    <p style="margin-bottom:0;">
      (1) ${I('\\text{WS} \\ge \\text{RP} \\ge \\text{EEV}')} toujours ; Jensen seulement sous concavité en ${I('\\omega')}. (2) Le recours est concave en ${I('x')} ; la dualité en fournit des
      majorants affines (coupes de Benders), en nombre fini. (3) ${I('\\text{CVaR}_\\alpha = \\max_\\eta F_\\alpha(\\eta)')}, maximum atteint en la VaR, linéarisable exactement, cohérente et concave.
      (4) Le regret Min-Max se linéarise avec une seule variable ${I('R')}.
    </p>
  </div>


  `,
  '03 · DS #4 — Aléas Climatiques & CVaR (Monographie Complète FR)'
);
