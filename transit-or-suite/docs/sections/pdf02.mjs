import { I, D, wrapDoc } from './shared.mjs';

export const pdf02 = wrapDoc(
  '02 · Régulation Temps Réel Bus & Ferré — Dynamique Newell–Potts, EWT, MIQP & Stabilité',
  '#f59e0b',
  'CHANTIER LEAD DS + DS #2 & #3 · RÉGULATION TEMPS RÉEL ET GESTION DES PERTURBATIONS',
  'Cours mathématique de régulation temps réel : dictionnaire des notations et unités, dérivation pas à pas de l’équation 2D de Newell–Potts et de l’instabilité en accordéon (bus bunching), preuve par le paradoxe de l’inspection du Temps d’Attente Excédentaire (EWT), formulation MIQP à horizon glissant (MPC) avec Big-M serré, résolution KKT du maintien optimal et preuve spectrale du critère de stabilité γ > ρ.',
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
      <tr><td class="nowrap">${I('v \\in \\{0,\\dots,V-1\\},\\; s \\in \\{0,\\dots,S-1\\}')}</td><td>Indices entiers</td><td>Indice du véhicule ${I('v')} (ordre de passage : ${I('v-1')} passe juste avant ${I('v')}) et indice de l’arrêt ${I('s')} le long de la ligne. Le véhicule « virtuel » ${I('v=-1')} roule à l’heure.</td></tr>
      <tr><td class="nowrap">${I('H_0 > 0')}</td><td>minutes</td><td>Intervalle théorique (<em>headway</em>) visé entre deux véhicules consécutifs (ex. : ${I('H_0 = 6\\text{ min}')}).</td></tr>
      <tr><td class="nowrap">${I('a_{v,s},\\; d_{v,s}')}</td><td>minutes</td><td>Instants réels d’arrivée et de départ du véhicule ${I('v')} à la station ${I('s')}.</td></tr>
      <tr><td class="nowrap">${I('h_{v,s} = d_{v,s} - d_{v-1,s}')}</td><td>minutes</td><td>Intervalle réel séparant le départ du véhicule ${I('v')} de celui du véhicule précédent ${I('v-1')} à la station ${I('s')} (c’est le « trou » <em>devant</em> ${I('v')}).</td></tr>
      <tr><td class="nowrap">${I('\\varepsilon_{v,s} = h_{v,s} - H_0')}</td><td>minutes</td><td><strong>Écart d’intervalle</strong> : positif si le trou devant ${I('v')} est trop grand (véhicule en retard), négatif s’il colle le précédent.</td></tr>
      <tr><td class="nowrap">${I('T_{v,s} > 0')}</td><td>minutes</td><td>Temps de parcours inter-station (hors arrêt) entre les stations ${I('s-1')} et ${I('s')} (noté ${I('T_s')} s’il ne dépend pas du véhicule).</td></tr>
      <tr><td class="nowrap">${I('\\lambda_s > 0')}</td><td>voy. / min</td><td>Taux moyen d’arrivée des voyageurs sur le quai de la station ${I('s')}.</td></tr>
      <tr><td class="nowrap">${I('\\tau_b > 0,\\; \\tau_0 > 0')}</td><td>min/voy., min</td><td>Temps moyen d’embarquement par voyageur ${I('\\tau_b')} (ex. : ${I('2.5\\text{ s/voy.} \\approx 0.042\\text{ min/voy.}')}) et temps fixe d’ouverture/fermeture des portes ${I('\\tau_0')} (ex. : ${I('0.4\\text{ min}')}).</td></tr>
      <tr><td class="nowrap">${I('\\rho_s = \\lambda_s \\tau_b \\in [0, 1[')}</td><td>sans dimension</td><td><strong>Taux d’amplification de montée</strong> : minutes de montée générées par minute d’intervalle (ex. : ${I('\\lambda_s = 6')} voy./min et ${I('\\tau_b = 2.5')} s donnent ${I('\\rho = 6 \\times 0.042 \\approx 0.25')}).</td></tr>
      <tr><td class="nowrap">${I('\\delta > 0')}</td><td>minutes</td><td>Perturbation initiale ponctuelle subie par le véhicule ${I('v=0')} à la station ${I('s=0')} : ${I('\\varepsilon_{0,0} = \\delta')}.</td></tr>
      <tr><td class="nowrap">${I('u_{v,s} \\in [0, U_{\\max}]')}</td><td>minutes (décision)</td><td>Durée de <strong>maintien volontaire</strong> (<em>holding</em>) imposée au véhicule ${I('v')} à la station ${I('s')}, bornée par le plafond acceptable ${I('U_{\\max}')} (ex. : ${I('2.5\\text{ min}')}).</td></tr>
      <tr><td class="nowrap">${I('y_{v,s} \\in \\{0, 1\\}')}</td><td>binaire (décision)</td><td>Vaut ${I('1')} si le véhicule ${I('v')} est retourné de manière anticipée (<em>short-turn</em>) à la station ${I('s')}, et ${I('0')} sinon.</td></tr>
      <tr><td class="nowrap">${I('w_{\\text{ewt}},\\; w_{\\text{hold}},\\; C_{\\text{turn}}')}</td><td>Paramètres ${I('> 0')}</td><td>Poids de pénalisation de l’irrégularité, de la gêne aux ${I('n_{v,s}^{\\text{bord}}')} voyageurs déjà à bord du bus ${I('v')} à l’arrêt ${I('s')}, et coût fixe d’un retournement anticipé.</td></tr>
      <tr><td class="nowrap">${I('h_{\\min},\\; M_{v,s}')}</td><td>minutes</td><td>Intervalle minimal de sécurité entre deux véhicules (ex. ${I('1.5\\text{ min}')} ; ${I('0.5\\text{ min}')} dans le notebook) et constante <em>Big-M</em> désactivant la contrainte de propagation lorsque ${I('y_{v,s}=1')}.</td></tr>
      <tr><td class="nowrap">${I('\\alpha > 0,\\; \\gamma \\in ]0,1[')}</td><td>sans dimension</td><td>Poids relatif de la gêne à bord dans le QP à un pas (${I('\\alpha')}) et gain proportionnel KKT résultant (${I('\\gamma = \\frac{1}{1+\\alpha}')}).</td></tr>
    </tbody>
  </table>

  <h2><span class="num-tag">2.</span> Physique du « Bus Bunching » : Dérivation de l’Équation de Newell–Potts 2D</h2>
  <p>
    <strong>Intuition avant les équations.</strong> Le temps passé à quai dépend du nombre de voyageurs qui attendent, et ce nombre
    dépend du temps écoulé depuis le passage du bus précédent. Un bus un peu en retard trouve donc plus de monde, reste plus longtemps,
    prend encore plus de retard : c’est une <strong>rétroaction positive</strong>. Traduisons cette phrase en équations, étape par étape.
  </p>
  <ol>
    <li><strong>Instant d’arrivée :</strong> le véhicule quitte ${I('s-1')} à l’instant ${I('d_{v,s-1}')} et roule pendant ${I('T_s')} minutes :
      ${I('a_{v,s} = d_{v,s-1} + T_s')}.</li>
    <li><strong>Temps d’arrêt au quai (montée des voyageurs) :</strong> depuis le départ du véhicule précédent ${I('v-1')} (à ${I('d_{v-1,s}')})
      jusqu’au départ du véhicule ${I('v')} (à ${I('d_{v,s}')}), il s’est écoulé l’intervalle ${I('h_{v,s}')}.
      Durant cet intervalle, ${I('\\lambda_s\\, h_{v,s}')} voyageurs sont arrivés sur le quai ; chacun nécessite ${I('\\tau_b')} minutes pour monter,
      soit ${I('\\lambda_s \\tau_b\\, h_{v,s} = \\rho\\, h_{v,s}')} minutes de montée. En ajoutant ${I('\\tau_0')} :
      ${D(`d_{v,s} \\;=\\; \\underbrace{d_{v,s-1} + T_s}_{a_{v,s}} + \\tau_0 + \\rho\\, (d_{v,s} - d_{v-1,s}).`)}
      <em>Pourquoi ${I('\\rho < 1')} ?</em> En isolant ${I('d_{v,s}')} : ${I('(1-\\rho)\\, d_{v,s} = a_{v,s} + \\tau_0 - \\rho\\, d_{v-1,s}')}. Si ${I('\\rho \\ge 1')},
      les voyageurs arriveraient plus vite qu’on ne peut les embarquer et le bus ne repartirait jamais : le modèle n’a de sens que pour ${I('\\rho < 1')}.
    </li>
    <li><strong>Passage aux intervalles :</strong> écrivons la même équation pour le véhicule ${I('v-1')} :
      ${I('d_{v-1,s} = d_{v-1,s-1} + T_s + \\tau_0 + \\rho\\, h_{v-1,s}')}. Soustrayons membre à membre : les constantes
      ${I('T_s + \\tau_0')} s’éliminent, et ${I('d_{v,s-1} - d_{v-1,s-1} = h_{v,s-1}')} (intervalle à la station précédente). On obtient :
      ${D(`h_{v,s} \\;=\\; h_{v,s-1} + \\rho\\, h_{v,s} - \\rho\\, h_{v-1,s} \\quad\\Longleftrightarrow\\quad (1 - \\rho)\\, h_{v,s} \\;=\\; h_{v,s-1} - \\rho\\, h_{v-1,s}.`)}
    </li>
    <li><strong>Passage aux écarts ${I('\\varepsilon_{v,s} = h_{v,s} - H_0')} :</strong> remplaçons chaque ${I('h')} par ${I('H_0 + \\varepsilon')}. À gauche apparaît
      ${I('(1-\\rho)H_0')}, à droite ${I('H_0 - \\rho H_0')} : les deux termes constants sont égaux et s’annulent. Il reste l’<strong>équation couplée 2D de Newell–Potts</strong> :
      ${D(`(1 - \\rho)\\, \\varepsilon_{v,s} \\;=\\; \\varepsilon_{v,s-1} - \\rho\\, \\varepsilon_{v-1,s} \\quad\\Longleftrightarrow\\quad \\varepsilon_{v,s} \\;=\\; \\frac{1}{1-\\rho}\\, \\varepsilon_{v,s-1} \\;-\\; \\frac{\\rho}{1-\\rho}\\, \\varepsilon_{v-1,s}.`)}
      <em>Lecture :</em> l’écart d’un bus est son écart à la station précédente <strong>amplifié</strong> par ${I('\\frac{1}{1-\\rho} > 1')}, moins une fraction de l’écart du bus qui le précède.
    </li>
  </ol>

  <div class="box-flow box-rose">
    <div class="box-title">Théorème 1 (Instabilité Exponentielle Sans Régulation &amp; Réponse Impulsionnelle Exacte)</div>
    <p>
      Supposons que le véhicule ${I('v = 0')} subisse un retard ponctuel ${I('\\varepsilon_{0,0} = \\delta > 0')} à la station ${I('s = 0')}, que
      les autres véhicules soient à l’heure à cette station (${I('\\varepsilon_{v,0} = 0')} pour ${I('v \\ge 1')}) et que le véhicule virtuel ${I('v=-1')}
      reste à l’heure (${I('\\varepsilon_{-1,s} = 0')}).
    </p>
    <ul>
      <li><strong>Pour le véhicule ${I('v = 0')} lui-même :</strong> ${I('\\varepsilon_{0,s} = \\frac{1}{1-\\rho}\\, \\varepsilon_{0,s-1}')}, d’où par récurrence immédiate :
        ${D(`\\varepsilon_{0,s} \\;=\\; \\left(\\frac{1}{1 - \\rho}\\right)^s \\delta.`)}
        Puisque ${I('0 < \\rho < 1')}, le facteur ${I('\\frac{1}{1-\\rho} > 1')} ! Avec ${I('\\rho = 0.25')} (${I('\\frac{1}{1-\\rho} = 1.333')})
        et un petit retard initial ${I('\\delta = 1\\text{ min}')}, après seulement ${I('s = 6')} stations, l’écart atteint déjà
        ${I('(1.333)^6 = \\mathbf{5.62}\\text{ min}')} (valeur vérifiée dans le notebook 02).
      </li>
      <li><strong>Pour les véhicules suivants ${I('v \\ge 1')} (onde oscillante d’accordéon) :</strong> on démontre par récurrence sur ${I('v + s')} la
        <strong>formule binomiale exacte</strong> :
        ${D(`\\varepsilon_{v,s} \\;=\\; (-1)^v \\binom{v + s - 1}{v} \\frac{\\rho^v}{(1 - \\rho)^{v + s}}\\, \\delta \\qquad (v \\ge 0,\\; s \\ge 1).`)}
        <em>Étape de récurrence :</em> notons ${I('a_{v,s}')} le membre de droite. Alors
        ${D(`a_{v,s-1} - \\rho\\, a_{v-1,s} = (-1)^v \\frac{\\rho^v \\delta}{(1-\\rho)^{v+s-1}} \\left[\\binom{v+s-2}{v} + \\binom{v+s-2}{v-1}\\right] = (1-\\rho)\\, a_{v,s},`)}
        grâce à la <strong>formule de Pascal</strong> ${I('\\binom{n-1}{k} + \\binom{n-1}{k-1} = \\binom{n}{k}')} : ${I('a')} vérifie bien l’équation de Newell–Potts.
        Les conditions initiales sont respectées car ${I('\\binom{v-1}{v} = 0')} pour ${I('v \\ge 1')}.
      </li>
      <li><strong>Lecture du signe ${I('(-1)^v')} :</strong> pour ${I('v = 1')} (le bus derrière le retardataire), ${I('\\varepsilon_{1,s} < 0')} : son intervalle
        <em>rétrécit</em>. Pour ${I('v = 2')}, ${I('\\varepsilon_{2,s} > 0')} : un trou se creuse derrière la paire. L’onde alterne et s’amplifie le long de la ligne. ${I('\\blacksquare')}
      </li>
    </ul>
    <p style="margin-bottom:0;">
      <em>Limite du modèle linéaire :</em> rien n’y empêche ${I('\\varepsilon_{1,s}')} de descendre sous ${I('-H_0')} (intervalle négatif = dépassement).
      En réalité les deux bus roulent alors pare-chocs contre pare-chocs (${I('h \\approx h_{\\min}')}) : c’est ce que simule le notebook 02.
    </p>
  </div>

  <div class="box box-slate">
    <div class="box-title">À retenir (Section 2)</div>
    <p style="margin-bottom:0;">
      Temps à quai proportionnel à l’intervalle ${I('\\Rightarrow')} récurrence ${I('(1-\\rho)\\varepsilon_{v,s} = \\varepsilon_{v,s-1} - \\rho\\,\\varepsilon_{v-1,s}')}.
      Sans régulation, l’écart du bus perturbé est multiplié par ${I('\\frac{1}{1-\\rho} > 1')} à chaque arrêt, et les bus suivants oscillent en signe alterné.
    </p>
  </div>

  <h2><span class="num-tag">3.</span> Preuve du Temps d’Attente Excédentaire (EWT) par le Paradoxe de l’Inspection</h2>
  <p>
    <strong>Intuition.</strong> Si les bus passent en moyenne toutes les 6 minutes, on pourrait croire qu’un voyageur attend en moyenne 3 minutes quoi qu’il arrive.
    C’est faux : un voyageur qui arrive au hasard a plus de chances de tomber dans un <em>long</em> intervalle que dans un court, simplement parce que
    le long intervalle occupe plus de temps sur l’horloge. C’est le <strong>paradoxe de l’inspection</strong>.
  </p>

  <div class="box-flow box-sky">
    <div class="box-title">Théorème 2 (Formule de l’Attente Moyenne, Welding 1957 / Osuna–Newell 1972) — Preuve Pas à Pas</div>
    <p>
      Soit ${I('H > 0')} la variable aléatoire « intervalle entre deux véhicules consécutifs », de densité ${I('f_H(h)')},
      de moyenne ${I('\\mu_H = \\mathbb{E}[H] > 0')} et de variance ${I('\\sigma_H^2 = \\mathrm{Var}(H)')}. Un voyageur arrive au quai à un
      instant uniforme, indépendant des horaires. Notons ${I('W')} son temps d’attente. Que vaut ${I('\\mathbb{E}[W]')} ?
    </p>
    <ol>
      <li><strong>Étape 1 — Loi de l’intervalle dans lequel tombe le voyageur (biais par la longueur) :</strong>
        sur une longue période comportant ${I('N')} intervalles, environ ${I('N f_H(h)\\, dh')} d’entre eux ont une longueur dans
        ${I('[h, h+dh]')} ; ils occupent une durée cumulée ${I('h \\cdot N f_H(h)\\, dh')}, sur une durée totale ${I('N \\cdot \\mathbb{E}[H]')}.
        La probabilité qu’un instant uniforme tombe dans l’un d’eux est le rapport des durées :
        ${D(`f_{\\text{insp}}(h)\\, dh \\;=\\; \\frac{h\\, N f_H(h)\\, dh}{N\\, \\mathbb{E}[H]} \\quad\\Longrightarrow\\quad f_{\\text{insp}}(h) \\;=\\; \\frac{h\\, f_H(h)}{\\mathbb{E}[H]}.`)}
        <em>Vérification :</em> ${I('\\int_0^\\infty f_{\\text{insp}}(h)\\, dh = \\frac{1}{\\mathbb{E}[H]} \\int_0^\\infty h\\, f_H(h)\\, dh = 1')} : c’est bien une densité.
      </li>
      <li><strong>Étape 2 — Attente sachant l’intervalle :</strong> à l’intérieur d’un intervalle de longueur ${I('h')}, l’instant d’arrivée est uniforme sur
        ${I('[0, h]')}, donc le temps restant jusqu’au prochain bus est uniforme sur ${I('[0, h]')}, de moyenne ${I('\\mathbb{E}[W \\mid H_{\\text{insp}} = h] = \\frac{h}{2}')}.
      </li>
      <li><strong>Étape 3 — Loi de l’espérance totale</strong> (on moyenne l’attente conditionnelle selon la loi ${I('f_{\\text{insp}}')}, et non ${I('f_H')} !) :
        ${D(`\\mathbb{E}[W] = \\int_0^\\infty \\frac{h}{2} \\cdot \\frac{h\\, f_H(h)}{\\mathbb{E}[H]}\\, dh \\;=\\; \\frac{1}{2\\,\\mathbb{E}[H]} \\int_0^\\infty h^2\\, f_H(h)\\, dh \\;=\\; \\frac{\\mathbb{E}[H^2]}{2\\,\\mathbb{E}[H]}.`)}
      </li>
      <li><strong>Étape 4 — Décomposition par la variance :</strong> par König–Huygens, ${I('\\mathbb{E}[H^2] = (\\mathbb{E}[H])^2 + \\mathrm{Var}(H)')}, d’où :
        ${D(`\\mathbb{E}[W] \\;=\\; \\underbrace{\\frac{\\mathbb{E}[H]}{2}}_{\\text{attente si bus réguliers}} \\;+\\; \\underbrace{\\frac{\\mathrm{Var}(H)}{2\\,\\mathbb{E}[H]}}_{\\text{EWT (irrégularité)}} \\;=\\; \\frac{\\mathbb{E}[H]}{2}\\Big(1 + \\mathrm{CV}_H^2\\Big), \\qquad \\mathrm{CV}_H = \\frac{\\sigma_H}{\\mu_H}. \\qquad \\blacksquare`)}
      </li>
    </ol>
    <p style="margin-bottom:0;">
      <strong>Excédentaire par rapport à quoi ?</strong> Ici la référence est ${I('\\frac{\\mathbb{E}[H]}{2}')}, l’attente qu’on aurait si les <em>mêmes</em> bus passaient
      à intervalles réguliers : ${I('\\text{EWT} = \\frac{\\mathrm{Var}(H)}{2\\mathbb{E}[H]} \\ge 0')} ne mesure que l’irrégularité. Les opérateurs (ex. Transport for London)
      prennent souvent comme référence l’attente <em>programmée</em> ${I('\\frac{H_0}{2}')} : ${I('\\text{EWT}_{\\text{prog}} = \\mathbb{E}[W] - \\frac{H_0}{2}')}.
      Les deux définitions coïncident lorsque ${I('\\mathbb{E}[H] = H_0')} (aucun service supprimé ni ajouté).
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Exemple chiffré (même fréquence, attente très différente)</div>
    <p style="margin-bottom:0;">
      Deux situations ayant la <strong>même moyenne</strong> ${I('\\mathbb{E}[H] = 6\\text{ min}')} (10 bus par heure) :
      <strong>(A) Régularité parfaite :</strong> tous les intervalles valent ${I('6\\text{ min}')}, donc ${I('\\mathrm{Var}(H) = 0')} et
      ${I('\\mathbb{E}[W] = 6/2 + 0 = \\mathbf{3.00\\text{ min}}')} (EWT = 0).
      <strong>(B) Accordéon (intervalles alternés de 2 min et 10 min) :</strong> ${I('\\mathbb{E}[H] = (2+10)/2 = 6\\text{ min}')} et
      ${I('\\mathrm{Var}(H) = \\frac{(2-6)^2 + (10-6)^2}{2} = 16\\text{ min}^2')}, d’où
      ${I('\\mathbb{E}[W] = 3.00 + \\frac{16}{2 \\times 6} = 3.00 + 1.33 = \\mathbf{4.33\\text{ min}}')} (+44 % d’attente).
      <em>Vérification directe :</em> sur un cycle de 12 min, 10 min appartiennent au grand trou, donc ${I('\\frac{10}{12} = \\frac{5}{6}')} des voyageurs y tombent
      (attente moyenne 5 min) et ${I('\\frac{1}{6}')} dans le petit (attente 1 min) : ${I('\\frac{5}{6}(5) + \\frac{1}{6}(1) = \\frac{26}{6} = 4.33\\text{ min}')}.
      Le notebook 02 retrouve 4.333 min (théorie) contre 4.338 min (Monte Carlo, 200 000 voyageurs).
    </p>
  </div>

  <div class="box box-slate">
    <div class="box-title">À retenir (Section 3) — lien avec l’objectif du régulateur</div>
    <p style="margin-bottom:0;">
      ${I('\\mathbb{E}[W] = \\frac{\\mathbb{E}[H^2]}{2\\mathbb{E}[H]}')} : à fréquence égale, l’attente croît avec la variance des intervalles. Pour ${I('N')} intervalles,
      ${I('\\frac{1}{N}\\sum (h - H_0)^2 = \\mathrm{Var}(H) + (\\mathbb{E}[H] - H_0)^2')} ; donc <strong>à moyenne fixée</strong> ${I('\\mathbb{E}[H] = H_0')},
      minimiser ${I('\\sum_{v,s} (h_{v,s} - H_0)^2')} revient à minimiser la variance, donc l’EWT. C’est pourquoi le MPC ci-dessous utilise cet objectif quadratique.
    </p>
  </div>

  <h2><span class="num-tag">4.</span> Modèle MIQP à Horizon Glissant (MPC) et Calcul du Big-M Serré</h2>
  <p>
    En temps réel, le poste de commande centralisé (PCC) ré-optimise toutes les 30 secondes sur un horizon glissant des ${I('K')} prochains
    arrêts (<em>Model Predictive Control</em> : on optimise tout l’horizon, on applique seulement les décisions immédiates, puis on recommence avec
    les nouvelles positions GPS). Il décide conjointement du maintien continu ${I('u_{v,s} \\in [0, U_{\\max}]')} et du
    retournement anticipé ${I('y_{v,s} \\in \\{0, 1\\}')} :
  </p>
  ${D(`\\begin{aligned}
    \\min_{d, h, u, y} \\quad & \\sum_{v, s} w_{\\text{ewt}}\\, (h_{v,s} - H_0)^2 \\;+\\; \\sum_{v, s} w_{\\text{hold}}\\, n_{v,s}^{\\text{bord}}\\, u_{v,s}^2 \\;+\\; \\sum_{v, s} C_{\\text{turn}}\\, y_{v,s} \\\\[4pt]
    \\text{s.c.} \\quad
    & -M_{v,s}\\, y_{v,s} \\;\\le\\; d_{v,s} - \\big(d_{v,s-1} + T_{v,s} + \\tau_0 + \\rho_s\\, h_{v,s} + u_{v,s}\\big) \\;\\le\\; M_{v,s}\\, y_{v,s} \\\\
    & h_{v,s} = d_{v,s} - d_{v-1,s}, \\qquad h_{v,s} \\ge h_{\\min} \\\\
    & 0 \\le u_{v,s} \\le U_{\\max}, \\qquad \\sum_{s} y_{v,s} \\le 1, \\qquad y_{v,s} \\in \\{0, 1\\}.
  \\end{aligned}`)}
  <p>
    <strong>Lecture de chaque terme :</strong> le premier pénalise l’irrégularité (donc l’EWT, Section 3) ; le deuxième la gêne des ${I('n_{v,s}^{\\text{bord}}')}
    voyageurs qu’un maintien fait attendre ; le troisième le coût d’un retournement. La contrainte ${I('h_{v,s} \\ge h_{\\min}')} interdit les dépassements.
  </p>

  <h3>4.1. Convexité, rôle du Big-${I('M')} et pourquoi une propagation en égalité</h3>
  <ul>
    <li><strong>Convexité de la partie quadratique :</strong> l’objectif est une somme de carrés de fonctions affines des variables, pondérés par des
      coefficients ${I('w_{\\text{ewt}} > 0')} et ${I('w_{\\text{hold}} n_{v,s}^{\\text{bord}} \\ge 0')} : sa hessienne est semi-définie positive
      (${I('\\nabla^2 f \\succeq 0')}). Une fois les binaires ${I('y')} relâchées dans ${I('[0,1]')}, chaque nœud du branch-and-bound est un QP convexe :
      c’est un <strong>MIQP convexe</strong>, que Gurobi résout à l’optimum global.</li>
    <li><strong>Rôle du Big-${I('M')} :</strong> si ${I('y_{v,s} = 0')}, les deux inégalités imposent l’<strong>égalité</strong> de la physique normale.
      Si ${I('y_{v,s} = 1')} (le bus coupe court vers le sens inverse), la contrainte est désactivée dans les deux sens.</li>
    <li><strong>Pourquoi pas seulement « ${I('\\ge')} » ?</strong> Avec la seule inégalité ${I('d_{v,s} \\ge \\dots + u_{v,s}')}, le solveur pourrait retarder un bus
      <em>gratuitement</em> (attente cachée, non pénalisée, en plus de ${I('u')}) : la « ligne non régulée » de référence serait en fait secrètement régulée.
      Avec l’égalité, tout retard volontaire passe par ${I('u')}, qui est pénalisé.</li>
    <li><strong>Calcul de la borne ${I('M_{v,s}')} :</strong> lorsque ${I('y_{v,s}=1')}, il faut ${I('M_{v,s} \\ge |d_{v,s} - \\text{(membre de droite)}|')} pour toute
      solution réalisable. Avec des bornes physiques sur chaque terme (${I('d_{v,s-1} \\le d_{v,s-1}^{\\max}')}, ${I('h \\le H_{\\max}')}, ${I('u \\le U_{\\max}')},
      ${I('d_{v,s} \\ge d_{v,s}^{\\min}')}), une valeur valide est :
      ${D(`\\begin{aligned} M_{v,s} \\;&=\\; \\big(d_{v,s-1}^{\\max} + T_{v,s} + \\tau_0 + \\rho_s H_{\\max} + U_{\\max}\\big) - d_{v,s}^{\\min} \\\\ &\\approx\\; T_{\\text{boucle sautée}} + \\Delta_{\\text{retard max}} \\;\\approx\\; 20 + 15 \\;=\\; \\mathbf{35\\text{ min}} \\end{aligned}`)}
      (et symétriquement pour l’autre inégalité). <em>Pourquoi éviter ${I('M = 10^6')}</em> ? Le modèle resterait correct, mais dans la relaxation continue
      une valeur minuscule ${I('y = 10^{-5}')} suffirait à désactiver la contrainte : la borne relaxée devient très faible et le branch-and-bound explore beaucoup plus de nœuds.
    </li>
  </ul>

  <div class="box box-amber">
    <div class="box-title">Résultat chiffré du notebook 02 (4 bus, 6 stations, ${I('\\rho = 0.22')}, retard initial de +2,5 min sur le bus 1)</div>
    <p style="margin-bottom:0;">
      <strong>Sans régulation</strong> (même physique, aucun maintien) : le bus 2 rattrape le bus 1 (intervalle collé à ${I('h_{\\min} = 0.5')} min) et le trou devant
      le bus 1 grandit jusqu’à 14,66 min ; EWT ${I('= 1.159')} min. <strong>Avec le MPC</strong> (QP sans retournement) : EWT ${I('= 0.072')} min (<strong>−93,8 %</strong>),
      pire intervalle 9,31 min, plus petit intervalle 5,62 min. Le MPC ne peut que <em>retarder</em> : il retient le bus 0 (devant le retardataire, pour
      réduire le trou) et les bus 2 et 3 (derrière, pour qu’ils ne le rattrapent pas).
    </p>
  </div>

  <h2><span class="num-tag">5.</span> Dérivation KKT du Maintien Optimal et Preuve Spectrale de Stabilité (γ &gt; ρ)</h2>
  <p>
    Lorsqu’on n’effectue pas de retournement (${I('y_{v,s} = 0')}), le cœur du contrôleur est un problème quadratique convexe sur
    la durée de maintien ${I('u_{v,s}')}. <strong>Intuition :</strong> retenir un bus qui colle trop au précédent rétablit l’espacement, mais fait attendre ses
    voyageurs ; le poids ${I('\\alpha')} règle ce compromis. Résolvons-le avec les conditions <strong>KKT</strong> (Guide 00, Section 4),
    puis cherchons la condition exacte de disparition de l’effet d’accordéon.
  </p>

  <div class="box-flow box-emerald">
    <div class="box-title">Théorème 3 (Loi de Maintien Optimale KKT &amp; Critère de Stabilité en Boucle Fermée) — Preuve Complète</div>
    <p>
      <strong>Partie A — Résolution KKT du problème de maintien à un pas :</strong> à la station ${I('s')}, l’intervalle « naturel » avant maintien
      vaut ${I('\\tilde{h}_{v,s} = H_0 + \\tilde{\\varepsilon}_{v,s}')}. En maintenant le véhicule ${I('u')} minutes, son départ est retardé de ${I('u')},
      donc l’intervalle devant lui devient ${I('h_{v,s} = \\tilde{h}_{v,s} + u')} et l’écart ${I('\\tilde{\\varepsilon}_{v,s} + u')}. On minimise :
      ${D(`\\min_{u \\in \\mathbb{R}} \\; \\frac{1}{2}\\big(\\tilde{\\varepsilon}_{v,s} + u\\big)^2 + \\frac{\\alpha}{2}\\, u^2 \\qquad \\text{s.c.}\\quad -u \\le 0, \\quad u - U_{\\max} \\le 0.`)}
    </p>
    <ol>
      <li><strong>Lagrangien :</strong> ${I('\\mathcal{L}(u, \\mu_1, \\mu_2) = \\frac{1}{2}(\\tilde{\\varepsilon}_{v,s} + u)^2 + \\frac{\\alpha}{2} u^2 - \\mu_1 u + \\mu_2 (u - U_{\\max})')},
        où ${I('\\mu_1, \\mu_2 \\ge 0')} sont les multiplicateurs des contraintes ${I('u \\ge 0')} et ${I('u \\le U_{\\max}')}.</li>
      <li><strong>Stationnarité (${I('\\partial \\mathcal{L} / \\partial u = 0')}) :</strong>
        ${D(`(\\tilde{\\varepsilon}_{v,s} + u) + \\alpha u - \\mu_1 + \\mu_2 = 0 \\quad\\Longleftrightarrow\\quad (1 + \\alpha)\\, u = -\\tilde{\\varepsilon}_{v,s} + \\mu_1 - \\mu_2.`)}
      </li>
      <li><strong>Cas intérieur (${I('0 < u^* < U_{\\max}')}) :</strong> aucune contrainte n’est active, donc ${I('\\mu_1 = \\mu_2 = 0')} (écarts complémentaires) et :
        ${D(`u_{\\text{libre}}^* \\;=\\; -\\frac{1}{1 + \\alpha}\\, \\tilde{\\varepsilon}_{v,s} \\;=\\; \\gamma\\, \\big(H_0 - \\tilde{h}_{v,s}\\big), \\qquad \\gamma = \\frac{1}{1 + \\alpha} \\in ]0, 1[.`)}
        <strong>Cas général :</strong> l’objectif est une parabole convexe en ${I('u')} ; son minimum sur un intervalle est la projection du minimum libre :
        ${I('u_{v,s}^* = \\min\\big(U_{\\max},\\; \\max(0,\\; -\\gamma\\, \\tilde{\\varepsilon}_{v,s})\\big)')}.
        <em>Lecture physique :</em> si le véhicule colle le précédent (${I('\\tilde{\\varepsilon}_{v,s} < 0')}), on le retient d’une fraction ${I('\\gamma')} de son avance ;
        s’il est en retard (${I('\\tilde{\\varepsilon}_{v,s} > 0')}), ${I('-\\gamma\\tilde{\\varepsilon} < 0')} et la borne ${I('u \\ge 0')} donne ${I('u^* = 0')}.
      </li>
    </ol>
    <p>
      <strong>Partie B — Critère de stabilité en boucle fermée (${I('\\gamma > \\rho')}) :</strong>
      analysons la loi linéaire ${I('u_{v,s} = -\\gamma\\, \\varepsilon_{v,s-1}')} (écart mesuré à la station précédente ; on suppose une régulation bilatérale autour
      d’une marge de temps de parcours, si bien que ${I('u < 0')} signifie « consommer de la marge », et on ignore la projection). Le maintien s’ajoute au départ :
      ${I('d_{v,s} = d_{v,s-1} + T_s + \\tau_0 + \\rho\\, h_{v,s} + u_{v,s}')}. En soustrayant l’équation du véhicule ${I('v-1')} comme en Section 2,
      <strong>les maintiens des deux véhicules apparaissent</strong> (${I('u_{v,s} - u_{v-1,s}')}) :
      ${D(`(1 - \\rho)\\, \\varepsilon_{v,s} \\;=\\; \\varepsilon_{v,s-1} - \\rho\\, \\varepsilon_{v-1,s} + u_{v,s} - u_{v-1,s} \\;=\\; (1 - \\gamma)\\, \\varepsilon_{v,s-1} - \\rho\\, \\varepsilon_{v-1,s} + \\gamma\\, \\varepsilon_{v-1,s-1}.`)}
      Pour une flotte de ${I('V')} bus, le vecteur ${I('\\boldsymbol{\\varepsilon}_s = (\\varepsilon_{0,s}, \\dots, \\varepsilon_{V-1,s})^\\top')} vérifie ${I('\\boldsymbol{\\varepsilon}_s = A\\, \\boldsymbol{\\varepsilon}_{s-1}')}
      avec ${I('A')} <strong>triangulaire inférieure</strong> (le bus ${I('v')} ne dépend que des bus ${I('v\' \\le v')} qui le précèdent). Les valeurs propres d’une matrice triangulaire
      sont ses coefficients diagonaux, tous égaux à :
      ${D(`\\lambda_{\\text{CL}} \\;=\\; \\frac{1 - \\gamma}{1 - \\rho}.`)}
      Toute perturbation s’éteint (${I('\\boldsymbol{\\varepsilon}_s = A^s \\boldsymbol{\\varepsilon}_0 \\to 0')}) si et seulement si le rayon spectral est ${I('< 1')}, c’est-à-dire
      (comme ${I('0 < \\gamma < 1')}, donc ${I('1 - \\gamma > 0')}) :
      ${D(`\\frac{1 - \\gamma}{1 - \\rho} < 1 \\quad\\Longleftrightarrow\\quad 1 - \\gamma < 1 - \\rho \\quad\\Longleftrightarrow\\quad \\mathbf{\\gamma > \\rho} \\quad\\Longleftrightarrow\\quad \\alpha < \\frac{1 - \\rho}{\\rho}. \\qquad \\blacksquare`)}
      Sans régulation (${I('\\gamma = 0')}), on retrouve le facteur ${I('\\frac{1}{1-\\rho} > 1')} du Théorème 1.
    </p>
    <p>
      <strong>Pour aller plus loin (stabilité « en chaîne ») :</strong> ${I('|\\lambda_{\\text{CL}}| < 1')} garantit l’extinction pour une flotte finie, mais une perturbation peut
      transitoirement grossir en passant de bus en bus. Une analyse de Fourier en ${I('v')} (fonction de transfert ${I('G(z) = \\frac{1-\\gamma+\\gamma z}{1-\\rho+\\rho z}')}
      sur le cercle ${I('|z| = 1')}) montre qu’il n’y a aucune amplification de bus en bus si et seulement si ${I('\\gamma(1-\\gamma) \\ge \\rho(1-\\rho)')}, soit ${I('\\rho \\le \\gamma \\le 1-\\rho')}.
    </p>
    <p style="margin-bottom:0;">
      <strong>Vérification numérique :</strong> avec ${I('\\rho = 0.25')} (sans régulation : ${I('\\lambda = 1/0.75 = 1.333 > 1')}, instable), un gain
      ${I('\\gamma = 0.55')} (soit ${I('\\alpha = 1/0.55 - 1 = 0.82 < 3 = \\frac{1-\\rho}{\\rho}')}) donne
      ${I('\\lambda_{\\text{CL}} = \\frac{1 - 0.55}{1 - 0.25} = \\frac{0.45}{0.75} = \\mathbf{0.60 < 1}')}, et ${I('0.25 \\le 0.55 \\le 0.75')} : les deux conditions sont vérifiées.
      L’écart du bus perturbé est multiplié par ${I('(0.60)^5 \\approx 0.078')} en 5 stations : 3 minutes deviennent environ 14 secondes.
    </p>
  </div>

  <div class="box box-slate">
    <div class="box-title">À retenir (Sections 4–5)</div>
    <p style="margin-bottom:0;">
      Le maintien optimal à un pas est proportionnel et projeté : ${I('u^* = \\mathrm{proj}_{[0,U_{\\max}]}(-\\gamma\\tilde{\\varepsilon})')} avec ${I('\\gamma = \\frac{1}{1+\\alpha}')}.
      La ligne est stabilisée dès que le gain dépasse l’amplification de montée : ${I('\\gamma > \\rho')}. Le MIQP généralise cette loi sur tout l’horizon,
      avec des retournements binaires et un Big-${I('M')} borné par la physique.
    </p>
  </div>

  <h2><span class="num-tag">6.</span> Architecture Hybride Temps Réel (&lt; 2 s) et Code Pyomo + Gurobi</h2>
  <p>
    En exploitation réelle, le PCC dispose d’un budget de calcul de <strong>2 secondes maximum</strong> entre deux actualisations GPS.
    L’architecture combine donc : (1) un démarrage à chaud (<em>warm-start</em>) par la loi KKT analytique ${I('u^* = \\text{proj}(-\\gamma \\varepsilon)')},
    calculée en une milliseconde ; (2) le filtrage des 2 ou 3 stations éligibles au retournement (quais équipés d’aiguillages), afin de n’avoir que
    4 à 8 variables binaires ${I('y_{v,s}')} ; et (3) la résolution du MIQP convexe par Gurobi avec une limite de temps stricte.
  </p>

  <div class="algo">
    <div class="algo-hdr">PYTHON · RÉGULATEUR MIQP À HORIZON GLISSANT (PYOMO + GUROBI)</div>
<pre class="code-pre">import pyomo.environ as pyo

m = pyo.ConcreteModel("Regulation_Temps_Reel_DS23")
m.d = pyo.Var(V, S, domain=pyo.NonNegativeReals)          # instant de départ du véhicule v à la station s
m.h = pyo.Var(V, S, bounds=(h_min, None))                 # intervalle h[v,s] = d[v,s] - d[v-1,s]
m.u = pyo.Var(V, S, bounds=(0, U_max))                    # maintien volontaire (holding) en minutes
m.y = pyo.Var(V, S_turn, domain=pyo.Binary)               # 1 si retournement anticipé (short-turn)

def ecart(m, v, s):                                       # d[v,s] - (physique normale + maintien)
    return m.d[v, s] - (m.d[v, s-1] + T[v, s] + tau0 + rho[s] * m.h[v, s] + m.u[v, s])
def bigM(m, v, s):                                        # 0 hors stations de retournement
    return M_serre[v, s] * m.y[v, s] if s in S_turn else 0

m.def_h = pyo.Constraint(V, S, rule=lambda m, v, s:
    m.h[v, s] == m.d[v, s] - (m.d[v-1, s] if v > 0 else d_prev[s]))
# Propagation : égalité si y = 0, désactivée (|écart| <= M) si y = 1
m.prop_bas  = pyo.Constraint(V, S_next, rule=lambda m, v, s: ecart(m, v, s) >= -bigM(m, v, s))
m.prop_haut = pyo.Constraint(V, S_next, rule=lambda m, v, s: ecart(m, v, s) <=  bigM(m, v, s))
m.un_ret = pyo.Constraint(V, rule=lambda m, v: sum(m.y[v, s] for s in S_turn) <= 1)

# Objectif quadratique convexe : irrégularité (EWT) + gêne voyageurs à bord + pénalité retournement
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
