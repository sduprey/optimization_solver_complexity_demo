import { I, D, wrapDoc } from './shared.mjs';

export const pdf04 = wrapDoc(
  '04 · Répartition des Agents sur Incident — Graphes, Totale Unimodularité, Hongrois & MCLP',
  '#f43f5e',
  'CHANTIER DS #5 · AFFECTATION D’URGENCE ET LOCALISATION PRÉVENTIVE',
  'Cours mathématique intégral sur l’affectation temps réel d’agents de terrain : dictionnaire complet des notations, preuve par récurrence de Floyd–Warshall, démonstration complète (récurrence + Laplace + Cramer) de la Totale Unimodularité bipartie (Ghouila–Houri & Hoffman–Kruskal), algorithme Hongrois primal-dual résolu intégralement à la main sur une matrice 3×3, contre-exemple à seconds membres entiers (det = 2) prouvant que le MCLP n’est pas TU, et code Pyomo commenté en français.',
  [
    'Récurrence Floyd–Warshall',
    'Preuve TU (Ghouila–Houri)',
    'Hoffman–Kruskal',
    'Hongrois 3×3 Complet',
    'MCLP Contre-exemple det=2',
    'Pyomo + Gurobi',
  ],
  `
  <h2><span class="num-tag">1.</span> Problème Métier et Dictionnaire Complet des Notations</h2>
  <p>
    Lorsqu’une série d’incidents simultanés frappe le réseau (panne d’aiguillage, malaise voyageur, colis suspect, agression), le PCC doit
    affecter en quelques millisecondes ses équipes d’intervention mobiles (Sécurité, Technique, Information voyageurs) tout en respectant un
    délai maximal contractuel (<strong>SLA</strong> ${I('T_{\\max}')}). En amont, avant que les incidents ne surviennent, DS #5 doit aussi
    positionner ses agents de réserve sur les stations stratégiques (problème de couverture maximale <strong>MCLP</strong>).
  </p>

  <table class="flow-table">
    <thead>
      <tr><th>Symbole</th><th>Type / Domaine</th><th>Signification concrète</th></tr>
    </thead>
    <tbody>
      <tr><td class="nowrap">${I('G = (V, E, w)')}</td><td>Graphe pondéré</td><td>Réseau de ${I('|V| = n')} stations reliées par des arcs ${I('(u,v) \\in E')} de temps de trajet strictement positif ${I('w_{uv} > 0')} (min).</td></tr>
      <tr><td class="nowrap">${I('t_{u,v} \\in \\mathbb{R}_+')}</td><td>Matrice ${I('n \\times n')}</td><td>Plus court temps de parcours entre la station ${I('u')} et la station ${I('v')} (calculé par Floyd–Warshall).</td></tr>
      <tr><td class="nowrap">${I('A, \\; I')}</td><td>Ensembles finis</td><td>Ensemble des agents disponibles (${I('a \\in A')}) et ensemble des incidents actifs (${I('i \\in I')}).</td></tr>
      <tr><td class="nowrap">${I('E_F = \\{(a,i) : t_{a,i} \\le T_{\\max}\\}')}</td><td>Arcs admissibles</td><td>Couples (agent, incident) respectant le délai d’intervention SLA ${I('T_{\\max}')} (ex. : 12 minutes).</td></tr>
      <tr><td class="nowrap">${I('x_{a,i} \\in \\{0, 1\\}')}</td><td>Variable binaire</td><td>Vaut ${I('1')} si l’agent ${I('a')} est dépêché sur l’incident ${I('i')}, et ${I('0')} sinon.</td></tr>
      <tr><td class="nowrap">${I('U_{a,i} \\in \\mathbb{R}')}</td><td>Score d’utilité</td><td>${I('U_{a,i} = 12 w_i + \\beta\\,\\mathbb{1}[\\text{comp}_a = \\text{req}_i] - \\beta\'\\,\\mathbb{1}[\\text{comp}_a \\ne \\text{req}_i] - \\gamma\\, t_{a,i}')} (démo : ${I('\\beta = 28,\\ \\beta\' = 10,\\ \\gamma = 2.2')}), où ${I('w_i \\in \\{1,\\dots,10\\}')} est la gravité de l’incident ${I('i')}, ${I('\\text{comp}_a / \\text{req}_i')} la compétence de l’agent / requise, ${I('\\beta > 0')} le bonus d’adéquation et ${I('\\gamma > 0')} la pénalité par minute de trajet.</td></tr>
      <tr><td class="nowrap">${I('d_{ij}^{(k)}')}</td><td>Tableau DP (min)</td><td>Durée du plus court chemin de ${I('i')} à ${I('j')} dont tous les sommets strictement intermédiaires appartiennent à ${I('\\{1,\\dots,k\\}')} (Floyd–Warshall).</td></tr>
      <tr><td class="nowrap">${I('c_{ai},\\; u_a,\\; v_i,\\; \\bar{c}_{ai},\\; \\Delta')}</td><td>Hongrois (min)</td><td>Coût (temps de trajet) agent ${I('a')} → incident ${I('i')}, potentiels duaux des lignes/colonnes (${I('u_a, v_i \\in \\mathbb{R}')}), coût réduit ${I('\\bar{c}_{ai} = c_{ai} - u_a - v_i \\ge 0')}, et pas d’incrément dual ${I('\\Delta > 0')}.</td></tr>
      <tr><td class="nowrap">${I('N(i),\\; r_i,\\; P_{\\text{units}}')}</td><td>Paramètres MCLP</td><td>Voisinage SLA ${I('N(i) = \\{j \\in V : t_{j,i} \\le T_{\\max}\\}')}, poids de risque ${I('r_i > 0')} de la station ${I('i')}, et budget entier total d’agents de veille ${I('P_{\\text{units}} \\in \\mathbb{Z}_+')}.</td></tr>
      <tr><td class="nowrap">${I('z_j,\\; y_i \\in \\{0, 1\\}')}</td><td>Variables MCLP</td><td>${I('z_j = 1')} si un agent de réserve est pré-positionné à la station ${I('j')} ; ${I('y_i = 1')} si la station ${I('i')} est couverte sous délai ${I('T_{\\max}')}.</td></tr>
    </tbody>
  </table>

  <h2><span class="num-tag">2.</span> Calcul des Plus Courts Chemins : Preuve par Récurrence de Floyd–Warshall</h2>
  <p>
    Avant d’optimiser l’affectation, nous devons connaître le temps de trajet minimal ${I('t_{i,j}')} entre <em>toutes</em> les paires de stations
    ${I('(i, j) \\in V \\times V')}. Numérotons les stations ${I('\\{1, 2, \\dots, n\\}')} et définissons ${I('d_{ij}^{(k)}')} comme la durée minimale
    d’un chemin de ${I('i')} à ${I('j')} dont tous les sommets <strong>strictement intermédiaires</strong> (hors extrémités ${I('i')} et ${I('j')})
    appartiennent à l’ensemble ${I('\\{1, \\dots, k\\}')}.
  </p>
  ${D(`d_{ij}^{(0)} = \\begin{cases} 0 & \\text{si } i = j, \\\\ w_{ij} & \\text{si } (i, j) \\in E, \\\\ +\\infty & \\text{sinon,} \\end{cases} \\qquad\\qquad
       d_{ij}^{(k)} = \\min\\Big( d_{ij}^{(k-1)},\\;\\; d_{ik}^{(k-1)} + d_{kj}^{(k-1)} \\Big) \\qquad (k = 1, \\dots, n).`)}

  <div class="box box-slate">
    <div class="box-title">Preuve complète de correction par récurrence sur ${I('k \\in \\{0, 1, \\dots, n\\}')}</div>
    <ul style="margin-bottom:0;">
      <li><strong>Initialisation (${I('k = 0')}) :</strong> L’ensemble des sommets intermédiaires autorisés est vide (${I('\\emptyset')}). Un chemin ne peut donc emprunter qu’une arête directe (ou rester sur place si ${I('i=j')}), ce qui coïncide exactement avec ${I('d_{ij}^{(0)}')}.</li>
      <li><strong>Hérédité (${I('k-1 \\implies k')}) :</strong> Supposons que ${I('d_{uv}^{(k-1)}')} donne le plus court chemin exact pour toute paire ${I('(u,v)')} n’utilisant que des intermédiaires dans ${I('\\{1,\\dots,k-1\\}')}. Considérons un plus court chemin élémentaire ${I('P')} de ${I('i')} à ${I('j')} n’utilisant que des intermédiaires dans ${I('\\{1,\\dots,k\\}')} (il existe un chemin élémentaire sans boucle car tous les poids ${I('w > 0')}). Deux cas exhaustifs :
        (a) <em>${I('P')} ne passe pas par ${I('k')}</em> : tous ses intermédiaires sont dans ${I('\\{1,\\dots,k-1\\}')}, donc sa longueur optimale est ${I('d_{ij}^{(k-1)}')} ;
        (b) <em>${I('P')} passe exactement une fois par ${I('k')}</em> : il se décompose en un sous-chemin optimal ${I('i \\leadsto k')} suivi d’un sous-chemin optimal ${I('k \\leadsto j')}, chacun n’utilisant plus que des intermédiaires dans ${I('\\{1,\\dots,k-1\\}')}, de longueur totale ${I('d_{ik}^{(k-1)} + d_{kj}^{(k-1)}')}.
        Le plus court chemin vaut donc <em>au moins</em> le minimum des deux cas. Réciproquement, chacun des deux candidats est la longueur d’une marche réelle
        de ${I('i')} à ${I('j')} (la concaténation ${I('i \\leadsto k \\leadsto j')} peut répéter un sommet, mais avec des poids ${I('> 0')} on peut retirer la boucle sans
        allonger), donc le plus court chemin vaut <em>au plus</em> ce minimum. D’où l’égalité avec ${I('d_{ij}^{(k)}')}. (Le point (b) utilise la « sous-structure
        optimale » : un morceau d’un plus court chemin est lui-même un plus court chemin entre ses extrémités, sinon on pourrait le raccourcir.)</li>
      <li><strong>Conclusion (${I('k = n')}) :</strong> Pour ${I('k = n')}, tous les sommets de ${I('V')} sont autorisés, donc ${I('d_{ij}^{(n)} = t_{i,j}')} en temps exact ${I('\\Theta(n^3)')} (3 boucles imbriquées de taille ${I('n')}). ${I('\\blacksquare')}</li>
    </ul>
  </div>

  <p>
    <strong>Exemple (réseau à 6 stations du notebook) :</strong> au départ (${I('k=0')}), Gare Centrale et Technopôle ne sont pas reliées directement :
    ${I('d^{(0)}_{\\text{GC},\\text{Tech}} = +\\infty')}. Dès que Stade Nord est autorisée comme escale, la récurrence calcule
    ${I('\\min(+\\infty,\\; 4 + 4) = 8')} min (GC → Stade Nord → Technopôle), plus court que la route par Port Sud (${I('6 + 4 = 10')}).
    En pratique la mise à jour se fait <em>en place</em> dans une seule matrice : c’est légitime car ${I('d_{kk} = 0')}, donc la ligne et la colonne ${I('k')}
    ne changent pas pendant l’itération ${I('k')}.
  </p>
  <div class="box box-slate">
    <div class="box-title">À retenir</div>
    <ul style="margin-bottom:0;">
      <li>Floyd–Warshall ajoute les escales autorisées une par une ; à l’étape ${I('k')}, un plus court chemin utilise l’escale ${I('k')} au plus une fois.</li>
      <li>Coût ${I('\\Theta(n^3)')} pour <em>toutes</em> les paires, une seule fois, avant toute optimisation : la matrice ${I('t_{u,v}')} alimente ensuite le filtre SLA ${I('E_F')}.</li>
    </ul>
  </div>

  <h2><span class="num-tag">3.</span> Affectation Bipartie et Preuve Complète de la Totale Unimodularité (TU)</h2>
  <p>
    Maximiser l’utilité totale d’intervention en n’affectant chaque agent qu’à au plus un incident et chaque incident qu’à au plus un agent s’écrit :
  </p>
  ${D(`\\begin{aligned}
    \\max_{x} \\quad & \\sum_{(a,i) \\in E_F} U_{a,i}\\, x_{a,i} \\\\[3pt]
    \\text{s.c.} \\quad & \\sum_{i : (a,i) \\in E_F} x_{a,i} \\le 1 \\;\\; (\\forall a \\in A), \\qquad
       \\sum_{a : (a,i) \\in E_F} x_{a,i} \\le 1 \\;\\; (\\forall i \\in I), \\qquad
       x_{a,i} \\in \\{0, 1\\}.
  \\end{aligned}`)}
  <p>
    Étonnamment, même si les variables sont binaires, ce problème n’a <strong>aucun besoin de Branch-and-Bound</strong> : sa simple relaxation LP
    (${I('0 \\le x_{a,i} \\le 1')}) renvoie <em>automatiquement</em>, en un sommet (solution de base, ce que fournit le simplexe), une solution entière ${I('\\{0,1\\}')} ! Démontrons-le de A à Z sans rien admettre.
  </p>

  <div class="box box-sky">
    <div class="box-title">Intuition avant la preuve : d’où viennent les fractions dans un LP ?</div>
    <p>
      Le simplexe s’arrête toujours sur un <strong>sommet</strong> du polyèdre, et un sommet est la solution d’un système carré ${I('B x_B = b')}.
      La règle de Cramer donne ${I('x_j = \\det(B_j) / \\det(B)')}, où ${I('B_j')} est ${I('B')} dont la colonne ${I('j')} est remplacée par ${I('b')} :
      si ${I('B')} et ${I('b')} sont entiers, le numérateur est entier et <strong>le seul dénominateur possible est</strong> ${I('\\det(B)')}.
    </p>
    <p style="margin-bottom:0;">
      <em>Petit exemple :</em> ${I('x_1 + x_2 = 1,\\; x_1 - x_2 = 0')} a pour matrice ${I('\\begin{pmatrix} 1 & 1 \\\\ 1 & -1 \\end{pmatrix}')} de déterminant ${I('-2')},
      et la solution ${I('(\\tfrac12, \\tfrac12)')} a bien le dénominateur 2. Si <em>tous</em> les déterminants de sous-matrices valent ${I('0')} ou ${I('\\pm 1')}
      (c’est la définition de la TU ci-dessous), il n’y a <strong>jamais</strong> de dénominateur : tous les sommets sont entiers.
      Toute la suite consiste à montrer que la matrice de l’affectation a cette propriété.
    </p>
  </div>

  <div class="box-flow box-emerald">
    <div class="box-title">Théorème 1 (Totale Unimodularité des Graphes Bipartis — Ghouila–Houri &amp; Hoffman–Kruskal) — Preuve Complète</div>
    <p>
      <strong>Définition :</strong> Une matrice ${I('M')} à coefficients entiers est dite <strong>Totalement Unimodulaire (TU)</strong> si
      <em>toute</em> sous-matrice carrée ${I('B')} extraite de ${I('M')} (de toute taille ${I('k \\times k')}) possède un déterminant dans
      ${I('\\{-1,\\; 0,\\; +1\\}')}.
    </p>
    <p>
      <strong>Structure de la matrice ${I('M')} de l’affectation bipartie :</strong> Chaque colonne correspond à une variable ${I('x_{a,i}')}.
      Les lignes de ${I('M')} se partitionnent en deux blocs disjoints : les lignes « Agents » ${I('R_A')} et les lignes « Incidents » ${I('R_I')}.
      Dans la colonne de ${I('x_{a,i}')}, il y a exactement <strong>un 1</strong> dans la ligne de l’agent ${I('a \\in R_A')},
      <strong>un 1</strong> dans la ligne de l’incident ${I('i \\in R_I')}, et des <strong>0 partout ailleurs</strong> !
    </p>
    <p><strong>Preuve par récurrence sur la taille ${I('k \\ge 1')} de la sous-matrice carrée ${I('B')} :</strong></p>
    <ol>
      <li><strong>Cas de base (${I('k = 1')}) :</strong> Une sous-matrice ${I('1 \\times 1')} est un seul coefficient de ${I('M')}, qui vaut ${I('0')} ou ${I('1')}. Donc ${I('\\det(B) \\in \\{0, 1\\} \\subset \\{-1, 0, +1\\}')}.</li>
      <li><strong>Étape d’hérédité (${I('k \\ge 2')}) :</strong> Supposons la propriété vraie pour toute sous-matrice de taille ${I('(k-1) \\times (k-1)')}.
        Prenons une sous-matrice carrée ${I('B')} de taille ${I('k \\times k')} extraite de ${I('M')}. Chaque colonne de ${I('B')} a encore au plus un 1 dans
        ${I('R_A \\cap B')} et au plus un 1 dans ${I('R_I \\cap B')} (donc 0, 1 ou 2 « 1 » au total). Trois cas exhaustifs :
        <ul>
          <li><em>Cas (i) — Une colonne de ${I('B')} ne contient que des 0 :</em> une matrice ayant une colonne nulle a un déterminant nul : ${I('\\det(B) = 0 \\in \\{-1,0,+1\\}')}.</li>
          <li><em>Cas (ii) — Une colonne ${I('j')} de ${I('B')} contient exactement un seul 1 (en ligne ${I('r')}) :</em> par la formule de
            <strong>développement par cofacteurs (Laplace)</strong> le long de la colonne ${I('j')}, il ne reste qu’un seul terme :
            ${I('\\det(B) = (-1)^{r+j} \\cdot 1 \\cdot \\det(B\') = \\pm \\det(B\')')}, où ${I('B\'')} est la sous-matrice ${I('(k-1) \\times (k-1)')}
            obtenue en supprimant la ligne ${I('r')} et la colonne ${I('j')}. Par hypothèse de récurrence, ${I('\\det(B\') \\in \\{-1,0,+1\\}')}, donc ${I('\\det(B) \\in \\{-1,0,+1\\}')} !</li>
          <li><em>Cas (iii) — Chaque colonne de ${I('B')} contient exactement deux 1 :</em> alors chaque colonne de ${I('B')} a obligatoirement
            <em>exactement un 1</em> dans le bloc haut ${I('R_A \\cap B')} et <em>exactement un 1</em> dans le bloc bas ${I('R_I \\cap B')} !
            Faisons la somme des lignes du bloc haut moins la somme des lignes du bloc bas : dans chaque colonne, on calcule ${I('1 - 1 = 0')} !
            Autrement dit :
            ${D(`\\sum_{r \\in R_A \\cap B} B_r \\;-\\; \\sum_{r \\in R_I \\cap B} B_r \\;=\\; \\mathbf{0}^\\top.`)}
            Les lignes de ${I('B')} sont donc <strong>linéairement dépendantes</strong> (combinaison linéaire non triviale nulle), ce qui implique
            immédiatement ${I('\\det(B) = 0 \\in \\{-1, 0, +1\\}')} ! ${I('\\blacksquare')}
          </li>
        </ul>
      </li>
    </ol>
    <p style="margin-bottom:0;">
      <strong>Corollaire (Théorème de Hoffman–Kruskal via la Règle de Cramer) :</strong> En ajoutant les variables d’écart ${I('s \\ge 0')}, le système
      devient ${I('[M \\; I]\\tilde{x} = \\mathbf{1}')} (qui reste TU !). À tout sommet (solution de base) du polyèdre LP, les variables de base vérifient
      ${I('B x_B = b')} où ${I('B')} est une sous-matrice carrée inversible (${I('\\det(B) \\ne 0')}). Puisque ${I('[M \\; I]')} est TU (une colonne unitaire se développe par Laplace en un seul cofacteur), ${I('\\det(B) = \\pm 1')} ! Les bornes ${I('x \\le 1')} sont redondantes (déjà impliquées par ${I('\\sum_i x_{a,i} \\le 1')} et ${I('x \\ge 0')}).
      Par la formule exacte de l’inverse via la matrice des cofacteurs (comatrice ${I('\\operatorname{adj}(B)')}, qui n’est faite que de déterminants de sous-matrices entières, donc entière) :
      ${D(`B^{-1} \\;=\\; \\frac{1}{\\det(B)}\\, \\operatorname{adj}(B) \\;=\\; \\pm \\operatorname{adj}(B) \\;\\in\\; \\mathbb{Z}^{m \\times m} \\quad\\Longrightarrow\\quad x_B = B^{-1} b \\;\\in\\; \\mathbb{Z}^m.`)}
      Chaque sommet du polyèdre LP est donc <strong>garanti 100% entier</strong> (${I('\\{0,1\\}')}) pour tout second membre entier ${I('b')} ! ${I('\\blacksquare')}
    </p>
  </div>

  <div class="box box-slate">
    <div class="box-title">À retenir</div>
    <ul style="margin-bottom:0;">
      <li>TU = tous les mineurs dans ${I('\\{-1, 0, 1\\}')} ; avec un second membre ${I('b')} entier, tous les sommets du LP sont entiers (Cramer).</li>
      <li>La matrice d’une affectation bipartie est TU : chaque colonne a un 1 côté agents et un 1 côté incidents, et « lignes agents − lignes incidents = 0 ».</li>
      <li>Conséquence pratique : on résout l’affectation en <strong>LP continu</strong>, sans Branch-and-Bound, et on obtient quand même des ${I('x_{a,i} \\in \\{0,1\\}')}.</li>
    </ul>
  </div>

  <h2><span class="num-tag">4.</span> L’Algorithme Hongrois Primal–Dual (Kuhn–Munkres, ${I('O(n^3)')}) Résolu Pas à Pas</h2>
  <p>
    Pour résoudre l’affectation encore plus vite qu’un solveur LP (en quelques millisecondes), l’<strong>Algorithme Hongrois</strong>
    exploite directement la Dualité LP (Guide 00, Section 3). Pour un problème de minimisation de coût ${I('\\min \\sum_{a,i} c_{ai} x_{ai}')}
    s.c. ${I('\\sum_i x_{ai} = 1')}, ${I('\\sum_a x_{ai} = 1')}, ${I('x_{ai} \\ge 0')}, associons un potentiel ${I('u_a \\in \\mathbb{R}')} à chaque
    agent et un potentiel ${I('v_i \\in \\mathbb{R}')} à chaque incident. Le <strong>Dual LP exact</strong> est :
  </p>
  ${D(`(\\text{Dual LP}) \\qquad \\max_{u, v \\in \\mathbb{R}^n} \\; \\sum_{a=1}^n u_a + \\sum_{i=1}^n v_i \\qquad \\text{s.c.} \\quad u_a + v_i \\le c_{ai} \\quad (\\forall a, i).`)}
  <p>
    Définissons le <strong>coût réduit</strong> ${I('\\bar{c}_{ai} = c_{ai} - u_a - v_i \\ge 0')} (dual réalisable). Par le théorème des
    <strong>écarts complémentaires</strong> (Guide 00, Théorème 3), un couplage complet ${I('M')} de taille ${I('n')} et des potentiels
    ${I('(u,v)')} sont mutuellement optimaux <em>si et seulement si</em> chaque arête sélectionnée ${I('(a,i) \\in M')} possède un coût réduit
    nul (${I('\\bar{c}_{ai} = 0')}, c.-à-d. appartient au <strong>sous-graphe tendu</strong> ${I('E_{u,v} = \\{(a,i) : u_a + v_i = c_{ai}\\}')}).
  </p>

  <div class="box box-sky">
    <div class="box-title">Intuition : les potentiels sont des « prix », et ils donnent une borne inférieure</div>
    <p style="margin-bottom:0;">
      Pensez à ${I('u_a')} comme à une prime versée à l’agent ${I('a')} et à ${I('v_i')} comme à une prime versée pour l’incident ${I('i')}, avec la règle
      ${I('u_a + v_i \\le c_{ai}')} (on ne verse jamais plus que le coût). Pour <em>toute</em> affectation complète ${I('x')}, chaque agent et chaque incident
      apparaissent exactement une fois, donc
      ${D(`\\sum_{a,i} c_{ai}\\,x_{ai} \\;=\\; \\sum_{a,i} \\big(u_a + v_i + \\bar{c}_{ai}\\big)\\,x_{ai} \\;=\\; \\sum_a u_a + \\sum_i v_i + \\sum_{a,i} \\bar{c}_{ai}\\,x_{ai} \\;\\ge\\; \\sum_a u_a + \\sum_i v_i .`)}
      C’est la <strong>dualité faible</strong> : la somme des potentiels est une borne inférieure du coût. Elle est atteinte exactement quand l’affectation
      n’utilise que des cases de coût réduit nul (${I('\\bar{c}_{ai} = 0')}). L’algorithme fait donc monter la borne (étape 5) jusqu’à ce que les zéros
      suffisent à former une affectation complète.
    </p>
  </div>

  <div class="algo">
    <div class="algo-hdr">ALGORITHME — MÉTHODE HONGROISE PRIMAL–DUALE EXACTE</div>
    1. <strong>Initialisation duale réalisable :</strong> u_a = min_i c_{ai} (minimum de chaque ligne), puis v_i = min_a (c_{ai} − u_a) (minimum de chaque colonne après soustraction des lignes). Par construction, c̄_{ai} = c_{ai} − u_a − v_i ≥ 0 partout.<br/>
    2. <strong>Couplage maximum dans les zéros :</strong> Trouver un couplage de cardinalité maximale M dans le graphe tendu E_{u,v} = {(a,i) : c̄_{ai} = 0}.<br/>
    3. <strong>Test d’arrêt (Dualité Forte) :</strong> SI |M| = n, RETOURNER M ! Car ∑_{(a,i)∈M} c_{ai} = ∑ u_a + ∑ v_i (optimum global certifié !).<br/>
    4. <strong>Mise à jour duale (arbre alternant) :</strong> SINON (|M| &lt; n), construisons l’arbre alternant depuis les agents non couplés : soit S ⊆ A l’ensemble des agents atteignables et T ⊆ I les incidents atteignables. On a toujours |S| &gt; |T| (car S contient les agents libres plus exactement un agent par incident de T !). Aucun zéro ne relie S à I ∖ T, donc :<br/>
       &nbsp;&nbsp;&nbsp;&nbsp;Δ = min_{a ∈ S, i ∉ T} c̄_{ai} &gt; 0.<br/>
    5. <strong>Actualiser les potentiels :</strong> u_a ← u_a + Δ (∀ a ∈ S) et v_i ← v_i − Δ (∀ i ∈ T).<br/>
       &nbsp;&nbsp;&nbsp;&nbsp;• Sur S × (I ∖ T) : c̄_{ai} diminue de Δ (reste ≥ 0 et crée au moins un NOUVEAU zéro !).<br/>
       &nbsp;&nbsp;&nbsp;&nbsp;• Sur (A ∖ S) × T : c̄_{ai} augmente de Δ (reste ≥ 0). Sur S × T et (A ∖ S) × (I ∖ T) : inchangé !<br/>
       &nbsp;&nbsp;&nbsp;&nbsp;• L’objectif dual augmente strictement de (|S| − |T|)·Δ &gt; 0 ! Retourner à l’Étape 2.
  </div>

  <p>
    <em>Complexité :</em> telle qu’écrite (recalcul du couplage à chaque tour), la méthode coûte ${I('O(n^4)')} ; la version ${I('O(n^3)')} de Kuhn–Munkres/Edmonds–Karp
    conserve le couplage et met à jour incrémentalement les minima ${I('\\min_{a \\in S} \\bar{c}_{ai}')} de chaque colonne, ce qui rend chaque pas ${I('\\Delta')} calculable en ${I('O(n)')}.
  </p>

  <div class="box-flow box-amber">
    <div class="box-title">Résolution Complète à la Main sur une Matrice 3×3 (Zéro Étape Sautée !)</div>
    <p>Soit la matrice des temps de trajet (en min) ${I('C = \\begin{pmatrix} 8 & 4 & 7 \\\\ 5 & 2 & 3 \\\\ 9 & 4 & 8 \\end{pmatrix}')} (3 agents en lignes, 3 incidents en colonnes) :</p>
    <ol style="margin-bottom:0;">
      <li><strong>Étape 1 (Potentiels initiaux) :</strong>
        Minima des lignes : ${I('u = (4,\\; 2,\\; 4)')}. Soustraction des lignes :
        ${I('C - u = \\begin{pmatrix} 4 & 0 & 3 \\\\ 3 & 0 & 1 \\\\ 5 & 0 & 4 \\end{pmatrix}')}.
        Minima des colonnes : ${I('v = (3,\\; 0,\\; 1)')}. Matrice réduite :
        ${I('\\bar{C} = \\begin{pmatrix} 1 & 0 & 2 \\\\ 0 & 0 & 0 \\\\ 2 & 0 & 3 \\end{pmatrix}')}.
        Valeur duale actuelle : ${I('\\sum u_a + \\sum v_i = (4+2+4) + (3+0+1) = \\mathbf{14}')}.</li>
      <li><strong>Étape 2 (Couplage max dans les zéros de ${I('\\bar{C}')}) :</strong>
        La ligne 1 n’a qu’un zéro en col. 2 ; la ligne 3 n’a aussi qu’un zéro en col. 2 ! Elles se disputent la même colonne.
        Couplage maximal de taille 2 seulement : ${I('M = \\{(1,2),\\; (2,1)\\}')} (la ligne 3 reste libre).</li>
      <li><strong>Étape 4 (Arbre alternant et pas dual ${I('\\Delta')}) :</strong>
        On part de la ligne libre ${I('3')} (${I('S = \\{3\\}')}). De la ligne 3, un zéro mène à la colonne ${I('2')} (${I('T = \\{2\\}')}).
        La colonne 2 est couplée à la ligne ${I('1')}, qui rejoint donc ${I('S = \\{1, 3\\}')} !
        Vérifions : ${I('|S| - |T| = 2 - 1 = 1 > 0')}. Calculons le minimum hors de ${I('T')}, c.-à-d. sur ${I('a \\in \\{1,3\\},\\; i \\in \\{1,3\\}')} :
        ${D(`\\Delta \\;=\\; \\min\\big(\\bar{c}_{11},\\; \\bar{c}_{13},\\; \\bar{c}_{31},\\; \\bar{c}_{33}\\big) \\;=\\; \\min(1,\\; 2,\\; 2,\\; 3) \\;=\\; \\mathbf{1}.`)}
      </li>
      <li><strong>Étape 5 (Mise à jour des potentiels) :</strong>
        On ajoute ${I('\\Delta = 1')} à ${I('u_1, u_3')} et on retranche ${I('1')} à ${I('v_2')} :
        ${I('u \\leftarrow (5,\\; 2,\\; 5)')}, ${I('v \\leftarrow (3,\\; -1,\\; 1)')}.
        Nouvelle matrice réduite : ${I('\\bar{C} = \\begin{pmatrix} 0 & 0 & 1 \\\\ 0 & 1 & 0 \\\\ 1 & 0 & 2 \\end{pmatrix}')}.
        Remarquez que le nouveau zéro ${I('(1,1)')} vient d’apparaître, et l’objectif dual est passé à ${I('(5+2+5)+(3-1+1) = \\mathbf{15}')} (${I('14 + 1\\cdot 1')}).</li>
      <li><strong>Étape 2 &amp; 3 (Couplage complet de taille 3 → Optimum certifié !) :</strong>
        On choisit les zéros <strong>(1→1)</strong> (coût 8), <strong>(2→3)</strong> (coût 3) et <strong>(3→2)</strong> (coût 4).
        Coût primal total = ${I('8 + 3 + 4 = \\mathbf{15}')} = Valeur duale <strong>15</strong> → <strong>Optimum Global Certifié par Dualité Forte !</strong></li>
    </ol>
  </div>

  <div class="box box-slate">
    <div class="box-title">À retenir</div>
    <ul style="margin-bottom:0;">
      <li>Toute affectation complète coûte au moins ${I('\\sum u_a + \\sum v_i')} ; si elle n’utilise que des zéros de ${I('\\bar{C}')}, elle est optimale.</li>
      <li>Quand les zéros ne suffisent pas, l’arbre alternant fournit ${I('S, T')} avec ${I('|S| = |T| + 1')} ; le pas ${I('\\Delta')} crée un nouveau zéro et augmente la borne de ${I('\\Delta')}.</li>
      <li>Sur l’exemple : borne 14, puis 15 = coût du couplage {(1,1), (2,3), (3,2)} = 8 + 3 + 4 : optimum certifié.</li>
    </ul>
  </div>

  <h2><span class="num-tag">5.</span> Pourquoi la Localisation Préventive (MCLP) Brise la Totale Unimodularité</h2>
  <p>
    Avant qu’un incident ne survienne, où positionner ${I('P_{\\text{units}}')} agents de réserve pour couvrir la plus grande part du risque réseau
    ${I('r_i')} ? C’est le <strong>Problème de Localisation à Couverture Maximale (MCLP)</strong> :
  </p>
  ${D(`\\max_{y, z \\in \\{0, 1\\}} \\; \\sum_{i \\in V} r_i\\, y_i \\qquad \\text{s.c.} \\quad y_i \\le \\sum_{j \\in N(i)} z_j \\;\\; (\\forall i \\in V), \\qquad \\sum_{j \\in V} z_j \\le P_{\\text{units}},`)}
  <p>
    où ${I('z_j = 1')} si un agent est pré-positionné à la station ${I('j')}, et ${I('y_i = 1')} si la station ${I('i')} est couverte sous délai SLA.
    Ce problème ressemble à l’affectation, mais il est <strong>NP-difficile</strong> (il contient le problème de couverture maximale <em>Max-Coverage</em>) et, symptôme de cette difficulté, sa matrice n’est <em>plus</em> Totalement Unimodulaire. (Attention : « non TU » ne prouve pas à lui seul la NP-difficulté ; il dit seulement que la relaxation LP peut avoir des sommets fractionnaires, ce que l’exemple ci-dessous exhibe explicitement.)
  </p>

  <div class="box box-rose">
    <div class="box-title">Contre-exemple Explicite à Seconds Membres Entiers prouvant que le MCLP n’est PAS TU</div>
    <p style="margin-bottom:4px;">
      Considérons un triangle de 3 stations où chaque station de veille couvre elle-même et sa voisine dans le sens horaire
      (${I('N(1)=\\{1,3\\},\\; N(2)=\\{1,2\\},\\; N(3)=\\{2,3\\}')}). Sa matrice de voisinage est un cycle impair d’ordre 3 :
      ${D(`A = \\begin{pmatrix} 1 & 0 & 1 \\\\ 1 & 1 & 0 \\\\ 0 & 1 & 1 \\end{pmatrix} \\quad\\Longrightarrow\\quad \\det(A) = 1(1\\cdot 1 - 0\\cdot 1) - 0 + 1(1\\cdot 1 - 1\\cdot 0) = 1 + 1 = \\mathbf{2 \\notin \\{-1, 0, +1\\}}!`)}
    </p>
    <p style="margin-bottom:0;">
      <strong>Conséquences directes avec seconds membres 100% ENTIERS :</strong>
      (1) Si l’on cherche le nombre minimal d’agents pour tout couvrir (${I('\\min \\sum z_j \\text{ s.c. } Az \\ge \\mathbf{1}')}), l’unique <em>optimum</em> LP
      est un sommet fractionnaire : ${I('z^* = A^{-1}\\mathbf{1} = (0.5,\\; 0.5,\\; 0.5)')} (valeur LP = <strong>1,5</strong>) contre <strong>2</strong> en entier !
      (2) Pour le MCLP sur deux tels triangles disjoints (6 stations, ${I('r_i = 1')}) avec un budget <em>entier</em> ${I('P_{\\text{units}} = 3')},
      la relaxation LP pose ${I('z_j = 0.5')} partout (${I('\\sum z_j = 3')}) et couvre les <strong>6 stations</strong> (${I('y = \\mathbf{1}')}),
      tandis que toute solution entière ${I('z \\in \\{0,1\\}^6')} avec ${I('\\sum z_j \\le 3')} place au plus 1 agent dans l’un des deux triangles
      et couvre au maximum ${I('3 + 2 = \\mathbf{5}')} stations (saut d’intégralité strict ${I('6 > 5')} !).
      C’est pourquoi le MCLP requiert un vrai solveur <strong>MIP Branch-and-Bound</strong>. ${I('\\blacksquare')}
    </p>
  </div>

  <p>
    <strong>Intuition :</strong> la relaxation LP a le droit de placer « un demi-agent » sur chaque station. Dans un triangle, chaque station est
    couverte par deux positions, donc ${I('\\tfrac12 + \\tfrac12 = 1')} : trois demi-agents (1,5 agent) couvrent tout le triangle, alors qu’en entier il en faut 2.
    Ce « demi-agent » n’existe pas sur le terrain : la valeur LP surestime ce qu’on peut réellement couvrir.
  </p>
  <div class="box box-slate">
    <div class="box-title">À retenir</div>
    <ul style="margin-bottom:0;">
      <li>Une seule sous-matrice de déterminant 2 suffit à prouver que la matrice du MCLP n’est <strong>pas</strong> TU.</li>
      <li>« Non TU » n’implique pas à lui seul un optimum fractionnaire, ni la NP-difficulté : il faut un exemple explicite (ici 6 stations couvertes en LP contre 5 en entier).</li>
      <li>Le MCLP exige donc un vrai solveur MIP, contrairement à l’affectation.</li>
    </ul>
  </div>

  <h2><span class="num-tag">6.</span> Comparaison Crise à 5 Incidents et Code Pyomo + Gurobi</h2>
  <table>
    <thead>
      <tr><th>Station d’incident</th><th>Compétence &amp; Gravité</th><th>Dispatch Glouton FIFO (65% couv. pondérée, 0% comp.)</th><th>Dispatch Optimal MIP (100% couv., 100% comp.)</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>S6 · Stade Nord</strong></td><td>Sécurité (Grav. 10)</td><td style="color:#be123c;">Unité Delta (Tech, 3m) — Inadaptée</td><td style="color:#047857;font-weight:700;">Unité Bravo (Sécurité, 10m) — Exact ✓</td></tr>
      <tr><td><strong>S5 · Dépôt Est</strong></td><td>Technique (Grav. 9)</td><td style="color:#be123c;">Unité Charlie (Info, 4m) — Inadaptée</td><td style="color:#047857;font-weight:700;">Unité Alpha (Tech, 8m) — Exact ✓</td></tr>
      <tr><td><strong>S12 · Aéroport Rail</strong></td><td>Info Voy. (Grav. 7)</td><td style="color:#be123c;">Unité Echo (Sécurité, 5m) — Inadaptée</td><td style="color:#047857;font-weight:700;">Unité Charlie (Info, 4m) — Exact ✓</td></tr>
      <tr><td><strong>S10 · Technopôle</strong></td><td>Technique (Grav. 8)</td><td style="color:#be123c;">Unité Bravo (Sécurité, 4m) — Inadaptée</td><td style="color:#047857;font-weight:700;">Unité Delta (Tech, 4m) — Exact ✓</td></tr>
      <tr><td><strong>S9 · Port Sud</strong></td><td>Sécurité (Grav. 8)</td><td style="color:#be123c;">Unité Alpha (Tech, 7m) — Inadaptée</td><td style="color:#047857;font-weight:700;">Unité Echo (Sécurité, 4m) — Exact ✓</td></tr>
    </tbody>
  </table>
  <p>
    <em>Couverture pondérée</em> ${I('= \\sum_{i \\text{ servi}} w_i\\,\\kappa_i \\,/\\, \\sum_i w_i')} avec ${I('\\kappa_i = 1')} si la compétence est adaptée et
    ${I('\\kappa_i = 0.65')} sinon : FIFO sert bien les 5 incidents sous SLA, mais tous avec une compétence inadaptée, d’où ${I('65\\%')}.
  </p>

  <p>
    <strong>Pourquoi le MIP accepte un trajet plus long :</strong> l’écart d’utilité entre bonne et mauvaise compétence vaut ${I('28 - (-10) = 38')} points,
    soit l’équivalent de ${I('38 / 2.2 \\approx 17')} minutes de trajet. Sur S6, Bravo (Sécurité, 10 min) bat donc Delta (Tech, 3 min) :
    ${I('12\\cdot 10 + 28 - 2.2\\cdot 10 = 126')} contre ${I('12 \\cdot 10 - 10 - 2.2 \\cdot 3 = 103.4')}. La règle FIFO, qui ne regarde que la distance, ne voit pas ce compromis.
  </p>
  <div class="box box-slate">
    <div class="box-title">À retenir</div>
    <ul style="margin-bottom:0;">
      <li>Le glouton FIFO optimise chaque incident isolément ; le MIP optimise <em>l’ensemble</em> des affectations en une fois.</li>
      <li>Les poids de l’utilité (12 par point de gravité, +28 / −10 pour la compétence, −2,2 par minute) fixent explicitement le compromis vitesse / compétence.</li>
    </ul>
  </div>

  <div class="algo">
    <div class="algo-hdr">PYTHON · AFFECTATION D’AGENTS SUR INCIDENTS (PYOMO + GUROBI)</div>
<pre class="code-pre">import pyomo.environ as pyo

m = pyo.ConcreteModel("Dispatch_Agents_Incident_DS5")
# Filtrage préalable des arcs admissibles respectant le SLA T_max (temps issus de Floyd-Warshall)
E_F = [(a, i) for a in Agents for i in Incidents if dist[base[a], i] <= T_max]
m.x = pyo.Var(E_F, domain=pyo.Binary)                     # (même en continu [0,1], solution entière par TU !)

# Contraintes biparties : au plus 1 incident par agent et au plus 1 agent par incident
m.ag  = pyo.Constraint(Agents, rule=lambda m, a: sum(m.x[a, i] for (aa, i) in E_F if aa == a) <= 1)
m.inc = pyo.Constraint(Incidents, rule=lambda m, i: sum(m.x[a, i] for (a, ii) in E_F if ii == i) <= 1)

# Utilité : priorité gravité + bonus compétence adaptée - pénalité temps de trajet
m.obj = pyo.Objective(
    expr=sum((12 * grav[i] + (28 if comp[a] == req[i] else -10) - 2.2 * dist[base[a], i]) * m.x[a, i]
             for (a, i) in E_F), sense=pyo.maximize)
pyo.SolverFactory("gurobi_direct").solve(m)</pre>
  </div>
  `,
  '04 · DS #5 — Dispatch d’Agents & TU (Monographie Complète FR)'
);
