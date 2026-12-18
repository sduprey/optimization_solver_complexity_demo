import { I, D, wrapDoc } from './shared.mjs';

// Tagged helpers: im`...` / dm`...` take raw LaTeX (single backslashes).
const im = (s, ...v) => I(String.raw(s, ...v));
const dm = (s, ...v) => D(String.raw(s, ...v));

export const pdf01 = wrapDoc(
  '01 · Roulement des Conducteurs Tramway — Cours Complet ILP, Génération de Colonnes & CP-SAT',
  '#38bdf8',
  'CHANTIER DS #1 · PLANIFICATION DES ÉQUIPAGES ET GRILLES DE ROULEMENT',
  'Traitement mathématique intégral et progressif du problème de roulement tramway : dictionnaire des notations, modèle ILP compact et renforcement par cliques, tables de vérité des contraintes binaires (repos 11h, série max 5 jours, repos hebdomadaire 35h), preuve de linéarisation Min-Max, décomposition de Dantzig–Wolfe, preuve du critère d’arrêt en Génération de Colonnes, exemple chiffré d’itération, programmation dynamique RCSPP, branchement de Ryan–Foster et automate CP-SAT.',
  [
    'ILP Compact & Cliques',
    'Tables de Vérité Binaires',
    'Équité Min-Max',
    'Dantzig–Wolfe & Dualité',
    'Bellman RCSPP',
    'Ryan–Foster & CP-SAT',
  ],
  `
  <h2><span class="num-tag">1.</span> Problème Métier et Dictionnaire Complet des Notations</h2>
  <p>
    Sur une ligne de tramway exploitée de 05h00 à 04h00 le lendemain, le service est découpé en trois vacations de 8 heures plus le repos.
    L’objectif du chantier <strong>DS #1</strong> est de construire automatiquement les grilles de roulement (<em>rosters</em>) de
    ${I('|D|')} conducteurs sur un horizon de ${I('|T|')} jours (par exemple 14 ou 28 jours), en minimisant les coûts salariaux et
    les inégalités de charge, tout en garantissant 100% de couverture du plan de transport et le respect strict du Code du Travail
    et de la convention collective.
  </p>

  <table class="flow-table">
    <thead>
      <tr><th>Symbole</th><th>Type / Domaine</th><th>Signification concrète et valeurs dans la démo</th></tr>
    </thead>
    <tbody>
      <tr><td class="nowrap">${I('D, \\; i \\in D')}</td><td>Ensemble fini</td><td>Ensemble des conducteurs disponibles (ex. : ${I('|D| = 12')} conducteurs, numérotés ${I('i = 1, \\dots, 12')}).</td></tr>
      <tr><td class="nowrap">${I('T, \\; t \\in T')}</td><td>${I('\\{1, 2, \\dots, H\\}')}</td><td>Jours de l’horizon de planification (ex. : ${I('H = 14')} jours, soit 2 semaines complètes).</td></tr>
      <tr><td class="nowrap">${I('S = \\{\\text{M}, \\text{J}, \\text{N}, \\text{R}\\}')}</td><td>Ensemble de 4 postes</td><td><strong>M</strong> = Matin (05h–13h, 8h), <strong>J</strong> = Journée (12h–20h, 8h), <strong>N</strong> = Nuit (20h–04h, 8h), <strong>R</strong> = Repos (0h).</td></tr>
      <tr><td class="nowrap">${I('x_{i,t,s} \\in \\{0, 1\\}')}</td><td>Variable binaire</td><td>Vaut ${I('1')} si le conducteur ${I('i')} effectue le poste ${I('s')} le jour ${I('t')}, et ${I('0')} sinon. (Total : ${I('12 \\times 14 \\times 4 = 672')} variables).</td></tr>
      <tr><td class="nowrap">${I('w_{i,t} \\in \\{0, 1\\}')}</td><td>Variable dérivée</td><td>Indicatrice de jour travaillé : ${I('w_{i,t} = x_{i,t,\\text{M}} + x_{i,t,\\text{J}} + x_{i,t,\\text{N}} = 1 - x_{i,t,\\text{R}}')}.</td></tr>
      <tr><td class="nowrap">${I('R_{t,s} \\in \\mathbb{Z}_+')}</td><td>Paramètre (demande)</td><td>Nombre minimum de conducteurs requis sur le poste ${I('s \\in \\{\\text{M}, \\text{J}, \\text{N}\\}')} le jour ${I('t')} (incluant la réserve issue de DS #6).</td></tr>
      <tr><td class="nowrap">${I('c_{i,t,s} \\in \\mathbb{R}_+')}</td><td>Paramètre (€)</td><td>Coût salarial du conducteur ${I('i')} sur le poste ${I('s')} le jour ${I('t')} (incluant primes de nuit, week-end et préférences).</td></tr>
      <tr><td class="nowrap">${I('W_i \\in \\mathbb{R}_+')}</td><td>Variable auxiliaire (h)</td><td>Total d’heures travaillées par le conducteur ${I('i')} sur l’horizon : ${I('W_i = \\sum_{t \\in T} 8\\, w_{i,t}')}.</td></tr>
      <tr><td class="nowrap">${I('W_{\\max}, W_{\\min}')}</td><td>Variables réelles (h)</td><td>Charge horaire maximale et minimale parmi tous les conducteurs, servant à minimiser l’écart d’équité ${I('W_{\\max} - W_{\\min}')}.</td></tr>
      <tr><td class="nowrap">${I('\\lambda_{\\text{eq}} > 0')}</td><td>Paramètre (€ / h)</td><td>Poids d’équité dans l’objectif : pénalité financière par heure d’écart entre le conducteur le plus chargé (${I('W_{\\max}')}) et le moins chargé (${I('W_{\\min}')}) (ex. : ${I('\\lambda_{\\text{eq}} = 60\\,\\text{EUR/h}')}).</td></tr>
      <tr><td class="nowrap">${I('u_{i,t} \\in [0, 1]')}</td><td>Variable auxiliaire</td><td><strong>Indicatrice de bloc de 2 jours de repos consécutifs</strong> : vaut ${I('1')} si le conducteur ${I('i')} est en repos le jour ${I('t')} <strong>ET</strong> le jour ${I('t+1')} (${I('x_{i,t,\\text{R}} = 1')} et ${I('x_{i,t+1,\\text{R}} = 1')}), et ${I('0')} sinon (garantit le repos légal de ${I('\\ge 35\\text{h}')} ; définie pour ${I('t \\in \\{1,\\dots,H-1\\}')} et linéarisée en Section 2.2).</td></tr>
      <tr><td class="nowrap">${I('k,\\; \\text{Sem}_k')}</td><td>Semaine ${I('k')} &amp; ses jours</td><td>Indice de semaine civile ${I('k \\in \\{1,\\dots,K_{\\text{sem}}\\}')} (ex. ${I('K_{\\text{sem}} = 2')} sur 14 jours) ; ${I('\\text{Sem}_k \\subset \\{1,\\dots,H-1\\}')} désigne l’ensemble des jours de départ ${I('t')} d’une paire ${I('(t, t+1)')} incluse dans la semaine ${I('k')} (ex. ${I('\\text{Sem}_1 = \\{1,2,3,4,5,6\\}')} et ${I('\\text{Sem}_2 = \\{8,9,10,11,12,13\\}')}).</td></tr>
      <tr><td class="nowrap">${I('\\tau \\in \\{0,\\dots,5\\}')}</td><td>Indice de décalage (j)</td><td>Indice muet de sommation parcourant les 6 jours consécutifs ${I('t, t+1, \\dots, t+5')} d’une fenêtre glissante dans la contrainte (5).</td></tr>
    </tbody>
  </table>

  <div class="box box-amber">
    <div class="box-title">Instance fil rouge (notebook 01, Section 2)</div>
    <p style="margin-bottom:0;">
      ${I('|D| = 12')} conducteurs, ${I('H = 14')} jours. Demande en semaine : ${I('R_{t,\\text{M}} = R_{t,\\text{J}} = 3')}, ${I('R_{t,\\text{N}} = 2')} ; le week-end : ${I('2, 2, 1')}.
      Soit ${I('10 \\times 8 + 4 \\times 5 = 100')} postes de 8 h à couvrir. Coûts : ${I('180')} € (M), ${I('195')} € (J), ${I('250')} € (N), ${I('+45')} € le week-end,
      plus une préférence individuelle de 0 à 11 €. Avec ${I('\\lambda_{\\text{eq}} = 60')} €/h, l’optimum coûte ${I('21\\,367')} € de salaires et donne
      ${I('W_{\\max} - W_{\\min} = 72 - 64 = 8')} h (voir 2.3 : on ne peut pas faire mieux sans payer des postes inutiles).
    </p>
  </div>

  <h2><span class="num-tag">2.</span> Modèle Direct (ILP Compact) : Construction Rigoureuse de Chaque Contrainte</h2>
  <p>
    La première approche consiste à écrire directement le problème sous forme d’un <strong>Programme Linéaire en Nombres Entiers (ILP)</strong>
    portant sur les variables binaires ${I('x_{i,t,s}')}. <em>Lecture ligne par ligne :</em> (1) chaque conducteur a exactement un poste par jour (le repos R compte comme un poste) ;
    (2) chaque poste travaillé est couvert ; (3)–(4) repos de 11 h entre deux jours ; (5) pas plus de 5 jours de travail d’affilée ;
    (6) un bloc de 2 jours de repos par semaine ; (7) ${I('W_{\\max}')} et ${I('W_{\\min}')} encadrent la charge de chaque conducteur.
  </p>
  ${D(`\\begin{aligned}
    \\min_{x, u, W} \\quad & \\sum_{i \\in D} \\sum_{t \\in T} \\sum_{s \\in S} c_{i,t,s}\\, x_{i,t,s} \\;+\\; \\lambda_{\\text{eq}}\\, (W_{\\max} - W_{\\min}) \\\\[4pt]
    \\text{s.c.} \\quad
    & (1)\\; \\sum_{s \\in S} x_{i,t,s} = 1 && \\forall i \\in D,\\; t \\in T && \\text{(Unicité / jour)} \\\\
    & (2)\\; \\sum_{i \\in D} x_{i,t,s} \\ge R_{t,s} && \\forall t \\in T,\\; s \\in \\{\\text{M},\\text{J},\\text{N}\\} && \\text{(Couverture)} \\\\
    & (3)\\; x_{i,t,\\text{N}} + x_{i,t+1,\\text{M}} + x_{i,t+1,\\text{J}} \\le 1 && \\forall i \\in D,\\; t \\le H-1 && \\text{(Clique Nuit 11h)} \\\\
    & (4)\\; x_{i,t,\\text{J}} + x_{i,t+1,\\text{M}} \\le 1 && \\forall i \\in D,\\; t \\le H-1 && \\text{(Jour → Matin 11h)} \\\\
    & (5)\\; \\sum_{\\tau = 0}^{5} (1 - x_{i,t+\\tau,\\text{R}}) \\le 5 && \\forall i \\in D,\\; t \\le H-5 && \\text{(Série max 5 j)} \\\\
    & (6)\\; \\sum_{t \\in \\text{Sem}_k} u_{i,t} \\ge 1 && \\forall i \\in D,\\; k \\in \\{1,\\dots,K_{\\text{sem}}\\} && \\text{(Repos 35h/sem.)} \\\\
    & (6b)\\; u_{i,t} \\le x_{i,t,\\text{R}}, \\quad u_{i,t} \\le x_{i,t+1,\\text{R}} && \\forall i \\in D,\\; t \\le H-1 && \\text{(Fortet bornes sup.)} \\\\
    & (6c)\\; u_{i,t} \\ge x_{i,t,\\text{R}} + x_{i,t+1,\\text{R}} - 1 && \\forall i \\in D,\\; t \\le H-1 && \\text{(Fortet borne inf.)} \\\\
    & (7)\\; W_{\\min} \\le \\sum_{t \\in T} 8(1 - x_{i,t,\\text{R}}) \\le W_{\\max} && \\forall i \\in D && \\text{(Équité Min-Max)}
  \\end{aligned}`)}

  <h3>2.1. Pourquoi les transitions (3) et (4) imposent exactement 11 heures de repos — et l’astuce de la Clique</h3>
  <p>
    Calculons les temps de repos réels entre la fin d’un poste au jour ${I('t')} et le début du poste au jour ${I('t+1')} :
  </p>
  <ul>
    <li><strong>Nuit (finit à 04h00 à J+1) → Matin (débute à 05h00 à J+1) :</strong> repos = <strong>1 heure</strong> ${I('< 11\\text{h}')} → <em>Interdit</em>.</li>
    <li><strong>Nuit (finit à 04h00 à J+1) → Journée (débute à 12h00 à J+1) :</strong> repos = <strong>8 heures</strong> ${I('< 11\\text{h}')} → <em>Interdit</em>.</li>
    <li><strong>Journée (finit à 20h00 à J) → Matin (débute à 05h00 à J+1) :</strong> repos = <strong>9 heures</strong> ${I('< 11\\text{h}')} → <em>Interdit</em>.</li>
    <li><strong>Nuit (finit à 04h00 à J+1) → Nuit (débute à 20h00 à J+1) :</strong> repos = <strong>16 heures</strong> ${I('\\ge 11\\text{h}')} → <em>Autorisé</em>.</li>
  </ul>
  <p>
    <em>Méthode de calcul :</em> repos = (début du poste du lendemain ${I('+ 24')}) ${I('-')} (fin du poste du jour), en comptant la fin de Nuit à ${I('28')} h (04h00 du lendemain).
    Toutes les autres transitions sont légales : M→M, J→J et N→N (16 h), M→J (23 h), J→N (24 h), M→N (31 h). Seules N→M, N→J et J→M sont interdites.
  </p>

  <div class="box-flow box-sky">
    <div class="box-title">Démonstration rigoureuse : pourquoi la Coupe de Clique (3) écrase les inégalités naïves par paires</div>
    <p>
      Un modélisateur débutant écrirait séparément les deux interdictions après une Nuit :
      ${I('(3a)\\; x_{i,t,\\text{N}} + x_{i,t+1,\\text{M}} \\le 1')} et ${I('(3b)\\; x_{i,t,\\text{N}} + x_{i,t+1,\\text{J}} \\le 1')}.
      Pour des variables <em>entières</em> ${I('\\in \\{0,1\\}')}, sachant que ${I('x_{i,t+1,\\text{M}} + x_{i,t+1,\\text{J}} \\le 1')} (par la contrainte (1) d’unicité du poste à ${I('t+1')}),
      les deux formulations autorisent exactement les mêmes solutions binaires (si ${I('x_{i,t,\\text{N}} = 1')}, alors ${I('x_{i,t+1,\\text{M}} = x_{i,t+1,\\text{J}} = 0')}).
    </p>
    <p style="margin-bottom:0;">
      <strong>Mais dans la relaxation LP (${I('x \\in [0,1]')}), elles ne sont PAS équivalentes !</strong>
      Considérons le vecteur fractionnaire ${I('(x_{i,t,\\text{N}},\\; x_{i,t+1,\\text{M}},\\; x_{i,t+1,\\text{J}}) = (0.5,\\; 0.5,\\; 0.5)')} :
      il vérifie ${I('(3a)')} (${I('0.5 + 0.5 = 1 \\le 1')}), vérifie ${I('(3b)')} (${I('0.5 + 0.5 = 1 \\le 1')}), et vérifie l’unicité à ${I('t+1')}
      (${I('0.5 + 0.5 = 1 \\le 1')}). En revanche, il <strong>viole la coupe de clique (3)</strong> car
      ${I('0.5 + 0.5 + 0.5 = 1.5 > 1')} !
      Ainsi, la contrainte de clique (3) retranche strictement des sommets fractionnaires du polyèdre LP (${I('\\mathcal{F}_{\\text{LP}}^{\\text{clique}} \\subsetneq \\mathcal{F}_{\\text{LP}}^{\\text{paires}}')})
      tout en gardant exactement les mêmes points entiers : la borne LP est plus serrée et Branch-and-Bound explore beaucoup moins de nœuds. ${I('\\blacksquare')}
      <br/><em>D’où vient la clique ?</em> En additionnant (3a), (3b) et l’unicité : ${I('2\\,(x_{i,t,\\text{N}} + x_{i,t+1,\\text{M}} + x_{i,t+1,\\text{J}}) \\le 3')}, soit une somme ${I('\\le 1.5')}.
      Pour des variables entières la somme est entière, donc ${I('\\le \\lfloor 1.5 \\rfloor = 1')} : c’est une <strong>coupe de Chvátal–Gomory</strong>, que le LP ne « voit » pas seul.
      Le notebook le vérifie : en maximisant la somme des trois variables, la relaxation par paires renvoie ${I('(0.5, 0.5, 0.5)')} (valeur 1,5), la clique renvoie une valeur 1,0 avec un sommet entier.
    </p>
  </div>

  <h3>2.1 bis. Validité, dominance et caractère « facette » de la coupe de clique (preuves)</h3>
  <p>
    <em>Intuition.</em> Dessinons le <strong>graphe de conflits</strong> : un sommet par variable, une arête entre deux variables qui ne peuvent pas valoir 1 ensemble.
    ${im`x_{i,t,\text{N}}`}, ${im`x_{i,t+1,\text{M}}`} et ${im`x_{i,t+1,\text{J}}`} forment un triangle (une <em>clique</em>). Dans une clique, au plus un sommet peut être choisi :
    c’est exactement ce que dit (3), alors que les inégalités par paires ne « voient » que les arêtes une à une.
  </p>
  <div class="fig">
    <svg viewBox="0 0 520 128" xmlns="http://www.w3.org/2000/svg">
      <line x1="120" y1="25" x2="60" y2="100" stroke="#e11d48" stroke-width="2"/>
      <line x1="120" y1="25" x2="180" y2="100" stroke="#e11d48" stroke-width="2"/>
      <line x1="60" y1="100" x2="180" y2="100" stroke="#e11d48" stroke-width="2"/>
      <circle cx="120" cy="25" r="23" fill="#6366f1"/><text x="120" y="29" font-size="10" fill="#fff" text-anchor="middle">N (t)</text>
      <circle cx="60" cy="100" r="23" fill="#0ea5e9"/><text x="60" y="104" font-size="10" fill="#fff" text-anchor="middle">M (t+1)</text>
      <circle cx="180" cy="100" r="23" fill="#f59e0b"/><text x="180" y="104" font-size="10" fill="#fff" text-anchor="middle">J (t+1)</text>
      <text x="45" y="60" font-size="10" fill="#be123c">1 h</text>
      <text x="160" y="60" font-size="10" fill="#be123c">8 h</text>
      <text x="95" y="124" font-size="10" fill="#be123c">même jour</text>
      <text x="240" y="40" font-size="11" fill="#0f172a">Paires : x_N + x_M ≤ 1, x_N + x_J ≤ 1, x_M + x_J ≤ 1</text>
      <text x="240" y="60" font-size="11" fill="#0f172a">→ autorisent (½, ½, ½), somme 1,5</text>
      <text x="240" y="85" font-size="11" fill="#047857">Clique : x_N + x_M + x_J ≤ 1</text>
      <text x="240" y="105" font-size="11" fill="#047857">→ sommets 0, e_N, e_M, e_J tous entiers</text>
    </svg>
    <div class="fig-cap">Le triangle de conflits d’un conducteur entre le jour ${im`t`} et le jour ${im`t+1`} (repos réel indiqué sur les arêtes).</div>
  </div>
  <div class="box-flow box-sky">
    <div class="box-title">Proposition 1 (validité, dominance, description exacte)</div>
    <p>Notons ${im`P_{\text{paires}} = \{x \in [0,1]^3 : x_N + x_M \le 1,\ x_N + x_J \le 1,\ x_M + x_J \le 1\}`} et ${im`P_{\text{clique}} = \{x \ge 0 : x_N + x_M + x_J \le 1\}`}.</p>
    <ol>
      <li><strong>Mêmes points entiers.</strong> Un point de ${im`\{0,1\}^3`} vérifie les trois paires ${im`\iff`} il a au plus un 1 ${im`\iff`} il vérifie la clique.</li>
      <li><strong>${im`P_{\text{clique}} \subseteq P_{\text{paires}}`}.</strong> Si ${im`x \ge 0`} et ${im`x_N + x_M + x_J \le 1`}, alors ${im`x_N + x_M \le x_N + x_M + x_J \le 1`} (car ${im`x_J \ge 0`}),
        idem pour les deux autres paires, et chaque ${im`x_k \le 1`}.</li>
      <li><strong>Inclusion stricte.</strong> ${im`(\tfrac12, \tfrac12, \tfrac12) \in P_{\text{paires}} \setminus P_{\text{clique}}`}.</li>
      <li><strong>${im`P_{\text{clique}}`} est exactement l’enveloppe convexe des solutions entières.</strong> Ses sommets (Lemme 1 du Guide 00 : 3 contraintes actives indépendantes parmi les 4)
        sont ${im`0`} (les trois ${im`x_k = 0`}) et ${im`e_N, e_M, e_J`} (la clique et deux ${im`x_k = 0`}) : tous entiers. Un polyèdre borné est l’enveloppe convexe de ses sommets,
        donc ${im`P_{\text{clique}} = \mathrm{conv}\{0, e_N, e_M, e_J\}`}.</li>
      <li><strong>Facette.</strong> La face ${im`\{x \in P_{\text{clique}} : x_N + x_M + x_J = 1\}`} contient les trois points affinement indépendants ${im`e_N, e_M, e_J`} : elle est de dimension 2
        dans un polyèdre de dimension 3. Aucune inégalité valide ne peut la renforcer. ${im`\blacksquare`}</li>
    </ol>
  </div>
  <div class="box-flow box-sky">
    <div class="box-title">Lemme 1 (arrondi de Chvátal–Gomory) — d’où vient la clique</div>
    <p>Soit ${im`Ax \le b`} un système vérifié par tout ${im`x \in \mathbb{Z}_+^n`} admissible et ${im`u \ge 0`}. Alors ${im`\lfloor u^\top A \rfloor x \le \lfloor u^\top b \rfloor`} est valide pour ces points entiers.</p>
    <p style="margin-bottom:0;"><strong>Preuve.</strong> (i) ${im`u \ge 0`} : ${im`u^\top A x \le u^\top b`}. (ii) ${im`x \ge 0`} et ${im`\lfloor (u^\top A)_j \rfloor \le (u^\top A)_j`} : ${im`\lfloor u^\top A \rfloor x \le u^\top A x`}.
      (iii) Le membre de gauche est entier (coefficients et ${im`x`} entiers) et ${im`\le u^\top b`}, donc ${im`\le \lfloor u^\top b \rfloor`}. ${im`\blacksquare`}
      <br/><em>Application :</em> avec ${im`u = (\tfrac12, \tfrac12, \tfrac12)`} sur les trois paires, ${im`u^\top A = (1, 1, 1)`} et ${im`u^\top b = \tfrac32`} : on obtient ${im`x_N + x_M + x_J \le \lfloor 1.5 \rfloor = 1`}.</p>
  </div>
  <p>
    <strong>Pourquoi c’est utile sur le terrain :</strong> le modèle de démonstration contient ${im`12 \times 13 = 156`} cliques (3). Remplacer 2 inégalités par paire par 1 clique réduit le modèle
    <em>et</em> resserre la relaxation : le solveur part d’une meilleure borne et explore moins de nœuds. Gurobi et HiGHS cherchent automatiquement de telles cliques (« clique cuts »),
    mais les écrire soi-même rend le modèle robuste quel que soit le solveur.
  </p>

  <h3>2.2. Preuve des fenêtres glissantes (5) et Table de Vérité du Repos Hebdomadaire 35h (6)</h3>
  <p>
    <strong>Série maximale de 5 jours travaillés :</strong> Posons ${I('w_{i,t} = 1 - x_{i,t,\\text{R}} \\in \\{0,1\\}')}.
    Une suite binaire ${I('(w_{i,1}, \\dots, w_{i,H})')} ne contient aucune séquence de 6 jours travaillés consécutifs <em>si et seulement si</em>
    dans toute fenêtre de 6 jours consécutifs ${I('\\{t, t+1, \\dots, t+5\\}')}, il y a au plus cinq « 1 » (donc au moins un repos) :
    ${I('\\sum_{\\tau=0}^{5} w_{i,t+\\tau} \\le 5')}. En effet, si un conducteur travaille 6 jours d’affilée à partir du jour ${I('t_0')},
    la fenêtre débutant en ${I('t_0')} a une somme égale à ${I('6 > 5')} (condition nécessaire) ; réciproquement, si toutes les fenêtres
    de taille 6 ont une somme ${I('\\le 5')}, aucune séquence de longueur ${I('\\ge 6')} ne peut exister (condition suffisante).
  </p>
  <p>
    <strong>Repos hebdomadaire légal de 35 heures consécutives :</strong> Deux jours de repos consécutifs (${I('x_{i,t,\\text{R}} = 1')} <strong>ET</strong>
    ${I('x_{i,t+1,\\text{R}} = 1')}) garantissent au minimum ${I('49\\text{h} \\ge 35\\text{h}')} de repos continu (pire cas : fin de Nuit à 04h00 le jour ${I('t')}, reprise en Matin à 05h00 le jour ${I('t+2')}, soit ${I('20 + 24 + 5 = 49')} h).
    En programmation linéaire, on ne peut pas écrire le produit non linéaire ${I('u_{i,t} = x_{i,t,\\text{R}} \\cdot x_{i,t+1,\\text{R}}')}.
    On le <strong>linéarise exactement</strong> par trois inégalités linéaires (dites <em>inégalités de Fortet / McCormick</em>) :
  </p>
  ${D(`u_{i,t} \\le x_{i,t,\\text{R}}, \\qquad u_{i,t} \\le x_{i,t+1,\\text{R}}, \\qquad u_{i,t} \\ge x_{i,t,\\text{R}} + x_{i,t+1,\\text{R}} - 1, \\qquad u_{i,t} \\in [0, 1].`)}

  <table>
    <thead>
      <tr><th>${I('x_{i,t,\\text{R}}')}</th><th>${I('x_{i,t+1,\\text{R}}')}</th><th>Borne sup. ${I('\\min(x_t, x_{t+1})')}</th><th>Borne inf. ${I('\\max(0, x_t + x_{t+1} - 1)')}</th><th>Valeur forcée de ${I('u_{i,t}')}</th><th>Verdict</th></tr>
    </thead>
    <tbody>
      <tr><td class="num">0</td><td class="num">0</td><td class="num">${I('u \\le 0')}</td><td class="num">${I('u \\ge 0')}</td><td class="num"><strong>0</strong></td><td>Exact (${I('0 \\land 0 = 0')})</td></tr>
      <tr><td class="num">0</td><td class="num">1</td><td class="num">${I('u \\le 0')}</td><td class="num">${I('u \\ge 0')}</td><td class="num"><strong>0</strong></td><td>Exact (${I('0 \\land 1 = 0')})</td></tr>
      <tr><td class="num">1</td><td class="num">0</td><td class="num">${I('u \\le 0')}</td><td class="num">${I('u \\ge 0')}</td><td class="num"><strong>0</strong></td><td>Exact (${I('1 \\land 0 = 0')})</td></tr>
      <tr><td class="num">1</td><td class="num">1</td><td class="num">${I('u \\le 1')}</td><td class="num">${I('u \\ge 1')}</td><td class="num"><strong>1</strong></td><td>Exact (${I('1 \\land 1 = 1')})</td></tr>
    </tbody>
  </table>
  <p>
    <em>Remarque subtile :</em> dès que les ${I('x')} sont binaires, la variable ${I('u_{i,t}')} est <strong>automatiquement forcée à 0 ou 1</strong>
    même si on la déclare <em>continue</em> dans ${I('[0,1]')} ! On économise ainsi des variables binaires dans l’arbre de Branch-and-Bound.
    Enfin, imposer ${I('\\sum_{t \\in \\text{Sem}_k} u_{i,t} \\ge 1')} garantit au moins un bloc de 2 jours consécutifs de repos par semaine ${I('k')}.
    Un seul jour de repos ne suffirait pas toujours : Nuit du jour ${I('t-1')} finie à 04h00 le jour ${I('t')}, repos le jour ${I('t')}, Matin à 05h00 le jour ${I('t+1')} : seulement ${I('25')} h.
  </p>
  <div class="box-flow box-sky">
    <div class="box-title">Proposition 2 (exactitude de Fortet, et pourquoi (6c) est ici superflue)</div>
    <p><strong>(a) Exactitude.</strong> Pour ${im`a, b \in \{0,1\}`} : ${im`\max(0, a + b - 1) = ab = \min(a, b)`}. <em>Preuve :</em> si ${im`a = b = 1`}, les trois valent 1 ;
      sinon un des deux est nul, donc ${im`ab = 0`}, ${im`\min(a,b) = 0`} et ${im`a + b - 1 \le 0`}. Les contraintes (6b)–(6c) avec ${im`u \in [0,1]`} disent
      ${im`\max(0, a+b-1) \le u \le \min(a,b)`} : l’intervalle est réduit au point ${im`ab`}. Donc <strong>dès que les ${im`x`} sont binaires, ${im`u`} est entier</strong>, à l’optimum comme partout ailleurs.</p>
    <p><strong>(b) Relaxation LP.</strong> Si les ${im`x`} sont fractionnaires, l’intervalle ne se réduit plus : avec ${im`a = b = \tfrac12`}, ${im`u \in [0, \tfrac12]`}. C’est pourquoi seules les ${im`x`} doivent être binaires,
      mais la relaxation LP reste plus faible que le problème entier.</p>
    <p style="margin-bottom:0;"><strong>(c) Ici, (6b) suffit.</strong> ${im`u`} n’apparaît que dans (6), sous la forme ${im`\sum u \ge 1`}. Avec seulement (6b) : si ${im`x`} binaire contient un bloc de deux repos
      ${im`(t, t+1)`} dans la semaine ${im`k`}, on choisit ${im`u_{i,t} = 1`} et les autres ${im`u = 0`} ; réciproquement, si ${im`\sum_{t \in \text{Sem}_k} u_{i,t} \ge 1`}, un ${im`u_{i,t} > 0`} existe et
      ${im`0 < u_{i,t} \le \min(x_{i,t,\text{R}}, x_{i,t+1,\text{R}})`} force ${im`x_{i,t,\text{R}} = x_{i,t+1,\text{R}} = 1`}. Les ensembles de ${im`x`} réalisables sont identiques ; (6c) ne fait qu’imposer
      la valeur exacte du produit (utile si ${im`u`} intervenait aussi dans l’objectif ou dans une contrainte ${im`\le`}). ${im`\blacksquare`}</p>
  </div>

  <div class="box box-emerald">
    <div class="box-title">À retenir</div>
    <p style="margin-bottom:0;">Les règles sociales se traduisent en inégalités linéaires sur des binaires : transitions interdites (cliques), fenêtres glissantes (série max), et produits de binaires linéarisés par Fortet (${I('u \\le x,\\ u \\le y,\\ u \\ge x + y - 1')}), exacts dès que ${I('x, y \\in \\{0,1\\}')}.</p>
  </div>

  <h3>2.3. Preuve d’exactitude de la linéarisation de l’équité Min-Max (7)</h3>
  <p>
    Nous souhaitons minimiser l’amplitude non linéaire ${I('\\max_{i \\in D} W_i - \\min_{i \\in D} W_i')} (avec poids ${I('\\lambda_{\\text{eq}} > 0')}).
    Nous introduisons deux variables réelles ${I('W_{\\max}, W_{\\min}')} liées par ${I('W_{\\min} \\le W_i \\le W_{\\max}')} pour tout ${I('i \\in D')}.
    <strong>Preuve d’équivalence à l’optimum :</strong> Pour toute affectation ${I('x')} fixée (donc des charges ${I('W_i')} fixées), les contraintes
    imposent ${I('W_{\\max} \\ge \\max_i W_i')} et ${I('W_{\\min} \\le \\min_i W_i')}, d’où ${I('W_{\\max} - W_{\\min} \\ge \\max_i W_i - \\min_i W_i')}.
    Or l’objectif minimise ${I('+\\lambda_{\\text{eq}}(W_{\\max} - W_{\\min})')} avec ${I('\\lambda_{\\text{eq}} > 0')} : il pousse donc
    ${I('W_{\\max}')} vers le bas jusqu’à sa plus petite valeur admissible (${I('W_{\\max}^* = \\max_i W_i')}) et ${I('W_{\\min}')} vers le haut
    jusqu’à sa plus grande valeur admissible (${I('W_{\\min}^* = \\min_i W_i')}). La linéarisation est donc <strong>100% exacte</strong> ! ${I('\\blacksquare')}
  </p>
  <p>
    <strong>Quel écart attendre dans l’instance fil rouge ?</strong> 100 postes pour 12 conducteurs font ${I('100/12 \\approx 8.33')} postes chacun en moyenne.
    Chaque ${I('W_i')} est un multiple de 8 h ; sans sur-couverture, certains font au plus 8 postes (64 h) et d’autres au moins 9 (72 h), donc ${I('W_{\\max} - W_{\\min} \\ge 8')} h.
    Égaliser à 9 postes chacun exigerait 108 postes, soit 8 postes inutiles à au moins 180 € (au moins 1 440 €), bien plus que la pénalité ${I('60 \\times 8 = 480')} €.
    L’écart optimal de 8 h trouvé par le notebook est donc le meilleur possible.
  </p>

  <h2><span class="num-tag">3.</span> Industrialisation à Grande Échelle : Décomposition de Dantzig–Wolfe et Génération de Colonnes</h2>
  <p>
    Lorsque le réseau grandit (300 conducteurs, 28 jours, 40 types de vacations, règles complexes sur les dimanches travaillés et la
    fatigue cumulée), le modèle ILP compact souffre de deux maux : (1) une <strong>symétrie massive</strong> (permuter les plannings
    de deux conducteurs identiques donne la même valeur objectif, créant ${I('300!')} branches équivalentes) ; (2) une relaxation LP faible.
    Les logiciels industriels (HASTUS, IVU.plan, Gurobi) utilisent alors la <strong>Décomposition de Dantzig–Wolfe</strong> résolue par
    <strong>Branch-and-Price (Génération de Colonnes)</strong>.
  </p>

  <h3>3.1. Reformulation par plannings complets (couverture + une colonne par conducteur)</h3>
  <p>
    Au lieu de décider jour par jour, imaginons que nous disposions de l’ensemble ${I('\\Omega_i')} de <strong>tous les plannings mensuels
    individuels 100% légaux</strong> pour le conducteur ${I('i')} (chacun respectant déjà les 11h, les 5 jours max, les 35h, etc.).
    Un planning candidat ${I('r \\in \\Omega_i')} est caractérisé par :
  </p>
  <ul>
    <li>son coût total pré-calculé ${I('c_{i,r} = \\sum_{t,s} c_{i,t,s}\\, a_{t,s}^r')} ;</li>
    <li>ses indicateurs binaires connus ${I('a_{t,s}^r \\in \\{0,1\\}')} valant ${I('1')} si le planning ${I('r')} couvre le poste ${I('s')} au jour ${I('t')}.</li>
  </ul>
  <p>
    La seule décision restante est binaire : ${I('\\theta_{i,r} = 1')} si l’on assigne le planning complet ${I('r')} au conducteur ${I('i')}, et ${I('0')} sinon.
    Comme ${I('|\\Omega_i|')} compte des millions de plannings possibles, on commence avec un petit sous-ensemble ${I('\\tilde{\\Omega}_i \\subset \\Omega_i')}
    et on résout la relaxation LP appelée <strong>Problème Maître Restreint (RMP)</strong> (de valeur optimale ${I('z_{\\text{RMP}}^*')}).
    À chaque contrainte de couverture ${I('(t,s)')} est associée une <strong>variable duale</strong> ${I('\\pi_{t,s} \\ge 0')} (<em>valeur marginale d’un conducteur supplémentaire sur le poste ${I('(t,s)')}</em>),
    et à chaque contrainte de convexité du conducteur ${I('i')} une variable duale ${I('\\mu_i \\in \\mathbb{R}')} (<em>valeur marginale de la disponibilité du conducteur ${I('i')}</em>).
    Écrivons le RMP Primal et son <strong>Dual LP exact</strong> côte à côte :
  </p>
  ${D(`\\begin{aligned}
    (\\text{RMP Primal}) \\quad & \\min_{\\theta \\ge 0} \\; \\sum_{i \\in D} \\sum_{r \\in \\tilde{\\Omega}_i} c_{i,r}\\, \\theta_{i,r} \\\\
    \\text{s.c.} \\quad & \\sum_{i \\in D} \\sum_{r \\in \\tilde{\\Omega}_i} a_{t,s}^r\\, \\theta_{i,r} \\ge R_{t,s} && (\\forall t, s) && [\\text{dual } \\pi_{t,s} \\ge 0] \\\\
    & \\sum_{r \\in \\tilde{\\Omega}_i} \\theta_{i,r} = 1 && (\\forall i \\in D) && [\\text{dual } \\mu_i \\in \\mathbb{R}]
  \\end{aligned}`)}
  ${D(`\\begin{aligned}
    (\\text{RMP Dual}) \\quad & \\max_{\\pi \\ge 0,\\; \\mu \\in \\mathbb{R}} \\; \\sum_{t,s} R_{t,s}\\, \\pi_{t,s} \\;+\\; \\sum_{i \\in D} \\mu_i \\\\
    \\text{s.c.} \\quad & \\sum_{t,s} a_{t,s}^r\\, \\pi_{t,s} + \\mu_i \\le c_{i,r} && (\\forall i \\in D,\\; \\forall r \\in \\tilde{\\Omega}_i).
  \\end{aligned}`)}

  <h3>3.2. D’où vient le Maître : la reformulation de Dantzig–Wolfe (dérivation)</h3>
  <p>
    <em>Intuition.</em> Les contraintes du modèle compact se rangent en deux familles : celles qui ne concernent qu’<strong>un</strong> conducteur (unicité, repos 11h, série, 35h)
    et celles qui <strong>couplent</strong> les conducteurs (couverture (2)). Dantzig–Wolfe remplace chaque bloc individuel par la liste de ses solutions, et ne garde comme
    contraintes explicites que le couplage. (Dans cette section, l’équité (7), qui couple aussi les conducteurs, est mise de côté : ${im`\lambda_{\text{eq}} = 0`}.)
  </p>
  <div class="box-flow box-sky">
    <div class="box-title">Proposition 3 (reformulation exacte et force de la relaxation)</div>
    <p>Pour chaque conducteur ${im`i`}, soit ${im`X_i \subset \{0,1\}^{T \times S}`} l’ensemble <em>fini</em> des plannings ${im`x_i`} vérifiant (1), (3)–(6) ; on les numérote
      ${im`X_i = \{a^r : r \in \Omega_i\}`}, et ${im`c_{i,r} = \sum_{t,s} c_{i,t,s} a^r_{t,s}`}.</p>
    <ol>
      <li><strong>Problème entier.</strong> ${im`x_i \in X_i \iff x_i = \sum_{r \in \Omega_i} \theta_{i,r}\, a^r`} avec ${im`\theta_{i,r} \in \{0,1\}`} et ${im`\sum_r \theta_{i,r} = 1`} (on choisit exactement un planning).
        Le coût et la couverture étant linéaires en ${im`x_i`}, le modèle compact équivaut au Maître entier : ${im`\min \sum c_{i,r}\theta_{i,r}`} s.c. ${im`\sum_{i,r} a^r_{t,s}\theta_{i,r} \ge R_{t,s}`}, ${im`\sum_r \theta_{i,r} = 1`}, ${im`\theta`} binaire.</li>
      <li><strong>Relaxation.</strong> En relâchant ${im`\theta \ge 0`}, ${im`x_i = \sum_r \theta_{i,r} a^r`} décrit exactement ${im`\mathrm{conv}(X_i)`} (l’ensemble des combinaisons convexes d’un ensemble fini
        est convexe, contient ces points, et est contenu dans tout convexe qui les contient, par récurrence sur le nombre de points).</li>
      <li><strong>Force (Geoffrion).</strong> Notons ${im`P_i`} le polyèdre de la relaxation LP de (1), (3)–(6) pour le conducteur ${im`i`}. ${im`P_i`} est convexe et contient ${im`X_i`}, donc
        ${im`\mathrm{conv}(X_i) \subseteq P_i`}, d’où ${dm`z_{\text{LP}}^{\text{compact}} \;\le\; z_{\text{LP}}^{\text{Maître}} \;\le\; z_{\text{IP}}.`}
        La première inégalité vient de ce que toute solution du Maître LP donne des ${im`x_i \in P_i`} de même coût ; la seconde de ce qu’une solution entière donne un ${im`\theta`} binaire. ${im`\blacksquare`}</li>
    </ol>
    <p style="margin-bottom:0;"><em>Conséquence :</em> le Maître LP est au moins aussi bon que la relaxation compacte, et il peut être strictement meilleur lorsque ${im`P_i`} a des sommets fractionnaires
      (ce qui arrive avec les fenêtres glissantes et Fortet). La symétrie disparaît aussi : deux conducteurs identiques ne créent plus de solutions équivalentes dans l’arbre.</p>
  </div>
  <div class="box-flow box-sky">
    <div class="box-title">Pourquoi ce dual, et pourquoi ces signes ? (dérivation par dualité faible)</div>
    <p>Soit ${im`\theta \ge 0`} réalisable pour le Maître et ${im`(\pi, \mu)`} vérifiant ${im`\pi \ge 0`} et ${im`\sum_{t,s} a^r_{t,s}\pi_{t,s} + \mu_i \le c_{i,r}`} pour toute colonne. Alors</p>
    ${dm`\begin{aligned}
\sum_{i,r} c_{i,r}\theta_{i,r} \;&\overset{(\theta \ge 0)}{\ge}\; \sum_{i,r}\Big(\sum_{t,s} a^r_{t,s}\pi_{t,s} + \mu_i\Big)\theta_{i,r}
= \sum_{t,s}\pi_{t,s}\underbrace{\sum_{i,r} a^r_{t,s}\theta_{i,r}}_{\ge R_{t,s}} + \sum_i \mu_i \underbrace{\sum_r \theta_{i,r}}_{= 1} \\
&\overset{(\pi \ge 0)}{\ge}\; \sum_{t,s} R_{t,s}\pi_{t,s} + \sum_i \mu_i.
\end{aligned}`}
    <p style="margin-bottom:0;">La dernière inégalité exige ${im`\pi \ge 0`} (contrainte ${im`\ge`}) ; pour ${im`\mu_i`}, la contrainte étant une égalité, aucun signe n’est requis. Dans la version agrégée du notebook
      (${im`\sum_r \theta_r \le |D|`}), il faut ${im`\mu \le 0`} pour que ${im`\mu \sum_r \theta_r \ge \mu |D|`}. Maximiser ce minorant sur ${im`(\pi, \mu)`} donne exactement le Dual du RMP écrit ci-dessus.</p>
  </div>

  <div class="box-flow box-emerald">
    <div class="box-title">Théorème 1 (Critère Exact d’Optimalité par Coût Réduit en Génération de Colonnes) — Preuve Complète</div>
    <p>
      Soit ${I('(\\theta^*, \\pi^*, \\mu^*)')} la paire primale–duale optimale du Problème Maître Restreint sur ${I('\\tilde{\\Omega}')}.
      Pour tout planning légal ${I('r \\in \\Omega_i')} (même <em>absent</em> de ${I('\\tilde{\\Omega}_i')} !), définissons son <strong>coût réduit</strong> :
      ${D(`\\bar{c}_{i,r} \\;=\\; c_{i,r} \\;-\\; \\sum_{t \\in T} \\sum_{s \\in S} \\pi_{t,s}^*\\, a_{t,s}^r \\;-\\; \\mu_i^*.`)}
      <strong>Énoncé :</strong> Si ${I('\\min_{r \\in \\Omega_i} \\bar{c}_{i,r} \\ge 0')} pour tout conducteur ${I('i \\in D')}, alors ${I('\\theta^*')}
      (complété par des zéros pour les colonnes non générées) est <strong>globalement optimale sur l’ensemble exponentiel complet ${I('\\Omega')}</strong> !
    </p>
    <p><strong>Preuve rigoureuse en 4 étapes :</strong></p>
    <ol>
      <li><strong>Faisabilité primale dans le problème complet :</strong> En posant ${I('\\theta_{i,r}^* = 0')} pour toute colonne ${I('r \\in \\Omega_i \\setminus \\tilde{\\Omega}_i')}, le vecteur ${I('\\theta^*')} satisfait toutes les contraintes du Maître Complet ${I('(MP)')} avec la même valeur objectif ${I('z_{\\text{RMP}}^*')}.</li>
      <li><strong>Faisabilité duale dans le problème complet :</strong> La condition ${I('\\bar{c}_{i,r} \\ge 0')} pour tout ${I('r \\in \\Omega_i')} s’écrit exactement ${I('\\sum_{t,s} a_{t,s}^r \\pi_{t,s}^* + \\mu_i^* \\le c_{i,r}')} pour <em>toutes</em> les colonnes de ${I('\\Omega')} ! Ainsi, ${I('(\\pi^*, \\mu^*)')} est <strong>dual réalisable pour le Maître Complet</strong>.</li>
      <li><strong>Égalité des objectifs par Dualité Forte sur le RMP :</strong> Comme ${I('(\\theta^*, \\pi^*, \\mu^*)')} est optimal pour le RMP, on a
        ${I('\\sum_{i,r} c_{i,r} \\theta_{i,r}^* = \\sum_{t,s} R_{t,s} \\pi_{t,s}^* + \\sum_i \\mu_i^*')}.</li>
      <li><strong>Conclusion par Dualité Faible sur le Maître Complet :</strong> Pour toute autre solution réalisable ${I('\\theta')} du Maître Complet, la Dualité Faible (Théorème 2 du Guide 00) impose ${I('\\sum c_{i,r}\\theta_{i,r} \\ge \\sum R_{t,s}\\pi_{t,s}^* + \\sum \\mu_i^* = \\sum c_{i,r}\\theta_{i,r}^*')}. Donc ${I('\\theta^*')} est prouvé optimum global sans jamais avoir énuméré les millions d’autres colonnes ! ${I('\\blacksquare')}</li>
    </ol>
    <p style="margin-bottom:0;">
      <strong>Que faire si ${I('\\bar{c}_{i,r^*} < 0')} ?</strong> Alors la contrainte duale associée à la colonne ${I('r^*')} est violée :
      ce planning vaut <em>plus</em> en valeur duale (${I('\\sum \\pi_{t,s}^* a_{t,s}^{r^*} + \\mu_i^*')}) que son coût salarial ${I('c_{i,r^*}')} !
      On l’ajoute à ${I('\\tilde{\\Omega}_i')} et on ré-optimise le RMP (c’est exactement un pivot du Simplexe sur une colonne générée à la volée).
    </p>
  </div>

  <div class="box-flow box-sky">
    <div class="box-title">Proposition 4 (borne de Lagrange / Lasdon : savoir où l’on en est avant la fin)</div>
    <p>À toute itération, avec ${im`\bar c_i^* = \min_{r \in \Omega_i} \bar c_{i,r}`} (fourni par le pricing) :
      ${dm`z_{\text{RMP}}^* + \sum_{i \in D} \min(\bar c_i^*, 0) \;\le\; z_{\text{MP}}^* \;\le\; z_{\text{RMP}}^*.`}</p>
    <p style="margin-bottom:0;"><strong>Preuve.</strong> À droite : le RMP est le Maître restreint à moins de colonnes. À gauche : pour ${im`\theta`} réalisable du Maître complet, écrivons
      ${im`c_{i,r} = \bar c_{i,r} + \sum_{t,s} a^r_{t,s}\pi^*_{t,s} + \mu_i^*`} :
      ${im`\sum c_{i,r}\theta_{i,r} = \sum_{i,r} \bar c_{i,r}\theta_{i,r} + \sum_{t,s}\pi^*_{t,s}\sum_{i,r} a^r_{t,s}\theta_{i,r} + \sum_i \mu_i^* \ge \sum_i \bar c_i^* \cdot 1 + \sum_{t,s}\pi^*_{t,s} R_{t,s} + \sum_i \mu_i^*`},
      car ${im`\bar c_{i,r} \ge \bar c_i^*`}, ${im`\sum_r \theta_{i,r} = 1`} et ${im`\pi^* \ge 0`}. Le dernier terme vaut ${im`z_{\text{RMP}}^*`} (dualité forte sur le RMP). ${im`\blacksquare`}
      <br/><em>Version agrégée du notebook</em> (${im`\sum_r \theta_r \le 8`}, ${im`\mu \le 0`}) : ${im`z_{\text{RMP}}^* + 8 \min(\bar c^*, 0) \le z_{\text{MP}}^*`}. À l’itération 21 du notebook :
      ${im`7009.3 + 8 \times (-686.5) = 1517.3 \le 7000`}. La borne est valide mais lâche ici ; la borne triviale ${im`\sum R_{t,s} c_s = 7000`} est meilleure. Sur de grandes instances, elle sert à arrêter
      la génération de colonnes quand l’écart devient petit (« tailing-off »).</p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Exemple chiffré d’une itération de Génération de Colonnes (calculé à la main)</div>
    <p style="margin-bottom:4px;">
      Imaginons 2 jours (Lundi, Mardi) et un poste Matin requis chaque jour (${I('R_{1,\\text{M}}=1, R_{2,\\text{M}}=1')}), avec un conducteur ${I('i=1')}.
      Au départ, ${I('\\tilde{\\Omega}_1')} ne contient que deux plannings : ${I('r_1 = (\\text{M}, \\text{R})')} coûtant 120 € et
      ${I('r_2 = (\\text{R}, \\text{M})')} coûtant 130 €, plus un conducteur externe factice coûtant 200 € par poste manquant
      (variable ${I('e_t \\ge 0')}, d’où la contrainte duale supplémentaire ${I('\\pi_{t,\\text{M}} \\le 200')}). Le RMP choisit ${I('\\theta_{1,r_1} = 1')} et ${I('e_2 = 1')} : coût ${I('120 + 200 = 320')} €.
    </p>
    <ul style="margin-bottom:0;">
      <li>Le RMP renvoie des prix duaux optimaux, obtenus par écarts complémentaires : ${I('e_2 > 0 \\Rightarrow \\pi_{2,\\text{M}}^* = 200')} (le mardi est couvert par l’externe cher !) ;
        ${I('\\theta_{1,r_1} > 0 \\Rightarrow \\pi_{1,\\text{M}}^* + \\mu_1^* = 120')} ; et la contrainte duale de ${I('r_2')} impose ${I('\\pi_{2,\\text{M}}^* + \\mu_1^* \\le 130')}, donc ${I('\\mu_1^* \\le -70')}.
        Le solveur renvoie par exemple ${I('\\mu_1^* = -70')}, ${I('\\pi_{1,\\text{M}}^* = 190')} (valeur duale ${I('190 + 200 - 70 = 320')} € = coût primal ✓).
        <em>Attention :</em> ${I('\\mu_1^* = 0')} serait faux, car alors ${I('\\pi_{2,\\text{M}}^* + \\mu_1^* = 200 > 130')} violerait la contrainte duale de ${I('r_2')}.</li>
      <li><strong>Sous-problème de pricing :</strong> On teste le planning légal ${I('r_3 = (\\text{M}, \\text{M})')} qui coûte ${I('c_{1,r_3} = 120 + 130 = 250\\,\\text{EUR}')} et couvre à la fois Lundi et Mardi (${I('a_{1,\\text{M}}^{r_3} = 1,\\; a_{2,\\text{M}}^{r_3} = 1')}).</li>
      <li><strong>Calcul exact du coût réduit :</strong> ${I('\\bar{c}_{1,r_3} = 250 - (190 \\times 1 + 200 \\times 1) - (-70) = 250 - 320 = \\mathbf{-70\\,\\text{EUR} < 0}')} !
        (Le résultat ne dépend pas du choix de ${I('\\mu_1^*')} dans ${I('[-80, -70]')}, car ${I('\\pi_{1,\\text{M}}^* + \\mu_1^* = 120')} est fixé.)</li>
      <li>Le coût réduit est strictement négatif : ajouter ${I('r_3')} au RMP fait immédiatement chuter le coût global de 320 € à 250 € (gain de 70 € = ${I('|\\bar{c}_{1,r_3}| \\times \\theta_{1,r_3}')} avec ${I('\\theta_{1,r_3} = 1')}).</li>
    </ul>
  </div>

  <div class="box box-sky">
    <div class="box-title">Ce que montre le notebook 01 (Section 3)</div>
    <p style="margin-bottom:0;">
      7 jours, 8 conducteurs <em>identiques</em> : on agrège les colonnes (${I('\\theta_r \\ge 0')} = nombre de conducteurs suivant le planning ${I('r')})
      et la contrainte de convexité devient ${I('\\sum_r \\theta_r \\le 8')}, de dual ${I('\\mu \\le 0')}. Demande quotidienne 2 M, 2 J, 1 N, soit
      ${I('2 \\cdot 180 + 2 \\cdot 195 + 250 = 1000')} € par jour : ${I('7000')} € est une borne inférieure évidente (chaque poste demandé est payé au moins une fois).
      Un intérimaire à 1000 €/poste rend le premier RMP réalisable (${I('35 \\times 1000 = 35\\,000')} €). La boucle descend à ${I('7000')} € et s’arrête
      quand Bellman ne trouve plus de coût réduit négatif. (Dans cette démo, « légal » = 11 h + 5 jours max ; la règle des 35 h n’y est pas imposée.)
    </p>
  </div>

  <h2><span class="num-tag">4.</span> Le Sous-Problème de Pricing : Plus Court Chemin avec Ressources (RCSPP)</h2>
  <p>
    Comment trouver le planning légal ${I('r^* \\in \\Omega_i')} qui minimise ${I('\\bar{c}_{i,r}')} <em>sans énumérer</em> ${I('\\Omega_i')} ?
    Notons ${I('s_t \\in S')} le poste effectué au jour ${I('t')} dans le planning ${I('r')} (avec la convention ${I('\\pi_{t,\\text{R}}^* = 0')} puisque le repos ne couvre pas de demande) et ${I('K_{\\max} = 5')} la longueur maximale légale d’une série de jours travaillés.
    On observe alors que ${I('\\bar{c}_{i,r} = -\\mu_i^* + \\sum_{t=1}^H (c_{i,t,s_t} - \\pi_{t,s_t}^*)')} est une <strong>somme additive jour par jour</strong> !
    Minimiser ${I('\\bar{c}_{i,r}')} revient donc à chercher un <strong>plus court chemin</strong> dans un <strong>graphe orienté acyclique (DAG)</strong>
    d’états légaux :
  </p>
  <ul>
    <li><strong>Sommets (états) :</strong> un triplet ${I('(t, s, k)')} où ${I('t \\in \\{1,\\dots,H\\}')} est le jour, ${I('s \\in \\{\\text{M},\\text{J},\\text{N},\\text{R}\\}')} le poste du jour ${I('t')}, et ${I('k \\in \\{0, 1, 2, 3, 4, 5\\}')} le nombre de jours travaillés consécutifs finissant le jour ${I('t')} (${I('k=0')} si ${I('s=\\text{R}')}).</li>
    <li><strong>Arcs légaux ${I('(t-1, s, k) \\to (t, s\', k\')')} :</strong> on crée un arc uniquement si la transition ${I('s \\to s\'')} respecte le repos de 11h (donc pas de ${I('\\text{N}\\to\\text{M}')}, ${I('\\text{N}\\to\\text{J}')}, ${I('\\text{J}\\to\\text{M}')}), et si la ressource ${I('k\'')} reste légale : ${I('k\' = 0')} si ${I('s\' = \\text{R}')}, sinon ${I('k\' = k + 1 \\le 5')}.</li>
    <li><strong>Poids de chaque arc entrant dans ${I('(t, s\', k\')')} :</strong> exactement le coût réduit journalier ${I('w_i(t, s\') = c_{i,t,s\'} - \\pi_{t,s\'}^*')} (qui peut être négatif, ce qui ne pose aucun problème dans un DAG sans cycle !).</li>
  </ul>
  <p>
    La <strong>récurrence exacte de programmation dynamique de Bellman</strong> calcule le coût minimal ${I('V(t, s\', k\')')} pour atteindre chaque état en avançant de ${I('t = 1')} à ${I('H')} :
  </p>
  ${D(`V(t, s', k') \\;=\\; \\big(c_{i,t,s'} - \\pi_{t,s'}^*\\big) \\;+\\; \\min_{(s, k) \\;:\\; (s,k) \\to (s',k') \\text{ légal}} V(t-1, s, k), \\qquad V(0, \\text{R}, 0) = 0.`)}
  <p>
    Le coût réduit minimal vaut alors ${I('\\bar{c}_i^* = \\min_{s, k} V(H, s, k) - \\mu_i^*')}.
    Avec ${I('H = 28')}, ${I('|S| = 4')}, ${I('K_{\\max} = 5')}, ce graphe comporte moins de 600 sommets : Bellman trouve la colonne optimale
    parmi des milliards de plannings en <strong>moins d’une milliseconde</strong> (${I('\\mathcal{O}(H \\cdot |S|^2 \\cdot K_{\\max})')}) !
    (Par jour, il y a ${I('1 + 3 \\times 5 = 16')} états : ${I('(\\text{R}, 0)')} et ${I('(s, k)')} pour ${I('s \\in \\{\\text{M},\\text{J},\\text{N}\\}')}, ${I('k = 1..5')} ; soit ${I('28 \\times 16 + 1 = 449')} sommets.)
  </p>
  <p>
    <em>Pourquoi la récurrence est exacte (principe de Bellman) :</em> le coût réduit est une somme de termes journaliers et la légalité ne dépend que de l’état ${I('(s, k)')} de la veille.
    Un meilleur planning complet passant par l’état ${I('(t, s, k)')} commence donc forcément par un meilleur début de planning jusqu’à cet état : il suffit de garder, pour chaque état, la meilleure valeur ${I('V')}.
  </p>
  <div class="box-flow box-emerald">
    <div class="box-title">Théorème 2 (exactitude de la récurrence de Bellman) — preuve par récurrence</div>
    <p>Pour ${im`t \ge 1`}, notons ${im`\mathcal{P}_t(s, k)`} l’ensemble des débuts de planning légaux ${im`(s_1, \dots, s_t)`} qui se terminent dans l’état ${im`(s, k)`}
      (dernier poste ${im`s`}, ${im`k`} jours travaillés consécutifs en fin de séquence), et ${im`w(\tau, s) = c_{i,\tau,s} - \pi^*_{\tau,s}`}.
      <strong>Énoncé :</strong> ${im`V(t, s, k) = \min_{(s_1..s_t) \in \mathcal{P}_t(s,k)} \sum_{\tau=1}^{t} w(\tau, s_\tau)`} (avec ${im`\min \emptyset = +\infty`}).</p>
    <ol>
      <li><strong>Initialisation (${im`t = 0`}).</strong> Seule la séquence vide existe, dans l’état ${im`(\text{R}, 0)`} (veille de l’horizon au repos), de coût 0 : c’est ${im`V(0, \text{R}, 0) = 0`}.</li>
      <li><strong>Hérédité.</strong> Une séquence de ${im`\mathcal{P}_t(s', k')`} est, de façon unique, une séquence de ${im`\mathcal{P}_{t-1}(s, k)`} suivie du poste ${im`s'`}, où ${im`(s,k) \to (s',k')`} est une transition légale
        (c’est la définition de l’état : il ne dépend que de l’état précédent et du nouveau poste). Son coût est le coût du préfixe ${im`+\, w(t, s')`}. Donc
        ${dm`\min_{\mathcal{P}_t(s',k')} \text{coût} = w(t, s') + \min_{(s,k) \to (s',k')} \ \min_{\mathcal{P}_{t-1}(s,k)} \text{coût} = w(t, s') + \min_{(s,k) \to (s',k')} V(t-1, s, k).`}</li>
      <li><strong>Conclusion.</strong> Les plannings légaux complets sont l’union disjointe des ${im`\mathcal{P}_H(s,k)`} ; comme ${im`\bar c_{i,r} = -\mu_i^* + \sum_t w(t, s_t)`},
        ${im`\min_r \bar c_{i,r} = \min_{s,k} V(H, s, k) - \mu_i^*`}. ${im`\blacksquare`}</li>
    </ol>
    <p style="margin-bottom:0;"><strong>Exemple à la main</strong> (2 jours de la Section 3, ${im`\pi^*_{1,\text{M}} = 190`}, ${im`\pi^*_{2,\text{M}} = 200`}, ${im`\mu_1^* = -70`}) :
      ${im`w(1, \text{M}) = 120 - 190 = -70`}, ${im`w(2, \text{M}) = 130 - 200 = -70`}, ${im`w(\cdot, \text{R}) = 0`} (J et N, sans demande, ont des poids positifs et ne sont jamais choisis).
      Jour 1 : ${im`V(1, \text{M}, 1) = -70`}, ${im`V(1, \text{R}, 0) = 0`}. Jour 2 : ${im`V(2, \text{M}, 2) = -70 + V(1,\text{M},1) = -140`}, ${im`V(2, \text{M}, 1) = -70 + V(1,\text{R},0) = -70`},
      ${im`V(2, \text{R}, 0) = \min(-70, 0) = -70`}. Minimum : ${im`-140`}, donc ${im`\bar c^* = -140 - (-70) = -70`}, atteint par ${im`(\text{M}, \text{M})`} : exactement la colonne ${im`r_3`} trouvée à la main.</p>
  </div>

  <div class="box box-emerald">
    <div class="box-title">À retenir</div>
    <p style="margin-bottom:0;">La génération de colonnes alterne un LP maître (qui fixe des prix ${I('\\pi, \\mu')}) et un plus court chemin (qui cherche un planning de coût réduit négatif). Quand il n’en existe plus, le maître LP est optimal sur tous les plannings, sans les avoir énumérés.</p>
  </div>

  <h2><span class="num-tag">5.</span> Branchement en Branch-and-Price : Variables Originales et Règle de Ryan–Foster</h2>
  <p>
    La Génération de Colonnes résout la <em>relaxation LP</em> du Maître. Que faire si une variable ${I('\\theta_{i,r}^*')} vaut ${I('0.5')} ?
    <strong>Piège classique :</strong> il ne faut <em>jamais</em> brancher directement sur ${I('\\theta_{i,r} = 0')} vs ${I('\\theta_{i,r} = 1')} !
    Pourquoi ? Parce que la branche ${I('\\theta_{i,r} = 0')} n’interdit qu’un seul planning parmi des milliards (arbre totalement déséquilibré)
    ET elle oblige le sous-problème de Bellman à trouver le <em>2e plus court chemin</em> en excluant explicitement le chemin ${I('r')}, ce qui
    casse la structure simple du DAG.
  </p>
  <p>
    <strong>La solution exacte (branchement sur les variables originales du modèle compact) :</strong>
    Si ${I('\\theta^*')} est fractionnaire, il existe nécessairement un conducteur ${I('i')}, un jour ${I('t')} et un poste ${I('s')} tels que la
    proportion totale d’affectation ${I('\\hat{x}_{i,t,s} = \\sum_{r : a_{t,s}^r = 1} \\theta_{i,r}^*')} soit strictement comprise entre ${I('0')} et ${I('1')}
    (conducteurs distincts, colonnes sans doublon). On branche alors en créant deux branches équilibrées :
  </p>
  <ul>
    <li><strong>Branche Gauche (${I('x_{i,t,s} = 0')}) :</strong> on interdit au conducteur ${I('i')} de faire le poste ${I('s')} le jour ${I('t')}. Dans le RMP, on fixe à 0 toutes les colonnes où ${I('a_{t,s}^r = 1')} ; dans le DAG de Bellman, on <strong>supprime simplement le sommet ${I('(t, s, \\cdot)')}</strong> !</li>
    <li><strong>Branche Droite (${I('x_{i,t,s} = 1')}) :</strong> on oblige le conducteur ${I('i')} à faire le poste ${I('s')} le jour ${I('t')}. Dans le RMP, on fixe à 0 les colonnes où ${I('a_{t,s}^r = 0')} ; dans le DAG, on <strong>supprime les autres postes ${I('s\' \\ne s')} au jour ${I('t')}</strong> !</li>
  </ul>
  <p>
    La structure du sous-problème de Bellman reste <strong>100% intacte</strong> à toute profondeur de l’arbre !
  </p>
  <p>
    <strong>Règle de Ryan–Foster (conducteurs identiques, partitionnement) :</strong> quand les conducteurs sont interchangeables, on agrège
    les colonnes et on branche plutôt sur une <em>paire de tâches</em> ${I('(t,s)')} et ${I('(t\',s\')')} couvertes ensemble de façon fractionnaire,
    c’est-à-dire ${I('0 < \\sum_{r : a_{t,s}^r = a_{t\',s\'}^r = 1} \\theta_r^* < 1')} : branche « toujours ensemble » (tout planning contenant l’une contient l’autre)
    contre branche « jamais ensemble » (aucun planning ne contient les deux). Ces règles s’imposent aussi dans le DAG en supprimant des arcs ou des états.
  </p>

  <div class="box-flow box-sky">
    <div class="box-title">Proposition 5 (les deux règles de branchement sont valides et complètes)</div>
    <p><strong>(a) Variables originales.</strong> Supposons les colonnes de chaque ${im`\Omega_i`} distinctes et ${im`\hat x_{i,t,s} = \sum_{r : a^r_{t,s} = 1}\theta_{i,r} \in \{0,1\}`} pour tous ${im`(t,s)`}. Alors ${im`\theta_i`} est entier.
      <em>Preuve :</em> chaque planning a exactement un poste par jour, donc ${im`\sum_s \hat x_{i,t,s} = \sum_r \theta_{i,r} = 1`} : ${im`\hat x_i`} a un seul 1 par jour, c’est un planning ${im`\hat a`}.
      Si ${im`\theta_{i,r} > 0`}, pour chaque jour ${im`t`}, ${im`\hat x_{i,t,s^r_t} \ge \theta_{i,r} > 0`} donc ${im`= 1`} : le poste de ${im`r`} au jour ${im`t`} est celui de ${im`\hat a`}. Ainsi ${im`a^r = \hat a`} ;
      les colonnes étant distinctes, une seule colonne a ${im`\theta_{i,r} > 0`}, et elle vaut 1. Par contraposée, si ${im`\theta`} est fractionnaire, un ${im`\hat x_{i,t,s}`} est fractionnaire et l’on peut brancher dessus.
      Les deux branches ${im`\hat x_{i,t,s} = 0`} / ${im`= 1`} partitionnent les solutions entières (où ${im`\hat x`} est binaire).</p>
    <p style="margin-bottom:0;"><strong>(b) Ryan–Foster</strong> (partitionnement ${im`\sum_r a^r_{\ell}\theta_r = 1`} pour chaque ligne ${im`\ell`}, colonnes distinctes). Si ${im`\theta`} est fractionnaire, il existe deux lignes
      ${im`\ell_1, \ell_2`} avec ${im`0 < \sum_{r : a^r_{\ell_1} = a^r_{\ell_2} = 1}\theta_r < 1`}. <em>Preuve :</em> soit ${im`0 < \theta_k < 1`} et ${im`\ell_1`} une ligne couverte par ${im`k`}.
      Comme ${im`\sum_{r \ni \ell_1}\theta_r = 1`} et ${im`\theta_k < 1`}, une autre colonne ${im`l \ni \ell_1`} a ${im`\theta_l > 0`}. ${im`k \ne l`}, donc une ligne ${im`\ell_2`} est couverte par l’une et pas l’autre ;
      disons par ${im`k`} (sinon on échange les rôles). La somme sur les colonnes couvrant ${im`\ell_1`} et ${im`\ell_2`} contient ${im`\theta_k > 0`}, exclut ${im`\theta_l > 0`},
      et est ${im`\le \sum_{r \ni \ell_1}\theta_r - \theta_l = 1 - \theta_l < 1`}. Dans une solution entière, ${im`\ell_1`} et ${im`\ell_2`} sont soit dans la même colonne, soit dans deux colonnes différentes :
      les branches « ensemble » / « séparées » partitionnent bien les solutions entières, et chacune exclut la solution fractionnaire courante. ${im`\blacksquare`}</p>
  </div>

  <h2><span class="num-tag">6.</span> Programmation par Contraintes (CP-SAT) et Automate Fini Déterministe (DFA)</h2>
  <p>
    Une alternative industrielle très puissante (Google <strong>OR-Tools CP-SAT</strong>) consiste à utiliser directement des variables
    entières ${I('y_{i,t} \\in \\{\\text{M}, \\text{J}, \\text{N}, \\text{R}\\}')} et à exprimer toutes les règles de séquencement par une
    seule contrainte globale <code>AddAutomaton</code> (contrainte <code>Regular</code>).
  </p>
  <p>
    Un <strong>Automate Fini Déterministe (DFA)</strong> est formellement un quintuplet ${I('\\mathcal{A} = (Q, \\Sigma, \\delta, q_0, F)')} :
    ${I('Q')} est l’ensemble fini des états, ${I('\\Sigma = \\{\\text{M},\\text{J},\\text{N},\\text{R}\\}')} l’alphabet des postes,
    ${I('q_0 = (\\text{R}, 0) \\in Q')} l’état initial, ${I('F = Q')} l’ensemble des états acceptants, et
    ${I('\\delta : Q \\times \\Sigma \\rightharpoonup Q')} la fonction de transition partielle :
  </p>
  ${D(`\\delta\\big((s, k),\\; s'\\big) \\;=\\; \\begin{cases}
    (\\text{R},\\, 0) & \\text{si } s' = \\text{R}, \\\\
    (s',\\, k + 1) & \\text{si } s' \\ne \\text{R},\\; k < 5,\\; \\text{et } (s, s') \\notin \\{(\\text{N},\\text{M}), (\\text{N},\\text{J}), (\\text{J},\\text{M})\\}, \\\\
    \\text{interdit (rejet)} & \\text{sinon.}
  \\end{cases}`)}
  <p>
    <em>Exemples (notebook 01, Section 4) :</em> ${I('\\texttt{MMJJNRR}')} est accepté (état final ${I('(\\text{R}, 0)')}) ;
    ${I('\\texttt{MMNJJRR}')} est rejeté au jour 4 (transition N→J, 8 h de repos) ; ${I('\\texttt{MMMMMMR}')} est rejeté au jour 6 (on arrive en ${I('k = 5')} et ${I('k < 5')} est faux).
    L’automate a ${I('|Q| = 16')} états et lit la séquence en ${I('\\mathcal{O}(H)')}.
  </p>
  <p>
    Le solveur CP-SAT propage instantanément les domaines (filtrage d’arc-consistance en temps linéaire sur la séquence) et apprend des
    clauses de conflit (apprentissage CDCL issu des solveurs SAT), ce qui le rend redoutable pour trouver très vite une solution
    réalisable lorsque les règles métiers sont hautement combinatoires.
  </p>

  <div class="box-flow box-emerald">
    <div class="box-title">Théorème 3 (le langage de l’automate est exactement l’ensemble des plannings légaux)</div>
    <p><strong>Énoncé.</strong> Un mot ${im`w = w_1 \dots w_H \in \Sigma^H`} est accepté ${im`\iff`} (i) aucune paire consécutive ${im`(w_{t-1}, w_t)`} n’est dans ${im`\{(\text{N},\text{M}), (\text{N},\text{J}), (\text{J},\text{M})\}`}
      et (ii) ${im`w`} ne contient pas 6 postes travaillés consécutifs (on suppose la veille de l’horizon au repos).</p>
    <p><strong>Preuve.</strong> Notons ${im`k_t`} le nombre de postes travaillés consécutifs se terminant en ${im`t`} (${im`k_t = 0`} si ${im`w_t = \text{R}`}). Montrons par récurrence sur ${im`t`} :
      « si les ${im`t`} premières lettres vérifient (i)–(ii), l’automate est défini jusqu’à ${im`t`} et son état vaut ${im`(w_t, k_t)`} ; sinon il a rejeté avant ou en ${im`t`} ».
      Pour ${im`t = 0`}, l’état est ${im`q_0 = (\text{R}, 0)`}. Passage de ${im`t-1`} à ${im`t`}, état ${im`(w_{t-1}, k_{t-1})`} :</p>
    <ul>
      <li>si ${im`w_t = \text{R}`}, la transition est toujours définie et donne ${im`(\text{R}, 0) = (w_t, k_t)`} ;</li>
      <li>si ${im`w_t \ne \text{R}`}, elle est définie ${im`\iff (w_{t-1}, w_t)`} n’est pas interdite et ${im`k_{t-1} < 5`}, c’est-à-dire ${im`k_t = k_{t-1} + 1 \le 5`} ; l’état devient ${im`(w_t, k_t)`}.</li>
    </ul>
    <p style="margin-bottom:0;">Chaque étape est définie exactement quand la paire ${im`(w_{t-1}, w_t)`} est autorisée et ${im`k_t \le 5`} ; tous les états étant acceptants (${im`F = Q`}), ${im`w`} est accepté
      ${im`\iff`} (i) et (ii) valent à toutes les positions. ${im`\blacksquare`}
      <br/><strong>Comptage.</strong> L’automate a ${im`|Q| = 1 + 3 \times 5 = 16`} états. En propageant le nombre de chemins (même récurrence que Bellman, avec « + » au lieu de « min »), on obtient
      ${im`3\,931`} plannings légaux sur 7 jours (sur ${im`4^7 = 16\,384`} mots) et ${im`98\,269\,371\,733\,643 \approx 9.8 \times 10^{13}`} sur 28 jours : c’est l’ensemble que Bellman explore implicitement en 449 sommets.</p>
  </div>
  <p>
    <strong>Pourquoi c’est utile sur le terrain :</strong> le même automate sert trois fois : comme vérificateur ${im`\mathcal{O}(H)`} d’un roulement saisi à la main, comme contrainte <code>AddAutomaton</code> en CP-SAT,
    et comme graphe d’états du pricing en génération de colonnes. Ajouter une règle (par ex. le repos de 35h) revient à enrichir l’état, sans toucher au reste.
  </p>

  <h2><span class="num-tag">7.</span> Implémentation Pyomo + Gurobi (Modèle Direct avec Cliques et Équité)</h2>
  <div class="algo">
    <div class="algo-hdr">PYTHON · MODÈLE ILP COMPLET DE ROULEMENT TRAMWAY (PYOMO + GUROBI)</div>
<pre class="code-pre">import pyomo.environ as pyo

m = pyo.ConcreteModel("Roulement_Tramway_DS1")
# Variables binaires d'affectation x[i, t, s] et variables continues u[i, t] (repos 35h)
m.x = pyo.Var(D, T, S, domain=pyo.Binary)
m.u = pyo.Var(D, T[:-1], bounds=(0, 1))          # automatiquement 0/1 par Fortet !
m.Wmax = pyo.Var(domain=pyo.NonNegativeReals)
m.Wmin = pyo.Var(domain=pyo.NonNegativeReals)
# (1) Un seul poste par jour et par conducteur ; (2) Couverture de la demande R[t, s]
m.uniq = pyo.Constraint(D, T, rule=lambda m, i, t: sum(m.x[i, t, s] for s in S) == 1)
m.cov  = pyo.Constraint(T, ['M','J','N'], rule=lambda m, t, s: sum(m.x[i, t, s] for i in D) >= R[t, s])
# (3) & (4) Repos 11h renforcé par coupe de clique (Nuit -> ni Matin ni Journée)
m.r_nuit = pyo.Constraint(D, T[:-1], rule=lambda m, i, t: m.x[i,t,'N'] + m.x[i,t+1,'M'] + m.x[i,t+1,'J'] <= 1)
m.r_jour = pyo.Constraint(D, T[:-1], rule=lambda m, i, t: m.x[i,t,'J'] + m.x[i,t+1,'M'] <= 1)
# (5) Maximum 5 jours travaillés consécutifs sur chaque fenêtre glissante de 6 jours
m.serie5 = pyo.Constraint(D, T[:-5], rule=lambda m, i, t: sum(1 - m.x[i, t+k, 'R'] for k in range(6)) <= 5)
# (6) Linéarisation exacte u[i,t] = x[i,t,'R'] ET x[i,t+1,'R'] + au moins un bloc 35h / semaine
m.u1 = pyo.Constraint(D, T[:-1], rule=lambda m, i, t: m.u[i, t] <= m.x[i, t, 'R'])
m.u2 = pyo.Constraint(D, T[:-1], rule=lambda m, i, t: m.u[i, t] <= m.x[i, t+1, 'R'])
m.u3 = pyo.Constraint(D, T[:-1], rule=lambda m, i, t: m.u[i, t] >= m.x[i, t, 'R'] + m.x[i, t+1, 'R'] - 1)
m.r35 = pyo.Constraint(D, range(len(T) // 7), rule=lambda m, i, k: sum(m.u[i, t] for t in range(7*k, 7*k + 6)) >= 1)
# (7) Bornes d'équité Min-Max et fonction objectif
W = lambda m, i: sum(8 * (1 - m.x[i, t, 'R']) for t in T)
m.eq_hi = pyo.Constraint(D, rule=lambda m, i: W(m, i) <= m.Wmax)
m.eq_lo = pyo.Constraint(D, rule=lambda m, i: W(m, i) >= m.Wmin)
m.obj = pyo.Objective(
    expr=sum(c[i,t,s]*m.x[i,t,s] for i in D for t in T for s in S) + lam_eq*(m.Wmax - m.Wmin),
    sense=pyo.minimize)
pyo.SolverFactory("gurobi_direct").solve(m)</pre>
  </div>
  `,
  '01 · DS #1 — Roulement Tramway (Monographie Complète FR)'
);
