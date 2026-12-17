import { I, D, wrapDoc } from './shared.mjs';

export const pdf02 = wrapDoc(
  '02 · Régulation Temps Réel Bus & Ferré — Dynamique Newell–Potts, EWT, MIQP & Stabilité',
  '#f59e0b',
  'CHANTIER LEAD DS + DS #2 & #3 · RÉGULATION TEMPS RÉEL ET GESTION DES PERTURBATIONS',
  'Cours mathématique intégral de régulation temps réel : dictionnaire des notations et unités, dérivation complète de l’équation 2D de Newell–Potts et de l’instabilité en accordéon (bus bunching), preuve intégrale par processus de renouvellement du Temps d’Attente Excédentaire (EWT), formulation MIQP à horizon glissant (MPC) avec calcul exact du Big-M serré, résolution KKT du maintien optimal et preuve spectrale du critère de stabilité γ > ρ.',
  [
    'Newell–Potts 2D',
    'Preuve Intégrale EWT',
    'MIQP Horizon Glissant',
    'Calcul Big-M Serré',
    'KKT & Stabilité γ > ρ',
    'Pyomo + Gurobi',
  ],
  `
  <h2><span class="num-tag">1.</span> Problème Métier et Dictionnaire Complet des Notations</h2>
  <p>
    Sur une ligne de bus ou de métro à haute fréquence (intervalle théorique ${I('H_0 = 6\\text{ min}')}), une perturbation même minime
    (un feu rouge, un incident voyageur de 90 secondes) déclenche un phénomène physique universel : l’<strong>effet d’accordéon</strong>
    (<em>bus bunching</em>). Un véhicule en retard trouve davantage de voyageurs accumulés au quai, ce qui allonge son temps de montée,
    aggrave encore son retard, pendant que le véhicule suivant trouve des quais presque vides, accélère, et finit par le rattraper.
    Le chantier <strong>Lead DS + DS #2–3</strong> conçoit un régulateur temps réel qui choisit en moins de 2 secondes les actions de
    <strong>maintien en station</strong> (<em>holding</em>) et de <strong>retournement anticipé</strong> (<em>short-turning</em>).
  </p>

  <table class="flow-table">
    <thead>
      <tr><th>Symbole</th><th>Unité / Domaine</th><th>Signification physique exacte</th></tr>
    </thead>
    <tbody>
      <tr><td class="nowrap">${I('v \\in \\{1,\\dots,V\\},\\; s \\in \\{1,\\dots,S\\}')}</td><td>Indices entiers</td><td>Indice du véhicule ${I('v')} (ordre de passage) et indice de l’arrêt ${I('s')} le long de la ligne.</td></tr>
      <tr><td class="nowrap">${I('H_0 > 0')}</td><td>minutes</td><td>Intervalle théorique (<em>headway</em>) visé entre deux véhicules consécutifs (ex. : ${I('H_0 = 6\\text{ min}')}).</td></tr>
      <tr><td class="nowrap">${I('a_{v,s},\\; d_{v,s}')}</td><td>minutes</td><td>Instants réels d’arrivée et de départ du véhicule ${I('v')} à la station ${I('s')}.</td></tr>
      <tr><td class="nowrap">${I('h_{v,s} = d_{v,s} - d_{v-1,s}')}</td><td>minutes</td><td>Intervalle réel séparant le départ du véhicule ${I('v')} de celui du véhicule précédent ${I('v-1')} à la station ${I('s')}.</td></tr>
      <tr><td class="nowrap">${I('\\varepsilon_{v,s} = h_{v,s} - H_0')}</td><td>minutes</td><td><strong>Écart d’intervalle</strong> : positif si le trou est trop grand (véhicule en retard), négatif s’il colle le précédent.</td></tr>
      <tr><td class="nowrap">${I('T_{v,s} > 0')}</td><td>minutes</td><td>Temps de parcours inter-station (hors arrêt) entre les stations ${I('s-1')} et ${I('s')}.</td></tr>
      <tr><td class="nowrap">${I('\\lambda_s > 0')}</td><td>voy. / min</td><td>Taux moyen d’arrivée des voyageurs sur le quai de la station ${I('s')} (processus de Poisson).</td></tr>
      <tr><td class="nowrap">${I('\\tau_b > 0,\\; \\tau_0 > 0')}</td><td>min/voy., min</td><td>Temps moyen d’embarquement par voyageur ${I('\\tau_b')} (ex. : ${I('2.5\\text{ s/voy.} \\approx 0.042\\text{ min/voy.}')}) et temps fixe d’ouverture/fermeture des portes ${I('\\tau_0')} (ex. : ${I('0.4\\text{ min}')}).</td></tr>
      <tr><td class="nowrap">${I('\\rho_s = \\lambda_s \\tau_b \\in [0, 1[')}</td><td>sans dimension</td><td><strong>Taux d’amplification de montée</strong> : fraction du temps d’attente qui se convertit en temps de montée (ex. : ${I('\\rho = 0.25')}).</td></tr>
      <tr><td class="nowrap">${I('\\delta > 0')}</td><td>minutes</td><td>Perturbation initiale ponctuelle (retard initial) subie par le véhicule ${I('v=0')} à la station ${I('s=0')}.</td></tr>
      <tr><td class="nowrap">${I('u_{v,s} \\in [0, U_{\\max}]')}</td><td>minutes (décision)</td><td>Durée de <strong>maintien volontaire</strong> (<em>holding</em>) imposée au véhicule ${I('v')} à la station ${I('s')}, bornée par le plafond acceptable ${I('U_{\\max}')} (ex. : ${I('2.5\\text{ min}')}).</td></tr>
      <tr><td class="nowrap">${I('y_{v,s} \\in \\{0, 1\\}')}</td><td>binaire (décision)</td><td>Vaut ${I('1')} si le véhicule ${I('v')} est retourné de manière anticipée (<em>short-turn</em>) à la station ${I('s')}, et ${I('0')} sinon.</td></tr>
      <tr><td class="nowrap">${I('w_{\\text{ewt}},\\; w_{\\text{hold}},\\; C_{\\text{turn}}')}</td><td>Paramètres ${I('> 0')}</td><td>Poids de pénalisation de l’EWT, de la gêne aux ${I('n_{v,s}^{\\text{bord}}')} voyageurs déjà à bord du bus ${I('v')} à l’arrêt ${I('s')}, et coût fixe d’un retournement anticipé.</td></tr>
      <tr><td class="nowrap">${I('h_{\\min},\\; M_{v,s}')}</td><td>minutes</td><td>Intervalle minimal de sécurité entre deux véhicules (ex. ${I('1.5\\text{ min}')}) et constante <em>Big-M</em> serrée désactivant la contrainte de propagation lorsque ${I('y_{v,s}=1')}.</td></tr>
      <tr><td class="nowrap">${I('\\alpha > 0,\\; \\gamma \\in ]0,1[')}</td><td>sans dimension</td><td>Poids relatif de la gêne à bord dans le QP à un pas (${I('\\alpha')}) et gain proportionnel KKT résultant (${I('\\gamma = \\frac{1}{1+\\alpha}')}).</td></tr>
    </tbody>
  </table>

  <h2><span class="num-tag">2.</span> Physique du « Bus Bunching » : Dérivation Exacte de l’Équation de Newell–Potts 2D</h2>
  <p>
    Démontrons mathématiquement pourquoi une ligne non régulée est <strong>intrinsèquement instable</strong> (même sans nouvel aléa après
    une unique perturbation initiale !). Modélisons l’instant de départ ${I('d_{v,s}')} du véhicule ${I('v')} à la station ${I('s')} :
  </p>
  <ol>
    <li><strong>Instant d’arrivée :</strong> le véhicule quitte ${I('s-1')} à l’instant ${I('d_{v,s-1}')} et roule pendant ${I('T_s')} minutes :
      ${I('a_{v,s} = d_{v,s-1} + T_s')}.</li>
    <li><strong>Temps d’arrêt au quai (montée des voyageurs) :</strong> depuis le départ du véhicule précédent ${I('v-1')} (à ${I('d_{v-1,s}')})
      jusqu’au départ du véhicule ${I('v')} (à ${I('d_{v,s}')}), il s’est écoulé un intervalle ${I('h_{v,s} = d_{v,s} - d_{v-1,s}')}.
      Durant cet intervalle, ${I('\\lambda_s\\, h_{v,s}')} voyageurs sont arrivés sur le quai ; chacun nécessite ${I('\\tau_b')} minutes pour monter.
      En ajoutant le temps fixe d’ouverture/fermeture des portes ${I('\\tau_0')}, le départ s’écrit :
      ${D(`d_{v,s} \\;=\\; d_{v,s-1} + T_s + \\tau_0 + \\underbrace{\\lambda_s \\tau_b}_{\\rho}\\, (d_{v,s} - d_{v-1,s}).`)}
    </li>
    <li><strong>Passage aux intervalles ${I('h_{v,s} = d_{v,s} - d_{v-1,s}')} :</strong> Écrivons cette même équation pour le véhicule ${I('v-1')} :
      ${I('d_{v-1,s} = d_{v-1,s-1} + T_s + \\tau_0 + \\rho\\, h_{v-1,s}')}. Soustrayons les deux équations membre à membre — les constantes
      ${I('T_s + \\tau_0')} s’éliminent exactement ! On obtient :
      ${D(`h_{v,s} \\;=\\; h_{v,s-1} + \\rho\\, h_{v,s} - \\rho\\, h_{v-1,s} \\quad\\Longleftrightarrow\\quad (1 - \\rho)\\, h_{v,s} \\;=\\; h_{v,s-1} - \\rho\\, h_{v-1,s}.`)}
    </li>
    <li><strong>Passage aux écarts ${I('\\varepsilon_{v,s} = h_{v,s} - H_0')} :</strong> Remplaçons ${I('h = H_0 + \\varepsilon')}. Le terme constant
      ${I('(1-\\rho)H_0 = H_0 - \\rho H_0')} s’annule exactement des deux côtés ! Il reste l’<strong>équation couplée 2D de Newell–Potts</strong> :
      ${D(`(1 - \\rho)\\, \\varepsilon_{v,s} \\;=\\; \\varepsilon_{v,s-1} - \\rho\\, \\varepsilon_{v-1,s} \\quad\\Longleftrightarrow\\quad \\varepsilon_{v,s} \\;=\\; \\frac{1}{1-\\rho}\\, \\varepsilon_{v,s-1} \\;-\\; \\frac{\\rho}{1-\\rho}\\, \\varepsilon_{v-1,s}.`)}
    </li>
  </ol>

  <div class="box-flow box-rose">
    <div class="box-title">Théorème 1 (Instabilité Exponentielle Sans Régulation &amp; Réponse Impulsionnelle Exacte)</div>
    <p>
      Supposons que le véhicule ${I('v = 0')} subisse un retard ponctuel ${I('\\varepsilon_{0,0} = \\delta > 0')} à la station ${I('s = 0')}
      (tous les véhicules précédents étant à l’heure : ${I('\\varepsilon_{-1,s} = 0')}).
    </p>
    <ul>
      <li><strong>Pour le véhicule ${I('v = 0')} lui-même :</strong> ${I('\\varepsilon_{0,s} = \\frac{1}{1-\\rho}\\, \\varepsilon_{0,s-1}')}, d’où par récurrence immédiate :
        ${D(`\\varepsilon_{0,s} \\;=\\; \\left(\\frac{1}{1 - \\rho}\\right)^s \\delta.`)}
        Puisque ${I('0 < \\rho < 1')}, le facteur ${I('\\frac{1}{1-\\rho} > 1')} ! Avec ${I('\\rho = 0.25')} (${I('\\frac{1}{1-\\rho} = 1.333')})
        et un petit retard initial ${I('\\delta = 1\\text{ min}')}, après seulement ${I('s = 6')} stations, le retard explose déjà à
        ${I('(1.333)^6 = \\mathbf{5.62}\\text{ min}')} !
      </li>
      <li><strong>Pour les véhicules suivants ${I('v \\ge 1')} (onde oscillante d’accordéon) :</strong> On démontre par récurrence sur ${I('v + s')} la
        <strong>formule binomiale exacte</strong> de la réponse impulsionnelle :
        ${D(`\\varepsilon_{v,s} \\;=\\; (-1)^v \\binom{v + s - 1}{v} \\frac{\\rho^v}{(1 - \\rho)^{v + s}}\\, \\delta \\qquad (v \\ge 0,\\; s \\ge 1).`)}
        <strong>Vérification directe du signe ${I('(-1)^v')} :</strong> pour ${I('v = 1')} (le bus derrière le retardataire), ${I('\\varepsilon_{1,s} < 0')} :
        son intervalle <em>rétrécit</em> jusqu’à atteindre ${I('h_{1,s} = 0')} (les deux bus roulent pare-chocs contre pare-chocs !).
        Puis pour ${I('v = 2')}, ${I('(-1)^2 = +1 > 0')} : un énorme trou se creuse derrière la paire collée. L’onde s’amplifie en alternance sur toute la ligne ! ${I('\\blacksquare')}
      </li>
    </ul>
  </div>

  <h2><span class="num-tag">3.</span> Preuve Intégrale du Temps d’Attente Excédentaire (EWT) par Renouvellement</h2>
  <p>
    Pourquoi la régularité des intervalles importe-t-elle tant aux voyageurs, même lorsque le nombre moyen de bus par heure reste identique ?
    À cause du <strong>Paradoxe de l’Inspection</strong> (théorie des processus de renouvellement).
  </p>

  <div class="box-flow box-sky">
    <div class="box-title">Théorème 2 (Formule Exacte de Welding / Osuna–Newell de l’Attente Moyenne) — Preuve Complète Pas à Pas</div>
    <p>
      Soit ${I('H > 0')} la variable aléatoire représentant l’intervalle réel entre deux véhicules consécutifs, de densité ${I('f_H(h)')},
      de moyenne ${I('\\mu_H = \\mathbb{E}[H] > 0')} et de variance ${I('\\sigma_H^2 = \\mathrm{Var}(H)')}. Un voyageur arrive au quai à un
      instant aléatoire uniforme indépendant des horaires. Quelle est son espérance de temps d’attente ${I('\\mathbb{E}[W]')} ?
    </p>
    <ol>
      <li><strong>Étape 1 — Probabilité de tomber dans un intervalle de longueur ${I('h')} (densité biaisée par la longueur) :</strong>
        Sur une longue période comportant ${I('N')} intervalles, environ ${I('N f_H(h)\\, dh')} d’entre eux ont une longueur comprise dans
        ${I('[h, h+dh]')}. La durée cumulée occupée par ces intervalles vaut ${I('h \\cdot N f_H(h)\\, dh')}, tandis que la durée totale
        des ${I('N')} intervalles vaut ${I('N \\cdot \\mathbb{E}[H]')}. La probabilité qu’un instant tiré uniformément au hasard tombe dans
        un intervalle de longueur ${I('h')} est donc le rapport des durées (proportionnel à ${I('h')} !) :
        ${D(`f_{\\text{insp}}(h) \\;=\\; \\frac{h\\, f_H(h)}{\\mathbb{E}[H]}.`)}
        <em>Vérification que ${I('f_{\\text{insp}}')} est bien une densité de probabilité :</em> ${I('f_{\\text{insp}}(h) \\ge 0')} et
        ${I('\\int_0^\\infty f_{\\text{insp}}(h)\\, dh = \\frac{1}{\\mathbb{E}[H]} \\int_0^\\infty h\\, f_H(h)\\, dh = \\frac{\\mathbb{E}[H]}{\\mathbb{E}[H]} = 1')}. Exact !
      </li>
      <li><strong>Étape 2 — Attente conditionnelle sachant la longueur ${I('H_{\\text{insp}} = h')} :</strong>
        Une fois tombé dans un intervalle de longueur ${I('h')}, l’instant d’arrivée du voyageur est réparti <em>uniformément</em> sur
        ${I('[0, h]')}. Le temps restant jusqu’au prochain bus suit donc la loi uniforme ${I('\\mathcal{U}([0, h])')}, dont la moyenne vaut exactement :
        ${D(`\\mathbb{E}[W \\mid H_{\\text{insp}} = h] \\;=\\; \\frac{h}{2}.`)}
      </li>
      <li><strong>Étape 3 — Intégration par la loi de l’espérance totale :</strong>
        ${D(`\\begin{aligned}
          \\mathbb{E}[W] &= \\int_0^\\infty \\mathbb{E}[W \\mid H_{\\text{insp}} = h]\\, f_{\\text{insp}}(h)\\, dh \\;=\\; \\int_0^\\infty \\frac{h}{2} \\cdot \\frac{h\\, f_H(h)}{\\mathbb{E}[H]}\\, dh \\\\[3pt]
          &= \\frac{1}{2\\,\\mathbb{E}[H]} \\int_0^\\infty h^2\\, f_H(h)\\, dh \\;=\\; \\frac{\\mathbb{E}[H^2]}{2\\,\\mathbb{E}[H]}.
        \\end{aligned}`)}
      </li>
      <li><strong>Étape 4 — Décomposition exacte de la variance :</strong> Par la formule de König–Huygens,
        ${I('\\mathrm{Var}(H) = \\mathbb{E}[H^2] - (\\mathbb{E}[H])^2 \\implies \\mathbb{E}[H^2] = (\\mathbb{E}[H])^2 + \\mathrm{Var}(H)')}.
        En substituant dans l’expression précédente :
        ${D(`\\begin{aligned}
          \\mathbb{E}[W] &= \\frac{(\\mathbb{E}[H])^2 + \\mathrm{Var}(H)}{2\\,\\mathbb{E}[H]} \\;=\\; \\underbrace{\\frac{\\mathbb{E}[H]}{2}}_{\\text{Attente idéale (SWT)}} \\;+\\; \\underbrace{\\frac{\\mathrm{Var}(H)}{2\\,\\mathbb{E}[H]}}_{\\text{Temps d’Attente Excédentaire (EWT)}} \\\\[4pt]
          &= \\frac{\\mathbb{E}[H]}{2}\\Big(1 + \\mathrm{CV}_H^2\\Big),
        \\end{aligned}`)}
        où ${I('\\mathrm{CV}_H = \\sigma_H / \\mu_H')} est le coefficient de variation des intervalles ! ${I('\\blacksquare')}
      </li>
    </ol>
  </div>

  <div class="box box-amber">
    <div class="box-title">Exemple chiffré limpide (l’impact réel de l’accordéon sur vos voyageurs)</div>
    <p style="margin-bottom:0;">
      Comparez deux situations ayant la <strong>même moyenne</strong> ${I('\\mathbb{E}[H] = 6\\text{ min}')} (10 bus par heure) :
      <strong>(A) Régularité parfaite :</strong> tous les intervalles valent ${I('6\\text{ min}')}, donc ${I('\\mathrm{Var}(H) = 0')} et
      ${I('\\mathbb{E}[W] = 6/2 + 0 = \\mathbf{3.00\\text{ min}}')} (EWT = 0).
      <strong>(B) Accordéon (un bus toutes les 2 min puis un trou de 10 min) :</strong> ${I('\\mathbb{E}[H] = (2+10)/2 = 6\\text{ min}')}, mais
      ${I('\\mathrm{Var}(H) = \\frac{(2-6)^2 + (10-6)^2}{2} = 16\\text{ min}^2')}. L’attente moyenne grimpe à
      ${I('\\mathbb{E}[W] = 3.00 + \\frac{16}{2 \\times 6} = 3.00 + 1.33 = \\mathbf{4.33\\text{ min}}')} (+44% d’attente !).
      <em>Intuition :</em> 5 voyageurs sur 6 arrivent pendant le grand trou de 10 min (attente moyenne 5 min) et seulement 1 sur 6 dans le petit intervalle de 2 min (attente 1 min) : ${I('\\frac{5}{6}(5) + \\frac{1}{6}(1) = \\frac{26}{6} = 4.33\\text{ min}')} !
      <strong>Conclusion capitale pour l’OR :</strong> minimiser l’EWT revient exactement à minimiser la somme quadratique ${I('\\sum_{v,s} (h_{v,s} - H_0)^2')} !
    </p>
  </div>

  <h2><span class="num-tag">4.</span> Modèle MIQP à Horizon Glissant (MPC) et Calcul Exact du Big-${I('M')} Serré</h2>
  <p>
    En temps réel, le poste de commande centralisé (PCC) ré-optimise toutes les 30 secondes sur un horizon glissant des ${I('K')} prochains
    arrêts (<em>Model Predictive Control</em>). Il décide conjointement du maintien continu ${I('u_{v,s} \\in [0, U_{\\max}]')} et de la
    décision binaire de retournement anticipé ${I('y_{v,s} \\in \\{0, 1\\}')} :
  </p>
  ${D(`\\begin{aligned}
    \\min_{d, h, u, y} \\quad & \\sum_{v, s} w_{\\text{ewt}}\\, (h_{v,s} - H_0)^2 \\;+\\; \\sum_{v, s} w_{\\text{hold}}\\, n_{v,s}^{\\text{bord}}\\, u_{v,s}^2 \\;+\\; \\sum_{v, s} C_{\\text{turn}}\\, y_{v,s} \\\\[4pt]
    \\text{s.c.} \\quad
    & d_{v,s} \\ge d_{v,s-1} + T_{v,s} + \\tau_0 + \\rho_s\\, h_{v,s} + u_{v,s} - M_{v,s}\\, y_{v,s} && (\\text{Propagation + retournement}) \\\\
    & h_{v,s} = d_{v,s} - d_{v-1,s}, \\qquad h_{v,s} \\ge h_{\\min} && (\\text{Définition intervalle + sécurité}) \\\\
    & 0 \\le u_{v,s} \\le U_{\\max}, \\qquad \\sum_{s} y_{v,s} \\le 1, \\qquad y_{v,s} \\in \\{0, 1\\}.
  \\end{aligned}`)}

  <h3>4.1. Vérification de la convexité de l’objectif et calcul rigoureux du Big-${I('M_{v,s}')} serré</h3>
  <ul>
    <li><strong>Convexité de la partie quadratique :</strong> Les termes ${I('w_{\\text{ewt}}(h_{v,s} - H_0)^2')} et
      ${I('w_{\\text{hold}} n_{v,s}^{\\text{bord}} u_{v,s}^2')} ont une matrice hessienne diagonale dont tous les coefficients diagonaux
      (${I('2 w_{\\text{ewt}} > 0')} et ${I('2 w_{\\text{hold}} n_{v,s}^{\\text{bord}} \\ge 0')}) sont positifs ou nuls : la hessienne est
      semi-définie positive (${I('\\nabla^2 f \\succeq 0')}). C’est donc un <strong>MIQP convexe</strong> que Gurobi résout à l’optimum global !</li>
    <li><strong>Signification de la contrainte Big-${I('M')} :</strong> Si ${I('y_{v,s} = 0')} (pas de retournement), le terme ${I('-M_{v,s} y_{v,s}')}
      disparaît et le départ suit la physique normale. Si ${I('y_{v,s} = 1')} (le bus coupe court vers le sens inverse sans parcourir le terminus),
      la contrainte doit être désactivée.</li>
    <li><strong>Calcul exact de la borne serrée ${I('M_{v,s}')} (zéro constante arbitraire !) :</strong> Soit ${I('D_{v,s}^{\\max}')} la plus grande valeur
      possible du membre droit (${I('d_{v,s-1}^{\\max} + T_{v,s} + \\tau_0 + \\rho_s H_{\\max} + U_{\\max}')}) et ${I('d_{v,s}^{\\min}')} la plus
      petite valeur réalisable de ${I('d_{v,s}')} après court-circuit. Le plus petit ${I('M_{v,s}')} valide est exactement :
      ${D(`M_{v,s} \\;=\\; D_{v,s}^{\\max} - d_{v,s}^{\\min} \\;\\approx\\; T_{\\text{boucle sautée}} + \\Delta_{\\text{retard max}} \\;\\approx\\; 20 + 15 \\;=\\; \\mathbf{35\\text{ min}}.`)}
      Utiliser ${I('M = 35')} au lieu d’un naïf ${I('M = 10^6')} resserre la relaxation QP d’un facteur 30 000 et divise le temps de calcul par 100 !
    </li>
  </ul>

  <h2><span class="num-tag">5.</span> Dérivation KKT du Maintien Optimal et Preuve Spectrale de Stabilité (${I('\\gamma > \\rho')})</h2>
  <p>
    Lorsqu’on n’effectue pas de retournement (${I('y_{v,s} = 0')}), le cœur du contrôleur est un problème quadratique convexe pur sur
    la durée de maintien ${I('u_{v,s}')}. Résolvons-le analytiquement avec les conditions <strong>KKT</strong> (Guide 00, Section 4),
    puis prouvons mathématiquement la condition exacte de disparition de l’effet d’accordéon !
  </p>

  <div class="box-flow box-emerald">
    <div class="box-title">Théorème 3 (Loi de Maintien Optimale KKT &amp; Critère Exact de Stabilité en Boucle Fermée) — Preuve Complète</div>
    <p>
      <strong>Partie A — Résolution KKT du problème de maintien à un pas :</strong> À la station ${I('s')}, l’intervalle « naturel » avant maintien
      vaut ${I('\\tilde{h}_{v,s} = H_0 + \\tilde{\\varepsilon}_{v,s}')}. En maintenant le véhicule pendant ${I('u \\in [0, U_{\\max}]')} minutes,
      l’intervalle effectif devient ${I('h_{v,s} = \\tilde{h}_{v,s} + u')} (donc l’écart devient ${I('\\tilde{\\varepsilon}_{v,s} + u')}).
      Minimisons le compromis « écart d’intervalle vs gêne aux voyageurs à bord » (de poids relatif ${I('\\alpha > 0')}) :
      ${D(`\\min_{u \\in \\mathbb{R}} \\; \\frac{1}{2}\\big(\\tilde{\\varepsilon}_{v,s} + u\\big)^2 + \\frac{\\alpha}{2}\\, u^2 \\qquad \\text{s.c.}\\quad -u \\le 0, \\quad u - U_{\\max} \\le 0.`)}
    </p>
    <ol>
      <li><strong>Lagrangien :</strong> ${I('\\mathcal{L}(u, \\mu_1, \\mu_2) = \\frac{1}{2}(\\tilde{\\varepsilon}_{v,s} + u)^2 + \\frac{\\alpha}{2} u^2 - \\mu_1 u + \\mu_2 (u - U_{\\max})')} avec ${I('\\mu_1, \\mu_2 \\ge 0')}.</li>
      <li><strong>Stationnarité KKT (${I('\\partial \\mathcal{L} / \\partial u = 0')}) :</strong>
        ${D(`(\\tilde{\\varepsilon}_{v,s} + u) + \\alpha u - \\mu_1 + \\mu_2 = 0 \\quad\\Longleftrightarrow\\quad (1 + \\alpha)\\, u = -\\tilde{\\varepsilon}_{v,s} + \\mu_1 - \\mu_2.`)}
      </li>
      <li><strong>Cas intérieur (${I('0 < u^* < U_{\\max}')}) :</strong> Par écarts complémentaires, ${I('\\mu_1 = \\mu_2 = 0')}, d’où la loi proportionnelle exacte :
        ${D(`u_{\\text{libre}}^* \\;=\\; -\\frac{1}{1 + \\alpha}\\, \\tilde{\\varepsilon}_{v,s} \\;=\\; \\gamma\\, \\big(H_0 - \\tilde{h}_{v,s}\\big), \\qquad \\text{où le gain vaut } \\gamma = \\frac{1}{1 + \\alpha} \\in ]0, 1[.`)}
        Avec les bornes ${I('[0, U_{\\max}]')}, la solution KKT exacte est la projection sur l’intervalle :
        ${I('u_{v,s}^* = \\min\\big(U_{\\max},\\; \\max(0,\\; -\\gamma\\, \\tilde{\\varepsilon}_{v,s})\\big)')}.
        <em>Lecture physique :</em> si le véhicule est trop près du précédent (${I('\\tilde{h}_{v,s} < H_0')}, donc ${I('\\tilde{\\varepsilon}_{v,s} < 0')}),
        on le retient d’une fraction ${I('\\gamma')} de son avance ; s’il est en retard (${I('\\tilde{\\varepsilon}_{v,s} > 0')}), on ne le retient pas (${I('u^* = 0')}).
      </li>
    </ol>
    <p>
      <strong>Partie B — Preuve du critère exact de stabilité en boucle fermée (${I('\\gamma > \\rho')}) :</strong>
      Dans la zone linéaire active (régulation bilatérale autour d’une marge de temps de parcours), injectons ${I('u_{v,s} = -\\gamma\\, \\varepsilon_{v,s-1}')}
      dans l’équation dynamique de Newell–Potts :
      ${D(`(1 - \\rho)\\, \\varepsilon_{v,s} \\;=\\; \\varepsilon_{v,s-1} - \\gamma\\, \\varepsilon_{v,s-1} - \\rho\\, \\varepsilon_{v-1,s} \\;=\\; (1 - \\gamma)\\, \\varepsilon_{v,s-1} - \\rho\\, \\varepsilon_{v-1,s}.`)}
      En divisant par ${I('1 - \\rho > 0')}, le facteur de propagation spatial d’un arrêt au suivant (la <strong>valeur propre en boucle fermée</strong>) est :
      ${D(`\\lambda_{\\text{CL}} \\;=\\; \\frac{1 - \\gamma}{1 - \\rho}.`)}
      Pour que toute perturbation s’amortisse exponentiellement au fil des arrêts (${I('\\varepsilon_{v,s} \\to 0')} quand ${I('s \\to \\infty')}),
      il faut et il suffit que ${I('|\\lambda_{\\text{CL}}| < 1')}, c’est-à-dire (puisque ${I('\\gamma, \\rho \\in ]0,1[')}) :
      ${D(`\\frac{1 - \\gamma}{1 - \\rho} < 1 \\quad\\Longleftrightarrow\\quad 1 - \\gamma < 1 - \\rho \\quad\\Longleftrightarrow\\quad \\mathbf{\\gamma > \\rho} \\quad\\Longleftrightarrow\\quad \\alpha < \\frac{1 - \\rho}{\\rho}. \\qquad \\blacksquare`)}
    </p>
    <p style="margin-bottom:0;">
      <strong>Vérification numérique immédiate :</strong> Avec ${I('\\rho = 0.25')} (sans régulation : ${I('\\lambda = 1/0.75 = 1.333 > 1')}, instable !),
      si le régulateur choisit un gain ${I('\\gamma = 0.55 > 0.25')} (soit ${I('\\alpha = 0.82 < 3')}), la valeur propre chute à
      ${I('\\lambda_{\\text{CL}} = \\frac{1 - 0.55}{1 - 0.25} = \\frac{0.45}{0.75} = \\mathbf{0.60 < 1}')} ! Un retard initial de 3 minutes est alors divisé
      par ${I('(0.60)^5 = 0.078')} en 5 stations (réduit à 14 secondes !) : l’accordéon est mathématiquement éradiqué.
    </p>
  </div>

  <h2><span class="num-tag">6.</span> Architecture Hybride Temps Réel (&lt; 2 s) et Code Pyomo + Gurobi</h2>
  <p>
    En exploitation réelle, le PCC dispose d’un budget de calcul de <strong>2 secondes maximum</strong> entre deux actualisations GPS.
    L’architecture industrielle combine donc : (1) un démarrage à chaud (<em>warm-start</em>) par la loi KKT analytique ${I('u^* = \\text{proj}(-\\gamma \\varepsilon)')}
    calculée en 1 ms ; (2) le filtrage des 2 ou 3 stations éligibles au retournement (quais équipés d’aiguillages) afin de n’avoir que
    4 à 8 variables binaires ${I('y_{v,s}')} ; et (3) la résolution exacte du MIQP convexe par Gurobi en 50–300 ms.
  </p>

  <div class="algo">
    <div class="algo-hdr">PYTHON · RÉGULATEUR MIQP À HORIZON GLISSANT (PYOMO + GUROBI)</div>
<pre class="code-pre">import pyomo.environ as pyo

m = pyo.ConcreteModel("Regulation_Temps_Reel_DS23")
m.d = pyo.Var(V, S, domain=pyo.NonNegativeReals)          # instant de départ du véhicule v à la station s
m.h = pyo.Var(V, S, bounds=(h_min, None))                 # intervalle h[v,s] = d[v,s] - d[v-1,s]
m.u = pyo.Var(V, S, bounds=(0, U_max))                    # maintien volontaire (holding) en minutes
m.y = pyo.Var(V, S_turn, domain=pyo.Binary)               # 1 si retournement anticipé (short-turn)

# Définition exacte des intervalles et propagation Newell-Potts avec Big-M serré (M_vs ~ 35 min)
m.def_h = pyo.Constraint(V, S, rule=lambda m, v, s:
    m.h[v, s] == m.d[v, s] - (m.d[v-1, s] if v > 0 else d_prev[s]))
m.prop  = pyo.Constraint(V, S_next, rule=lambda m, v, s:
    m.d[v, s] >= m.d[v, s-1] + T[v, s] + tau0 + rho[s] * m.h[v, s] + m.u[v, s]
                 - (M_serre[v, s] * m.y[v, s] if s in S_turn else 0))
m.un_ret = pyo.Constraint(V, rule=lambda m, v: sum(m.y[v, s] for s in S_turn) <= 1)

# Objectif quadratique convexe : EWT + gêne voyageurs à bord + pénalité retournement
m.obj = pyo.Objective(
    expr=sum(w_ewt * (m.h[v, s] - H0)**2 + w_hold * n_bord[v, s] * m.u[v, s]**2 for v in V for s in S)
         + sum(C_turn * m.y[v, s] for v in V for s in S_turn),
    sense=pyo.minimize)

solver = pyo.SolverFactory("gurobi_direct")
solver.options["TimeLimit"] = 1.5                         # garantie temps réel stricte < 2 s
solver.solve(m)</pre>
  </div>
  `,
  '02 · DS #2–3 — Régulation Temps Réel (Monographie Complète FR)'
);
