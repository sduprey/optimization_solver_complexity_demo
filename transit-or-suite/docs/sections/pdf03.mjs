import { I, D, wrapDoc } from './shared.mjs';

export const pdf03 = wrapDoc(
  '03 · Plan de Transport Résilient aux Aléas Climatiques — Stochastique, Benders & CVaR',
  '#10b981',
  'CHANTIER DS #4 · PLANIFICATION ROBUSTE ET ADAPTATION AUX ALÉAS CLIMATIQUES',
  'Cours mathématique intégral d’optimisation stochastique et robuste à deux étapes : dictionnaire des notations, preuve complète de l’inégalité de Jensen par sur-gradient et de la chaîne WS ≥ RP ≥ EEV (EVPI & VSS), dérivation duale complète des coupes d’optimalité de Benders et des coupes de faisabilité de Farkas avec exemple chiffré, démonstration complète (règle de Leibniz) du théorème de Rockafellar–Uryasev (CVaR), linéarisation du regret Min-Max et code Pyomo commenté en français.',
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
    inondations coupant les voiries basses), un opérateur de transport doit composer sa flotte et son plan de transport <strong>avant</strong>
    de connaître la météo exacte (décision d’<strong>Étape 1</strong>, dite « ici et maintenant »), puis réaffecter les véhicules survivants
    une fois l’aléa révélé (décision de <strong>recours d’Étape 2</strong>, dite « attendre et voir »).
  </p>

  <table class="flow-table">
    <thead>
      <tr><th>Symbole</th><th>Type / Domaine</th><th>Signification métier et valeurs dans la démo</th></tr>
    </thead>
    <tbody>
      <tr><td class="nowrap">${I('x = (x_{\\text{tram}}, x_{\\text{ebus}}, x_{\\text{nav}})^\\top')}</td><td>${I('\\mathcal{X} \\subset \\mathbb{Z}_+^3')}</td><td>Décision d’Étape 1 : nombre de rames Tram, Bus électriques et Navettes autonomes engagées, sous budget ${I('\\sum x_k \\le B')} (${I('B = 40')}).</td></tr>
      <tr><td class="nowrap">${I('\\omega \\in \\Omega')}</td><td>Scénario fini</td><td>Aléa climatique réalisé : ${I('\\Omega = \\{\\text{Clair},\\; \\text{Canicule},\\; \\text{Gel},\\; \\text{Crue}\\}')} de probabilités ${I('p_\\omega')} (${I('\\sum_\\omega p_\\omega = 1')}).</td></tr>
      <tr><td class="nowrap">${I('y_\\omega \\in \\mathbb{R}_+^{n_2}')}</td><td>Recours Étape 2</td><td>Réaffectation de secours des véhicules opérationnels sur les corridors dans le scénario ${I('\\omega')}.</td></tr>
      <tr><td class="nowrap">${I('Q(x, \\omega) \\in [0, 100\\%]')}</td><td>Fonction valeur</td><td>Taux maximal de voyageurs transportés dans le scénario ${I('\\omega')} après recours optimal ${I('y_\\omega^*(x)')}.</td></tr>
      <tr><td class="nowrap">${I('\\bar{\\omega} = \\mathbb{E}[\\omega]')}</td><td>Météo moyenne</td><td>Scénario déterministe fictif obtenu en remplaçant les aléas par leurs espérances mathématiques.</td></tr>
      <tr><td class="nowrap">${I('\\alpha \\in ]0, 1[')}</td><td>Niveau de confiance</td><td>Seuil de risque pour la VaR et la CVaR (ex. : ${I('\\alpha = 0.85')} → on surveille les ${I('1 - \\alpha = 15\\%')} pires scénarios).</td></tr>
      <tr><td class="nowrap">${I('c,\\; A,\\; b')}</td><td>Paramètres Étape 1</td><td>Vecteur de coût d’engagement Étape 1 (${I('c \\in \\mathbb{R}^n')}), matrice (${I('A')}) et second membre (${I('b')}) des contraintes budgétaires/flotte (${I('Ax \\le b')}).</td></tr>
      <tr><td class="nowrap">${I('q_\\omega,\\; T_\\omega,\\; W_\\omega,\\; h_\\omega')}</td><td>Paramètres Étape 2</td><td>Dans le scénario ${I('\\omega')} : vecteur d’utilité de recours (${I('q_\\omega')}), matrice de couplage Étape 1→2 (${I('T_\\omega')}), matrice de recours (${I('W_\\omega')}) et capacités/demandes (${I('h_\\omega')}).</td></tr>
      <tr><td class="nowrap">${I('\\pi_\\omega,\\; r_\\omega,\\; \\theta_\\omega')}</td><td>Variables Benders</td><td>Variables duales du sous-problème ${I('\\omega')} (${I('\\pi_\\omega \\ge 0')}), rayon extrême dual de Farkas (${I('r_\\omega \\in \\mathcal{R}_\\omega')}), et variable d’épigraphe du Maître (${I('\\theta_\\omega')}) majorant ${I('Q(x, \\omega)')}.</td></tr>
      <tr><td class="nowrap">${I('\\eta \\in \\mathbb{R},\\; v_\\omega \\ge 0')}</td><td>Variables CVaR</td><td>Seuil scalaire libre (qui vaut ${I('\\text{VaR}_\\alpha')} à l’optimum) et écart négatif de queue ${I('v_\\omega = (\\eta - Q(x,\\omega))_+')} dans la linéarisation de Rockafellar–Uryasev.</td></tr>
      <tr><td class="nowrap">${I('Q^*(\\omega),\\; R')}</td><td>Regret Min-Max</td><td>Optimum d’utopie atteignable si le scénario ${I('\\omega')} était connu d’avance, et variable d’épigraphe ${I('R')} majorant le regret maximal ${I('Q^*(\\omega) - Q(x,\\omega)')}.</td></tr>
    </tbody>
  </table>

  <h2><span class="num-tag">2.</span> Pourquoi Optimiser sur la Moyenne Échoue : Preuve de Jensen &amp; Chaîne ${I('\\text{WS} \\ge \\text{RP} \\ge \\text{EEV}')}</h2>
  <p>
    La tentation naturelle d’un planificateur consiste à remplacer les 4 scénarios météo par une « météo moyenne » ${I('\\bar{\\omega} = \\mathbb{E}[\\omega]')}
    et à résoudre un simple modèle déterministe. Démontrons rigoureusement pourquoi cette approche <strong>surestime systématiquement</strong>
    la performance réelle et conduit à des plans fragiles.
  </p>

  <div class="box-flow box-rose">
    <div class="box-title">Théorème 1 (Inégalité de Jensen pour Fonctions Concaves) — Démonstration Complète en 3 Étapes</div>
    <p>
      <strong>Pourquoi ${I('\\omega \\mapsto Q(x, \\omega)')} est-elle concave ?</strong> Pour une flotte ${I('x')} fixée, quand la météo s’améliore,
      le taux de service sature à 100% de la demande (plafond), tandis que lorsqu’une tempête s’aggrave, les coupures de lignes dégradent
      la capacité de plus en plus brutalement : la courbe ${I('Q(x, \\omega)')} tourne sa concavité vers le bas.
    </p>
    <p>
      <strong>Rappel (Sur-gradient d’une fonction concave) :</strong> Une fonction concave (même non lisse avec des angles) admet en tout point
      ${I('\\bar{\\omega}')} au moins un vecteur ${I('g \\in \\partial_\\omega Q(x, \\bar{\\omega})')} appelé <em>sur-gradient</em> dont le plan tangent
      reste toujours <strong>au-dessus</strong> de la courbe :
      ${D(`\\forall \\omega \\in \\Omega, \\qquad Q(x, \\omega) \\;\\le\\; Q(x, \\bar{\\omega}) + g^\\top (\\omega - \\bar{\\omega}).`)}
    </p>
    <ol>
      <li><strong>Appliquer l’espérance ${I('\\mathbb{E}_\\omega[\\cdot]')} des deux côtés :</strong> L’espérance étant croissante (si ${I('A \\le B')} partout alors ${I('\\mathbb{E}[A] \\le \\mathbb{E}[B]')}), on obtient :
        ${D(`\\mathbb{E}_\\omega\\big[Q(x, \\omega)\\big] \\;\\le\\; \\mathbb{E}_\\omega\\Big[Q(x, \\bar{\\omega}) + g^\\top (\\omega - \\bar{\\omega})\\Big].`)}
      </li>
      <li><strong>Utiliser la linéarité de l’espérance :</strong> Comme ${I('Q(x, \\bar{\\omega})')}, ${I('g')} et ${I('\\bar{\\omega}')} sont des <em>constantes</em> (elles ne dépendent pas de la réalisation aléatoire ${I('\\omega')}), elles sortent de l’espérance :
        ${D(`\\mathbb{E}_\\omega\\Big[Q(x, \\bar{\\omega}) + g^\\top (\\omega - \\bar{\\omega})\\Big] \\;=\\; Q(x, \\bar{\\omega}) + g^\\top \\Big(\\underbrace{\\mathbb{E}_\\omega[\\omega]}_{=\\;\\bar{\\omega}} - \\bar{\\omega}\\Big) \\;=\\; Q(x, \\bar{\\omega}) + 0.`)}
      </li>
      <li><strong>Conclusion exacte :</strong>
        ${D(`\\mathbb{E}_\\omega\\big[Q(x, \\omega)\\big] \\;\\le\\; Q\\big(x,\\; \\mathbb{E}[\\omega]\\big). \\qquad \\blacksquare`)}
      </li>
    </ol>
    <p style="margin-bottom:0;">
      <strong>Illustration chiffrée immédiate :</strong> Si un corridor saturé à 100% transporte 100% par temps clair (prob. 0,5) et 60% sous tempête
      (prob. 0,5), sa performance moyenne réelle est ${I('0.5(100\\%) + 0.5(60\\%) = \\mathbf{80\\%}')}. Mais évalué sur la « météo moyenne » (pluie légère),
      il transporte encore 95% ! Le modèle déterministe promet 95% mais la réalité ne livre que 80% (écart de Jensen = 15 points).
    </p>
  </div>

  <h3>2.1. Théorème d’ordonnancement exact : ${I('\\text{WS} \\ge \\text{RP} \\ge \\text{EEV}')} (EVPI et VSS)</h3>
  <p>Définissons les trois repères fondamentaux de la programmation stochastique :</p>
  <ul>
    <li><strong>Wait-and-See (Information Parfaite) :</strong> ${I('\\text{WS} = \\mathbb{E}_\\omega\\big[\\max_{x \\in \\mathcal{X}} Q(x, \\omega)\\big]')} (on choisit une flotte différente après avoir vu la météo !).</li>
    <li><strong>Problème de Recours (Optimum Stochastique) :</strong> ${I('\\text{RP} = \\max_{x \\in \\mathcal{X}} \\mathbb{E}_\\omega\\big[Q(x, \\omega)\\big]')} atteint en ${I('x_{\\text{stoch}}^*')} (une seule flotte choisie <em>avant</em> la météo).</li>
    <li><strong>Solution Déterministe Évaluée en Réalité :</strong> Soit ${I('x_{\\text{det}}^* = \\arg\\max_{x \\in \\mathcal{X}} Q(x, \\bar{\\omega})')} ; alors ${I('\\text{EEV} = \\mathbb{E}_\\omega\\big[Q(x_{\\text{det}}^*, \\omega)\\big]')}.</li>
  </ul>
  <p>
    <strong>Preuve complète de ${I('\\text{WS} \\ge \\text{RP} \\ge \\text{EEV}')} :</strong>
    (1) Pour tout ${I('x \\in \\mathcal{X}')} fixé et tout scénario ${I('\\omega')}, on a par définition du maximum
    ${I('Q(x, \\omega) \\le \\max_{x\' \\in \\mathcal{X}} Q(x\', \\omega)')}. En prenant l’espérance ${I('\\mathbb{E}_\\omega[\\cdot]')} des deux côtés,
    on obtient ${I('\\mathbb{E}_\\omega[Q(x, \\omega)] \\le \\text{WS}')} pour tout ${I('x \\in \\mathcal{X}')} ; en prenant le maximum sur ${I('x \\in \\mathcal{X}')} à gauche, il vient ${I('\\text{RP} \\le \\text{WS}')}.
    (2) Puisque ${I('x_{\\text{det}}^*')} est <em>un choix particulier</em> dans ${I('\\mathcal{X}')}, sa performance espérée ne peut dépasser le maximum sur tout ${I('\\mathcal{X}')} :
    ${I('\\text{EEV} = \\mathbb{E}_\\omega[Q(x_{\\text{det}}^*, \\omega)] \\le \\max_{x \\in \\mathcal{X}} \\mathbb{E}_\\omega[Q(x, \\omega)] = \\text{RP}')}. ${I('\\blacksquare')}
  </p>
  <p>
    Ainsi, la <strong>Valeur de la Solution Stochastique</strong> ${I('\\text{VSS} = \\text{RP} - \\text{EEV} \\ge 0')} (gain gratuit apporté par la modélisation stochastique : <strong>+2,4 pts</strong> dans notre démo) et la <strong>Valeur de l’Information Parfaite</strong> ${I('\\text{EVPI} = \\text{WS} - \\text{RP} \\ge 0')} (prix maximum qu’il vaut la peine de payer pour une météo parfaite à J-3 : <strong>3,4 pts</strong>) sont <strong>toujours positives ou nulles</strong> !
  </p>

  <h2><span class="num-tag">3.</span> Forme Extensive et Dérivation Complète de la Décomposition de Benders</h2>
  <p>
    En écrivant simultanément la décision d’Étape 1 (${I('x')}) et toutes les décisions de recours (${I('y_\\omega')}) pour tous les scénarios
    ${I('\\omega \\in \\Omega')}, on obtient l’<strong>Équivalent Déterministe (Forme Extensive)</strong> :
  </p>
  ${D(`\\max_{x,\\; \\{y_\\omega\\}} \\quad -c^\\top x + \\sum_{\\omega \\in \\Omega} p_\\omega\\, q_\\omega^\\top y_\\omega \\qquad \\text{s.c.} \\quad A x \\le b, \\quad T_\\omega x + W_\\omega y_\\omega \\le h_\\omega \\;\\; (\\forall \\omega \\in \\Omega), \\quad x \\in \\mathbb{Z}_+^n,\\; y_\\omega \\ge 0.`)}
  <p>
    Si ${I('|\\Omega| = 10\\,000')} scénarios climatiques, ce bloc unique devient gigantesque. Mais remarquez sa structure en blocs indépendants :
    une fois ${I('x = \\hat{x}')} fixé, les 10 000 scénarios ne se parlent plus du tout ! C’est le principe de la <strong>Décomposition de Benders</strong>.
  </p>

  <div class="box-flow box-sky">
    <div class="box-title">Dérivation Duale Complète des Coupes d’Optimalité de Benders et des Coupes de Faisabilité de Farkas</div>
    <p>
      Fixons une flotte candidate ${I('\\hat{x}')}. Pour chaque scénario ${I('\\omega')}, le sous-problème de recours ${I('Q(\\hat{x}, \\omega)')} est un
      Programme Linéaire pur en ${I('y_\\omega')}. Écrivons-le côte à côte avec son <strong>Dual LP exact</strong> (Guide 00, Section 3) :
      ${D(`\\begin{aligned}
        (\\text{Sous-Problème Primal } \\omega) \\qquad Q(\\hat{x}, \\omega) &= \\max_{y_\\omega \\ge 0} \\Big\\{ q_\\omega^\\top y_\\omega \\;:\\; W_\\omega y_\\omega \\le h_\\omega - T_\\omega \\hat{x} \\Big\\} \\\\
        (\\text{Sous-Problème Dual } \\omega) \\qquad D(\\hat{x}, \\omega) &= \\min_{\\pi_\\omega \\ge 0} \\Big\\{ \\pi_\\omega^\\top (h_\\omega - T_\\omega \\hat{x}) \\;:\\; W_\\omega^\\top \\pi_\\omega \\ge q_\\omega \\Big\\}.
      \\end{aligned}`)}
    </p>
    <p>
      <strong>Le miracle mathématique central :</strong> Regardez les contraintes du Dual : ${I('\\Pi_\\omega = \\{\\pi_\\omega \\ge 0 : W_\\omega^\\top \\pi_\\omega \\ge q_\\omega\\}')}.
      Le polyèdre dual ${I('\\Pi_\\omega')} <strong>ne dépend absolument PAS de ${I('\\hat{x}')}</strong> !
      Changer ${I('\\hat{x}')} ne modifie que l’objectif du Dual, jamais son ensemble réalisable. Par le théorème de représentation des polyèdres
      (Minkowski–Weyl), ${I('\\Pi_\\omega')} possède un nombre <em>fini</em> de sommets extrêmes ${I('\\mathcal{P}_\\omega')} et un nombre <em>fini</em>
      de rayons extrêmes ${I('\\mathcal{R}_\\omega')}. Deux cas exclusifs se présentent lorsqu’on résout ${I('D(\\hat{x}, \\omega)')} :
    </p>
    <ol>
      <li><strong>Cas 1 — Sous-problème Primal réalisable et borné (Coupe d’Optimalité de Benders) :</strong>
        Par Dualité Forte LP, le minimum du Dual est atteint en un sommet extrême ${I('\\pi_\\omega^* \\in \\mathcal{P}_\\omega')}, et pour <em>tout</em>
        ${I('x')} réalisable, on a l’identité exacte :
        ${D(`Q(x, \\omega) \\;=\\; \\min_{\\pi \\in \\mathcal{P}_\\omega} \\pi^\\top (h_\\omega - T_\\omega x).`)}
        C’est un minimum de fonctions affines de ${I('x')}, donc une fonction <strong>concave linéaire par morceaux</strong> ! En particulier, pour le
        sommet ${I('\\pi_\\omega^*')} trouvé en ${I('\\hat{x}')}, l’inégalité linéaire ci-dessous est <strong>valable pour TOUT ${I('x')}</strong> (enveloppe supérieure globale) et <strong>exacte en ${I('x = \\hat{x}')}</strong> :
        ${D(`\\theta_\\omega \\;\\le\\; (\\pi_\\omega^*)^\\top (h_\\omega - T_\\omega x) \\qquad (\\text{Coupe d’Optimalité de Benders}).`)}
      </li>
      <li><strong>Cas 2 — Sous-problème Primal infaisable pour ${I('\\hat{x}')} (Coupe de Faisabilité via le Lemme de Farkas) :</strong>
        <em>Rappel exact du Lemme de Farkas :</em> le système ${I('W_\\omega y_\\omega \\le h_\\omega - T_\\omega \\hat{x},\\; y_\\omega \\ge 0')} n’a
        <strong>aucune solution</strong> si et seulement s’il existe un rayon extrême dual ${I('r_\\omega \\in \\mathcal{R}_\\omega')} vérifiant
        ${I('r_\\omega \\ge 0')}, ${I('W_\\omega^\\top r_\\omega \\ge 0')} et ${I('r_\\omega^\\top (h_\\omega - T_\\omega \\hat{x}) < 0')} (le Dual est non borné vers ${I('-\\infty')} le long de la demi-droite ${I('\\pi_0 + t r_\\omega')} !).
        Pour qu’un futur candidat ${I('x')} rende le sous-problème réalisable, il faut nécessairement empêcher cette direction de descente infinie,
        en ajoutant au Problème Maître la contrainte linéaire exacte :
        ${D(`r_\\omega^\\top (h_\\omega - T_\\omega x) \\;\\ge\\; 0 \\qquad (\\text{Coupe de Faisabilité de Benders / Farkas}).`)}
        Cette coupe élimine strictement le point infaisable ${I('\\hat{x}')} sans jamais couper aucun ${I('x')} réalisable !
      </li>
    </ol>
    <p style="margin-bottom:0;">
      <strong>Preuve de convergence finie :</strong> À chaque itération non optimale, on ajoute un sommet de ${I('\\mathcal{P}_\\omega')} ou un rayon de
      ${I('\\mathcal{R}_\\omega')} qui ne peut jamais réapparaître. Comme ${I('\\mathcal{P}_\\omega')} et ${I('\\mathcal{R}_\\omega')} sont finis,
      Benders converge en un nombre fini d’itérations vers l’<strong>optimum global exact</strong> ! ${I('\\blacksquare')}
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Exemple chiffré d’une Coupe d’Optimalité de Benders (calculée à la main)</div>
    <p style="margin-bottom:0;">
      Supposons ${I('Q(x, \\text{Gel}) = \\max_{y \\ge 0}\\{10 y : y \\le 0.5 x,\\; y \\le 12\\}')} (chaque tramway ${I('x')} offre 0,5 unité de capacité sous gel,
      plafonnée à une demande de 12). Le Dual est ${I('\\min_{\\pi_1, \\pi_2 \\ge 0} \\{0.5 x \\pi_1 + 12 \\pi_2 : \\pi_1 + \\pi_2 \\ge 10\\}')}.
      Pour ${I('\\hat{x} = 10')} : capacité ${I('0.5(10)=5 < 12')}, donc la contrainte 1 est saturée : ${I('y^* = 5')}, ${I('Q = 50')},
      et le prix dual est ${I('\\pi^* = (10, 0)')}. La coupe de Benders ajoutée au Maître est ${I('\\theta_{\\text{Gel}} \\le 10(0.5 x) + 0(12) = 5x')}.
      À l’itération suivante, le Maître essaie ${I('\\hat{x} = 30')} : la demande 12 sature ! ${I('y^* = 12')}, ${I('\\pi^* = (0, 10)')},
      nouvelle coupe ${I('\\theta_{\\text{Gel}} \\le 0(0.5 x) + 10(12) = 120')}. En seulement 2 coupes, le Maître connaît exactement la courbe
      concave ${I('\\theta_{\\text{Gel}} \\le \\min(5x,\\; 120)')} partout !
    </p>
  </div>

  <h2><span class="num-tag">4.</span> Preuve Complète du Théorème de Rockafellar–Uryasev (CVaR)</h2>
  <p>
    Maximiser la simple <em>moyenne</em> ${I('\\mathbb{E}[Q(x,\\omega)]')} peut accepter un plan catastrophique en cas de crue centennale (53% de service)
    tant qu’il brille par temps clair. Pour protéger les voyageurs dans les pires événements, on utilise la <strong>Conditional Value-at-Risk (CVaR)</strong>.
  </p>
  <p>
    Soit ${I('Z = Q(x, \\omega)')} le taux de service aléatoire (plus c’est grand, mieux c’est), de fonction de répartition ${I('F_Z(z) = \\mathbb{P}(Z \\le z)')}
    et de densité ${I('f_Z(z) = F_Z\'(z)')}. Pour un niveau de confiance ${I('\\alpha \\in ]0, 1[')} (par exemple ${I('\\alpha = 0.85')}) :
  </p>
  <ul>
    <li>La <strong>Value-at-Risk (${I('\\text{VaR}_\\alpha(Z)')})</strong> est le quantile inférieur de niveau ${I('1 - \\alpha')} :
      ${I('\\text{VaR}_\\alpha(Z) = \\inf\\{z \\in \\mathbb{R} : F_Z(z) \\ge 1 - \\alpha\\}')} (le seuil en dessous duquel tombent les ${I('(1-\\alpha)')} pires scénarios).
      <em>Défaut majeur :</em> VaR ignore totalement la gravité des catastrophes en dessous du seuil et n’est <strong>pas convexe</strong> !</li>
    <li>La <strong>Conditional Value-at-Risk (${I('\\text{CVaR}_\\alpha(Z)')})</strong> est la <strong>moyenne des ${I('(1-\\alpha)')} pires réalisations</strong> :
      ${D(`\\text{CVaR}_\\alpha(Z) \\;=\\; \\mathbb{E}\\big[Z \\;\\big|\\; Z \\le \\text{VaR}_\\alpha(Z)\\big] \\;=\\; \\frac{1}{1 - \\alpha} \\int_{-\\infty}^{\\text{VaR}_\\alpha(Z)} z\\, f_Z(z)\\, dz.`)}
    </li>
  </ul>

  <div class="box-flow box-purple">
    <div class="box-title">Théorème 2 (Rockafellar &amp; Uryasev, 2000 — Linéarisation Exacte de la CVaR) — Démonstration Complète</div>
    <p>
      <strong>Problème apparent :</strong> Dans la définition intégrale de la CVaR, la borne supérieure ${I('\\text{VaR}_\\alpha(Z)')} dépend elle-même
      de la décision ${I('x')} de façon hautement non linéaire ! Comment maximiser ${I('\\text{CVaR}_\\alpha(Q(x,\\omega))')} avec un simple LP ?
      Rockafellar et Uryasev introduisent un <strong>seuil auxiliaire scalaire libre ${I('\\eta \\in \\mathbb{R}')}</strong> et la fonction :
      ${D(`F_\\alpha(x, \\eta) \\;=\\; \\eta \\;-\\; \\frac{1}{1 - \\alpha}\\, \\mathbb{E}_\\omega\\Big[\\big(\\eta - Q(x, \\omega)\\big)_+\\Big].`)}
      <strong>Énoncé :</strong> Pour tout ${I('x')} fixé, ${I('F_\\alpha(x, \\eta)')} est <em>concave</em> en ${I('\\eta')}, son maximum est atteint exactement en
      ${I('\\eta^* = \\text{VaR}_\\alpha(Q(x, \\omega))')}, et sa valeur maximale vaut exactement :
      ${D(`\\max_{\\eta \\in \\mathbb{R}} F_\\alpha(x, \\eta) \\;=\\; \\text{CVaR}_\\alpha\\big(Q(x, \\omega)\\big).`)}
    </p>
    <p><strong>Démonstration pas à pas (cas continu, avec rappel de la règle de Leibniz) :</strong></p>
    <ol>
      <li><strong>Rappel — Règle de Leibniz :</strong> Si ${I('\\Phi(\\eta) = \\int_{-\\infty}^{\\eta} \\varphi(z, \\eta)\\, dz')}, alors
        ${I('\\Phi\'(\\eta) = \\underbrace{\\varphi(\\eta, \\eta) \\cdot 1}_{\\text{dérivée de la borne sup.}} + \\int_{-\\infty}^{\\eta} \\frac{\\partial \\varphi}{\\partial \\eta}(z, \\eta)\\, dz')}.</li>
      <li><strong>Écriture intégrale de ${I('F_\\alpha(x, \\eta)')} :</strong> Comme ${I('(\\eta - z)_+ = \\eta - z')} si ${I('z \\le \\eta')} et ${I('0')} si ${I('z > \\eta')}, l’intégrale se tronque exactement en ${I('\\eta')} :
        ${D(`F_\\alpha(x, \\eta) \\;=\\; \\eta \\;-\\; \\frac{1}{1 - \\alpha} \\int_{-\\infty}^{\\eta} (\\eta - z)\\, f_Z(z)\\, dz.`)}
      </li>
      <li><strong>Dérivée première par rapport à ${I('\\eta')} (via Leibniz) :</strong> Ici ${I('\\varphi(z, \\eta) = (\\eta - z) f_Z(z)')}.
        Au bord ${I('z = \\eta')}, on a ${I('\\varphi(\\eta, \\eta) = (\\eta - \\eta) f_Z(\\eta) = \\mathbf{0}')} ! Et à l’intérieur,
        ${I('\\frac{\\partial \\varphi}{\\partial \\eta}(z, \\eta) = 1 \\cdot f_Z(z) = f_Z(z)')}. Donc :
        ${D(`\\frac{\\partial F_\\alpha}{\\partial \\eta}(x, \\eta) \\;=\\; 1 \\;-\\; \\frac{1}{1 - \\alpha} \\int_{-\\infty}^{\\eta} f_Z(z)\\, dz \\;=\\; 1 \\;-\\; \\frac{F_Z(\\eta)}{1 - \\alpha}.`)}
      </li>
      <li><strong>Preuve de la concavité et identification de ${I('\\eta^*')} :</strong> La dérivée seconde vaut
        ${I('\\frac{\\partial^2 F_\\alpha}{\\partial \\eta^2}(x, \\eta) = -\\frac{f_Z(\\eta)}{1 - \\alpha} \\le 0')} (car une densité ${I('f_Z \\ge 0')}).
        Donc ${I('\\eta \\mapsto F_\\alpha(x, \\eta)')} est <strong>concave</strong> : tout point annulant la dérivée première est un <strong>maximum global</strong> !
        Or :
        ${D(`\\frac{\\partial F_\\alpha}{\\partial \\eta}(x, \\eta^*) = 0 \\quad\\Longleftrightarrow\\quad 1 - \\frac{F_Z(\\eta^*)}{1 - \\alpha} = 0 \\quad\\Longleftrightarrow\\quad F_Z(\\eta^*) = 1 - \\alpha \\quad\\Longleftrightarrow\\quad \\eta^* = \\text{VaR}_\\alpha(Z).`)}
      </li>
      <li><strong>Substitution exacte de ${I('\\eta^*')} dans ${I('F_\\alpha(x, \\eta^*)')} :</strong> Utilisons ${I('\\int_{-\\infty}^{\\eta^*} f_Z(z)\\, dz = F_Z(\\eta^*) = 1 - \\alpha')} :
        ${D(`\\begin{aligned}
          F_\\alpha(x, \\eta^*) &= \\eta^* - \\frac{1}{1 - \\alpha}\\left(\\eta^* \\underbrace{\\int_{-\\infty}^{\\eta^*} f_Z(z)\\, dz}_{=\\;1 - \\alpha} - \\int_{-\\infty}^{\\eta^*} z\\, f_Z(z)\\, dz\\right) \\\\
          &= \\eta^* - \\eta^* + \\frac{1}{1 - \\alpha} \\int_{-\\infty}^{\\eta^*} z\\, f_Z(z)\\, dz \\;=\\; \\text{CVaR}_\\alpha(Z). \\qquad \\blacksquare
        \\end{aligned}`)}
      </li>
    </ol>
    <p style="margin-bottom:0;">
      <strong>Linéarisation exacte en scénario discret (${I('\\omega \\in \\Omega')}) :</strong> On remplace la partie positive non linéaire
      ${I('(\\eta - Q(x, \\omega))_+')} par une variable auxiliaire ${I('v_\\omega \\ge 0')} contrainte par ${I('v_\\omega \\ge \\eta - Q(x, \\omega)')}.
      Comme l’objectif maximise ${I('\\eta - \\frac{1}{1-\\alpha}\\sum_\\omega p_\\omega v_\\omega')} (il pénalise ${I('v_\\omega')} avec un coefficient
      strictement négatif), à l’optimum ${I('v_\\omega^*')} descend exactement jusqu’à ${I('\\max(0,\\; \\eta - Q(x, \\omega))')} !
      On résout ainsi ${I('\\max_{x, \\eta, v} \\text{CVaR}_\\alpha(Q(x, \\omega))')} en <strong>un seul Programme Linéaire / MILP exact</strong> !
    </p>
  </div>

  <h2><span class="num-tag">5.</span> Tableau Comparatif, Regret Min-Max et Code Pyomo + Gurobi</h2>
  <p>
    <strong>Linéarisation du Regret Min-Max :</strong> Si ${I('Q^*(\\omega) = \\max_{x \\in \\mathcal{X}} Q(x, \\omega)')} est l’optimum d’utopie du scénario
    ${I('\\omega')}, minimiser le pire regret ${I('\\min_x \\max_\\omega (Q^*(\\omega) - Q(x, \\omega))')} se linéarise exactement par une variable
    d’épigraphe ${I('R')} : ${I('\\min R')} s.c. ${I('R \\ge Q^*(\\omega) - Q(x, \\omega) \\; (\\forall \\omega)')}.
  </p>

  <table>
    <thead>
      <tr><th>Stratégie (Tram / E-Bus / Navettes)</th><th>Clair (50%)</th><th>Canicule (20%)</th><th>Gel (18%)</th><th>Crue (12%)</th><th>Espérance</th><th>Pire Cas</th><th>Regret Max</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Déterministe (32 / 4 / 4)</strong></td><td class="num">94,8 %</td><td class="num">88,9 %</td><td class="num">64,2 %</td><td class="num" style="color:#be123c;font-weight:700;">53,4 %</td><td class="num">83,3 %</td><td class="num" style="color:#be123c;font-weight:700;">53,4 %</td><td class="num" style="color:#be123c;font-weight:700;">26,2 pts</td></tr>
      <tr><td><strong>Stochastique EV (18 / 4 / 18)</strong></td><td class="num">91,7 %</td><td class="num">87,6 %</td><td class="num">79,4 %</td><td class="num">75,8 %</td><td class="num" style="color:#0369a1;font-weight:700;">85,7 %</td><td class="num">75,8 %</td><td class="num">3,8 pts</td></tr>
      <tr><td><strong>Robuste CVaR (8 / 4 / 28)</strong></td><td class="num">87,7 %</td><td class="num">85,1 %</td><td class="num" style="color:#047857;font-weight:700;">80,0 %</td><td class="num" style="color:#047857;font-weight:700;">79,6 %</td><td class="num">84,4 %</td><td class="num" style="color:#047857;font-weight:700;">79,6 %</td><td class="num">7,1 pts</td></tr>
    </tbody>
  </table>

  <div class="algo">
    <div class="algo-hdr">PYTHON · COMPROMIS ESPÉRANCE / CVaR DE ROCKAFELLAR–URYASEV EN PYOMO</div>
<pre class="code-pre">import pyomo.environ as pyo

m = pyo.ConcreteModel("Plan_Transport_Climatique_DS4")
m.eta = pyo.Var()                                         # seuil VaR libre (scalaire réel non contraint)
m.v   = pyo.Var(Omega, domain=pyo.NonNegativeReals)       # écart négatif de queue (eta - Q(x, w))+

# Contrainte d'épigraphe exacte : à l'optimum, v[w] = max(0, eta - Q_expr(m, w))
m.cvar_cut = pyo.Constraint(Omega, rule=lambda m, w: m.v[w] >= m.eta - Q_expr(m, w))

# Expression linéaire exacte de la CVaR (Théorème de Rockafellar-Uryasev) et de l'espérance
cvar = m.eta - (1.0 / (1.0 - alpha)) * sum(prob[w] * m.v[w] for w in Omega)
ev   = sum(prob[w] * Q_expr(m, w) for w in Omega)

# Compromis risque / espérance piloté par lambda_risque dans [0, 1]
m.obj = pyo.Objective(expr=(1.0 - lam_risque) * ev + lam_risque * cvar, sense=pyo.maximize)
pyo.SolverFactory("gurobi_direct").solve(m)</pre>
  </div>
  `,
  '03 · DS #4 — Aléas Climatiques & CVaR (Monographie Complète FR)'
);
