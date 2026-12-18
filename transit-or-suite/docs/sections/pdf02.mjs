import { I, D, wrapDoc } from './shared.mjs';

export const pdf02 = wrapDoc(
  '02 · Régulation Temps Réel Bus & Ferré — Dynamique Newell–Potts, EWT, MIQP & Stabilité',
  '#f59e0b',
  'CHANTIER LEAD DS + DS #2 & #3 · RÉGULATION TEMPS RÉEL ET GESTION DES PERTURBATIONS',
  'Chapitre de cours autonome : hypothèses explicites, dérivation de l’équation 2D de Newell–Potts, réponse impulsionnelle exacte et loi de conservation, preuve du Temps d’Attente Excédentaire (EWT) par le paradoxe de l’inspection (versions discrète et continue), MIQP à horizon glissant avec preuves de convexité et de validité du Big-M, résolution KKT complète du maintien optimal, preuve spectrale du critère γ > ρ et stabilité « en chaîne » par fonction de transfert.',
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
  <p>
    <strong>Plan du chapitre.</strong> La Section 2 démontre que la ligne non régulée est instable. La Section 3 explique pourquoi cette instabilité coûte
    cher aux voyageurs (l’EWT). La Section 4 formule le régulateur comme un MIQP et prouve qu’il est bien posé. La Section 5 résout analytiquement le
    maintien optimal et prouve qu’il stabilise la ligne si et seulement si ${I('\\gamma > \\rho')}. La Section 6 donne le code.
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

  <h2><span class="num-tag">2.</span> Physique du « Bus Bunching » : l’Équation de Newell–Potts 2D</h2>
  <p>
    <strong>Intuition avant les équations.</strong> Le temps passé à quai dépend du nombre de voyageurs qui attendent, et ce nombre
    dépend du temps écoulé depuis le passage du bus précédent. Un bus un peu en retard trouve donc plus de monde, reste plus longtemps,
    prend encore plus de retard : c’est une <strong>rétroaction positive</strong>. Pour la démontrer proprement, on fixe d’abord les hypothèses.
  </p>
  <div class="box box-slate">
    <div class="box-title">Hypothèses du modèle (H1–H4)</div>
    <p style="margin-bottom:0;">
      <strong>(H1)</strong> Les temps de parcours ${I('T_s')} sont déterministes et identiques pour tous les véhicules.
      <strong>(H2)</strong> Les voyageurs arrivent au quai à taux constant ${I('\\lambda_s')} et montent tous dans le premier véhicule qui passe (capacité non saturée).
      <strong>(H3)</strong> Le temps à quai vaut ${I('\\tau_0 + \\tau_b \\times')} (nombre de voyageurs qui montent), et les voyageurs arrivés pendant l’arrêt montent aussi.
      <strong>(H4)</strong> On prend le même ${I('\\rho = \\lambda_s \\tau_b')} à toutes les stations (sinon, remplacer ${I('\\rho')} par ${I('\\rho_s')} : les preuves restent identiques station par station).
    </p>
  </div>

  <div class="box-flow box-sky">
    <div class="box-title">Lemme 1 (Équation des départs) — Énoncé et preuve</div>
    <p>
      Sous (H1)–(H3), le départ du véhicule ${I('v')} de la station ${I('s')} vérifie
      ${D(`d_{v,s} \\;=\\; \\underbrace{d_{v,s-1} + T_s}_{a_{v,s}} + \\tau_0 + \\rho\\, (d_{v,s} - d_{v-1,s}),`)}
      et, si ${I('\\rho < 1')}, cette équation a une unique solution ${I('d_{v,s} = \\frac{a_{v,s} + \\tau_0 - \\rho\\, d_{v-1,s}}{1-\\rho}')}.
    </p>
    <p style="margin-bottom:0;">
      <em>Preuve.</em> Le véhicule arrive à ${I('a_{v,s} = d_{v,s-1} + T_s')} (H1). Les voyageurs qui montent sont ceux arrivés depuis le départ du véhicule précédent
      jusqu’au départ de ${I('v')} (H2–H3), c’est-à-dire pendant ${I('h_{v,s} = d_{v,s} - d_{v-1,s}')} minutes : ils sont ${I('\\lambda_s h_{v,s}')}, et montent en
      ${I('\\tau_b \\lambda_s h_{v,s} = \\rho\\, h_{v,s}')} minutes. Le départ a lieu à l’arrivée plus le temps à quai, d’où l’équation. Elle est affine en ${I('d_{v,s}')} :
      ${I('(1-\\rho)\\, d_{v,s} = a_{v,s} + \\tau_0 - \\rho\\, d_{v-1,s}')}. Si ${I('\\rho < 1')}, on divise par ${I('1-\\rho > 0')}. Si ${I('\\rho \\ge 1')}, il n’y a pas de solution
      cohérente : les voyageurs arrivent au moins aussi vite qu’on les embarque, et le bus ne repart jamais. ${I('\\blacksquare')}
    </p>
  </div>

  <div class="box-flow box-sky">
    <div class="box-title">Proposition 1 (Équation de Newell–Potts 2D) — Énoncé et preuve</div>
    <p>
      Sous (H1)–(H4), les écarts ${I('\\varepsilon_{v,s} = h_{v,s} - H_0')} vérifient, pour tout ${I('v \\ge 0')} et ${I('s \\ge 1')} :
      ${D(`(1 - \\rho)\\, \\varepsilon_{v,s} \\;=\\; \\varepsilon_{v,s-1} - \\rho\\, \\varepsilon_{v-1,s} \\quad\\Longleftrightarrow\\quad \\varepsilon_{v,s} \\;=\\; \\frac{1}{1-\\rho}\\, \\varepsilon_{v,s-1} \\;-\\; \\frac{\\rho}{1-\\rho}\\, \\varepsilon_{v-1,s}.`)}
    </p>
    <ol>
      <li><strong>Écrire le Lemme 1 pour ${I('v')} et pour ${I('v-1')} :</strong> ${I('d_{v,s} = d_{v,s-1} + T_s + \\tau_0 + \\rho h_{v,s}')} et
        ${I('d_{v-1,s} = d_{v-1,s-1} + T_s + \\tau_0 + \\rho h_{v-1,s}')}.</li>
      <li><strong>Soustraire :</strong> les constantes ${I('T_s + \\tau_0')} disparaissent (c’est ici qu’on utilise (H1) : même ${I('T_s')} pour les deux véhicules).
        Le membre de gauche devient ${I('h_{v,s}')}, et ${I('d_{v,s-1} - d_{v-1,s-1} = h_{v,s-1}')} :
        ${D(`h_{v,s} = h_{v,s-1} + \\rho\\, h_{v,s} - \\rho\\, h_{v-1,s} \\quad\\Longleftrightarrow\\quad (1 - \\rho)\\, h_{v,s} = h_{v,s-1} - \\rho\\, h_{v-1,s}.`)}
      </li>
      <li><strong>Centrer :</strong> remplaçons chaque ${I('h')} par ${I('H_0 + \\varepsilon')}. À gauche apparaît ${I('(1-\\rho)H_0')}, à droite ${I('H_0 - \\rho H_0')} : les termes
        constants sont égaux et s’annulent, ce qui donne l’équation annoncée. ${I('\\blacksquare')}</li>
    </ol>
    <p style="margin-bottom:0;">
      <em>Lecture :</em> l’écart d’un bus est son écart à la station précédente <strong>amplifié</strong> par ${I('\\frac{1}{1-\\rho} > 1')}, moins une fraction de l’écart
      du bus qui le précède. Le second terme couple les véhicules : c’est lui qui crée l’onde d’accordéon.
    </p>
  </div>

  <div class="box-flow box-rose">
    <div class="box-title">Théorème 1 (Réponse Impulsionnelle Exacte et Instabilité Sans Régulation) — Énoncé et preuve</div>
    <p>
      Supposons ${I('\\varepsilon_{0,0} = \\delta > 0')}, ${I('\\varepsilon_{v,0} = 0')} pour ${I('v \\ge 1')} (les autres bus sont à l’heure à la station 0) et
      ${I('\\varepsilon_{-1,s} = 0')} pour tout ${I('s')} (le bus virtuel de tête reste à l’heure). Alors, pour tout ${I('v \\ge 0')} et ${I('s \\ge 1')} :
      ${D(`\\varepsilon_{v,s} \\;=\\; (-1)^v \\binom{v + s - 1}{v} \\frac{\\rho^v}{(1 - \\rho)^{v + s}}\\, \\delta, \\qquad \\text{en particulier}\\quad \\varepsilon_{0,s} = \\left(\\frac{1}{1-\\rho}\\right)^{s} \\delta.`)}
    </p>
    <p>
      <em>Preuve par récurrence sur ${I('n = v + s')}.</em> Notons ${I('a_{v,s}')} le membre de droite et posons ${I('a_{-1,s} = 0')}, ${I('a_{v,0} = \\delta\\,[v=0]')}.
    </p>
    <ol>
      <li><strong>Conditions au bord.</strong> Pour ${I('v = 0')} : ${I('\\binom{s-1}{0} = 1')}, donc ${I('a_{0,s} = \\delta/(1-\\rho)^s')}, et la récurrence de la Proposition 1 avec
        ${I('\\varepsilon_{-1,s} = 0')} donne bien ${I('\\varepsilon_{0,s} = \\varepsilon_{0,s-1}/(1-\\rho)')}. Évaluée en ${I('s = 0')}, la formule donne
        ${I('\\binom{v-1}{v} = 0')} pour ${I('v \\ge 1')}, ce qui est compatible avec ${I('\\varepsilon_{v,0} = 0')} : la récurrence peut donc démarrer en ${I('s = 0')}.</li>
      <li><strong>Hérédité.</strong> Supposons la formule vraie pour ${I('(v, s-1)')} et ${I('(v-1, s)')} (tous deux de rang ${I('n-1')}). Alors
        ${D(`\\begin{aligned}
          a_{v,s-1} - \\rho\\, a_{v-1,s} &= (-1)^v \\binom{v+s-2}{v} \\frac{\\rho^v \\delta}{(1-\\rho)^{v+s-1}} \\;-\\; \\rho\\, (-1)^{v-1} \\binom{v+s-2}{v-1} \\frac{\\rho^{v-1} \\delta}{(1-\\rho)^{v+s-1}} \\\\
          &= (-1)^v \\frac{\\rho^v \\delta}{(1-\\rho)^{v+s-1}} \\left[\\binom{v+s-2}{v} + \\binom{v+s-2}{v-1}\\right] \\;=\\; (-1)^v \\binom{v+s-1}{v} \\frac{\\rho^v \\delta}{(1-\\rho)^{v+s-1}} \\;=\\; (1-\\rho)\\, a_{v,s},
        \\end{aligned}`)}
        grâce à la <strong>formule de Pascal</strong> ${I('\\binom{m}{k} + \\binom{m}{k-1} = \\binom{m+1}{k}')}. Donc ${I('a')} vérifie la même récurrence et les mêmes conditions
        initiales que ${I('\\varepsilon')} ; la récurrence déterminant ${I('\\varepsilon')} de façon unique, ${I('\\varepsilon = a')}. ${I('\\blacksquare')}</li>
    </ol>
    <p style="margin-bottom:0;">
      <strong>Conséquences.</strong> (i) Le bus perturbé voit son écart multiplié par ${I('\\frac{1}{1-\\rho} > 1')} à chaque arrêt : croissance géométrique.
      (ii) Le signe ${I('(-1)^v')} alterne : bus 1 trop proche, bus 2 trop loin, etc. (iii) Pour ${I('v')} fixé, ${I('|\\varepsilon_{v,s}|')} croît comme
      ${I('s^v (1-\\rho)^{-s}')} : chaque bus suivant est atteint plus tard mais plus fort.
    </p>
  </div>

  <table>
    <thead>
      <tr><th>${I('\\varepsilon_{v,s}')} (min), ${I('\\rho = 0.25,\\ \\delta = 1')}</th><th>s = 0</th><th>s = 1</th><th>s = 2</th><th>s = 3</th><th>s = 4</th><th>s = 5</th><th>s = 6</th></tr>
    </thead>
    <tbody>
      <tr><td>Bus ${I('v = 0')} (retardataire)</td><td class="num">1,000</td><td class="num">1,333</td><td class="num">1,778</td><td class="num">2,370</td><td class="num">3,160</td><td class="num">4,214</td><td class="num">5,619</td></tr>
      <tr><td>Bus ${I('v = 1')}</td><td class="num">0</td><td class="num">−0,444</td><td class="num">−1,185</td><td class="num">−2,370</td><td class="num">−4,214</td><td class="num">−7,023</td><td class="num">−11,237</td></tr>
      <tr><td>Bus ${I('v = 2')}</td><td class="num">0</td><td class="num">0,148</td><td class="num">0,593</td><td class="num">1,580</td><td class="num">3,512</td><td class="num">7,023</td><td class="num">13,110</td></tr>
      <tr><td>Bus ${I('v = 3')}</td><td class="num">0</td><td class="num">−0,049</td><td class="num">−0,263</td><td class="num">−0,878</td><td class="num">−2,341</td><td class="num">−5,463</td><td class="num">−11,654</td></tr>
    </tbody>
  </table>
  <p>
    Valeurs exactes de la formule (le notebook 02 vérifie l’accord avec la simulation à ${I('4 \\times 10^{-15}')} près). À la station 6, ${I('\\varepsilon_{0,6} = (4/3)^6 = 5.62')} min,
    et ${I('\\varepsilon_{1,5} = -7.02 < -H_0 = -6')} : dans la réalité, le bus 1 a déjà rattrapé le bus 0 (le modèle linéaire, qui autorise des intervalles négatifs,
    n’est plus valable au-delà ; le notebook ajoute la règle ${I('h \\ge h_{\\min}')}).
  </p>

  <div class="box-flow box-emerald">
    <div class="box-title">Corollaire 1 (Loi de Conservation : l’accordéon redistribue le retard, il ne le crée pas)</div>
    <p style="margin-bottom:0;">
      Pour une flotte infinie (${I('v = 0, 1, 2, \\dots')}), la somme ${I('S_s = \\sum_{v \\ge 0} \\varepsilon_{v,s}')} est constante : ${I('S_s = \\delta')} pour tout ${I('s')}.
      <em>Preuve.</em> Sommons la Proposition 1 sur ${I('v \\ge 0')} (la série converge absolument, car ${I('\\frac{\\rho}{1-\\rho} < 1')} pour ${I('\\rho < 1/2')}) :
      ${I('(1-\\rho) S_s = S_{s-1} - \\rho \\sum_{v \\ge 0} \\varepsilon_{v-1,s} = S_{s-1} - \\rho S_s')} (car ${I('\\varepsilon_{-1,s} = 0')}). Donc ${I('S_s = S_{s-1} = \\dots = S_0 = \\delta')}. ${I('\\blacksquare')}
      <em>Lecture physique :</em> ${I('\\sum_v h_{v,s}')} télescope en « départ du dernier bus − départ du bus de tête » : le retard total est fixé, l’instabilité ne fait que
      le concentrer en paquets de bus collés suivis de grands trous (numériquement : la somme vaut 1,000 à chaque station pour ${I('\\delta = 1')}).
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Pourquoi c’est utile sur le terrain</div>
    <p style="margin-bottom:0;">
      ${I('\\rho')} se mesure facilement (comptages et temps de montée). Avec ${I('\\rho = 0.25')}, un retard de 1 min devient 5,6 min en 6 arrêts : attendre que le bus
      « se rattrape tout seul » est mathématiquement voué à l’échec. Les leviers qui réduisent ${I('\\rho')} (montée par toutes les portes, paiement hors bus) réduisent
      directement le facteur d’amplification ${I('1/(1-\\rho)')}.
    </p>
  </div>

  <h2><span class="num-tag">3.</span> Le Temps d’Attente Excédentaire (EWT) et le Paradoxe de l’Inspection</h2>
  <p>
    <strong>Intuition.</strong> Si les bus passent en moyenne toutes les 6 minutes, on pourrait croire qu’un voyageur attend en moyenne 3 minutes quoi qu’il arrive.
    C’est faux : un voyageur qui arrive au hasard a plus de chances de tomber dans un <em>long</em> intervalle que dans un court, simplement parce que
    le long intervalle occupe plus de temps sur l’horloge. C’est le <strong>paradoxe de l’inspection</strong>.
  </p>
  <svg viewBox="0 0 520 110" style="width:100%;max-width:520px;display:block;margin:4px auto 8px auto;" xmlns="http://www.w3.org/2000/svg">
    <rect x="20" y="30" width="40" height="34" fill="#d1fae5" stroke="#059669" stroke-width="1.5"/>
    <rect x="60" y="30" width="200" height="34" fill="#fee2e2" stroke="#e11d48" stroke-width="1.5"/>
    <rect x="260" y="30" width="40" height="34" fill="#d1fae5" stroke="#059669" stroke-width="1.5"/>
    <rect x="300" y="30" width="200" height="34" fill="#fee2e2" stroke="#e11d48" stroke-width="1.5"/>
    <text x="40" y="52" font-size="11" text-anchor="middle" fill="#065f46" font-weight="bold">2</text>
    <text x="160" y="52" font-size="11" text-anchor="middle" fill="#9f1239" font-weight="bold">10 min</text>
    <text x="280" y="52" font-size="11" text-anchor="middle" fill="#065f46" font-weight="bold">2</text>
    <text x="400" y="52" font-size="11" text-anchor="middle" fill="#9f1239" font-weight="bold">10 min</text>
    <g fill="#0f172a"><circle cx="20" cy="24" r="4"/><circle cx="60" cy="24" r="4"/><circle cx="260" cy="24" r="4"/><circle cx="300" cy="24" r="4"/><circle cx="500" cy="24" r="4"/></g>
    <text x="260" y="14" font-size="10" text-anchor="middle" fill="#334155">points noirs = passages de bus (intervalles alternés 2 / 10 min, moyenne 6 min)</text>
    <text x="260" y="86" font-size="10" text-anchor="middle" fill="#334155">un voyageur arrivant au hasard tombe dans la zone rouge avec probabilité 10/12 = 5/6</text>
    <text x="260" y="102" font-size="10" text-anchor="middle" fill="#334155">et y attend en moyenne 5 min : l’intervalle « vu » par les voyageurs est plus long que l’intervalle moyen</text>
  </svg>

  <div class="box-flow box-sky">
    <div class="box-title">Définition (attente, attente idéale, EWT)</div>
    <p style="margin-bottom:0;">
      Les bus passent aux instants ${I('t_0 < t_1 < \\dots < t_N')}, d’intervalles ${I('h_i = t_i - t_{i-1}')}. Un voyageur arrive à un instant ${I('A')} uniforme sur ${I('[t_0, t_N]')},
      indépendant des horaires ; son attente est ${I('W = t_{i} - A')} si ${I('A \\in\\, ]t_{i-1}, t_i]')}. On appelle <strong>attente idéale</strong> ${I('\\bar{h}/2')} (celle qu’on aurait avec
      les mêmes bus parfaitement réguliers, ${I('\\bar{h}')} étant l’intervalle moyen) et <strong>Temps d’Attente Excédentaire</strong> ${I('\\text{EWT} = \\mathbb{E}[W] - \\bar{h}/2')}.
    </p>
  </div>

  <div class="box-flow box-sky">
    <div class="box-title">Lemme 2 (Version discrète, preuve élémentaire)</div>
    <p>
      ${D(`\\mathbb{E}[W] \\;=\\; \\frac{\\sum_{i=1}^N h_i^2}{2 \\sum_{i=1}^N h_i} \\;=\\; \\frac{\\overline{h^2}}{2\\, \\bar{h}}, \\qquad \\bar{h} = \\frac{1}{N}\\sum_i h_i,\\;\\; \\overline{h^2} = \\frac{1}{N}\\sum_i h_i^2.`)}
    </p>
    <p style="margin-bottom:0;">
      <em>Preuve.</em> Posons ${I('L = t_N - t_0 = \\sum_i h_i')}. Comme ${I('A')} est uniforme, ${I('\\mathbb{P}(A \\in\\, ]t_{i-1}, t_i]) = h_i / L')} : la probabilité de tomber dans un intervalle
      est proportionnelle à sa longueur. Sachant ${I('A \\in\\, ]t_{i-1}, t_i]')}, ${I('A')} est uniforme sur cet intervalle, donc ${I('W = t_i - A')} est uniforme sur ${I('[0, h_i[')}, de moyenne
      ${I('h_i/2')}. Par la formule des probabilités totales, ${I('\\mathbb{E}[W] = \\sum_i \\frac{h_i}{L} \\cdot \\frac{h_i}{2} = \\frac{\\sum_i h_i^2}{2L}')}. ${I('\\blacksquare')}
    </p>
  </div>

  <div class="box-flow box-sky">
    <div class="box-title">Théorème 2 (Formule de l’Attente Moyenne, Welding 1957 / Osuna–Newell 1972) — Version continue</div>
    <p>
      Si les intervalles sont i.i.d. de densité ${I('f_H')}, de moyenne ${I('\\mu_H = \\mathbb{E}[H] > 0')} et de variance ${I('\\sigma_H^2 = \\mathrm{Var}(H) < \\infty')}, alors (sur un horizon long) :
      ${D(`\\mathbb{E}[W] \\;=\\; \\frac{\\mathbb{E}[H^2]}{2\\,\\mathbb{E}[H]} \\;=\\; \\underbrace{\\frac{\\mathbb{E}[H]}{2}}_{\\text{attente idéale}} \\;+\\; \\underbrace{\\frac{\\mathrm{Var}(H)}{2\\,\\mathbb{E}[H]}}_{\\text{EWT}} \\;=\\; \\frac{\\mathbb{E}[H]}{2}\\Big(1 + \\mathrm{CV}_H^2\\Big), \\qquad \\mathrm{CV}_H = \\frac{\\sigma_H}{\\mu_H}.`)}
    </p>
    <ol>
      <li><strong>Loi biaisée par la longueur.</strong> Le Lemme 2 dit que l’intervalle contenant le voyageur est tiré avec une probabilité proportionnelle à sa longueur. Sur ${I('N')}
        intervalles, environ ${I('N f_H(h)\\, dh')} ont une longueur dans ${I('[h, h+dh]')} et occupent une durée ${I('h\\, N f_H(h)\\, dh')}, sur une durée totale ${I('N\\, \\mathbb{E}[H]')}
        (loi des grands nombres). La densité de l’intervalle « inspecté » est donc
        ${D(`f_{\\text{insp}}(h) \\;=\\; \\frac{h\\, f_H(h)}{\\mathbb{E}[H]}, \\qquad \\int_0^\\infty f_{\\text{insp}}(h)\\, dh = \\frac{\\mathbb{E}[H]}{\\mathbb{E}[H]} = 1.`)}
      </li>
      <li><strong>Attente conditionnelle.</strong> Comme dans le Lemme 2, ${I('\\mathbb{E}[W \\mid H_{\\text{insp}} = h] = h/2')}.</li>
      <li><strong>Espérance totale</strong> (on moyenne selon ${I('f_{\\text{insp}}')}, et non selon ${I('f_H')} : c’est tout le paradoxe) :
        ${D(`\\mathbb{E}[W] = \\int_0^\\infty \\frac{h}{2} \\cdot \\frac{h\\, f_H(h)}{\\mathbb{E}[H]}\\, dh \\;=\\; \\frac{1}{2\\,\\mathbb{E}[H]} \\int_0^\\infty h^2\\, f_H(h)\\, dh \\;=\\; \\frac{\\mathbb{E}[H^2]}{2\\,\\mathbb{E}[H]}.`)}
      </li>
      <li><strong>Décomposition (König–Huygens).</strong> ${I('\\mathrm{Var}(H) = \\mathbb{E}[H^2] - (\\mathbb{E}[H])^2')}, donc ${I('\\mathbb{E}[H^2] = (\\mathbb{E}[H])^2 + \\mathrm{Var}(H)')} ;
        en divisant par ${I('2\\mathbb{E}[H]')} on obtient la décomposition. Comme ${I('\\mathrm{Var}(H) \\ge 0')}, ${I('\\text{EWT} \\ge 0')}, avec égalité si et seulement si tous les
        intervalles sont égaux. ${I('\\blacksquare')}</li>
    </ol>
    <p style="margin-bottom:0;">
      <strong>Excédentaire par rapport à quoi ?</strong> Ici la référence est ${I('\\mathbb{E}[H]/2')} : l’EWT ne mesure que l’irrégularité. Les opérateurs (ex. Transport for London)
      prennent souvent l’attente <em>programmée</em> ${I('H_0/2')} : ${I('\\text{EWT}_{\\text{prog}} = \\mathbb{E}[W] - H_0/2')}. Les deux coïncident si ${I('\\mathbb{E}[H] = H_0')}
      (aucun service supprimé ni ajouté).
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Exemples chiffrés (vérifiés par Monte Carlo dans le notebook 02)</div>
    <ul style="margin-bottom:0;">
      <li><strong>(A) Régularité parfaite :</strong> ${I('h \\equiv 6')} : ${I('\\mathrm{Var} = 0')}, ${I('\\mathbb{E}[W] = 3.00')} min, EWT = 0.</li>
      <li><strong>(B) Accordéon 2 / 10 min :</strong> ${I('\\mathbb{E}[H] = 6')}, ${I('\\mathrm{Var}(H) = \\frac{(2-6)^2 + (10-6)^2}{2} = 16')}, d’où
        ${I('\\mathbb{E}[W] = 3 + \\frac{16}{12} = 4.33')} min (+44 %). Vérification par le Lemme 2 : ${I('\\frac{2^2 + 10^2}{2(2 + 10)} = \\frac{104}{24} = 4.33')} min.
        Monte Carlo (200 000 voyageurs) : 4,338 min.</li>
      <li><strong>(C) Intervalles de loi Gamma</strong> (moyenne 6, écart-type 3) : l’échantillon tiré donne ${I('\\bar{h} = 5.90')}, variance 8,96, théorie 3,710 min, Monte Carlo 3,706 min, EWT 0,759 min.</li>
      <li><strong>(D) Bus « au hasard » (Poisson) :</strong> intervalles exponentiels, ${I('\\mathrm{CV}_H = 1')}, donc ${I('\\mathbb{E}[W] = \\mathbb{E}[H]')} : on attend en moyenne un intervalle <em>entier</em>,
        deux fois l’attente idéale (cohérent avec l’absence de mémoire de la loi exponentielle).</li>
    </ul>
  </div>

  <div class="box-flow box-emerald">
    <div class="box-title">Lemme 3 (Pourquoi l’objectif du régulateur est quadratique)</div>
    <p style="margin-bottom:0;">
      Pour ${I('N')} intervalles, ${I('\\frac{1}{N}\\sum_i (h_i - H_0)^2 = \\widehat{\\mathrm{Var}}(h) + (\\bar{h} - H_0)^2')}, où ${I('\\widehat{\\mathrm{Var}}(h) = \\frac{1}{N}\\sum_i (h_i - \\bar{h})^2')}.
      <em>Preuve.</em> Écrivons ${I('h_i - H_0 = (h_i - \\bar{h}) + (\\bar{h} - H_0)')} et développons le carré : le terme croisé vaut
      ${I('\\frac{2}{N}(\\bar{h} - H_0)\\sum_i (h_i - \\bar{h}) = 0')} car ${I('\\sum_i (h_i - \\bar{h}) = 0')}. ${I('\\blacksquare')}
      <em>Conséquence :</em> à moyenne fixée ${I('\\bar{h} = H_0')} (cas d’une ligne sans suppression de service), minimiser ${I('\\sum (h - H_0)^2')} revient exactement à minimiser la variance,
      donc l’EWT ${I('= \\widehat{\\mathrm{Var}}/(2\\bar h)')}. Si la moyenne peut bouger, l’objectif quadratique pénalise en plus l’écart de fréquence, ce qui est souhaitable.
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Pourquoi c’est utile sur le terrain</div>
    <p style="margin-bottom:0;">
      À nombre de bus égal, réduire la variance des intervalles réduit l’attente de <em>tous</em> les voyageurs : c’est un gain gratuit en offre. L’EWT est d’ailleurs l’indicateur
      contractuel de nombreux réseaux à haute fréquence, mesuré à partir des seuls instants de passage ${I('t_i')} grâce au Lemme 2.
    </p>
  </div>

  <h2><span class="num-tag">4.</span> Modèle MIQP à Horizon Glissant (MPC) et Calcul du Big-M Serré</h2>
  <div style="break-inside:avoid;">
  <p>
    En temps réel, le poste de commande centralisé (PCC) ré-optimise toutes les 30 secondes sur un horizon glissant des ${I('K')} prochains
    arrêts (<em>Model Predictive Control</em> : on optimise tout l’horizon, on applique seulement les décisions immédiates, puis on recommence avec
    les nouvelles positions GPS). Il décide conjointement du maintien continu ${I('u_{v,s} \\in [0, U_{\\max}]')} et du
    retournement anticipé ${I('y_{v,s} \\in \\{0, 1\\}')} :
  </p>
  ${D(`\\begin{aligned}
    \\min_{d, h, u, y} \\quad & \\sum_{v, s} w_{\\text{ewt}}\\, (h_{v,s} - H_0)^2 \\;+\\; \\sum_{v, s} w_{\\text{hold}}\\, n_{v,s}^{\\text{bord}}\\, u_{v,s}^2 \\;+\\; \\sum_{v, s} C_{\\text{turn}}\\, y_{v,s} \\\\[4pt]
    \\text{s.c.} \\quad
    & -M_{v,s}\\, y_{v,s} \\;\\le\\; g_{v,s} := d_{v,s} - \\big(d_{v,s-1} + T_{v,s} + \\tau_0 + \\rho_s\\, h_{v,s} + u_{v,s}\\big) \\;\\le\\; M_{v,s}\\, y_{v,s} \\\\
    & h_{v,s} = d_{v,s} - d_{v-1,s}, \\qquad h_{v,s} \\ge h_{\\min} \\\\
    & 0 \\le u_{v,s} \\le U_{\\max}, \\qquad \\sum_{s} y_{v,s} \\le 1, \\qquad y_{v,s} \\in \\{0, 1\\}.
  \\end{aligned}`)}
  </div>
  <p>
    <strong>Lecture de chaque terme :</strong> le premier pénalise l’irrégularité (donc l’EWT, Lemme 3) ; le deuxième la gêne des ${I('n_{v,s}^{\\text{bord}}')}
    voyageurs qu’un maintien fait attendre ; le troisième le coût d’un retournement. ${I('g_{v,s}')} est l’écart entre le départ réel et le départ « physique » du Lemme 1
    augmenté du maintien. La contrainte ${I('h_{v,s} \\ge h_{\\min}')} interdit les dépassements.
  </p>

  <div class="box-flow box-sky">
    <div class="box-title">Proposition 2 (Convexité : le MIQP est convexe et sa relaxation est un QP convexe)</div>
    <p style="margin-bottom:0;">
      <em>Énoncé.</em> Si l’on remplace ${I('y \\in \\{0,1\\}')} par ${I('y \\in [0,1]')}, on obtient un problème d’optimisation convexe : tout minimum local est global.
      <em>Preuve.</em> (1) ${I('t \\mapsto t^2')} est convexe et la composée d’une fonction convexe avec une fonction affine est convexe : ${I('(h - H_0)^2')} et ${I('u^2')} sont convexes.
      (2) Une somme de fonctions convexes à coefficients ${I('w_{\\text{ewt}} > 0')}, ${I('w_{\\text{hold}} n^{\\text{bord}} \\ge 0')} est convexe ; le terme ${I('C_{\\text{turn}} y')} est linéaire.
      De façon équivalente, la hessienne est diagonale à coefficients ${I('2w_{\\text{ewt}}')}, ${I('2w_{\\text{hold}} n^{\\text{bord}}')} et ${I('0')}, donc semi-définie positive.
      (3) Toutes les contraintes sont linéaires (${I('\\rho_s')}, ${I('T_{v,s}')}, ${I('M_{v,s}')} sont des données) : l’ensemble réalisable est un polyèdre, donc convexe.
      (4) Si ${I('z')} est un minimum local et ${I('z\'')} un point réalisable meilleur, la convexité donne ${I('f(z + t(z\' - z)) \\le (1-t) f(z) + t f(z\') < f(z)')} pour ${I('t \\in\\, ]0,1]')}, avec des
      points réalisables arbitrairement proches de ${I('z')} : contradiction. ${I('\\blacksquare')} Chaque nœud du branch-and-bound est donc un QP convexe résolu à l’optimum global,
      et Gurobi certifie l’optimalité globale du MIQP (dit <strong>MIQP convexe</strong>).
    </p>
  </div>

  <div class="box-flow box-sky">
    <div class="box-title">Lemme 4 (Validité du Big-M) et Proposition 3 (un M plus petit donne une meilleure relaxation)</div>
    <p>
      Supposons des bornes physiques ${I('d_{v,s}^{\\min} \\le d_{v,s} \\le d_{v,s}^{\\max}')}, ${I('h_{\\min} \\le h_{v,s} \\le H_{\\max}')}, ${I('0 \\le u_{v,s} \\le U_{\\max}')}. Posons
      ${D(`G^+_{v,s} = d_{v,s}^{\\max} - \\big(d_{v,s-1}^{\\min} + T_{v,s} + \\tau_0 + \\rho_s h_{\\min}\\big), \\qquad G^-_{v,s} = \\big(d_{v,s-1}^{\\max} + T_{v,s} + \\tau_0 + \\rho_s H_{\\max} + U_{\\max}\\big) - d_{v,s}^{\\min}.`)}
      <strong>Lemme 4.</strong> Avec ${I('M_{v,s} \\ge \\max(G^+_{v,s}, G^-_{v,s})')} : si ${I('y_{v,s} = 0')}, la contrainte impose ${I('g_{v,s} = 0')} (physique normale) ; si ${I('y_{v,s} = 1')}, elle
      n’exclut aucun point respectant les bornes physiques.
      <em>Preuve.</em> ${I('y = 0')} : ${I('0 \\le g \\le 0')}. ${I('y = 1')} : pour tout point dans les bornes, ${I('g')} est maximal quand ${I('d_{v,s}')} est maximal et le reste minimal, donc
      ${I('g \\le G^+ \\le M')} ; symétriquement ${I('g \\ge -G^- \\ge -M')}. La contrainte ${I('|g| \\le M')} est donc automatiquement satisfaite. ${I('\\blacksquare')}
    </p>
    <p style="margin-bottom:0;">
      <strong>Proposition 3.</strong> Notons ${I('P_M = \\{(z, y) : |g(z)| \\le M y,\\; y \\in [0,1]\\}')} l’ensemble relâché. Si ${I('M \\le M\'')} alors ${I('P_M \\subseteq P_{M\'}')},
      donc la borne inférieure de la relaxation avec ${I('M')} est supérieure ou égale à celle avec ${I('M\'')}. <em>Preuve :</em> ${I('|g| \\le M y \\le M\' y')} car ${I('y \\ge 0')} ;
      minimiser sur un ensemble plus petit donne une valeur plus grande. ${I('\\blacksquare')} <em>Exemple :</em> avec ${I('M = 10^6')}, ${I('y = 10^{-5}')} autorise déjà ${I('|g| \\le 10')} min
      pour un coût de seulement ${I('10^{-5}\\, C_{\\text{turn}}')} : la relaxation « triche » presque gratuitement et le branch-and-bound doit explorer beaucoup plus de nœuds.
      Ordre de grandeur réaliste : ${I('M_{v,s} \\approx T_{\\text{boucle sautée}} + \\Delta_{\\text{retard max}} \\approx 20 + 15 = 35')} min.
    </p>
  </div>

  <div class="box-flow box-sky">
    <div class="box-title">Pourquoi la propagation doit être une égalité (et pas seulement « ≥ »)</div>
    <p style="margin-bottom:0;">
      Avec la seule inégalité ${I('d_{v,s} \\ge d_{v,s-1} + T + \\tau_0 + \\rho h + u')}, le point ${I('d_{v,s} = \\text{(membre de droite)} + e')} avec ${I('e > 0')} reste réalisable :
      c’est un maintien supplémentaire ${I('e')} qui n’apparaît pas dans l’objectif. Le solveur peut donc réguler <em>gratuitement</em>, et une « ligne non régulée » (${I('u \\equiv 0')})
      modélisée ainsi serait en fait secrètement régulée (le notebook 02 a mesuré jusqu’à 2,86 min de tels maintiens cachés). Avec la double inégalité Big-M, ${I('y = 0')} force
      ${I('g = 0')} : tout retard volontaire passe par ${I('u')}, qui est pénalisé.
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Résultat chiffré du notebook 02 (4 bus, 6 stations, ${I('\\rho = 0.22')}, retard initial de +2,5 min sur le bus 1)</div>
    <p style="margin-bottom:0;">
      <strong>Sans régulation</strong> (même physique, aucun maintien) : le bus 2 rattrape le bus 1 (intervalle collé à ${I('h_{\\min} = 0.5')} min) et le trou devant
      le bus 1 grandit jusqu’à 14,66 min ; EWT ${I('= 1.159')} min. <strong>Avec le MPC</strong> (QP sans retournement, poids 10 et 1,5) : EWT ${I('= 0.072')} min (<strong>−93,8 %</strong>),
      pire intervalle 9,31 min, plus petit intervalle 5,62 min. Le MPC ne peut que <em>retarder</em> : il retient le bus 0 (0,96 min, devant le retardataire, pour
      réduire le trou) et les bus 2 et 3 (2,12 et 1,95 min à la première station, puis des maintiens décroissants) pour qu’ils ne rattrapent pas le bus 1.
    </p>
  </div>

  <h2><span class="num-tag">5.</span> Maintien Optimal par KKT et Preuves de Stabilité (γ &gt; ρ)</h2>
  <p>
    Lorsqu’on n’effectue pas de retournement (${I('y_{v,s} = 0')}), le cœur du contrôleur est un problème quadratique sur
    la durée de maintien ${I('u_{v,s}')}. <strong>Intuition :</strong> retenir un bus qui colle trop au précédent rétablit l’espacement, mais fait attendre ses
    voyageurs ; le poids ${I('\\alpha')} règle ce compromis. On résout d’abord le problème à un pas (Partie A), puis on étudie ce que devient la ligne
    quand on applique cette règle à chaque arrêt (Parties B et C).
  </p>

  <div class="box-flow box-emerald">
    <div class="box-title">Théorème 3 (Loi de Maintien Optimale KKT, avec tous les cas de bord) — Énoncé et preuve</div>
    <p>
      À la station ${I('s')}, l’écart prévu avant maintien est ${I('\\tilde{\\varepsilon}_{v,s}')} (intervalle naturel ${I('\\tilde{h}_{v,s} = H_0 + \\tilde{\\varepsilon}_{v,s}')}). Maintenir ${I('u')} minutes
      retarde le départ de ${I('u')}, donc l’écart devient ${I('\\tilde{\\varepsilon}_{v,s} + u')}. On résout
      ${D(`\\min_{u \\in \\mathbb{R}} \\; f(u) = \\frac{1}{2}\\big(\\tilde{\\varepsilon} + u\\big)^2 + \\frac{\\alpha}{2}\\, u^2 \\qquad \\text{s.c.}\\quad g_1(u) = -u \\le 0, \\quad g_2(u) = u - U_{\\max} \\le 0.`)}
      <strong>Énoncé.</strong> Avec ${I('\\gamma = \\frac{1}{1+\\alpha}')}, la solution est unique et vaut ${I('u^* = \\min\\big(U_{\\max},\\, \\max(0,\\, -\\gamma \\tilde{\\varepsilon})\\big)')}, avec les multiplicateurs :
    </p>
    ${D(`\\begin{array}{lll}
      \\text{(a) } \\tilde{\\varepsilon} \\ge 0 : & u^* = 0, & \\mu_1 = \\tilde{\\varepsilon},\\; \\mu_2 = 0 ; \\\\[2pt]
      \\text{(b) } -(1+\\alpha) U_{\\max} < \\tilde{\\varepsilon} < 0 : & u^* = -\\gamma \\tilde{\\varepsilon}, & \\mu_1 = \\mu_2 = 0 ; \\\\[2pt]
      \\text{(c) } \\tilde{\\varepsilon} \\le -(1+\\alpha) U_{\\max} : & u^* = U_{\\max}, & \\mu_1 = 0,\\; \\mu_2 = -\\tilde{\\varepsilon} - (1+\\alpha) U_{\\max}.
    \\end{array}`)}
    <p>(a) : bus en retard ou à l’heure, on ne le retient pas ; (b) : bus un peu en avance, maintien proportionnel ; (c) : bus très en avance, maintien plafonné.</p>
    <ol>
      <li><strong>Les conditions KKT sont nécessaires et suffisantes.</strong> ${I('f\'\'(u) = 1 + \\alpha > 0')} : ${I('f')} est strictement convexe ; les contraintes sont affines
        (donc qualifiées). Pour un problème convexe à contraintes affines, un point est optimal si et seulement s’il existe ${I('\\mu_1, \\mu_2 \\ge 0')} vérifiant les conditions KKT ;
        la stricte convexité donne l’unicité.</li>
      <li><strong>Conditions KKT.</strong> Lagrangien ${I('\\mathcal{L} = f(u) - \\mu_1 u + \\mu_2 (u - U_{\\max})')}. Stationnarité :
        ${I('(\\tilde{\\varepsilon} + u) + \\alpha u - \\mu_1 + \\mu_2 = 0')}, soit ${I('(1+\\alpha) u = -\\tilde{\\varepsilon} + \\mu_1 - \\mu_2')}. Écarts complémentaires :
        ${I('\\mu_1 u = 0')}, ${I('\\mu_2 (u - U_{\\max}) = 0')}. Réalisabilité : ${I('0 \\le u \\le U_{\\max}')}, ${I('\\mu_1, \\mu_2 \\ge 0')}.</li>
      <li><strong>Vérification cas par cas.</strong> (a) ${I('u = 0')}, ${I('\\mu_2 = 0')} : la stationnarité donne ${I('\\mu_1 = \\tilde{\\varepsilon}')}, admissible ssi ${I('\\tilde{\\varepsilon} \\ge 0')}.
        (b) ${I('\\mu_1 = \\mu_2 = 0')} : ${I('u = -\\tilde{\\varepsilon}/(1+\\alpha) = -\\gamma\\tilde{\\varepsilon}')}, admissible ssi ${I('0 < -\\gamma\\tilde{\\varepsilon} < U_{\\max}')}.
        (c) ${I('u = U_{\\max}')}, ${I('\\mu_1 = 0')} : ${I('\\mu_2 = -\\tilde{\\varepsilon} - (1+\\alpha) U_{\\max}')}, admissible ssi ${I('-\\gamma\\tilde{\\varepsilon} \\ge U_{\\max}')}.
        Les trois cas couvrent toutes les valeurs de ${I('\\tilde{\\varepsilon}')} et se recollent en la projection annoncée. ${I('\\blacksquare')}</li>
    </ol>
    <p style="margin-bottom:0;">
      <strong>Sens des multiplicateurs :</strong> ${I('\\mu_2 = -\\frac{d f^*}{d U_{\\max}}')} est le gain marginal d’une minute de maintien autorisée en plus ; ${I('\\mu_1')} mesure combien on voudrait
      « avancer » un bus en retard (ce que le maintien ne permet pas). <strong>Exemple</strong> (${I('\\gamma = 0.55')}, soit ${I('\\alpha = 0.818')}, ${I('U_{\\max} = 2.5')}) :
      ${I('\\tilde{\\varepsilon} = -3')} → ${I('u^* = 1.65')} min (cas b) ; ${I('\\tilde{\\varepsilon} = -6')} → ${I('-\\gamma\\tilde{\\varepsilon} = 3.3 > 2.5')}, donc ${I('u^* = 2.5')} et
      ${I('\\mu_2 = 6 - 1.818 \\times 2.5 = 1.45')} (cas c) ; ${I('\\tilde{\\varepsilon} = +2')} → ${I('u^* = 0')}, ${I('\\mu_1 = 2')} (cas a).
    </p>
  </div>

  <div class="box-flow box-emerald">
    <div class="box-title">Théorème 4 (Critère Spectral de Stabilité en Boucle Fermée : γ &gt; ρ) — Énoncé et preuve</div>
    <p>
      <strong>Modèle.</strong> On applique à chaque arrêt la loi linéaire ${I('u_{v,s} = -\\gamma\\, \\varepsilon_{v,s-1}')} (écart mesuré à la station précédente). On suppose une régulation
      bilatérale autour d’une marge de temps de parcours (${I('u < 0')} signifie « consommer de la marge ») et l’on ignore la projection : c’est le régime linéaire, valable pour
      de petites perturbations. <strong>Énoncé.</strong> Pour une flotte de ${I('V')} bus, ${I('\\varepsilon_{v,s} \\to 0')} quand ${I('s \\to \\infty')} pour toute perturbation initiale si et seulement si
      ${I('|\\lambda_{\\text{CL}}| < 1')}, où ${I('\\lambda_{\\text{CL}} = \\frac{1-\\gamma}{1-\\rho}')} ; pour ${I('\\gamma \\in\\, ]0,1[')}, cela équivaut à ${I('\\gamma > \\rho')}, soit ${I('\\alpha < \\frac{1-\\rho}{\\rho}')}.
    </p>
    <ol>
      <li><strong>Récurrence en boucle fermée.</strong> Le maintien s’ajoute au départ : ${I('d_{v,s} = d_{v,s-1} + T_s + \\tau_0 + \\rho h_{v,s} + u_{v,s}')}. En soustrayant l’équation du
        véhicule ${I('v-1')} comme dans la Proposition 1, <strong>les maintiens des deux véhicules apparaissent</strong> :
        ${D(`(1 - \\rho)\\, \\varepsilon_{v,s} \\;=\\; \\varepsilon_{v,s-1} - \\rho\\, \\varepsilon_{v-1,s} + u_{v,s} - u_{v-1,s} \\;=\\; (1 - \\gamma)\\, \\varepsilon_{v,s-1} - \\rho\\, \\varepsilon_{v-1,s} + \\gamma\\, \\varepsilon_{v-1,s-1}.`)}
      </li>
      <li><strong>Forme matricielle.</strong> Posons ${I('\\boldsymbol{\\varepsilon}_s = (\\varepsilon_{0,s}, \\dots, \\varepsilon_{V-1,s})^\\top')}. La récurrence s’écrit
        ${I('(1-\\rho) \\boldsymbol{\\varepsilon}_s + \\rho N \\boldsymbol{\\varepsilon}_s = ((1-\\gamma) I + \\gamma N) \\boldsymbol{\\varepsilon}_{s-1}')}, où ${I('N')} est la matrice de décalage
        (${I('(N\\boldsymbol{\\varepsilon})_v = \\varepsilon_{v-1}')}, ${I('\\varepsilon_{-1} = 0')}). La matrice ${I('(1-\\rho)I + \\rho N')} est triangulaire inférieure de diagonale ${I('1-\\rho > 0')}, donc inversible, et
        ${D(`\\boldsymbol{\\varepsilon}_s = A\\, \\boldsymbol{\\varepsilon}_{s-1}, \\qquad A = \\big((1-\\rho) I + \\rho N\\big)^{-1} \\big((1-\\gamma) I + \\gamma N\\big).`)}
      </li>
      <li><strong>Spectre.</strong> Produits et inverses de matrices triangulaires inférieures restent triangulaires inférieurs, et la diagonale du produit est le produit des diagonales :
        ${I('A')} est triangulaire inférieure de diagonale constante ${I('\\frac{1-\\gamma}{1-\\rho}')}. Les valeurs propres d’une matrice triangulaire étant ses coefficients diagonaux,
        le spectre de ${I('A')} est ${I('\\{\\lambda_{\\text{CL}}\\}')}.</li>
      <li><strong>Convergence.</strong> ${I('\\boldsymbol{\\varepsilon}_s = A^s \\boldsymbol{\\varepsilon}_0')} et ${I('A^s \\to 0')} si et seulement si le rayon spectral de ${I('A')} est ${I('< 1')}
        (théorème classique, via la décomposition de Jordan : les termes sont de la forme ${I('s^k \\lambda^s')}, qui tendent vers 0 ssi ${I('|\\lambda| < 1')}).</li>
      <li><strong>Traduction.</strong> Comme ${I('0 < \\gamma < 1')}, ${I('1 - \\gamma > 0')} et ${I('|\\lambda_{\\text{CL}}| < 1 \\iff 1 - \\gamma < 1 - \\rho \\iff \\gamma > \\rho \\iff \\frac{1}{1+\\alpha} > \\rho \\iff \\alpha < \\frac{1-\\rho}{\\rho}')}. ${I('\\blacksquare')}</li>
    </ol>
    <p style="margin-bottom:0;">
      Sans régulation (${I('\\gamma = 0')}), on retrouve ${I('\\lambda = \\frac{1}{1-\\rho} > 1')} (Théorème 1). <strong>Numériquement</strong> (${I('\\rho = 0.25')}, écart initial 2,5 min sur le bus de tête) :
      avec ${I('\\gamma = 0.20')}, ${I('\\lambda_{\\text{CL}} = 0.8/0.75 = 1.067')} et l’écart passe à 3,45 min en 5 stations (instable) ; avec ${I('\\gamma = 0.55')},
      ${I('\\lambda_{\\text{CL}} = 0.45/0.75 = 0.60')} et il tombe à ${I('2.5 \\times 0.6^5 = 0.19')} min.
    </p>
  </div>

  <div class="box-flow box-emerald">
    <div class="box-title">Théorème 5 (Stabilité « en Chaîne » par Fonction de Transfert) — Énoncé et preuve</div>
    <p>
      Le Théorème 4 garantit l’extinction pour une flotte finie, mais une perturbation peut transitoirement grossir en passant de bus en bus (les termes ${I('s^k \\lambda^s')}).
      Pour une flotte longue, on veut qu’aucun motif ne s’amplifie. <strong>Énoncé.</strong> Pour une flotte infinie, la récurrence de boucle fermée n’amplifie aucun motif
      sinusoïdal en ${I('v')} si et seulement si ${I('\\gamma(1-\\gamma) \\ge \\rho(1-\\rho)')}, c’est-à-dire (pour ${I('\\rho < 1/2')}) ${I('\\rho \\le \\gamma \\le 1-\\rho')}.
    </p>
    <ol>
      <li><strong>Fonction génératrice.</strong> Posons ${I('E_s(z) = \\sum_{v \\ge 0} \\varepsilon_{v,s} z^v')}. Multiplier la récurrence par ${I('z^v')} et sommer donne, puisque
        ${I('\\sum_v \\varepsilon_{v-1,s} z^v = z E_s(z)')} :
        ${D(`(1-\\rho) E_s + \\rho z E_s = (1-\\gamma) E_{s-1} + \\gamma z E_{s-1} \\quad\\Longrightarrow\\quad E_s(z) = G(z)\\, E_{s-1}(z), \\qquad G(z) = \\frac{1-\\gamma+\\gamma z}{1-\\rho+\\rho z}.`)}
      </li>
      <li><strong>Gain d’un motif.</strong> Pour un motif ${I('\\varepsilon_{v} \\propto e^{i\\theta v}')} (on prend ${I('z = e^{i\\theta}')}, ${I('\\theta = \\pi')} étant le motif alterné de l’accordéon), le gain
        par station est ${I('|G(e^{i\\theta})|')}. Calculons ${I('|1 - \\gamma + \\gamma e^{i\\theta}|^2 = (1-\\gamma)^2 + \\gamma^2 + 2\\gamma(1-\\gamma)\\cos\\theta')} ; comme
        ${I('(1-\\gamma)^2 + \\gamma^2 + 2\\gamma(1-\\gamma) = 1')}, cela vaut ${I('1 - 2\\gamma(1-\\gamma)(1 - \\cos\\theta)')}. Même calcul au dénominateur :
        ${D(`|G(e^{i\\theta})|^2 = \\frac{1 - 2\\gamma(1-\\gamma)(1 - \\cos\\theta)}{1 - 2\\rho(1-\\rho)(1 - \\cos\\theta)}.`)}
        Le dénominateur est ${I('\\ge 1 - 4\\rho(1-\\rho) = (1-2\\rho)^2 > 0')} pour ${I('\\rho \\ne 1/2')}.</li>
      <li><strong>Conclusion.</strong> Pour ${I('\\theta \\ne 0')}, ${I('1 - \\cos\\theta > 0')}, donc ${I('|G| \\le 1 \\iff \\gamma(1-\\gamma) \\ge \\rho(1-\\rho)')}. Enfin
        ${I('\\gamma(1-\\gamma) - \\rho(1-\\rho) = (\\gamma - \\rho)(1 - \\gamma - \\rho)')}, positif ssi ${I('\\gamma')} est entre ${I('\\rho')} et ${I('1-\\rho')}. ${I('\\blacksquare')}</li>
    </ol>
    <p style="margin-bottom:0;">
      <strong>Lectures.</strong> Sans régulation, ${I('|G(-1)| = \\frac{1}{1-2\\rho} = 2')} pour ${I('\\rho = 0.25')} : le motif alterné double à chaque station. Avec ${I('\\gamma = 0.55')} :
      ${I('0.25 \\le 0.55 \\le 0.75')}, la ligne est stable dans les deux sens. Un gain trop fort (${I('\\gamma > 1-\\rho')}) sur-corrige et crée lui-même une oscillation.
      Enfin ${I('G(1) = 1')} : la somme ${I('\\sum_v \\varepsilon_{v,s}')} est conservée (Corollaire 1). Le régulateur ne fait pas disparaître le retard, il l’<em>étale</em> vers l’arrière
      de la flotte, où il est absorbé au terminus par le temps de battement.
    </p>
  </div>

  <div class="box box-amber">
    <div class="box-title">Pourquoi c’est utile sur le terrain</div>
    <p style="margin-bottom:0;">
      Le réglage du régulateur se ramène à un seul nombre : le gain ${I('\\gamma')}. Il doit dépasser ${I('\\rho')} (sinon la ligne reste instable) sans dépasser ${I('1-\\rho')}
      (sinon on crée des oscillations), et le plafond ${I('U_{\\max}')} se choisit en lisant ${I('\\mu_2')} : s’il est souvent positif, autoriser plus de maintien améliore la régularité.
    </p>
  </div>

  <h2><span class="num-tag">6.</span> Architecture Hybride Temps Réel (&lt; 2 s) et Code Pyomo + Gurobi</h2>
  <p>
    En exploitation réelle, le PCC dispose d’un budget de calcul de <strong>2 secondes maximum</strong> entre deux actualisations GPS.
    L’architecture combine donc : (1) un démarrage à chaud (<em>warm-start</em>) par la loi KKT analytique ${I('u^* = \\text{proj}(-\\gamma \\varepsilon)')} du Théorème 3,
    calculée en une milliseconde ; (2) le filtrage des 2 ou 3 stations éligibles au retournement (quais équipés d’aiguillages), afin de n’avoir que
    4 à 8 variables binaires ${I('y_{v,s}')} ; et (3) la résolution du MIQP convexe (Proposition 2) par Gurobi avec une limite de temps stricte.
  </p>

  <div class="algo">
    <div class="algo-hdr">PYTHON · RÉGULATEUR MIQP À HORIZON GLISSANT (PYOMO + GUROBI)</div>
<pre class="code-pre">import pyomo.environ as pyo

m = pyo.ConcreteModel("Regulation_Temps_Reel_DS23")
m.d = pyo.Var(V, S, domain=pyo.NonNegativeReals)          # instant de départ du véhicule v à la station s
m.h = pyo.Var(V, S, bounds=(h_min, None))                 # intervalle h[v,s] = d[v,s] - d[v-1,s]
m.u = pyo.Var(V, S, bounds=(0, U_max))                    # maintien volontaire (holding) en minutes
m.y = pyo.Var(V, S_turn, domain=pyo.Binary)               # 1 si retournement anticipé (short-turn)

def ecart(m, v, s):                                       # g[v,s] = d[v,s] - (physique normale + maintien)
    return m.d[v, s] - (m.d[v, s-1] + T[v, s] + tau0 + rho[s] * m.h[v, s] + m.u[v, s])
def bigM(m, v, s):                                        # 0 hors stations de retournement
    return M_serre[v, s] * m.y[v, s] if s in S_turn else 0

m.def_h = pyo.Constraint(V, S, rule=lambda m, v, s:
    m.h[v, s] == m.d[v, s] - (m.d[v-1, s] if v > 0 else d_prev[s]))
# Propagation : égalité si y = 0, désactivée (|g| <= M, Lemme 4) si y = 1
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
