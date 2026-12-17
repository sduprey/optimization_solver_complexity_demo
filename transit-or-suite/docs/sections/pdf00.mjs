import { I, D, wrapDoc } from './shared.mjs';

export const pdf00 = wrapDoc(
  '00 · Guide Maître de la Suite TransitOR — Fondements Mathématiques Complets',
  '#38bdf8',
  'TRAITÉ FONDAMENTAL · RECHERCHE OPÉRATIONNELLE POUR LES TRANSPORTS PUBLICS',
  'Cours complet et auto-portant de Recherche Opérationnelle (RO) : dictionnaire des notations, géométrie des polyèdres, convexité et matrices hessiennes, dualité linéaire faible/forte et écarts complémentaires, conditions KKT avec démonstration complète, programmation entière (MILP), enveloppe convexe, Branch-and-Bound déroulé pas à pas et cartographie des 5 chantiers DS #1 à DS #6.',
  [
    'Notations & Rappels',
    'Convexité & Preuves',
    'Dualité LP & Prix Duaux',
    'Conditions KKT',
    'MILP & Enveloppe Convexe',
    'Branch-and-Bound Pas à Pas',
  ],
  `
  <h2><span class="num-tag">0.</span> Mode d’emploi et Dictionnaire Complet des Notations</h2>
  <p>
    Ce document constitue le socle mathématique commun aux cinq monographies spécialisées de la suite <strong>TransitOR</strong>
    (DS #1 à DS #6). Il est rédigé pour être lu <strong>sans aucun prérequis caché</strong> : chaque symbole est défini avant d’être
    utilisé, chaque théorème est démontré ligne par ligne en explicitant la règle algébrique invoquée, et chaque concept abstrait
    est illustré par un calcul chiffré complet.
  </p>

  <table class="flow-table">
    <thead>
      <tr><th>Symbole</th><th>Lecture en français</th><th>Définition mathématique exacte et exemple concret</th></tr>
    </thead>
    <tbody>
      <tr><td class="nowrap">${I('\\mathbb{R},\\; \\mathbb{R}_+,\\; \\mathbb{R}^n')}</td><td>Réels, réels positifs, espace de dim. ${I('n')}</td><td>${I('\\mathbb{R}_+ = [0, +\\infty[')}. Un vecteur ${I('x = (x_1, \\dots, x_n)^\\top \\in \\mathbb{R}^n')} est une liste verticale de ${I('n')} nombres réels (ex. : ${I('n')} quantités à décider).</td></tr>
      <tr><td class="nowrap">${I('\\mathbb{Z}_+,\\; \\{0,1\\}^n')}</td><td>Entiers naturels, vecteurs binaires</td><td>${I('\\mathbb{Z}_+ = \\{0,1,2,\\dots\\}')} (ex. : nombre de tramways). ${I('x_j \\in \\{0,1\\}')} code une décision « Oui = 1 / Non = 0 » (ex. : affecter un conducteur à un poste).</td></tr>
      <tr><td class="nowrap">${I('c^\\top x')}</td><td>Produit scalaire de ${I('c')} et ${I('x')}</td><td>${I('c^\\top x = \\sum_{j=1}^n c_j x_j')}. Si ${I('c_j')} est le coût unitaire (€) et ${I('x_j')} la quantité produite, ${I('c^\\top x')} est le <strong>coût total</strong>.</td></tr>
      <tr><td class="nowrap">${I('A x \\le b')}</td><td>Système de ${I('m')} inéquations linéaires</td><td>${I('A \\in \\mathbb{R}^{m \\times n}')} est une matrice à ${I('m')} lignes (contraintes) et ${I('n')} colonnes (variables). La ligne ${I('i')} s’écrit ${I('\\sum_{j=1}^n a_{ij} x_j \\le b_i')}.</td></tr>
      <tr><td class="nowrap">${I('\\nabla f(x)')}</td><td>Gradient de ${I('f')} au point ${I('x')}</td><td>Vecteur des dérivées partielles : ${I('\\nabla f(x) = \\left(\\frac{\\partial f}{\\partial x_1}(x), \\dots, \\frac{\\partial f}{\\partial x_n}(x)\\right)^\\top')}. Il indique la direction de plus forte pente ascendante.</td></tr>
      <tr><td class="nowrap">${I('\\nabla^2 f(x)')}</td><td>Matrice Hessienne de ${I('f')} en ${I('x')}</td><td>Matrice symétrique ${I('n \\times n')} des dérivées secondes : ${I('(\\nabla^2 f(x))_{ij} = \\frac{\\partial^2 f}{\\partial x_i \\partial x_j}(x)')}. Elle mesure la courbure de ${I('f')}.</td></tr>
      <tr><td class="nowrap">${I('\\mathbf{1}[E]')}</td><td>Fonction indicatrice d’un événement ${I('E')}</td><td>Vaut ${I('1')} si la proposition ${I('E')} est vraie, et ${I('0')} sinon. Exemple : ${I('\\mathbf{1}[q > 0] = 1')} dès qu’on lance une production.</td></tr>
      <tr><td class="nowrap">${I('(u)_+')}</td><td>Partie positive d’un réel ${I('u')}</td><td>${I('(u)_+ = \\max(0, u)')}. Utile pour modéliser un déficit : avec ${I('A')} absences et ${I('R')} réservistes, ${I('(A - R)_+')} vaut le nombre de postes non couverts si ${I('A > R')}, et ${I('0')} sinon.</td></tr>
      <tr><td class="nowrap">${I('\\arg\\min_{x \\in \\mathcal{F}} f(x)')}</td><td>Ensemble des minimiseurs</td><td>L’ensemble des vecteurs ${I('x^* \\in \\mathcal{F}')} qui atteignent la valeur minimale ${I('\\min_{x \\in \\mathcal{F}} f(x)')}.</td></tr>
      <tr><td class="nowrap">${I('\\forall,\\; \\exists,\\; \\iff,\\; \\lfloor u \\rfloor,\\; \\lceil u \\rceil')}</td><td>Quantificateurs &amp; arrondis</td><td>${I('\\forall')} = « pour tout » ; ${I('\\exists')} = « il existe » ; ${I('\\iff')} = « si et seulement si » ; ${I('\\lfloor u \\rfloor')} = entier inférieur (ex. ${I('\\lfloor 2.7 \\rfloor = 2')}) ; ${I('\\lceil u \\rceil')} = entier supérieur (ex. ${I('\\lceil 2.1 \\rceil = 3')}).</td></tr>
    </tbody>
  </table>

  <h2><span class="num-tag">1.</span> Anatomie d’un Programme Mathématique et Géométrie des Polyèdres</h2>
  <p>
    Tout problème d’optimisation en Recherche Opérationnelle consiste à choisir un vecteur de décisions ${I('x \\in \\mathbb{R}^n')}
    pour minimiser (ou maximiser) une <strong>fonction objectif</strong> ${I('f(x)')} tout en respectant un ensemble de
    <strong>contraintes</strong> d’inégalité ${I('g_i(x) \\le 0')} et d’égalité ${I('h_k(x) = 0')} :
  </p>
  ${D(`(P) \\qquad \\min_{x \\in \\mathcal{F}} f(x), \\qquad \\text{où } \\mathcal{F} = \\Big\\{ x \\in \\mathbb{R}^n \\;:\\; g_i(x) \\le 0 \\; (i=1,\\dots,m), \\;\\; h_k(x) = 0 \\; (k=1,\\dots,p) \\Big\\}.`)}
  <p>
    Notons qu’une maximisation se ramène toujours à une minimisation par la relation ${I('\\max_x f(x) = -\\min_x (-f(x))')}, et une
    contrainte ${I('a^\\top x \\ge b')} s’écrit de manière équivalente ${I('-a^\\top x \\le -b')}. L’ensemble ${I('\\mathcal{F}')}
    est appelé l’<strong>ensemble réalisable</strong> (ou domaine admissible) : c’est l’ensemble de toutes les décisions qui respectent
    simultanément la réglementation, les capacités physiques et le budget.
  </p>

  <div class="box box-slate">
    <div class="box-title">Interprétation géométrique d’un Programme Linéaire (LP)</div>
    <p style="margin-bottom:4px;">
      Dans un <strong>Programme Linéaire (LP)</strong>, l’objectif est linéaire (${I('f(x) = c^\\top x')}) et toutes les contraintes sont des
      inéquations linéaires (${I('a_i^\\top x \\le b_i')}). Géométriquement, chaque contrainte ${I('a_i^\\top x \\le b_i')} coupe l’espace
      ${I('\\mathbb{R}^n')} en deux par un hyperplan (une droite en 2D, un plan en 3D) et ne garde qu’un <strong>demi-espace fermé</strong>.
    </p>
    <p style="margin-bottom:0;">
      L’intersection d’un nombre fini de demi-espaces forme un <strong>polyèdre convexe</strong> ${I('\\mathcal{P} = \\{x \\in \\mathbb{R}^n : Ax \\le b,\\; x \\ge 0\\}')}
      (un polygone en 2D). Les lignes de niveau de l’objectif ${I('c^\\top x = z')} sont des hyperplans parallèles que l’on pousse dans la direction
      ${I('-c')} (minimisation ; direction ${I('+c')} pour une maximisation) jusqu’au dernier point de contact avec ${I('\\mathcal{P}')}. Conséquence fondamentale (<strong>Théorème Fondamental de la PL</strong>) :
      si le LP admet un optimum fini, alors <em>au moins un sommet</em> (point extrême) du polyèdre ${I('\\mathcal{P}')} est optimal ! C’est ce que
      parcourt l’algorithme du <strong>Simplexe</strong> de sommet en sommet.
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Exemple fil rouge (notebook 00, Section 1) : trouver l’optimum en listant les sommets</div>
    <p style="margin-bottom:4px;">
      Une usine choisit ${I('x_1, x_2 \\ge 0')} (quantités de deux produits) pour maximiser le profit ${I('3x_1 + 2x_2')} sous
      (M1) ${I('x_1 + x_2 \\le 4')} et (M2) ${I('2x_1 + x_2 \\le 6')} (heures disponibles sur deux machines). En 2D, un <strong>sommet</strong> est
      l’intersection de deux des quatre droites ${I('x_1 = 0')}, ${I('x_2 = 0')}, (M1), (M2), <em>à condition</em> qu’elle respecte les deux autres contraintes :
    </p>
    <ul style="margin-bottom:4px;">
      <li>${I('x_1 = 0,\\ x_2 = 0')} : ${I('(0,0)')}, profit ${I('0')} ;
        ${I('x_2 = 0')} et (M2) : ${I('(3,0)')}, profit ${I('9')} ;
        ${I('x_1 = 0')} et (M1) : ${I('(0,4)')}, profit ${I('8')}.</li>
      <li>(M1) et (M2) : en soustrayant (M1) de (M2), ${I('x_1 = 6 - 4 = 2')}, puis ${I('x_2 = 4 - 2 = 2')} : ${I('(2,2)')}, profit ${I('3 \\cdot 2 + 2 \\cdot 2 = \\mathbf{10}')}.</li>
      <li>Les intersections ${I('(4,0)')} (${I('x_2 = 0')} et M1) et ${I('(0,6)')} (${I('x_1 = 0')} et M2) ne sont <em>pas</em> des sommets : ${I('2 \\cdot 4 = 8 > 6')} viole (M2) et ${I('0 + 6 > 4')} viole (M1).</li>
    </ul>
    <p style="margin-bottom:0;">L’optimum est donc ${I('x^* = (2,2)')}, ${I('z^* = 10')}, exactement ce que trace et calcule le notebook.</p>
  </div>

  <div class="box box-emerald">
    <div class="box-title">À retenir</div>
    <p style="margin-bottom:0;">Un LP optimise une fonction linéaire sur un polyèdre convexe. S’il a un optimum fini (et que le polyèdre a au moins un sommet, ce qui est le cas avec ${I('x \\ge 0')}), un sommet est optimal : il suffit de chercher parmi un nombre fini de points, ce que fait le Simplexe.</p>
  </div>

  <h2><span class="num-tag">2.</span> La Convexité : Frontière Exacte entre « Facile » et « Difficile »</h2>
  <p>
    En optimisation, la vraie frontière de complexité n’est pas « linéaire vs non linéaire », mais <strong>convexe vs non convexe</strong>.
    Dans un problème convexe, tout optimum local est global (Théorème 1), et les grandes classes convexes (LP, QP convexe, cônes du second ordre) se résolvent en temps polynomial ; un problème non convexe (notamment entier) peut
    posséder une multitude de pièges locaux où un algorithme naïf reste bloqué.
  </p>

  <h3>2.1. Ensembles convexes et fonctions convexes : trois caractérisations équivalentes</h3>
  <p>
    Un ensemble ${I('\\mathcal{F} \\subseteq \\mathbb{R}^n')} est dit <strong>convexe</strong> si, quels que soient deux points
    ${I('x, y \\in \\mathcal{F}')}, tout le segment de droite qui les relie reste entièrement contenu dans ${I('\\mathcal{F}')} :
  </p>
  ${D(`\\forall x, y \\in \\mathcal{F},\\quad \\forall \\lambda \\in [0, 1],\\qquad \\lambda x + (1 - \\lambda) y \\in \\mathcal{F}.`)}
  <p>
    <strong>Exemple fondamental :</strong> Un polyèdre ${I('\\{x : Ax \\le b\\}')} est toujours convexe (si ${I('Ax \\le b')} et ${I('Ay \\le b')},
    alors pour ${I('\\lambda \\in [0,1]')}, ${I('A(\\lambda x + (1-\\lambda)y) = \\lambda Ax + (1-\\lambda)Ay \\le \\lambda b + (1-\\lambda)b = b')}).
    En revanche, un ensemble binaire ${I('\\{0, 1\\}')} n’est <strong>pas convexe</strong> : le milieu ${I('0.5 \\cdot 0 + 0.5 \\cdot 1 = 0.5')} n’appartient pas à ${I('\\{0, 1\\}')} !
  </p>
  <p>
    Une fonction ${I('f : \\mathcal{F} \\to \\mathbb{R}')} (définie sur un ensemble convexe ${I('\\mathcal{F}')}) est dite <strong>convexe</strong> si :
  </p>
  <ol>
    <li><strong>Définition d’ordre 0 (la corde est au-dessus de la courbe) :</strong> pour tous ${I('x, y \\in \\mathcal{F}')} et ${I('\\lambda \\in [0,1]')},
      ${D(`f\\big(\\lambda x + (1 - \\lambda) y\\big) \\;\\le\\; \\lambda f(x) + (1 - \\lambda) f(y).`)}
      Une fonction ${I('f')} est dite <strong>concave</strong> si ${I('-f')} est convexe (l’inégalité est inversée : la courbe est au-dessus de la corde).
    </li>
    <li><strong>Caractérisation d’ordre 1 (si ${I('f')} est différentiable — le plan tangent est toujours en dessous de la courbe) :</strong>
      ${D(`f \\text{ est convexe} \\iff \\forall x, y \\in \\mathcal{F},\\qquad f(y) \\;\\ge\\; f(x) + \\nabla f(x)^\\top (y - x).`)}
      <em>Pourquoi ?</em> Pour ${I('t \\in ]0, 1]')}, la définition d’ordre 0 avec ${I('\\lambda = 1 - t')} donne ${I('f(x + t(y-x)) = f((1-t)x + t y) \\le (1-t)f(x) + t f(y)')}.
      En soustrayant ${I('f(x)')} puis en divisant par ${I('t > 0')}, on obtient ${I('\\frac{f(x + t(y-x)) - f(x)}{t} \\le f(y) - f(x)')}.
      En faisant tendre ${I('t \\to 0^+')}, le membre de gauche converge vers la dérivée directionnelle ${I('\\nabla f(x)^\\top(y-x)')}, ce qui établit l’inégalité !
    </li>
    <li><strong>Caractérisation d’ordre 2 (si ${I('f')} est deux fois continûment différentiable ${I('C^2')} sur un ouvert convexe ${I('\\mathcal{F}')}) :</strong>
      ${D(`f \\text{ est convexe} \\iff \\forall x \\in \\mathcal{F},\\quad \\nabla^2 f(x) \\succeq 0 \\quad \\Big(\\text{c.-à-d. } \\forall d \\in \\mathbb{R}^n,\\; d^\\top \\nabla^2 f(x)\\, d \\ge 0\\Big).`)}
      En dimension 1, cela se réduit simplement à ${I("f''(x) \\ge 0")} (la dérivée première est croissante : la courbe tourne sa concavité vers le haut, comme un bol).
      En dimension ${I('n')}, cela signifie que la courbure est positive ou nulle dans <em>toutes</em> les directions ${I('d')} (toutes les valeurs propres de la matrice symétrique ${I('\\nabla^2 f(x)')} sont ${I('\\ge 0')}).
    </li>
  </ol>

  <div class="box-flow box-emerald">
    <div class="box-title">Théorème 1 (Optimalité Globale en Optimisation Convexe) — Démonstration Complète</div>
    <p>
      <strong>Énoncé :</strong> Soit ${I('\\mathcal{F}')} un ensemble convexe et ${I('f : \\mathcal{F} \\to \\mathbb{R}')} une fonction convexe.
      Si ${I('x^* \\in \\mathcal{F}')} est un <em>minimum local</em> (c.-à-d. qu’il existe un rayon ${I('\\varepsilon > 0')} tel que
      ${I('f(x^*) \\le f(z)')} pour tout ${I('z \\in \\mathcal{F}')} vérifiant ${I('\\|z - x^*\\| \\le \\varepsilon')}), alors ${I('x^*')} est un
      <strong>minimum global</strong> sur tout ${I('\\mathcal{F}')} (c.-à-d. ${I('f(x^*) \\le f(y)')} pour tout ${I('y \\in \\mathcal{F}')}).
    </p>
    <p><strong>Démonstration pas à pas (par l’absurde) :</strong></p>
    <ol>
      <li><strong>Hypothèse par l’absurde :</strong> Supposons qu’il existe un point réalisable ${I('y \\in \\mathcal{F}')} strictement meilleur que ${I('x^*')}, c’est-à-dire ${I('f(y) < f(x^*)')}. (En particulier ${I('y \\ne x^*')}, donc ${I('\\|y - x^*\\| > 0')}.)</li>
      <li><strong>Construction d’un point sur le segment proche de ${I('x^*')} :</strong> Choisissons un nombre ${I('\\lambda \\in ]0, 1]')} suffisamment petit pour que ${I('\\lambda \\|y - x^*\\| \\le \\varepsilon')} (par exemple ${I('\\lambda = \\min\\left(1,\\; \\frac{\\varepsilon}{2\\|y - x^*\\|}\\right) > 0')}), et posons :
        ${D(`z(\\lambda) \\;=\\; (1 - \\lambda) x^* + \\lambda y \\;=\\; x^* + \\lambda (y - x^*).`)}
      </li>
      <li><strong>Appartenance à ${I('\\mathcal{F}')} et à la boule locale :</strong> Puisque ${I('\\mathcal{F}')} est convexe et que ${I('x^*, y \\in \\mathcal{F}')}, on a ${I('z(\\lambda) \\in \\mathcal{F}')}. De plus, sa distance à ${I('x^*')} vaut ${I('\\|z(\\lambda) - x^*\\| = \\lambda \\|y - x^*\\| \\le \\varepsilon')}, donc ${I('z(\\lambda)')} appartient bien au voisinage local où ${I('x^*')} est minimal.</li>
      <li><strong>Application de la convexité de ${I('f')} :</strong> Par définition d’ordre 0 de la convexité, puis parce que ${I('\\lambda > 0')} et ${I('f(y) < f(x^*)')} :
        ${D(`f\\big(z(\\lambda)\\big) \\;=\\; f\\big((1-\\lambda)x^* + \\lambda y\\big) \\;\\le\\; (1-\\lambda) f(x^*) + \\lambda f(y) \\;<\\; (1-\\lambda) f(x^*) + \\lambda f(x^*) \\;=\\; f(x^*).`)}
      </li>
      <li><strong>Contradiction :</strong> Nous venons de trouver un point ${I('z(\\lambda) \\in \\mathcal{F}')} à distance ${I('\\le \\varepsilon')} de ${I('x^*')} tel que ${I('f(z(\\lambda)) < f(x^*)')}, ce qui contredit l’hypothèse que ${I('x^*')} est un minimum local ! Donc aucun tel ${I('y')} n’existe : ${I('x^*')} est un <strong>minimum global</strong>. ${I('\\blacksquare')}</li>
    </ol>
  </div>

  <div class="box box-amber">
    <div class="box-title">Exemple chiffré : tester la convexité par les valeurs propres (notebook 00, Section 2)</div>
    <p style="margin-bottom:4px;">
      <strong>Pourquoi les valeurs propres ?</strong> Une matrice symétrique ${I('H')} se diagonalise en ${I('H = P \\Lambda P^\\top')} avec ${I('P')} orthogonale
      et ${I('\\Lambda = \\mathrm{diag}(\\lambda_1, \\dots, \\lambda_n)')}. En posant ${I('v = P^\\top d')} : ${I('d^\\top H d = v^\\top \\Lambda v = \\sum_k \\lambda_k v_k^2')}.
      Cette somme est ${I('\\ge 0')} pour tout ${I('d')} si et seulement si tous les ${I('\\lambda_k \\ge 0')}.
    </p>
    <ul style="margin-bottom:0;">
      <li><strong>Bol convexe :</strong> ${I('Q(x_1, x_2) = 2x_1^2 + 2x_1 x_2 + 3x_2^2')}. Dérivées secondes : ${I('\\partial^2_{x_1 x_1} Q = 4')}, ${I('\\partial^2_{x_1 x_2} Q = 2')}, ${I('\\partial^2_{x_2 x_2} Q = 6')}, donc
        ${I('H = \\begin{pmatrix} 4 & 2 \\\\ 2 & 6 \\end{pmatrix}')}. Polynôme caractéristique : ${I('(4-\\lambda)(6-\\lambda) - 2^2 = \\lambda^2 - 10\\lambda + 20 = 0')}, d’où
        ${I('\\lambda = 5 \\mp \\sqrt{5} \\approx 2.764 \\text{ et } 7.236')} : les deux sont ${I('> 0')}, ${I('Q')} est strictement convexe.</li>
      <li><strong>Point-selle :</strong> ${I('H = \\begin{pmatrix} 4 & 6 \\\\ 6 & 2 \\end{pmatrix}')} donne ${I('\\lambda^2 - 6\\lambda - 28 = 0')}, soit ${I('\\lambda = 3 \\mp \\sqrt{37} \\approx -3.083 \\text{ et } 9.083')}.
        Une valeur propre est négative : la fonction n’est pas convexe. Vérification directe avec ${I('d = (1, -1)')} : ${I('d^\\top H d = 4 - 2 \\cdot 6 + 2 = -6 < 0')}.</li>
    </ul>
  </div>

  <div class="box box-emerald">
    <div class="box-title">À retenir</div>
    <p style="margin-bottom:0;">Convexe = la corde reste au-dessus de la courbe ; pour une fonction ${I('C^2')}, il suffit de vérifier que la Hessienne n’a que des valeurs propres ${I('\\ge 0')}. Dans un problème convexe (ensemble et fonction convexes), un algorithme de descente ne peut pas rester piégé dans un minimum local non global.</p>
  </div>

  <h2><span class="num-tag">3.</span> Dualité en Programmation Linéaire : Théorèmes et Sens Économique</h2>
  <p>
    La <strong>théorie de la dualité</strong> est le moteur caché de toute la Recherche Opérationnelle moderne : c’est elle qui permet
    de certifier qu’une solution est optimale, d’extraire les <em>coûts réduits</em> en Génération de Colonnes (DS #1), de construire
    les <em>coupes de Benders</em> (DS #4), et de faire tourner l’<em>algorithme Hongrois</em> (DS #5).
  </p>

  <h3>3.1. Paire Primal–Dual canonique</h3>
  <p>
    Considérons un problème de production (le <strong>Primal</strong> ${I('(P)')}) où l’on choisit des quantités ${I('x \\in \\mathbb{R}_+^n')}
    pour maximiser le profit ${I('c^\\top x')} sous ${I('m')} contraintes de ressources disponibles ${I('Ax \\le b')}.
    À chaque ressource ${I('i \\in \\{1,\\dots,m\\}')}, associons un prix fictif (appelé <strong>variable duale</strong> ou
    <em>prix marginal / coût d’opportunité</em>) ${I('y_i \\ge 0')}. On forme ainsi le <strong>Dual</strong> ${I('(D)')} :
  </p>
  ${D(`\\begin{aligned}
    (\\text{Primal } P): \\quad & \\max_{x \\in \\mathbb{R}^n} \\; c^\\top x \\qquad \\text{s.c.}\\quad A x \\le b, \\quad x \\ge 0. \\\\
    (\\text{Dual } D): \\quad & \\min_{y \\in \\mathbb{R}^m} \\; b^\\top y \\qquad \\text{s.c.}\\quad A^\\top y \\ge c, \\quad y \\ge 0.
  \\end{aligned}`)}
  <p>
    <strong>Interprétation économique directe :</strong> Imaginez un concurrent qui propose de racheter toutes vos ressources
    (heures machine, conducteurs, véhicules) aux prix unitaires ${I('y_1, \\dots, y_m \\ge 0')}. Il cherche à minimiser sa facture totale
    ${I('b^\\top y = \\sum_i b_i y_i')}. Pour que vous acceptiez de lui vendre vos ressources plutôt que de fabriquer le produit ${I('j')},
    il faut que la valeur des ressources consommées par une unité du produit ${I('j')} (soit ${I('\\sum_i a_{ij} y_i = (A^\\top y)_j')}) soit
    au moins égale au profit unitaire ${I('c_j')} que vous feriez en le produisant : c’est exactement la contrainte duale ${I('A^\\top y \\ge c')} !
  </p>

  <div class="box-flow box-sky">
    <div class="box-title">Théorèmes 2 &amp; 3 — Dualité Faible, Dualité Forte et Écarts Complémentaires (Preuves Complètes)</div>
    <p>
      <strong>Théorème 2 (Dualité Faible) :</strong> Pour <em>tout</em> ${I('x')} primal réalisable (${I('Ax \\le b,\\; x \\ge 0')}) et
      <em>tout</em> ${I('y')} dual réalisable (${I('A^\\top y \\ge c,\\; y \\ge 0')}), on a toujours :
      ${D(`c^\\top x \\;\\le\\; b^\\top y.`)}
      <strong>Preuve en 3 étapes explicites :</strong>
    </p>
    <ol>
      <li>Puisque ${I('A^\\top y \\ge c')} composante par composante et que ${I('x \\ge 0')}, multiplier chaque composante ${I('j')} par ${I('x_j \\ge 0')} et sommer conserve le sens de l’inégalité : ${I('c^\\top x = \\sum_j c_j x_j \\le \\sum_j (A^\\top y)_j x_j = (A^\\top y)^\\top x')}.</li>
      <li>Par propriété algébrique de la transposée (${I('(UV)^\\top = V^\\top U^\\top')}), on a ${I('(A^\\top y)^\\top x = y^\\top (A x)')}.</li>
      <li>Puisque ${I('Ax \\le b')} composante par composante et que ${I('y \\ge 0')}, multiplier chaque ligne ${I('i')} par ${I('y_i \\ge 0')} et sommer donne : ${I('y^\\top (A x) \\le y^\\top b = b^\\top y')}.</li>
    </ol>
    <p>
      En enchaînant les trois lignes : ${I('c^\\top x \\le y^\\top A x \\le b^\\top y')}. ${I('\\blacksquare')}
      <br/><strong>Corollaire immédiat (Certificat d’optimalité) :</strong> Si l’on trouve un couple réalisable ${I('(x^*, y^*)')} tel que
      ${I('c^\\top x^* = b^\\top y^*')}, alors ${I('x^*')} est <em>nécessairement optimal</em> pour le Primal (car tout autre ${I('x')} vérifie
      ${I('c^\\top x \\le b^\\top y^* = c^\\top x^*')}) et ${I('y^*')} est <em>nécessairement optimal</em> pour le Dual !
    </p>
    <p>
      <strong>Théorème 3 (Dualité Forte &amp; Écarts Complémentaires) :</strong> Si le Primal ${I('(P)')} possède une solution optimale finie ${I('x^*')},
      alors le Dual ${I('(D)')} possède également une solution optimale finie ${I('y^*')}, et leurs valeurs optimales coïncident exactement :
      ${I('c^\\top x^* = b^\\top y^*')} (démontré par le lemme de Farkas ou le tableau final du Simplexe). De plus, un couple réalisable ${I('(x^*, y^*)')}
      est optimal <strong>si et seulement si</strong> les conditions d’<strong>écarts complémentaires</strong> sont vérifiées :
      ${D(`y_i^* \\big(b_i - (A x^*)_i\\big) = 0 \\quad (\\forall i = 1,\\dots,m) \\qquad \\text{et} \\qquad x_j^* \\big((A^\\top y^*)_j - c_j\\big) = 0 \\quad (\\forall j = 1,\\dots,n).`)}
      <strong>Preuve des écarts complémentaires :</strong> Réécrivons l’écart entre Dual et Primal comme somme de deux termes positifs ou nuls :
      ${D(`b^\\top y^* - c^\\top x^* \\;=\\; \\underbrace{(b - A x^*)^\\top y^*}_{\\sum_i y_i^*(b_i - (Ax^*)_i) \\;\\ge\\; 0} \\;+\\; \\underbrace{(A^\\top y^* - c)^\\top x^*}_{\\sum_j x_j^*((A^\\top y^*)_j - c_j) \\;\\ge\\; 0}.`)}
      En effet, chaque terme individuel de la première somme est le produit de deux nombres ${I('\\ge 0')} (car ${I('y_i^* \\ge 0')} et ${I('b_i - (Ax^*)_i \\ge 0')}),
      et idem pour la seconde somme (car ${I('x_j^* \\ge 0')} et ${I('(A^\\top y^*)_j - c_j \\ge 0')}). Or une somme de termes tous ${I('\\ge 0')} est nulle
      <strong>si et seulement si chaque terme individuel est nul</strong> ! ${I('\\blacksquare')}
    </p>
    <p style="margin-bottom:0;">
      <strong>Lecture métier limpide :</strong> Si une ressource ${I('i')} n’est pas saturée (${I('(Ax^*)_i < b_i')}), son prix marginal est
      automatiquement nul (${I('y_i^* = 0')} : inutile de payer pour augmenter une capacité dont on a déjà du surplus !).
      Inversement, si un produit ${I('j')} est fabriqué (${I('x_j^* > 0')}), son coût marginal en ressources doit exactement égaler son profit
      (${I('(A^\\top y^*)_j = c_j')}).
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Exemple chiffré complet vérifié à la main (Primal, Dual et Prix Marginal)</div>
    <p style="margin-bottom:4px;">
      Une usine fabrique deux produits ${I('x_1, x_2 \\ge 0')} avec profits ${I('c = (3, 2)^\\top')} sous deux contraintes machine :
      (M1) ${I('x_1 + x_2 \\le 4')} et (M2) ${I('2x_1 + x_2 \\le 6')}.
    </p>
    <ul style="margin-bottom:4px;">
      <li><strong>Résolution du Primal :</strong> Les sommets du polygone réalisable sont ${I('(0,0)')} (profit 0), ${I('(3,0)')} (profit 9),
        ${I('(0,4)')} (profit 8), et l’intersection de (M1) et (M2) : ${I('(2x_1+x_2)-(x_1+x_2) = 6-4 \\implies x_1^* = 2,\\; x_2^* = 2')}, donnant un profit maximal de
        ${I('c^\\top x^* = 3(2) + 2(2) = \\mathbf{10}')}.</li>
      <li><strong>Écriture du Dual :</strong> ${I('\\min\\; 4 y_1 + 6 y_2')} sous contraintes ${I('y_1 + 2 y_2 \\ge 3')}, ${I('y_1 + y_2 \\ge 2')}, ${I('y_1, y_2 \\ge 0')}.</li>
      <li><strong>Résolution par écarts complémentaires :</strong> Puisque ${I('x_1^* = 2 > 0')} et ${I('x_2^* = 2 > 0')}, les deux contraintes duales doivent
        être saturées à l’égalité : ${I('y_1^* + 2y_2^* = 3')} et ${I('y_1^* + y_2^* = 2')}, ce qui donne immédiatement ${I('y_2^* = 1')} et ${I('y_1^* = 1')}.</li>
      <li><strong>Vérification Dualité Forte :</strong> ${I('b^\\top y^* = 4(1) + 6(1) = \\mathbf{10} = c^\\top x^*')} ! De plus, ${I('y_1^* = 1')} signifie qu’une heure
        supplémentaire sur la machine M1 (passer de 4 à 5) augmente le profit optimal de exactement <strong>+1 €</strong> (vérifions : nouveau sommet ${I('x_1=1, x_2=4')}, profit ${I('3(1)+2(4) = 11 = 10 + 1')} !).</li>
      <li><strong>Domaine de validité du prix dual :</strong> ${I('y_1^*')} reste égal à ${I('1')} tant que le même sommet (M1 et M2 saturées) reste optimal.
        Ce sommet vaut ${I('x(b_1) = (6 - b_1,\\; 2b_1 - 6)')} ; il est réalisable pour ${I('3 \\le b_1 \\le 6')}, et le profit y vaut ${I('10 + (b_1 - 4)')}.
        Pour ${I('b_1 = 7')}, l’optimum devient ${I('(0, 6)')} (profit ${I('12')}), M1 n’est plus saturée (${I('6 < 7')}) et ${I('y_1^* = 0')}, comme l’annoncent les écarts complémentaires.</li>
    </ul>
  </div>

  <div class="box box-emerald">
    <div class="box-title">À retenir</div>
    <p style="margin-bottom:0;">Tout ${I('y')} dual réalisable donne une borne ${I('b^\\top y \\ge c^\\top x')} (dualité faible) ; à l’optimum les deux valeurs sont égales (dualité forte). ${I('y_i^*')} est le gain par unité de ressource ${I('i')} supplémentaire, valable sur un intervalle ; une ressource non saturée a un prix nul.</p>
  </div>

  <div class="page-break"></div>

  <h2><span class="num-tag">4.</span> Conditions de Karush–Kuhn–Tucker (KKT) en Optimisation Non Linéaire</h2>
  <p>
    Lorsque l’objectif ${I('f(x)')} ou les contraintes ${I('g_i(x) \\le 0')} deviennent non linéaires mais restent différentiables
    (comme le QP quadratique du coût de régulation dans DS #2–3 ou le coût machine convexe ${I('h^{3/2}')} d’OptiForge),
    les conditions <strong>KKT</strong> généralisent simultanément la règle du lycée « dérivée nulle » (${I("f'(x) = 0")}) et la dualité linéaire.
  </p>

  <h3>4.1. Le Lagrangien et les quatre conditions KKT</h3>
  <p>
    On intègre les contraintes dans l’objectif au moyen de <strong>multiplicateurs de Lagrange</strong> ${I('\\lambda \\in \\mathbb{R}_+^m')}
    (pour les inégalités ${I('g_i(x) \\le 0')}) et ${I('\\nu \\in \\mathbb{R}^p')} (pour les égalités ${I('h_k(x) = 0')}) pour former le
    <strong>Lagrangien</strong> :
  </p>
  ${D(`\\mathcal{L}(x, \\lambda, \\nu) \\;=\\; f(x) \\;+\\; \\sum_{i=1}^m \\lambda_i\\, g_i(x) \\;+\\; \\sum_{k=1}^p \\nu_k\\, h_k(x).`)}
  <p>Un triplet ${I('(x^*, \\lambda^*, \\nu^*)')} vérifie les <strong>conditions KKT</strong> si :</p>
  <ol>
    <li><strong>Stationnarité :</strong> ${I('\\nabla_x \\mathcal{L}(x^*, \\lambda^*, \\nu^*) = \\nabla f(x^*) + \\sum_{i=1}^m \\lambda_i^* \\nabla g_i(x^*) + \\sum_{k=1}^p \\nu_k^* \\nabla h_k(x^*) = 0')}.
      <em>Interprétation physique :</em> à l’optimum, la force qui tire ${I('x^*')} vers la baisse de ${I('f')} (${I('-\\nabla f(x^*)')}) est exactement
      équilibrée par les forces de réaction des « murs » actifs (${I('\\sum \\lambda_i^* \\nabla g_i(x^*)')}).</li>
    <li><strong>Faisabilité primale :</strong> ${I('g_i(x^*) \\le 0 \\; (\\forall i)')} et ${I('h_k(x^*) = 0 \\; (\\forall k)')} (le point respecte toutes les contraintes).</li>
    <li><strong>Faisabilité duale :</strong> ${I('\\lambda_i^* \\ge 0 \\; (\\forall i)')} (un mur d’inégalité ne peut repousser que vers l’intérieur du domaine, jamais tirer vers l’extérieur !).</li>
    <li><strong>Écarts complémentaires :</strong> ${I('\\lambda_i^* \\, g_i(x^*) = 0 \\; (\\forall i)')} (si le point ne touche pas le mur ${I('i')}, c.-à-d. ${I('g_i(x^*) < 0')}, la force de réaction de ce mur est nulle : ${I('\\lambda_i^* = 0')}).</li>
  </ol>

  <div class="box-flow box-purple">
    <div class="box-title">Théorème 4 (Suffisance Exacte des Conditions KKT en Convexe) — Preuve Ligne par Ligne</div>
    <p>
      <strong>Énoncé :</strong> Supposons que ${I('f')} et toutes les ${I('g_i')} sont convexes différentiables, et que les ${I('h_k')} sont affines
      (${I('h_k(x) = a_k^\\top x - b_k')}). Alors tout triplet ${I('(x^*, \\lambda^*, \\nu^*)')} satisfaisant les 4 conditions KKT assure que
      ${I('x^*')} est un <strong>minimum global</strong> du problème !
    </p>
    <p><strong>Preuve complète (en 4 lignes sans saut) :</strong> Soit ${I('x')} n’importe quel autre point réalisable (${I('g_i(x) \\le 0')}, ${I('h_k(x) = 0')}).</p>
    <ol>
      <li><strong>Convexité du Lagrangien en ${I('x')} :</strong> Comme ${I('\\lambda_i^* \\ge 0')} (KKT 3), ${I('f')} et ${I('g_i')} sont convexes et ${I('h_k')} est affine, la fonction ${I('x \\mapsto \\mathcal{L}(x, \\lambda^*, \\nu^*)')} est une combinaison positive de fonctions convexes : elle est donc <strong>convexe en ${I('x')}</strong>.</li>
      <li><strong>Inégalité du plan tangent :</strong> Par la caractérisation d’ordre 1 de la convexité appliquée à ${I('\\mathcal{L}(\\cdot, \\lambda^*, \\nu^*)')} au point ${I('x^*')} :
        ${D(`\\mathcal{L}(x, \\lambda^*, \\nu^*) \\;\\ge\\; \\mathcal{L}(x^*, \\lambda^*, \\nu^*) + \\underbrace{\\nabla_x \\mathcal{L}(x^*, \\lambda^*, \\nu^*)^\\top}_{=\\;0 \\text{ par KKT 1}} (x - x^*) \\;=\\; \\mathcal{L}(x^*, \\lambda^*, \\nu^*).`)}
      </li>
      <li><strong>Évaluation au point ${I('x^*')} :</strong> Par KKT 4 (${I('\\lambda_i^* g_i(x^*) = 0')}) et KKT 2 (${I('h_k(x^*) = 0')}), tous les termes de pénalité s’annulent exactement : ${I('\\mathcal{L}(x^*, \\lambda^*, \\nu^*) = f(x^*)')}.</li>
      <li><strong>Majoration au point ${I('x')} :</strong> Puisque ${I('x')} est réalisable (${I('g_i(x) \\le 0')}, ${I('h_k(x) = 0')}) et que ${I('\\lambda_i^* \\ge 0')}, on a ${I('\\lambda_i^* g_i(x) \\le 0')} pour tout ${I('i')} et ${I('\\nu_k^* h_k(x) = 0')}, d’où ${I('\\mathcal{L}(x, \\lambda^*, \\nu^*) = f(x) + \\sum_i \\lambda_i^* g_i(x) + \\sum_k \\nu_k^* h_k(x) \\le f(x)')}.</li>
    </ol>
    <p style="margin-bottom:0;">
      En combinant (2), (3) et (4) : ${I('f(x) \\ge \\mathcal{L}(x, \\lambda^*, \\nu^*) \\ge \\mathcal{L}(x^*, \\lambda^*, \\nu^*) = f(x^*)')}. Donc ${I('x^*')} est un <strong>minimum global</strong> ! ${I('\\blacksquare')}
    </p>
  </div>

  <div class="box box-slate">
    <div class="box-title">Exemple analytique KKT (ce qui sert directement à la régulation DS #2–3)</div>
    <p style="margin-bottom:0;">
      Minimisons ${I('f(u) = (u - 3)^2')} sous contrainte ${I('u \\le 2')} (c.-à-d. ${I('g(u) = u - 2 \\le 0')}).
      Le Lagrangien vaut ${I('\\mathcal{L}(u, \\lambda) = (u - 3)^2 + \\lambda(u - 2)')}.
      Stationnarité : ${I('2(u - 3) + \\lambda = 0 \\implies u = 3 - \\lambda/2')}.
      <strong>Cas 1 (${I('\\lambda = 0')}) :</strong> donne ${I('u = 3')}, qui viole ${I('u \\le 2')} (rejeté).
      <strong>Cas 2 (${I('\\lambda > 0')}) :</strong> par complémentarité ${I('\\lambda(u-2)=0')}, on doit avoir ${I('u^* = 2')}, d’où ${I('\\lambda^* = 2(3 - 2) = 2 > 0')}.
      Toutes les conditions KKT sont satisfaites : ${I('u^* = 2')} est l’unique minimum global.
      <em>Lecture « forces » :</em> en ${I('u^* = 2')}, la pente pousse vers la droite avec la force ${I("-f'(2) = 2")}, et le mur repousse vers la gauche avec la force ${I("-\\lambda^* g'(2) = -2")} : elles s’annulent.
    </p>
  </div>

  <div class="box box-emerald">
    <div class="box-title">À retenir</div>
    <p style="margin-bottom:0;">En convexe, KKT est <strong>suffisant</strong> (Théorème 4). Il n’est <strong>nécessaire</strong> qu’avec une condition de qualification des contraintes (par exemple Slater : il existe ${I('\\bar x')} avec ${I('g_i(\\bar x) < 0')} pour tout ${I('i')}, ou gradients actifs linéairement indépendants). ${I('\\lambda_i^*')} joue le rôle d’un prix dual : il vaut ${I('0')} si la contrainte n’est pas active.</p>
  </div>

  <h2><span class="num-tag">5.</span> Programmation Entière (MILP), Enveloppe Convexe et Branch-and-Bound</h2>
  <p>
    Dès que certaines décisions sont discrètes (${I('x_j \\in \\mathbb{Z}_+')} ou ${I('\\{0,1\\}')} : lancer un tramway, affecter un conducteur,
    envoyer un agent d’incident), l’ensemble réalisable ${I('\\mathcal{F}_{\\text{IP}} = \\{x \\in \\mathbb{Z}^n : Ax \\le b\\}')} n’est plus convexe.
    Comment un solveur comme <strong>Gurobi</strong> ou <strong>HiGHS</strong> résout-il néanmoins le problème à l’optimum global prouvé ?
  </p>

  <h3>5.1. Relaxation LP, pourquoi l’arrondi échoue et définition de l’enveloppe convexe</h3>
  <p>
    La <strong>relaxation linéaire (LP)</strong> consiste à supprimer temporairement la contrainte d’intégralité (remplacer ${I('x_j \\in \\{0,1\\}')}
    par ${I('0 \\le x_j \\le 1')}). On obtient un polyèdre ${I('\\mathcal{F}_{\\text{LP}} \\supseteq \\mathcal{F}_{\\text{IP}}')}.
    Comme on optimise sur un ensemble <em>plus grand</em>, la valeur LP fournit automatiquement une <strong>borne optimiste garantie</strong> :
    ${I('z_{\\text{LP}} \\ge z_{\\text{IP}}')} en maximisation (et ${I('z_{\\text{LP}} \\le z_{\\text{IP}}')} en minimisation).
  </p>
  <p>
    <strong>Pourquoi arrondir la solution LP est un piège mortel :</strong> Considérons le problème entier
    ${I('\\max\\; x_2')} sous les deux contraintes ${I('-x_1 + x_2 \\le 0.5')} et ${I('x_1 + x_2 \\le 3.5')} (${I('x_1, x_2 \\in \\mathbb{Z}_+')}).
    En additionnant les deux contraintes, la relaxation LP trouve le sommet optimal ${I('x_{\\text{LP}} = (1.5,\\; 2.0)')} (valeur ${I('z_{\\text{LP}} = 2')}).
    Pourtant, si l’on arrondit ${I('x_1 = 1.5')} <em>vers le haut</em>, le point ${I('(2, 2)')} viole la seconde contrainte (${I('2 + 2 = 4 > 3.5')}, <strong>infaisable</strong> !) ;
    et si l’on arrondit <em>vers le bas</em>, le point ${I('(1, 2)')} viole la première contrainte (${I('-1 + 2 = 1 > 0.5')}, <strong>infaisable</strong> aussi !).
    Les deux arrondis sont hors du domaine réalisable, et le vrai optimum entier est ${I('(1, 1)')} ou ${I('(2, 1)')} avec ${I('z_{\\text{IP}} = \\mathbf{1}')} — deux fois moins que la relaxation LP !
  </p>
  <p>
    Idéalement, si l’on connaissait l’<strong>enveloppe convexe</strong> ${I('\\mathrm{conv}(\\mathcal{F}_{\\text{IP}})')} (le plus petit polyèdre
    convexe contenant tous les points entiers réalisables), tous ses sommets seraient entiers et un simple LP suffirait !
    C’est pourquoi deux formulations mathématiques ayant les <em>mêmes</em> solutions entières peuvent avoir des temps de calcul
    différant d’un facteur 1 000 : une formulation ${I('A')} est dite <strong>plus serrée</strong> que ${I('B')} si
    ${I('\\mathcal{F}_{\\text{LP}}^A \\subsetneq \\mathcal{F}_{\\text{LP}}^B')} (elle se rapproche davantage de ${I('\\mathrm{conv}(\\mathcal{F}_{\\text{IP}})')},
    ce qui donne de meilleures bornes LP et élague l’arbre de recherche bien plus tôt).
    <em>Règle d’or :</em> ne jamais utiliser un « Big-${I('M')} » géant arbitraire comme ${I('M = 10^6')} quand on peut prouver une borne serrée
    (voir DS #1 cliques et DS #2–3 calcul exact de ${I('M_{v,s} \\approx 35\\text{ min}')}).
  </p>

  <h3>5.2. Algorithme exact de Branch-and-Bound et trace complète sur un exemple 2D</h3>
  <div class="algo">
    <div class="algo-hdr">ALGORITHME — BRANCH-AND-BOUND (MAXIMISATION) AVEC PREUVE DE CONVERGENCE</div>
    1. Initialiser la meilleure solution entière connue (incumbent) : z_LB = -∞ ; file des nœuds actifs Q = { racine P0 }.<br/>
    2. TANT QUE Q ≠ ∅ : extraire un nœud v de Q et résoudre sa relaxation LP : on obtient x_LP(v) et sa valeur z_UB(v).<br/>
    3. <strong>Règle d’élagage 1 (Infaisabilité) :</strong> SI le LP est infaisable → couper ce nœud (aucune solution entière n’y existe).<br/>
    4. <strong>Règle d’élagage 2 (Borne dominée) :</strong> SI z_UB(v) ≤ z_LB → couper ce nœud (même sa relaxation ne bat pas l’incumbent !).<br/>
    5. <strong>Règle d’élagage 3 (Intégralité) :</strong> SI x_LP(v) est entièrement entier → mettre à jour z_LB = z_UB(v), x* = x_LP(v), et couper.<br/>
    6. <strong>Branchement (Partition exacte) :</strong> Choisir une variable fractionnaire x_j* ∉ ℤ et créer deux sous-problèmes disjoints :<br/>
       &nbsp;&nbsp;&nbsp;&nbsp;v_gauche : ajouter contrainte x_j ≤ ⌊x_j*⌋  &nbsp;&nbsp;|&nbsp;&nbsp;  v_droite : ajouter contrainte x_j ≥ ⌈x_j*⌉.<br/>
       &nbsp;&nbsp;&nbsp;&nbsp;(L’intervalle ouvert ]⌊x_j*⌋, ⌈x_j*⌉[ ne contient aucun entier : aucune solution entière n’est perdue !)<br/>
    7. Quand Q = ∅ (ou quand l’écart d’optimalité (Z_UB - z_LB)/|z_LB| ≤ tol, où Z_UB = max des z_UB(v) des nœuds encore ouverts), RETOURNER x* (Optimum global certifié !).
  </div>

  <div class="box box-emerald">
    <div class="box-title">Trace complète pas à pas d’un arbre de Branch-and-Bound (résolu à la main !)</div>
    <p style="margin-bottom:4px;">
      Résolvons le problème entier ${I('\\max\\; x_1 + 5 x_2')} s.c. ${I('x_1 + 10 x_2 \\le 10.5')}, ${I('x_1 \\le 10')}, ${I('x_1, x_2 \\in \\mathbb{Z}_+')} :
    </p>
    <ul style="margin-bottom:0;">
      <li><strong>Nœud 0 (Racine) :</strong> La relaxation LP place ${I('x_1')} au maximum (${I('x_1 = 10')}, car son ratio profit/poids ${I('1/1 = 1')} bat celui de ${I('x_2')}, ${I('5/10 = 0.5')}) puis complète avec ${I('x_2 = 0.05')} :
        ${I('x_{\\text{LP}} = (10,\\; 0.05)')}, borne supérieure ${I('z_{\\text{UB}} = 10 + 5(0.05) = \\mathbf{10.25}')} (variable ${I('x_2 = 0.05 \\notin \\mathbb{Z}')} fractionnaire).</li>
      <li><strong>Branchement sur ${I('x_2')} :</strong> on crée <strong>Nœud 1 (${I('x_2 \\le 0')})</strong> et <strong>Nœud 2 (${I('x_2 \\ge 1')})</strong>.</li>
      <li><strong>Nœud 1 (${I('x_2 = 0')}) :</strong> LP donne ${I('x = (10, 0)')}, qui est <em>entier</em> ! Valeur ${I('z = 10')}. On met à jour l’incumbent : ${I('z_{\\text{LB}} = \\mathbf{10}')}, ${I('x^* = (10, 0)')}, et on élague (Règle 3).</li>
      <li><strong>Nœud 2 (${I('x_2 \\ge 1')}) :</strong> Comme ${I('x_1 + 10 x_2 \\le 10.5')} et ${I('x_2 \\ge 1')}, on obtient ${I('x_1 \\le 0.5')}, d’où l’optimum LP de ce nœud :
        ${I('x = (0.5, 1)')} avec ${I('z_{\\text{UB}} = 5.5')}. Comme ${I('5.5 \\le z_{\\text{LB}} = 10')}, on <strong>élague immédiatement</strong> (Règle 2) sans même avoir besoin de brancher sur ${I('x_1')} !</li>
      <li><strong>File vide → Terminaison :</strong> ${I('x^* = (10, 0)')} est <strong>prouvé optimum global</strong> en seulement 3 nœuds LP !
        En production, Gurobi ajoute en plus des <em>plans coupants</em> (<strong>Branch-and-Cut</strong>, ex. coupes de Gomory ou coupes de cliques) à chaque nœud pour resserrer ${I('\\mathcal{F}_{\\text{LP}}')} avant de brancher.</li>
    </ul>
  </div>

  <div class="box box-emerald">
    <div class="box-title">À retenir</div>
    <p style="margin-bottom:0;">La relaxation LP donne une borne optimiste (${I('z_{\\text{LP}} \\ge z_{\\text{IP}}')} en maximisation) mais arrondir sa solution peut être infaisable. Branch-and-Bound partitionne le problème (${I('x_j \\le \\lfloor x_j^* \\rfloor')} ou ${I('x_j \\ge \\lceil x_j^* \\rceil')}) et élague tout nœud infaisable, dominé (${I('z_{\\text{UB}} \\le z_{\\text{LB}}')}) ou entier. Plus la formulation est serrée, moins il y a de nœuds.</p>
  </div>

  <h2><span class="num-tag">6.</span> Cartographie des 5 Chantiers Transport Public (DS #1 à DS #6)</h2>
  <p>
    Chaque problème opérationnel d’un réseau de transport public relève d’une classe mathématique précise, dictée par son horizon temporel
    (de 6 mois avant exploitation jusqu’au temps réel en 2 secondes) et sa source d’incertitude :
  </p>

  <table class="flow-table">
    <thead>
      <tr><th>Monographie &amp; Équipe</th><th>Problème métier</th><th>Classe mathématique &amp; Théorèmes clés démontrés</th><th>Horizon &amp; Solveur</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>01 · DS #1</strong><br/>Roulement Tramway</td>
        <td>Construire les grilles de service conducteurs sous règles sociales &amp; équité</td>
        <td><strong>ILP / Set Partitioning / CP-SAT</strong> : coupes de cliques, linéarisation Min-Max, Dantzig–Wolfe, Génération de Colonnes, Bellman RCSPP, Ryan–Foster, automate DFA.</td>
        <td>Tactique (1–6 mois)<br/>Gurobi / OR-Tools</td>
      </tr>
      <tr>
        <td><strong>02 · Lead + DS #2–3</strong><br/>Régulation Temps Réel</td>
        <td>Stopper l’effet d’accordéon (<em>bus bunching</em>) en temps réel</td>
        <td><strong>MIQP à Horizon Glissant</strong> : équation de Newell–Potts 2D, preuve intégrale de renouvellement de l’EWT, Big-${I('M')} serré, KKT du maintien, valeur propre de stabilité ${I('\\gamma > \\rho')}.</td>
        <td>Temps réel (&lt; 2 s)<br/>Gurobi MIQP + MPC</td>
      </tr>
      <tr>
        <td><strong>03 · DS #4</strong><br/>Aléas Climatiques</td>
        <td>Dimensionner la flotte et le plan de transport face aux tempêtes / gel / crues</td>
        <td><strong>Optimisation Stochastique &amp; Robuste (CVaR)</strong> : inégalité de Jensen, chaîne ${I('\\text{WS} \\ge \\text{RP} \\ge \\text{EEV}')}, coupes de Benders &amp; Farkas, théorème de Rockafellar–Uryasev.</td>
        <td>Stratégique / J-2<br/>Benders / Gurobi LP</td>
      </tr>
      <tr>
        <td><strong>04 · DS #5</strong><br/>Répartition d’Agents</td>
        <td>Envoyer les agents de terrain sur les incidents sous délai SLA</td>
        <td><strong>Graphes, Affectation TU &amp; MCLP</strong> : preuve inductive Floyd–Warshall, preuve de Totale Unimodularité (Ghouila–Houri + Hoffman–Kruskal), Hongrois primal-dual 3×3, contre-exemple ${I('\\det=2')} du MCLP.</td>
        <td>Crise (&lt; 100 ms)<br/>Hongrois / Gurobi</td>
      </tr>
      <tr>
        <td><strong>05 · DS #6 → DS #1</strong><br/>Prévision Absentéisme</td>
        <td>Prédire les absences et dimensionner la réserve de conducteurs</td>
        <td><strong>ML Orienté Décision → Newsvendor</strong> : équivalence Brut/Net, Newsvendor discret &amp; continu, intégrale gaussienne, Pinball Loss, Prédiction Conforme (rang exact), axiomes SHAP.</td>
        <td>Quotidien (J-14)<br/>LightGBM + Conformal</td>
      </tr>
    </tbody>
  </table>

  <div class="box box-rose">
    <div class="box-title">Les 4 Pièges Industriels Classiques (à éviter absolument en production)</div>
    <ul style="margin-bottom:0;">
      <li><strong>Piège 1 — Optimiser sur la moyenne (« Flaw of Averages ») :</strong> Remplacer les aléas (météo, absences) par leur moyenne surestime systématiquement la performance (Inégalité de Jensen, prouvée dans la Monographie 03) et crée des plans fragiles.</li>
      <li><strong>Piège 2 — Confondre « profit promis par le modèle » et « profit réel » :</strong> Un modèle LP trop simplifié qui ignore les coûts fixes, les lots entiers ou la congestion peut afficher le plus haut objectif théorique tout en perdant de l’argent sur le terrain.</li>
      <li><strong>Piège 3 — Utiliser des Big-${I('M')} arbitraires (${I('10^6')}) :</strong> Un Big-${I('M')} trop grand détruit la relaxation LP, rend l’arbre de Branch-and-Bound exponentiel et crée des instabilités numériques en virgule flottante.</li>
      <li><strong>Piège 4 — Déconnecter le ML de l’optimisation :</strong> Entraîner un modèle d’absentéisme avec une erreur quadratique (MSE, qui prédit l’espérance conditionnelle, proche du P50 pour une loi symétrique) alors que le coût d’une annulation de tramway vaut 5 fois celui d’un réserviste (quantile optimal ${I('5/(5+1) \\approx')} P83) entraîne un sous-effectif chronique (Monographie 05).</li>
    </ul>
  </div>

  <div class="box box-sky">
    <div class="box-title">Parcours de lecture recommandé pour tout maîtriser</div>
    <p style="margin-bottom:0;">
      Lisez d’abord ce <strong>Guide Maître (00)</strong> pour maîtriser convexité, dualité et Branch-and-Bound. Poursuivez ensuite par
      <strong>DS #5 (04)</strong> (le plus visuel : graphes, Hongrois pas à pas, totale unimodularité), puis <strong>DS #6 (05)</strong>
      (lien probabilités–ML–Newsvendor), <strong>DS #4 (03)</strong> (stochastique, Benders et CVaR), <strong>DS #2–3 (02)</strong>
      (dynamique temporelle et contrôle prédictif), et terminez par <strong>DS #1 (01)</strong> (le sommet algorithmique : Génération de Colonnes,
      Branch-and-Price et CP-SAT).
    </p>
  </div>
  `,
  '00 · Guide Maître — Fondements Mathématiques Complets (FR)'
);
