import { I, D, wrapDoc } from './shared.mjs';

// Tagged helpers: im`...` / dm`...` take raw LaTeX (single backslashes).
const im = (s, ...v) => I(String.raw(s, ...v));
const dm = (s, ...v) => D(String.raw(s, ...v));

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

  <h3>1.1. Sommets, contraintes actives et Théorème Fondamental de la PL (preuve complète)</h3>
  <p>
    <em>Intuition.</em> Un sommet est un « coin » du polyèdre : on ne peut pas s’en écarter dans une direction <em>et</em> dans la direction opposée
    en restant dans ${im`\mathcal{P}`}. En 2D, un coin est l’intersection de deux droites qui se coupent ; en dimension ${im`n`}, il faut ${im`n`} contraintes
    saturées « indépendantes ». Le Théorème Fondamental dit qu’on peut toujours glisser d’un point réalisable vers un coin sans perdre de profit.
  </p>
  <p>
    <strong>Notations.</strong> Écrivons les ${im`m+n`} contraintes de ${im`\mathcal{P} = \{x : Ax \le b,\ x \ge 0\}`} sous une forme unique
    ${im`\alpha_k^\top x \le \beta_k`} (${im`k = 1, \dots, m+n`}) : les ${im`m`} lignes ${im`a_i^\top x \le b_i`} et les ${im`n`} contraintes ${im`-x_j \le 0`}.
    Pour ${im`x \in \mathcal{P}`}, l’ensemble des <strong>contraintes actives</strong> est ${im`I(x) = \{k : \alpha_k^\top x = \beta_k\}`}.
    Un point ${im`x \in \mathcal{P}`} est un <strong>sommet</strong> (point extrême) s’il n’existe pas ${im`y \ne z`} dans ${im`\mathcal{P}`} avec ${im`x = \tfrac12 (y + z)`}.
  </p>

  <div class="box-flow box-sky">
    <div class="box-title">Lemme 1 (caractérisation algébrique des sommets)</div>
    <p>${im`x \in \mathcal{P}`} est un sommet ${im`\iff`} les vecteurs ${im`\{\alpha_k : k \in I(x)\}`} sont de rang ${im`n`}.</p>
    <p><strong>Preuve (${im`\Leftarrow`}).</strong> Supposons ${im`x = \tfrac12(y+z)`} avec ${im`y, z \in \mathcal{P}`}. Pour ${im`k \in I(x)`} :
      ${im`\beta_k = \alpha_k^\top x = \tfrac12(\alpha_k^\top y + \alpha_k^\top z)`}, et chaque terme est ${im`\le \beta_k`} ; une moyenne de deux nombres ${im`\le \beta_k`}
      ne vaut ${im`\beta_k`} que si les deux valent ${im`\beta_k`}. Donc ${im`x, y, z`} résolvent tous le système ${im`\alpha_k^\top w = \beta_k\ (k \in I(x))`},
      qui est de rang ${im`n`} et a donc une unique solution : ${im`y = z = x`}.</p>
    <p style="margin-bottom:0;"><strong>Preuve (${im`\Rightarrow`}).</strong> Si le rang est ${im`< n`}, il existe ${im`d \ne 0`} avec ${im`\alpha_k^\top d = 0`} pour tout ${im`k \in I(x)`}.
      Les contraintes inactives ont une marge ${im`\beta_k - \alpha_k^\top x > 0`} ; pour ${im`\varepsilon = \min_{k \notin I(x),\ \alpha_k^\top d \ne 0} (\beta_k - \alpha_k^\top x)/|\alpha_k^\top d| > 0`},
      les points ${im`x \pm \varepsilon d`} restent dans ${im`\mathcal{P}`} et ${im`x = \tfrac12\big((x+\varepsilon d) + (x - \varepsilon d)\big)`} : ${im`x`} n’est pas un sommet. ${im`\blacksquare`}
      <br/><em>Conséquence :</em> un sommet est l’unique solution de ${im`n`} contraintes actives choisies parmi ${im`m+n`}, donc il y a au plus ${im`\binom{m+n}{n}`} sommets (au plus ${im`\binom{4}{2} = 6`} dans l’usine ci-dessous, dont 4 réalisables).</p>
  </div>

  <div class="box-flow box-emerald">
    <div class="box-title">Théorème 0 (Fondamental de la PL) — Démonstration complète</div>
    <p><strong>Énoncé.</strong> Si ${im`\mathcal{P} \ne \emptyset`} et si ${im`c^\top x`} est majoré sur ${im`\mathcal{P}`}, alors ${im`\max_{x \in \mathcal{P}} c^\top x`} est atteint, et il est atteint en un sommet.</p>
    <p><strong>Preuve.</strong> Montrons que pour tout ${im`x \in \mathcal{P}`} il existe un sommet ${im`v`} avec ${im`c^\top v \ge c^\top x`}. Tant que le rang des contraintes actives en ${im`x`} est ${im`< n`} :</p>
    <ol>
      <li>Choisissons ${im`d \ne 0`} avec ${im`\alpha_k^\top d = 0`} pour ${im`k \in I(x)`}. Quitte à remplacer ${im`d`} par ${im`-d`}, on impose ${im`c^\top d \ge 0`},
        et si ${im`c^\top d = 0`} on impose en plus que ${im`d`} ait une composante ${im`d_j < 0`} (possible puisque ${im`d \ne 0`}).</li>
      <li>Sur la demi-droite ${im`x(t) = x + t d`} (${im`t \ge 0`}), les contraintes actives le restent. Elle sort forcément de ${im`\mathcal{P}`} : si ${im`c^\top d > 0`},
        y rester pour tout ${im`t`} rendrait ${im`c^\top x(t) \to +\infty`}, contredisant le majorant ; si ${im`c^\top d = 0`}, ${im`x_j(t) = x_j + t d_j < 0`} pour ${im`t`} grand.</li>
      <li>Soit ${im`t^* = \min_{k : \alpha_k^\top d > 0} (\beta_k - \alpha_k^\top x)/(\alpha_k^\top d)`}, fini et ${im`> 0`} (marges strictement positives). Le point
        ${im`x' = x(t^*)`} est dans ${im`\mathcal{P}`}, vérifie ${im`c^\top x' = c^\top x + t^* c^\top d \ge c^\top x`}, garde les anciennes contraintes actives et en sature une nouvelle ${im`k^*`}.</li>
      <li>Comme ${im`\alpha_{k^*}^\top d > 0`} alors que ${im`\alpha_k^\top d = 0`} pour les anciennes, ${im`\alpha_{k^*}`} n’est pas combinaison linéaire des anciennes : <strong>le rang augmente de 1</strong>.</li>
    </ol>
    <p style="margin-bottom:0;">Après au plus ${im`n`} étapes, le rang vaut ${im`n`} : on est sur un sommet ${im`v`} (Lemme 1) avec ${im`c^\top v \ge c^\top x`}. Ainsi
      ${im`\sup_{\mathcal{P}} c^\top x \le \max_{v \text{ sommet}} c^\top v \le \sup_{\mathcal{P}} c^\top x`} ; le maximum sur un ensemble <em>fini</em> est atteint. ${im`\blacksquare`}
      <br/><em>Rôle de ${im`x \ge 0`} :</em> il garantit que ${im`\mathcal{P}`} ne contient aucune droite (étape 2). Sans lui, ${im`\{x \in \mathbb{R}^2 : x_1 + x_2 \le 1\}`} n’a aucun sommet.</p>
  </div>
  <p>
    <strong>Pourquoi c’est utile sur le terrain :</strong> le Simplexe (et le « crossover » des méthodes de points intérieurs) renvoie toujours une solution de base, donc un sommet.
    C’est pour cela qu’un LP de roulement renvoie souvent beaucoup de variables exactement à 0 ou 1, et que l’analyse de sensibilité (prix duaux) est bien définie.
  </p>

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

  <h3>2.2. Démonstration des équivalences entre les trois caractérisations</h3>
  <p>
    <em>Intuition.</em> Tout se ramène à la dimension 1 : ${im`f`} est convexe si et seulement si, pour tout point ${im`x`} et toute direction ${im`d`},
    la fonction d’une variable ${im`\varphi(t) = f(x + t d)`} est convexe. Or ${im`\varphi'(t) = \nabla f(x+td)^\top d`} et ${im`\varphi''(t) = d^\top \nabla^2 f(x+td)\, d`} :
    la Hessienne n’est que la « dérivée seconde dans la direction ${im`d`} ».
  </p>
  <div class="box-flow box-sky">
    <div class="box-title">Proposition 1 — (0) ${im`\iff`} (1) ${im`\iff`} (2) (on suppose ${im`\mathcal{F}`} ouvert convexe et ${im`f`} de classe ${im`C^2`} pour (2))</div>
    <ol>
      <li><strong>(0) ${im`\Rightarrow`} (1)</strong> : démontré ci-dessus (taux d’accroissement puis ${im`t \to 0^+`}).</li>
      <li><strong>(1) ${im`\Rightarrow`} (0)</strong> : posons ${im`z = \lambda x + (1-\lambda) y`}. Appliquons (1) au point ${im`z`} vers ${im`x`} et vers ${im`y`} :
        ${dm`f(x) \ge f(z) + \nabla f(z)^\top (x - z), \qquad f(y) \ge f(z) + \nabla f(z)^\top (y - z).`}
        Multiplions la première par ${im`\lambda \ge 0`}, la seconde par ${im`1-\lambda \ge 0`} et additionnons : le terme en gradient devient
        ${im`\nabla f(z)^\top\big(\lambda x + (1-\lambda) y - z\big) = \nabla f(z)^\top 0 = 0`}, d’où ${im`\lambda f(x) + (1-\lambda) f(y) \ge f(z)`}.</li>
      <li><strong>(1) ${im`\Rightarrow`} gradient monotone</strong> : écrivons (1) de ${im`x`} vers ${im`y`} puis de ${im`y`} vers ${im`x`} et additionnons :
        ${im`0 \ge \nabla f(x)^\top (y-x) + \nabla f(y)^\top (x-y)`}, c’est-à-dire ${im`\big(\nabla f(y) - \nabla f(x)\big)^\top (y - x) \ge 0`}.</li>
      <li><strong>(1) ${im`\Rightarrow`} (2)</strong> : fixons ${im`x \in \mathcal{F}`}, ${im`d \in \mathbb{R}^n`} ; pour ${im`t > 0`} petit, ${im`x + td \in \mathcal{F}`} (ouvert). La monotonie avec ${im`y = x + td`}
        donne ${im`t\,\big(\nabla f(x+td) - \nabla f(x)\big)^\top d \ge 0`}. Divisons par ${im`t^2`} : ${im`\frac{\varphi'(t) - \varphi'(0)}{t} \ge 0`}. Quand ${im`t \to 0^+`}, ce quotient tend vers
        ${im`\varphi''(0) = d^\top \nabla^2 f(x)\, d`}, qui est donc ${im`\ge 0`}.</li>
      <li><strong>(2) ${im`\Rightarrow`} (1)</strong> : avec ${im`\varphi(t) = f(x + t(y - x))`} (le segment est dans ${im`\mathcal{F}`} par convexité), la formule de Taylor avec reste intégral s’écrit
        ${dm`\varphi(1) = \varphi(0) + \varphi'(0) + \int_0^1 (1-t)\, \varphi''(t)\, dt, \qquad \varphi''(t) = (y-x)^\top \nabla^2 f\big(x + t(y-x)\big) (y-x) \ge 0.`}
        L’intégrale est ${im`\ge 0`}, donc ${im`f(y) \ge f(x) + \nabla f(x)^\top (y - x)`}. ${im`\blacksquare`}</li>
    </ol>
    <p style="margin-bottom:0;"><em>Remarque :</em> ${im`\nabla^2 f \succ 0`} partout implique la convexité <em>stricte</em> (intégrale ${im`> 0`} si ${im`y \ne x`}), mais la réciproque est fausse : ${im`f(x) = x^4`} est strictement convexe avec ${im`f''(0) = 0`}.</p>
  </div>

  <div class="box-flow box-sky">
    <div class="box-title">Lemme 2 (condition d’optimalité du premier ordre en convexe)</div>
    <p>Soit ${im`f`} convexe et différentiable sur ${im`\mathcal{F}`} convexe. Alors ${im`x^* \in \arg\min_{\mathcal{F}} f \iff \nabla f(x^*)^\top (y - x^*) \ge 0`} pour tout ${im`y \in \mathcal{F}`}.</p>
    <p style="margin-bottom:0;"><strong>Preuve.</strong> (${im`\Leftarrow`}) Par (1) : ${im`f(y) \ge f(x^*) + \nabla f(x^*)^\top (y - x^*) \ge f(x^*)`}.
      (${im`\Rightarrow`}) Si ${im`\nabla f(x^*)^\top (y - x^*) < 0`} pour un ${im`y \in \mathcal{F}`}, la fonction ${im`\varphi(t) = f(x^* + t(y-x^*))`} a ${im`\varphi'(0) < 0`},
      donc ${im`\varphi(t) < \varphi(0)`} pour ${im`t > 0`} petit, avec ${im`x^* + t(y - x^*) \in \mathcal{F}`} : contradiction. Si ${im`x^*`} est intérieur, on peut prendre
      ${im`y - x^* = \pm \varepsilon e_j`}, ce qui donne la règle du lycée ${im`\nabla f(x^*) = 0`}. ${im`\blacksquare`}</p>
  </div>

  <div class="box-flow box-sky">
    <div class="box-title">Lemme 3 (opérations qui préservent la convexité) — preuves en une ligne</div>
    <ul style="margin-bottom:0;">
      <li><strong>Somme pondérée</strong> ${im`\sum_k w_k f_k`} avec ${im`w_k \ge 0`} : on additionne les inégalités d’ordre 0 multipliées par ${im`w_k \ge 0`}.</li>
      <li><strong>Composition affine</strong> ${im`x \mapsto f(Mx + q)`} : ${im`M(\lambda x + (1-\lambda) y) + q = \lambda (Mx + q) + (1-\lambda)(My + q)`}, puis ordre 0 pour ${im`f`}.</li>
      <li><strong>Maximum</strong> ${im`\max_k f_k`} : ${im`f_k(z) \le \lambda f_k(x) + (1-\lambda) f_k(y) \le \lambda \max_l f_l(x) + (1-\lambda)\max_l f_l(y)`} pour chaque ${im`k`}, puis on prend le max en ${im`k`}. Ex. : ${im`(u)_+ = \max(0, u)`} est convexe.</li>
      <li><strong>Sous-niveaux</strong> ${im`\{x : f(x) \le \alpha\}`} : si ${im`f(x), f(y) \le \alpha`}, alors ${im`f(z) \le \lambda \alpha + (1-\lambda)\alpha = \alpha`}.</li>
      <li><strong>Intersection</strong> d’ensembles convexes : le segment ${im`[x,y]`} est dans chacun, donc dans l’intersection.</li>
    </ul>
  </div>
  <p>
    <strong>Conséquence :</strong> ${im`\mathcal{F} = \{x : g_i(x) \le 0,\ h_k(x) = 0\}`} est convexe dès que les ${im`g_i`} sont convexes et les ${im`h_k`} affines
    (intersection de sous-niveaux et d’hyperplans). <strong>Pourquoi c’est utile sur le terrain :</strong> pour certifier qu’un modèle de régulation (DS #2–3) ou de CVaR (DS #4)
    n’a pas de piège local, il suffit de le décomposer en briques de ce lemme, sans aucun calcul numérique.
  </p>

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
      ${I('c^\\top x^* = b^\\top y^*')} (démontré en Section 3.2 ci-dessous). De plus, un couple réalisable ${I('(x^*, y^*)')}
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

  <h3>3.2. Preuve complète de la Dualité Forte : projection, Carathéodory, Farkas</h3>
  <p>
    <em>Intuition.</em> Le système ${im`Ax = b,\ x \ge 0`} demande d’atteindre ${im`b`} avec des combinaisons <em>positives</em> des colonnes ${im`A_1, \dots, A_n`},
    c’est-à-dire d’être dans le cône ${im`C = \{Ax : x \ge 0\}`}. Si ${im`b \notin C`}, un hyperplan passant par l’origine sépare ${im`b`} du cône : sa normale ${im`y`}
    est un <strong>certificat d’impossibilité</strong>. La dualité forte s’obtient en appliquant ce certificat au système « faire un profit ${im`\ge z^* + \varepsilon`} ».
  </p>
  <div class="fig">
    <svg viewBox="0 0 520 150" xmlns="http://www.w3.org/2000/svg">
      <polygon points="200,130 330,20 470,95" fill="#bae6fd" fill-opacity="0.55" stroke="none"/>
      <line x1="200" y1="130" x2="330" y2="20" stroke="#0284c7" stroke-width="2.2"/>
      <line x1="200" y1="130" x2="470" y2="95" stroke="#0284c7" stroke-width="2.2"/>
      <text x="335" y="18" font-size="11" fill="#0369a1">A₁</text>
      <text x="474" y="98" font-size="11" fill="#0369a1">A₂</text>
      <text x="350" y="80" font-size="11" fill="#0369a1">cône C = {Ax : x ≥ 0}</text>
      <circle cx="95" cy="40" r="5" fill="#e11d48"/>
      <text x="60" y="30" font-size="11" fill="#be123c">b ∉ C</text>
      <line x1="92" y1="10" x2="214" y2="145" stroke="#7c3aed" stroke-width="1.8" stroke-dasharray="6 4"/>
      <text x="35" y="120" font-size="10.5" fill="#6d28d9">hyperplan yᵀz = 0 :</text>
      <text x="35" y="134" font-size="10.5" fill="#6d28d9">yᵀAⱼ ≥ 0 et yᵀb &lt; 0</text>
      <circle cx="200" cy="130" r="3.5" fill="#0f172a"/>
      <text x="186" y="146" font-size="10" fill="#0f172a">0</text>
    </svg>
    <div class="fig-cap">Lemme de Farkas : soit ${im`b`} est dans le cône engendré par les colonnes, soit un hyperplan par l’origine laisse toutes les colonnes d’un côté et ${im`b`} strictement de l’autre.</div>
  </div>

  <div class="box-flow box-sky">
    <div class="box-title">Lemme 4 (projection sur un convexe fermé)</div>
    <p>Soit ${im`C \subseteq \mathbb{R}^m`} convexe, fermé, non vide et ${im`b \in \mathbb{R}^m`}. Il existe ${im`p \in C`} minimisant ${im`\|z - b\|`} sur ${im`C`}, et
      ${im`(b - p)^\top (z - p) \le 0`} pour tout ${im`z \in C`}.</p>
    <p style="margin-bottom:0;"><strong>Preuve.</strong> <em>Existence :</em> prenons ${im`c_0 \in C`} ; ${im`K = C \cap \{z : \|z - b\| \le \|c_0 - b\|\}`} est fermé, borné, non vide, donc compact,
      et la fonction continue ${im`z \mapsto \|z - b\|`} y atteint son minimum en ${im`p`} ; tout point de ${im`C \setminus K`} est plus loin que ${im`c_0`}, donc que ${im`p`}.
      <em>Inégalité :</em> pour ${im`z \in C`} et ${im`t \in ]0,1]`}, ${im`p + t(z - p) \in C`} (convexité), donc
      ${im`g(t) = \|b - p - t(z-p)\|^2 = \|b-p\|^2 - 2t\,(b-p)^\top(z-p) + t^2 \|z-p\|^2 \ge g(0)`}. En simplifiant et en divisant par ${im`t > 0`} :
      ${im`-2(b-p)^\top(z-p) + t\|z-p\|^2 \ge 0`} ; avec ${im`t \to 0^+`}, ${im`(b-p)^\top(z-p) \le 0`}. ${im`\blacksquare`}</p>
  </div>

  <div class="box-flow box-sky">
    <div class="box-title">Lemme 5 (un cône finiment engendré est fermé)</div>
    <p><strong>(i) Carathéodory conique.</strong> Tout ${im`b \in C = \{Ax : x \ge 0\}`} s’écrit ${im`b = \sum_{j \in J} x_j A_j`} avec ${im`x_J \ge 0`} et des colonnes ${im`\{A_j\}_{j \in J}`} linéairement indépendantes.
      En effet, prenons une écriture ${im`b = \sum_{j \in J} x_j A_j`}, ${im`x_j > 0`}, de support ${im`J`} minimal. Si les ${im`A_j`} (${im`j \in J`}) étaient liées, il existerait ${im`\mu \ne 0`}
      avec ${im`\sum_J \mu_j A_j = 0`}, et (quitte à changer ${im`\mu`} en ${im`-\mu`}) un ${im`\mu_j > 0`}. Avec ${im`t = \min_{\mu_j > 0} x_j / \mu_j`}, le vecteur ${im`x - t\mu`} est ${im`\ge 0`},
      représente encore ${im`b`} et s’annule sur un indice de plus : contradiction avec la minimalité.</p>
    <p><strong>(ii)</strong> Si les colonnes de ${im`A_J`} sont indépendantes, ${im`C_J = \{A_J x_J : x_J \ge 0\}`} est fermé : si ${im`A_J x^k \to b`}, alors
      ${im`x^k = (A_J^\top A_J)^{-1} A_J^\top (A_J x^k) \to \bar x := (A_J^\top A_J)^{-1} A_J^\top b`}, avec ${im`\bar x \ge 0`} (limite de vecteurs ${im`\ge 0`}) et ${im`A_J \bar x = b`} par continuité.</p>
    <p style="margin-bottom:0;"><strong>(iii)</strong> Par (i), ${im`C = \bigcup_J C_J`} (union finie sur les ${im`J`} à colonnes indépendantes) ; une union finie de fermés est fermée. ${im`\blacksquare`}</p>
  </div>

  <div class="box-flow box-purple">
    <div class="box-title">Théorème 5 (Lemme de Farkas) — Démonstration complète</div>
    <p><strong>Énoncé.</strong> Pour ${im`A \in \mathbb{R}^{m \times n}`} et ${im`b \in \mathbb{R}^m`}, <em>exactement une</em> des deux affirmations est vraie :
      (F1) ${im`\exists x \ge 0 : Ax = b`} ; (F2) ${im`\exists y \in \mathbb{R}^m : A^\top y \ge 0 \text{ et } b^\top y < 0`}.</p>
    <p><strong>Pas les deux :</strong> sinon ${im`0 \le (A^\top y)^\top x = y^\top A x = y^\top b < 0`}.</p>
    <p><strong>Au moins une :</strong> supposons (F1) fausse : ${im`b \notin C`}, où ${im`C`} est convexe (combinaisons positives), fermé (Lemme 5) et non vide (${im`0 \in C`}).
      Soit ${im`p`} la projection de ${im`b`} sur ${im`C`} (Lemme 4) ; ${im`p \ne b`}. Comme ${im`C`} est un cône, ${im`z = 0`} et ${im`z = 2p`} sont dans ${im`C`} ;
      l’inégalité du Lemme 4 donne ${im`(b-p)^\top(-p) \le 0`} et ${im`(b-p)^\top p \le 0`}, donc ${im`(b-p)^\top p = 0`}, puis ${im`(b-p)^\top z \le 0`} pour tout ${im`z \in C`}.
      Posons ${im`y = p - b`} : ${im`y^\top z \ge 0`} pour tout ${im`z \in C`}, en particulier ${im`y^\top A_j \ge 0`} (${im`z = A_j`}), soit ${im`A^\top y \ge 0`}. Enfin
      ${dm`b^\top y = (b - p)^\top y + p^\top y = -\|p - b\|^2 + \underbrace{p^\top (p - b)}_{= 0} = -\|p-b\|^2 < 0. \qquad \blacksquare`}</p>
    <p style="margin-bottom:0;"><strong>Variante « inégalités ».</strong> Exactement une des deux : (F1') ${im`\exists x \ge 0 : Ax \le b`} ; (F2') ${im`\exists y \ge 0 : A^\top y \ge 0,\ b^\top y < 0`}.
      <em>Preuve :</em> (F1') équivaut à ${im`\exists (x, s) \ge 0 : Ax + s = b`} ; on applique Farkas à la matrice ${im`[A \;\; I]`} : (F2) devient
      ${im`A^\top y \ge 0`}, ${im`I^\top y = y \ge 0`} et ${im`b^\top y < 0`}. ${im`\blacksquare`}</p>
  </div>

  <div class="box-flow box-emerald">
    <div class="box-title">Preuve du Théorème 3 (Dualité Forte)</div>
    <p>Supposons que ${im`(P)`} a une valeur optimale finie ${im`z^* = c^\top x^*`}. Fixons ${im`\varepsilon > 0`}.</p>
    <ol>
      <li><strong>Un système impossible.</strong> Aucun ${im`x \ge 0`} ne vérifie ${im`Ax \le b`} et ${im`-c^\top x \le -(z^* + \varepsilon)`} (ce serait un profit ${im`> z^*`}).
        La variante de Farkas, appliquée à ${im`\hat A = \begin{pmatrix} A \\ -c^\top \end{pmatrix}`} et ${im`\hat b = \begin{pmatrix} b \\ -z^* - \varepsilon \end{pmatrix}`}, fournit
        ${im`(y, \lambda) \ge 0`} avec ${im`A^\top y - \lambda c \ge 0`} et ${im`b^\top y - \lambda (z^* + \varepsilon) < 0`}.</li>
      <li><strong>${im`\lambda > 0`}.</strong> Avec ${im`x^*`} (réalisable, ${im`c^\top x^* = z^*`}) : ${im`b^\top y - \lambda z^* \ge y^\top A x^* - \lambda c^\top x^* = (A^\top y - \lambda c)^\top x^* \ge 0`}
        (on a utilisé ${im`y \ge 0,\ Ax^* \le b`} puis ${im`x^* \ge 0`}). En soustrayant de l’inégalité stricte de l’étape 1 : ${im`\lambda \varepsilon > 0`}.</li>
      <li><strong>Un bon point dual.</strong> ${im`\bar y = y / \lambda`} vérifie ${im`\bar y \ge 0`}, ${im`A^\top \bar y \ge c`} (dual réalisable) et ${im`b^\top \bar y < z^* + \varepsilon`}.
        Par dualité faible, ${im`b^\top \bar y \ge z^*`}.</li>
      <li><strong>Conclusion.</strong> Le dual est réalisable et ${im`b^\top y`} y est minoré par ${im`z^*`} ; son polyèdre ${im`\{y \ge 0 : A^\top y \ge c\}`} ne contient pas de droite,
        donc le Théorème 0 (appliqué à ${im`\max -b^\top y`}) garantit qu’un optimum ${im`y^*`} est atteint, avec ${im`z^* \le b^\top y^* < z^* + \varepsilon`} pour tout ${im`\varepsilon > 0`} :
        ${im`b^\top y^* = z^*`}. ${im`\blacksquare`}</li>
    </ol>
    <p style="margin-bottom:0;"><strong>Écarts complémentaires, réciproque.</strong> Si ${im`(x, y)`} réalisables vérifient les deux familles d’égalités, l’identité de la preuve donne
      ${im`b^\top y - c^\top x = 0`} et le Corollaire (certificat) montre que les deux sont optimaux. Les écarts complémentaires sont donc <em>nécessaires et suffisants</em>.
      <br/><strong>Cas dégénérés :</strong> si ${im`(P)`} est non borné, aucun ${im`y`} dual réalisable n’existe (il majorerait ${im`c^\top x`}) ; les deux problèmes peuvent aussi être infaisables simultanément.</p>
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

  <h3>3.3. Prix duaux et sensibilité : la fonction valeur ${im`z^*(b)`} est concave et linéaire par morceaux</h3>
  <p>
    <em>Intuition.</em> Le prix dual ${im`y_i^*`} est une pente : celle du profit optimal en fonction de la capacité ${im`b_i`}. Mais une pente n’est constante que sur un morceau ;
    au-delà, une autre contrainte devient bloquante et la pente change.
  </p>
  <div class="box-flow box-sky">
    <div class="box-title">Théorème 6 (inégalité de sur-gradient)</div>
    <p>Notons ${im`z^*(b) = \max\{c^\top x : Ax \le b,\ x \ge 0\}`}. Si ${im`y^*`} est dual-optimal pour ${im`b`}, alors pour tout ${im`b'`} où ${im`z^*(b')`} est fini :
      ${dm`z^*(b') \;\le\; z^*(b) + y^{*\top} (b' - b).`}</p>
    <p style="margin-bottom:0;"><strong>Preuve.</strong> La réalisabilité duale (${im`A^\top y \ge c,\ y \ge 0`}) ne dépend pas de ${im`b`} : ${im`y^*`} est dual-réalisable pour ${im`b'`}.
      Par dualité faible puis forte : ${im`z^*(b') \le b'^\top y^* = b^\top y^* + y^{*\top}(b' - b) = z^*(b) + y^{*\top}(b'-b)`}. ${im`\blacksquare`}
      <br/><em>Conséquences :</em> (a) ${im`y_i^*`} majore le gain d’une unité de ${im`b_i`} en plus, et minore la perte d’une unité en moins ;
      (b) le dual ayant un ensemble fini ${im`V`} de sommets, ${im`z^*(b) = \min_{y \in V} b^\top y`} là où il est fini : un minimum de fonctions linéaires,
      donc <strong>concave et linéaire par morceaux</strong> ; sur un morceau où un même ${im`y^*`} est optimal, la pente vaut exactement ${im`y^*`}.</p>
  </div>
  <table>
    <thead><tr><th>Capacité ${im`b_1`} de M1 (${im`b_2 = 6`})</th><th>Sommet optimal ${im`x^*`}</th><th>${im`z^*(b_1)`}</th><th>Prix dual ${im`y^*`}</th><th>Contrainte(s) saturée(s)</th></tr></thead>
    <tbody>
      <tr><td>${im`0 \le b_1 \le 3`}</td><td>${im`(b_1, 0)`}</td><td>${im`3 b_1`}</td><td>${im`(3, 0)`}</td><td>M1 seule</td></tr>
      <tr><td>${im`3 \le b_1 \le 6`}</td><td>${im`(6 - b_1,\ 2b_1 - 6)`}</td><td>${im`6 + b_1`}</td><td>${im`(1, 1)`}</td><td>M1 et M2</td></tr>
      <tr><td>${im`b_1 \ge 6`}</td><td>${im`(0, 6)`}</td><td>${im`12`}</td><td>${im`(0, 2)`}</td><td>M2 seule</td></tr>
    </tbody>
  </table>
  <p>
    Les pentes ${im`3 \ge 1 \ge 0`} décroissent : c’est la concavité (rendements décroissants). Aux points de jonction ${im`b_1 = 3`} et ${im`b_1 = 6`},
    le sommet est dégénéré et plusieurs ${im`y^*`} sont optimaux (un solveur peut renvoyer l’un ou l’autre). Valeurs vérifiées numériquement avec HiGHS pour ${im`b_1 = 1, \dots, 8`}
    (par exemple ${im`z^*(5) = 11`}, ${im`z^*(7) = 12`}).
    <strong>Pourquoi c’est utile sur le terrain :</strong> le prix dual d’une contrainte de couverture de roulement dit combien coûte un conducteur de plus sur ce poste,
    mais seulement tant que la base reste la même ; au-delà, il faut ré-optimiser.
  </p>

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

  <h3>4.2. Nécessité des conditions KKT : contraintes linéaires, puis Slater</h3>
  <p>
    <em>Intuition.</em> En un minimum local, aucune direction réalisable ne fait baisser ${im`f`} au premier ordre. Farkas transforme ce « il n’existe pas de bonne direction »
    en « il existe des multiplicateurs ${im`\lambda \ge 0`} » : c’est exactement la stationnarité.
  </p>
  <div class="box-flow box-sky">
    <div class="box-title">Théorème 7 (KKT nécessaires sous contraintes linéaires)</div>
    <p>Soit ${im`f`} de classe ${im`C^1`} et ${im`x^*`} un minimum local de ${im`f`} sous ${im`a_i^\top x \le b_i`} (${im`i = 1, \dots, m`}). Alors il existe ${im`\lambda^* \ge 0`}
      tel que ${im`\nabla f(x^*) + \sum_i \lambda_i^* a_i = 0`} et ${im`\lambda_i^* (a_i^\top x^* - b_i) = 0`}.</p>
    <ol>
      <li><strong>Directions réalisables.</strong> Soit ${im`\mathcal{A} = \{i : a_i^\top x^* = b_i\}`} (contraintes actives) et ${im`d`} tel que ${im`a_i^\top d \le 0`} pour ${im`i \in \mathcal{A}`}.
        Les contraintes inactives ayant une marge ${im`> 0`}, ${im`x^* + td`} est réalisable pour ${im`t \in ]0, \bar t]`}.</li>
      <li><strong>Premier ordre.</strong> ${im`f(x^* + td) = f(x^*) + t\, \nabla f(x^*)^\top d + o(t) \ge f(x^*)`} pour ${im`t`} petit ; en divisant par ${im`t`} puis ${im`t \to 0^+`} : ${im`\nabla f(x^*)^\top d \ge 0`}.</li>
      <li><strong>Farkas.</strong> Le système « ${im`A_{\mathcal{A}} d \le 0`} et ${im`\nabla f(x^*)^\top d < 0`} » n’a donc pas de solution. Avec ${im`M = A_{\mathcal{A}}^\top`}, ${im`b = -\nabla f(x^*)`} et ${im`y = -d`},
        c’est l’alternative (F2) de Farkas (${im`M^\top y = -A_{\mathcal{A}} d \ge 0`}, ${im`b^\top y = \nabla f(x^*)^\top d < 0`}) ; elle est fausse, donc (F1) est vraie :
        ${im`\exists \lambda_{\mathcal{A}} \ge 0`} avec ${im`A_{\mathcal{A}}^\top \lambda_{\mathcal{A}} = -\nabla f(x^*)`}.</li>
      <li><strong>Complémentarité.</strong> On pose ${im`\lambda_i^* = 0`} pour ${im`i \notin \mathcal{A}`} : ${im`\lambda_i^* (a_i^\top x^* - b_i) = 0`} pour tout ${im`i`}. Une égalité ${im`h(x) = 0`} affine
        s’écrit comme deux inégalités ; son multiplicateur ${im`\nu = \lambda^+ - \lambda^-`} est alors de signe libre. ${im`\blacksquare`}</li>
    </ol>
    <p style="margin-bottom:0;"><strong>Contre-exemple non linéaire :</strong> ${im`\min x`} s.c. ${im`g(x) = x^2 \le 0`}. Le seul point réalisable est ${im`x^* = 0`}, mais
      ${im`f'(0) + \lambda g'(0) = 1 + \lambda \cdot 0 = 1 \ne 0`} : aucun multiplicateur. Il faut une <strong>qualification des contraintes</strong>, ici violée (aucun ${im`x`} avec ${im`x^2 < 0`}).</p>
  </div>

  <div class="box-flow box-sky">
    <div class="box-title">Lemme 6 (hyperplan d’appui)</div>
    <p>Soit ${im`T \subseteq \mathbb{R}^N`} convexe fermé et ${im`w \notin \mathrm{int}\, T`}. Il existe ${im`\eta \ne 0`} avec ${im`\eta^\top s \ge \eta^\top w`} pour tout ${im`s \in T`}.</p>
    <p style="margin-bottom:0;"><strong>Preuve.</strong> Comme ${im`w`} n’est pas intérieur, il existe ${im`w_k \notin T`} avec ${im`w_k \to w`}. Soit ${im`p_k`} la projection de ${im`w_k`} sur ${im`T`} (Lemme 4)
      et ${im`\eta_k = (p_k - w_k)/\|p_k - w_k\|`}. Le Lemme 4 donne ${im`\eta_k^\top (s - p_k) \ge 0`}, et ${im`\eta_k^\top (p_k - w_k) = \|p_k - w_k\| > 0`}, donc
      ${im`\eta_k^\top s \ge \eta_k^\top w_k`} pour tout ${im`s \in T`}. Les ${im`\eta_k`} sont unitaires : une sous-suite converge vers ${im`\eta`} avec ${im`\|\eta\| = 1`},
      et le passage à la limite donne ${im`\eta^\top s \ge \eta^\top w`}. ${im`\blacksquare`}</p>
  </div>

  <div class="box-flow box-emerald">
    <div class="box-title">Théorème 8 (KKT nécessaires en convexe sous la condition de Slater) — Démonstration complète</div>
    <p><strong>Énoncé.</strong> ${im`f, g_1, \dots, g_m : \mathbb{R}^n \to \mathbb{R}`} convexes ${im`C^1`}, et il existe ${im`\bar x`} avec ${im`g_i(\bar x) < 0`} pour tout ${im`i`} (Slater).
      Si ${im`x^*`} minimise ${im`f`} sous ${im`g(x) \le 0`}, il existe ${im`\lambda^* \ge 0`} vérifiant les conditions KKT.</p>
    <ol>
      <li><strong>Un ensemble convexe.</strong> ${im`\mathcal{S} = \{(u, t) \in \mathbb{R}^m \times \mathbb{R} : \exists x,\ g(x) \le u,\ f(x) \le t\}`} est convexe : si ${im`x, x'`} servent pour ${im`(u,t), (u',t')`},
        le point ${im`\lambda x + (1-\lambda) x'`} sert pour la combinaison convexe (convexité de ${im`g`} et ${im`f`}). Sa fermeture ${im`T`} est convexe (limites de combinaisons).</li>
      <li><strong>${im`w = (0, p^*)`} n’est pas intérieur à ${im`T`}</strong> (${im`p^* = f(x^*)`}). Sinon, pour ${im`\delta > 0`} petit, ${im`w' = (-\delta \mathbf{1},\ p^* - \delta) \in T`}, donc un point
        ${im`(u, t) \in \mathcal{S}`} est à distance ${im`< \delta/2`} de ${im`w'`} : ${im`u < -\tfrac{\delta}{2}\mathbf{1}`} et ${im`t < p^* - \tfrac{\delta}{2}`}. Le ${im`x`} associé est réalisable avec ${im`f(x) < p^*`} : impossible.</li>
      <li><strong>Hyperplan d’appui.</strong> Le Lemme 6 fournit ${im`(\lambda, \lambda_0) \ne 0`} avec ${im`\lambda^\top u + \lambda_0 t \ge \lambda_0 p^*`} pour tout ${im`(u, t) \in \mathcal{S}`}.</li>
      <li><strong>Signes.</strong> ${im`\mathcal{S}`} est stable par augmentation de ${im`u`} ou de ${im`t`} ; si une composante de ${im`(\lambda, \lambda_0)`} était ${im`< 0`}, faire tendre la coordonnée correspondante vers ${im`+\infty`}
        rendrait le membre de gauche ${im`\to -\infty`}. Donc ${im`\lambda \ge 0`}, ${im`\lambda_0 \ge 0`}.</li>
      <li><strong>${im`\lambda_0 > 0`} grâce à Slater.</strong> Si ${im`\lambda_0 = 0`}, alors ${im`\lambda \ge 0`}, ${im`\lambda \ne 0`}, et le point ${im`(g(\bar x), f(\bar x)) \in \mathcal{S}`} donnerait
        ${im`\lambda^\top g(\bar x) \ge 0`}, alors que ${im`\lambda^\top g(\bar x) < 0`} (somme de termes ${im`\le 0`} dont un ${im`< 0`}). Posons ${im`\lambda^* = \lambda / \lambda_0 \ge 0`}.</li>
      <li><strong>Dualité.</strong> Avec ${im`(g(x), f(x)) \in \mathcal{S}`} : ${im`\mathcal{L}(x, \lambda^*) = f(x) + \lambda^{*\top} g(x) \ge p^*`} pour tout ${im`x \in \mathbb{R}^n`}.</li>
      <li><strong>Complémentarité.</strong> En ${im`x^*`} : ${im`p^* + \lambda^{*\top} g(x^*) \ge p^*`}, donc ${im`\sum_i \lambda_i^* g_i(x^*) \ge 0`} ; chaque terme étant ${im`\le 0`}, tous sont nuls.</li>
      <li><strong>Stationnarité.</strong> Alors ${im`\mathcal{L}(x^*, \lambda^*) = p^* \le \mathcal{L}(x, \lambda^*)`} pour tout ${im`x`} : ${im`x^*`} minimise sans contrainte la fonction différentiable
        ${im`\mathcal{L}(\cdot, \lambda^*)`}, donc ${im`\nabla_x \mathcal{L}(x^*, \lambda^*) = 0`}. ${im`\blacksquare`}</li>
    </ol>
    <p style="margin-bottom:0;"><strong>Pourquoi c’est utile sur le terrain :</strong> avec le Théorème 4, on obtient « en convexe + Slater, ${im`x^*`} optimal ${im`\iff`} KKT ». Un solveur de QP (régulation DS #2–3)
      s’arrête quand les résidus KKT sont sous une tolérance : c’est un vrai certificat d’optimalité, et les ${im`\lambda^*`} sont les prix des contraintes (ex. coût marginal d’un temps de maintien plafonné).</p>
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

  <h3>5.3. Pourquoi Branch-and-Bound est exact et termine</h3>
  <p>
    <em>Intuition.</em> L’arbre découpe l’ensemble des solutions entières en morceaux disjoints ; on n’abandonne un morceau que si l’on a la <em>preuve</em> qu’il ne contient
    rien de meilleur que l’incumbent. À la fin, plus aucun morceau n’est ouvert : l’incumbent est prouvé optimal.
  </p>
  <div class="box-flow box-sky">
    <div class="box-title">Lemme 7 (borne de relaxation) et Théorème 9 (correction)</div>
    <p><strong>Lemme 7.</strong> Pour tout nœud ${im`v`}, ${im`\mathcal{F}_{\text{IP}}(v) \subseteq \mathcal{F}_{\text{LP}}(v)`}, donc ${im`\max_{\mathcal{F}_{\text{IP}}(v)} c^\top x \le z_{\text{UB}}(v)`} : maximiser sur un ensemble plus grand ne peut que donner plus.</p>
    <p><strong>Théorème 9.</strong> Si l’algorithme s’arrête avec ${im`Q = \emptyset`} et ${im`z_{\text{LB}} > -\infty`}, l’incumbent ${im`x^*`} est optimal ; si ${im`z_{\text{LB}} = -\infty`}, le problème entier est infaisable.</p>
    <p><strong>Preuve par invariant.</strong> Notons (H) : « toute solution entière ${im`x`} vérifie ${im`c^\top x \le z_{\text{LB}}`} ou appartient à ${im`\mathcal{F}_{\text{IP}}(v)`} pour un nœud ${im`v \in Q`} ».
      Au départ, ${im`Q`} contient la racine, dont ${im`\mathcal{F}_{\text{IP}}`} est tout : (H) est vraie. Quand on extrait ${im`v`} :</p>
    <ul>
      <li><strong>Branchement :</strong> ${im`\mathcal{F}_{\text{IP}}(v) = \mathcal{F}_{\text{IP}}(v_g) \cup \mathcal{F}_{\text{IP}}(v_d)`}, car aucun entier n’est strictement entre ${im`\lfloor x_j^* \rfloor`} et ${im`\lceil x_j^* \rceil`} ; les solutions de ${im`v`} passent aux enfants.</li>
      <li><strong>Règle 1 :</strong> ${im`\mathcal{F}_{\text{IP}}(v) \subseteq \mathcal{F}_{\text{LP}}(v) = \emptyset`} : rien n’est perdu.</li>
      <li><strong>Règle 2 :</strong> tout ${im`x \in \mathcal{F}_{\text{IP}}(v)`} vérifie ${im`c^\top x \le z_{\text{UB}}(v) \le z_{\text{LB}}`} (Lemme 7).</li>
      <li><strong>Règle 3 :</strong> ${im`x_{\text{LP}}(v)`} est entier et optimal sur ${im`\mathcal{F}_{\text{LP}}(v) \supseteq \mathcal{F}_{\text{IP}}(v)`} ; après mise à jour, ${im`z_{\text{LB}} \ge c^\top x`} pour tout ${im`x \in \mathcal{F}_{\text{IP}}(v)`}.</li>
    </ul>
    <p style="margin-bottom:0;">${im`z_{\text{LB}}`} ne fait que croître, donc (H) reste vraie. Si ${im`Q = \emptyset`}, (H) dit que toute solution entière vaut au plus ${im`z_{\text{LB}}`},
      valeur atteinte par l’incumbent (entier, réalisable) : il est optimal. Pendant l’exécution, (H) montre aussi que
      ${im`Z_{\text{UB}} = \max(z_{\text{LB}}, \max_{v \in Q} z_{\text{UB}}(v))`} majore l’optimum : c’est la borne utilisée dans l’écart d’optimalité. ${im`\blacksquare`}</p>
  </div>
  <div class="box-flow box-sky">
    <div class="box-title">Théorème 10 (terminaison)</div>
    <p style="margin-bottom:0;">Si chaque variable entière est bornée, ${im`l_j \le x_j \le u_j`} avec ${im`l_j, u_j`} entiers, l’arbre est fini.
      <strong>Preuve.</strong> On ne branche sur ${im`x_j`} que si ${im`x_j^*`} est fractionnaire dans ${im`[l_j, u_j]`} (bornes courantes du nœud, entières) ; alors ${im`\lfloor x_j^* \rfloor < u_j`}
      et ${im`\lceil x_j^* \rceil > l_j`}, donc chaque enfant a un intervalle entier ${im`[l_j, \lfloor x_j^* \rfloor]`} ou ${im`[\lceil x_j^* \rceil, u_j]`} contenant strictement moins d’entiers.
      Le long d’un chemin depuis la racine, le nombre total d’entiers ${im`\sum_j (u_j - l_j + 1)`} diminue d’au moins 1 à chaque branchement : la profondeur est au plus
      ${im`L = \sum_j (u_j - l_j + 1)`} et l’arbre binaire a au plus ${im`2^{L+1} - 1`} nœuds. Dans l’exemple, ${im`x_1 \le 10`} et ${im`x_2 \le 1`} (car ${im`10 x_2 \le 10.5`}) : l’arbre est fini, et 3 nœuds suffisent. ${im`\blacksquare`}</p>
  </div>
  <p>
    <strong>Pourquoi c’est utile sur le terrain :</strong> l’écart « MIP gap » affiché par Gurobi ou HiGHS est exactement ${im`(Z_{\text{UB}} - z_{\text{LB}})/|z_{\text{LB}}|`}.
    S’arrêter à 1 % donne un roulement dont on <em>prouve</em> qu’il coûte au plus 1 % de plus que le meilleur possible ; la borne exponentielle explique pourquoi une formulation serrée
    (cliques, Fortet, bornes Big-${im`M`} fines) change tout.
  </p>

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
