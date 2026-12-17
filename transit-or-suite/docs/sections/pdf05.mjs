import { I, D, wrapDoc } from './shared.mjs';

export const pdf05 = wrapDoc(
  '05 · Prévision d’Absentéisme ML → Réserve Newsvendor — Cours Complet Predict-then-Optimize',
  '#a855f7',
  'CHANTIER DS #6 · MACHINE LEARNING ORIENTÉ DÉCISION & COUPLAGE VERS DS #1',
  'Cours mathématique intégral du couplage ML → Recherche Opérationnelle : dictionnaire des notations, preuve algébrique exacte de l’équivalence Coût Brut / Coût Net du Newsvendor, DEUX preuves d’optimalité (cas discret entier exact sans arrondi avec exemple numérique complet + cas continu par Leibniz), intégration complète du déficit espéré gaussien, preuve d’optimalité bayésienne de la Pinball Loss, preuve exacte de rang en échantillon fini de la Prédiction Conforme, unicité axiomatique de SHAP et code LightGBM + Conformal en français.',
  [
    'Équivalence Brut / Net',
    'Newsvendor Discret & Continu',
    'Intégrale Gaussienne',
    'Preuve Pinball Loss',
    'Prédiction Conforme',
    'Axiomes SHAP',
  ],
  `
  <h2><span class="num-tag">1.</span> Problème Métier et Dictionnaire Complet des Notations</h2>
  <p>
    Chaque matin, un nombre aléatoire ${I('\\tilde{A}_t \\in \\mathbb{Z}_+')} de conducteurs se déclare absent (maladie, grippe saisonnière,
    intempéries, fatigue accumulée par le roulement DS #1). Pour éviter d’annuler des courses commerciales, l’opérateur doit décider
    <strong>à l’avance</strong> du nombre entier ${I('R \\in \\mathbb{Z}_+')} de conducteurs de <strong>réserve</strong> (astreinte au dépôt).
    Trop de réserve coûte des salaires payés à vide ; trop peu de réserve provoque des suppressions de tramways lourdement pénalisées par
    l’autorité organisatrice (SLA). Le chantier <strong>DS #6</strong> relie rigoureusement le Machine Learning probabiliste au modèle d’optimisation
    de <strong>DS #1</strong>.
  </p>

  <table class="flow-table">
    <thead>
      <tr><th>Symbole</th><th>Type / Unité</th><th>Signification exacte et valeurs de la démo</th></tr>
    </thead>
    <tbody>
      <tr><td class="nowrap">${I('\\tilde{A}_t \\ge 0')}</td><td>Variable aléatoire</td><td>Nombre de conducteurs absents le jour ${I('t')}, de fonction de répartition ${I('F_t(a) = \\mathbb{P}(\\tilde{A}_t \\le a)')} et de moyenne ${I('\\mu_t = \\mathbb{E}[\\tilde{A}_t]')}.</td></tr>
      <tr><td class="nowrap">${I('R \\in \\mathbb{Z}_+')}</td><td>Décision entière</td><td>Taille du vivier de réserve (nombre de conducteurs placés en astreinte pour le jour ${I('t')}).</td></tr>
      <tr><td class="nowrap">${I('c_o > 0')}</td><td>€/conducteur</td><td><strong>Coût de sur-effectif</strong> (<em>overage</em>) : coût d’un réserviste payé à ne pas conduire (${I('c_o = 260\\,\\text{EUR}')}).</td></tr>
      <tr><td class="nowrap">${I('c_u > 0')}</td><td>€/course manquée</td><td><strong>Coût de sous-effectif</strong> (<em>underage</em>) : pénalité nette SLA + surcoût d’une course non couverte (${I('c_u = 1\\,400\\,\\text{EUR}')}).</td></tr>
      <tr><td class="nowrap">${I('c_s,\\; c_{\\text{pen}} > 0')}</td><td>Coût Brut (€)</td><td>Paramètres de la formulation « Coût Brut » : coût fixe d’un réserviste engagé (${I('c_s')}) et pénalité brute par course non couverte (${I('c_{\\text{pen}}')}).</td></tr>
      <tr><td class="nowrap">${I('C_{\\text{net}}(R),\\; \\Delta C(R)')}</td><td>Coût espéré (€)</td><td>Coût net espéré pour une réserve ${I('R')} et coût marginal discret ${I('\\Delta C(R) = C_{\\text{net}}(R+1) - C_{\\text{net}}(R)')} (différence finie avant).</td></tr>
      <tr><td class="nowrap">${I('q^* = \\frac{c_u}{c_u + c_o}')}</td><td>Fractile critique</td><td>Quantile optimal exact de la loi des absences : ici ${I('q^* = 1400 / (1400 + 260) = \\mathbf{0.8434}')} (<strong>P84,3</strong>).</td></tr>
      <tr><td class="nowrap">${I('\\phi(u),\\; \\Phi(z),\\; \\sigma')}</td><td>Loi ${I('\\mathcal{N}(\\mu,\\sigma^2)')}</td><td>Densité ${I('\\phi(u) = \\frac{1}{\\sqrt{2\\pi}} e^{-u^2/2}')}, répartition ${I('\\Phi(z) = \\int_{-\\infty}^z \\phi(u)\\,du')} de ${I('\\mathcal{N}(0,1)')}, écart-type ${I('\\sigma > 0')} et score centré-réduit ${I('z = (R-\\mu)/\\sigma')}.</td></tr>
      <tr><td class="nowrap">${I('\\mathcal{L}_q(y, \\hat{y})')}</td><td>Perte ML</td><td><strong>Pinball Loss</strong> (perte quantile asymétrique) de niveau ${I('q \\in ]0,1[')} comparant la vraie absence ${I('y')} à la prédiction ${I('\\hat{y}')}.</td></tr>
      <tr><td class="nowrap">${I('(X_i, Y_i),\\; E_i,\\; E_{(k)},\\; \\hat{Q}')}</td><td>Calibration Conforme</td><td>${I('n')} jours de calibration, résidus signés ${I('E_i = Y_i - \\hat{f}(X_i)')}, statistiques d’ordre triées ${I('E_{(1)} \\le \\dots \\le E_{(n)}')}, rang ${I('k = \\lceil(1-\\alpha)(n+1)\\rceil')} et marge conforme ${I('\\hat{Q} = E_{(k)}')} (niveau garanti ${I('1-\\alpha')}).</td></tr>
      <tr><td class="nowrap">${I('F,\\; S,\\; \\phi_k(f,x),\\; v_x(S)')}</td><td>Variables SHAP</td><td>Ensemble des ${I('p')} variables explicatives (${I('F = \\{1,\\dots,p\\}')}), sous-ensemble/coalition ${I('S \\subseteq F')}, contribution de Shapley ${I('\\phi_k')} (base ${I('\\phi_0 = \\mathbb{E}[\\hat{f}]')}), espérance conditionnelle ${I('v_x(S)')} ; dans TreeSHAP : ${I('T')} arbres, ${I('L')} feuilles max, profondeur ${I('D')}.</td></tr>
    </tbody>
  </table>

  <h2><span class="num-tag">2.</span> Équivalence Algébrique Exacte : Coût Net vs. Coût Brut du Newsvendor</h2>
  <p>
    Deux écritures du coût du vendeur de journaux (<em>Newsvendor</em>) coexistent dans la littérature : le <strong>Coût Net</strong> (pénalisant
    le surplus ${I('(R - \\tilde{A}_t)_+')} et le déficit ${I('(\\tilde{A}_t - R)_+')}) et le <strong>Coût Brut</strong> (payant chaque réserviste
    engagé ${I('c_s R')} plus une pénalité ${I('c_{\\text{pen}}')} par course annulée). Démontrons qu’elles sont <strong>100% identiques</strong> !
  </p>
  <p>
    Partons de l’identité algébrique ponctuelle valable pour <em>tous</em> réels ${I('R, a')} :
    ${I('(R - a)_+ - (a - R)_+ = R - a')}.
    <em>Vérification exhaustive des deux cas :</em>
    (1) si ${I('a \\le R')}, alors ${I('(R-a)_+ = R-a')} et ${I('(a-R)_+ = 0')}, d’où membre gauche ${I('= (R-a) - 0 = R - a')} ;
    (2) si ${I('a > R')}, alors ${I('(R-a)_+ = 0')} et ${I('(a-R)_+ = a-R')}, d’où membre gauche ${I('= 0 - (a-R) = R - a')}.
    Réarrangeons en ${I('(R - a)_+ = R - a + (a - R)_+')} et substituons dans le coût net ${I('C_{\\text{net}}(R) = c_o\\,\\mathbb{E}[(R-\\tilde{A}_t)_+] + c_u\\,\\mathbb{E}[(\\tilde{A}_t-R)_+]')} :
  </p>
  ${D(`\\begin{aligned}
    C_{\\text{net}}(R) &= c_o\\Big(R - \\mu_t + \\mathbb{E}[(\\tilde{A}_t - R)_+]\\Big) + c_u\\,\\mathbb{E}[(\\tilde{A}_t - R)_+] \\\\[3pt]
    &= \\underbrace{-c_o\\,\\mu_t}_{\\text{constante ind. de } R} \\;+\\; c_o\\, R \\;+\\; (c_o + c_u)\\,\\mathbb{E}[(\\tilde{A}_t - R)_+].
  \\end{aligned}`)}
  <p>
    <strong>Correspondance exacte :</strong> Comme ${I('-c_o \\mu_t')} ne dépend pas de ${I('R')}, minimiser le Coût Net ${I('(c_o, c_u)')} est
    strictement équivalent à minimiser le Coût Brut ${I('c_s R + c_{\\text{pen}}\\,\\mathbb{E}[(\\tilde{A}_t - R)_+]')} avec ${I('c_s = c_o')} et
    ${I('c_{\\text{pen}} = c_o + c_u')} ! <em>Sens économique :</em> quand une absence n’est pas couverte, l’opérateur perd à la fois l’économie de
    substitution salariale (${I('c_o')}) <strong>et</strong> subit la pénalité d’annulation (${I('c_u')}).
  </p>

  <h2><span class="num-tag">3.</span> Deux Preuves Complètes d’Optimalité : Discret Entier ET Continu</h2>

  <div class="box-flow box-sky">
    <div class="box-title">Preuve A — Optimalité Exacte sur les Entiers ${I('R \\in \\mathbb{Z}_+')} (Aucune Approximation d’Arrondi !)</div>
    <p>
      Le nombre de conducteurs est un <strong>entier</strong> ${I('R \\in \\{0, 1, 2, \\dots\\}')}. Calculons l’effet marginal exact de l’ajout d’un
      ${I('(R+1)')}-ième réserviste, c’est-à-dire la différence finie avant ${I('\\Delta C(R) = C_{\\text{net}}(R + 1) - C_{\\text{net}}(R)')} :
    </p>
    <ol>
      <li><strong>Variation ponctuelle des parties positives pour tout entier ${I('a \\in \\mathbb{Z}_+')} :</strong>
        <ul>
          <li>Si ${I('a \\le R')} : il y a déjà assez de réserve ! Ajouter 1 réserviste augmente le surplus de ${I('+1')} (${I('(R+1-a)_+ - (R-a)_+ = 1')}) et laisse le déficit à ${I('0')} (${I('(a-R-1)_+ - (a-R)_+ = 0')}).</li>
          <li>Si ${I('a \\ge R + 1')} (équivalent à ${I('a > R')} pour des entiers) : il manque des conducteurs ! Ajouter 1 réserviste laisse le surplus à ${I('0')} et réduit le déficit de ${I('-1')} (${I('(a-R-1)_+ - (a-R)_+ = -1')}).</li>
        </ul>
        En écriture compacte d’indicatrices : ${I('(R+1-\\tilde{A}_t)_+ - (R-\\tilde{A}_t)_+ = \\mathbb{1}[\\tilde{A}_t \\le R]')} et ${I('(\\tilde{A}_t-R-1)_+ - (\\tilde{A}_t-R)_+ = -\\mathbb{1}[\\tilde{A}_t > R]')}.
      </li>
      <li><strong>Passage à l’espérance (rappel : ${I('\\mathbb{E}[\\mathbb{1}[E]] = \\mathbb{P}(E)')}) :</strong>
        ${D(`\\Delta C(R) \\;=\\; c_o\\,\\mathbb{P}(\\tilde{A}_t \\le R) - c_u\\,\\mathbb{P}(\\tilde{A}_t > R) \\;=\\; c_o F_t(R) - c_u\\big(1 - F_t(R)\\big) \\;=\\; (c_o + c_u)\\, F_t(R) - c_u.`)}
      </li>
      <li><strong>Preuve de la convexité discrète :</strong> La différence seconde vaut
        ${I('\\Delta^2 C(R) = \\Delta C(R+1) - \\Delta C(R) = (c_o + c_u)\\big(F_t(R+1) - F_t(R)\\big) \\ge 0')} (car une fonction de répartition ${I('F_t')} est toujours croissante !).
        Donc la suite des pentes ${I('\\Delta C(R)')} est croissante : ${I('C_{\\text{net}}(R)')} diminue tant que ${I('\\Delta C(R) < 0')} puis augmente dès que ${I('\\Delta C(R) \\ge 0')}.</li>
      <li><strong>Optimum global entier exact :</strong> Le minimum global ${I('R_t^* \\in \\mathbb{Z}_+')} est donc le <em>premier entier</em> tel que ${I('\\Delta C(R) \\ge 0')}, soit :
        ${D(`(c_o + c_u)\\, F_t(R) - c_u \\ge 0 \\quad\\Longleftrightarrow\\quad R_t^* \\;=\\; \\min\\left\\{ R \\in \\mathbb{Z}_+ \\;:\\; F_t(R) \\ge \\frac{c_u}{c_u + c_o} \\right\\}. \\qquad \\blacksquare`)}
      </li>
    </ol>
  </div>

  <div class="box box-amber">
    <div class="box-title">Exemple Numérique Discret Complet Calculé à la Main (${I('c_o = 260\\,\\text{EUR},\\; c_u = 1\\,400\\,\\text{EUR},\\; q^* = 0.8434')})</div>
    <p style="margin-bottom:4px;">Supposons que demain le nombre d’absents ${I('\\tilde{A}_t')} suive la loi discrète : 0 (10%), 1 (25%), 2 (30%), 3 (22%), 4 (13%) :</p>
    <table style="margin-bottom:4px;">
      <thead><tr><th>Réserve testée ${I('R')}</th><th class="num">${I('p(R) = \\mathbb{P}(\\tilde{A}_t = R)')}</th><th class="num">Cumulée ${I('F_t(R)')}</th><th class="num">Coût marginal ${I('\\Delta C(R) = 1660\\, F_t(R) - 1400')}</th><th>Décision</th></tr></thead>
      <tbody>
        <tr><td><strong>R = 0</strong></td><td class="num">0,10</td><td class="num">0,10</td><td class="num" style="color:#047857;">−1 234 € (&lt; 0)</td><td>Ajouter un 1er réserviste fait gagner 1 234 €</td></tr>
        <tr><td><strong>R = 1</strong></td><td class="num">0,25</td><td class="num">0,35</td><td class="num" style="color:#047857;">−819 € (&lt; 0)</td><td>Ajouter un 2e réserviste fait gagner 819 €</td></tr>
        <tr><td><strong>R = 2</strong></td><td class="num">0,30</td><td class="num">0,65</td><td class="num" style="color:#047857;">−321 € (&lt; 0)</td><td>Ajouter un 3e réserviste fait gagner 321 €</td></tr>
        <tr><td><strong>R = 3 ★</strong></td><td class="num">0,22</td><td class="num"><strong>0,87 ≥ 0,8434</strong></td><td class="num" style="color:#be123c;"><strong>+44 € (≥ 0)</strong></td><td><strong>STOP ! ${I('R^* = 3')} est l’optimum global exact !</strong></td></tr>
        <tr><td><strong>R = 4</strong></td><td class="num">0,13</td><td class="num">1,00</td><td class="num" style="color:#be123c;">+260 € (&gt; 0)</td><td>Un 5e réserviste coûterait 260 € à pure perte</td></tr>
      </tbody>
    </table>
    <p style="margin-bottom:0;">
      <strong>Preuve B (Cas continu par Leibniz) :</strong> Si ${I('\\tilde{A}_t')} admet une densité ${I('f_t')}, écrire
      ${I('C_{\\text{net}}(R) = c_o\\int_0^R (R-a)f_t(a)\\,da + c_u\\int_R^\\infty (a-R)f_t(a)\\,da')} et dériver par Leibniz (les termes de bord s’annulent car ${I('R-R=0')})
      donne exactement ${I('C_{\\text{net}}\'(R) = c_o F_t(R) - c_u(1-F_t(R)) = (c_o+c_u)F_t(R) - c_u = 0 \\iff F_t(R^*) = q^*')}, avec ${I('C_{\\text{net}}\'\'(R) = (c_o+c_u)f_t(R) \\ge 0')} (convexité, stricte là où ${I('f_t > 0')}).
    </p>
  </div>

  <h2><span class="num-tag">4.</span> Intégration Complète du Déficit Espéré Gaussien ${I('\\mathbb{E}[(\\tilde{A}_t - R)_+]')}</h2>
  <p>
    Pour chiffrer exactement combien de courses annulées sont évitées en passant de la moyenne P50 au quantile P84,3 lorsque
    ${I('\\tilde{A}_t \\sim \\mathcal{N}(\\mu, \\sigma^2)')}, calculons l’intégrale exacte du déficit espéré sans sauter une seule étape :
  </p>
  <ol>
    <li><strong>Changement de variable centré-réduit :</strong> Posons ${I('u = \\frac{a - \\mu}{\\sigma}')}, d’où ${I('a = \\mu + \\sigma u')},
      ${I('da = \\sigma\\, du')}, et la borne inférieure ${I('a = R')} devient le score standardisé ${I('z = \\frac{R - \\mu}{\\sigma}')}.
      On a aussi ${I('a - R = (\\mu + \\sigma u) - (\\mu + \\sigma z) = \\sigma(u - z)')}. D’où :
      ${D(`\\begin{aligned}
        \\mathbb{E}[(\\tilde{A}_t - R)_+] &= \\int_R^{+\\infty} (a - R)\\, \\frac{1}{\\sigma}\\phi\\!\\left(\\frac{a-\\mu}{\\sigma}\\right) da
           \\;=\\; \\sigma \\int_z^{+\\infty} (u - z)\\,\\phi(u)\\,du \\\\[3pt]
        &= \\sigma \\int_z^{+\\infty} u\\,\\phi(u)\\,du \\;-\\; \\sigma z \\int_z^{+\\infty} \\phi(u)\\,du.
      \\end{aligned}`)}
    </li>
    <li><strong>Primitive exacte de ${I('u\\,\\phi(u)')} :</strong> Dérivons ${I('-\\phi(u) = -\\frac{1}{\\sqrt{2\\pi}} e^{-u^2/2}')} par la règle de dérivation composée :
      ${D(`\\frac{d}{du}\\big(-\\phi(u)\\big) \\;=\\; -\\frac{1}{\\sqrt{2\\pi}} \\cdot (-u)\\, e^{-u^2/2} \\;=\\; +u\\,\\phi(u) !`)}
    </li>
    <li><strong>Théorème Fondamental de l’Analyse :</strong> Comme ${I('\\lim_{u \\to +\\infty} \\phi(u) = 0')} et ${I('\\int_z^{+\\infty} \\phi(u)\\,du = 1 - \\Phi(z)')} :
      ${D(`\\mathbb{E}[(\\tilde{A}_t - R)_+] \\;=\\; \\sigma\\Big[-\\phi(u)\\Big]_z^{+\\infty} - \\sigma z\\big(1 - \\Phi(z)\\big) \\;=\\; \\sigma\\Big(\\phi(z) - z\\big(1 - \\Phi(z)\\big)\\Big). \\qquad \\blacksquare`)}
    </li>
  </ol>
  <p>
    <strong>Application chiffrée immédiate :</strong> À <strong>P50</strong> (${I('z = 0')}), ${I('\\phi(0) = 1/\\sqrt{2\\pi} \\approx 0.3989')} : une réserve
    calibrée sur la moyenne subit <strong>${I('0.399\\,\\sigma')} courses annulées par jour</strong> ! À <strong>P84,3</strong> (${I('z = 1.008')}),
    ${I('\\phi(1.008) - 1.008(0.1566) = 0.240 - 0.158 = \\mathbf{0.082}')} — une <strong>réduction de 80 % des suppressions de courses</strong>,
    générant <strong>12 260 € d’économies nettes sur 14 jours</strong> dans notre démo !
  </p>

  <h2><span class="num-tag">5.</span> ML Orienté Décision : Preuves de la Pinball Loss &amp; de la Prédiction Conforme</h2>

  <div class="box-flow box-emerald">
    <div class="box-title">Théorème 1 (Optimalité Bayésienne de la Pinball Loss) — Démonstration Complète</div>
    <p>
      Un modèle de régression classique entraîné par moindres carrés (MSE) prédit la <em>moyenne</em> ${I('\\mathbb{E}[Y|X]')}, ce qui est sous-optimal
      pour le Newsvendor ! Définissons plutôt la <strong>Pinball Loss</strong> de niveau ${I('q \\in ]0, 1[')} :
      ${I('\\mathcal{L}_q(y, \\hat{y}) = q\\,(y - \\hat{y})_+ + (1 - q)\\,(\\hat{y} - y)_+')}.
      Cherchons le prédicteur ${I('\\hat{y}^*')} qui minimise le risque espéré ${I('R(\\hat{y}) = \\mathbb{E}[\\mathcal{L}_q(Y, \\hat{y})]')} :
      ${D(`\\begin{aligned}
        \\frac{d R}{d\\hat{y}}(\\hat{y}) &= \\frac{d}{d\\hat{y}}\\left[ q \\int_{\\hat{y}}^{+\\infty} (y - \\hat{y}) f(y)\\,dy \\;+\\; (1-q) \\int_{-\\infty}^{\\hat{y}} (\\hat{y} - y) f(y)\\,dy \\right] \\\\[3pt]
        &= -q\\big(1 - F(\\hat{y})\\big) + (1-q)F(\\hat{y}) \\;=\\; F(\\hat{y}) - q.
      \\end{aligned}`)}
      (Par Leibniz, les termes de bord en ${I('y = \\hat{y}')} s’annulent encore car ${I('\\hat{y} - \\hat{y} = 0')} !)
      Comme ${I('R\'\'(\\hat{y}) = f(\\hat{y}) \\ge 0')}, ${I('R')} est convexe et son minimum (unique si ${I('f(\\hat{y}^*) > 0')}) vérifie ${I('F(\\hat{y}^*) = q \\iff \\hat{y}^* = F^{-1}(q)')} !
      <strong>Alignement parfait ML ↔ RO :</strong> En choisissant ${I('q = q^* = \\frac{c_u}{c_u + c_o}')}, on a ponctuellement
      ${I('\\mathcal{L}_{q^*}(y, \\hat{y}) = \\frac{1}{c_u + c_o}\\Big[c_u(y - \\hat{y})_+ + c_o(\\hat{y} - y)_+\\Big]')}, donc en espérance ${I('\\mathbb{E}[\\mathcal{L}_{q^*}(Y, \\hat{y})] = \\frac{1}{c_u + c_o}\\, C_{\\text{net}}(\\hat{y})')} :
      la fonction de perte de LightGBM devient <strong>exactement proportionnelle au vrai coût métier en euros</strong> ! ${I('\\blacksquare')}
    </p>
  </div>

  <div class="box-flow box-purple">
    <div class="box-title">Théorème 2 (Garantie Finie de la Prédiction Conforme par Séparation) — Preuve Exacte par les Rangs</div>
    <p>
      En pratique, un modèle LightGBM peut être légèrement mal calibré (erreurs non gaussiennes, dérive hivernale). Comment obtenir une
      <strong>garantie mathématique exacte en échantillon fini</strong> sans aucune hypothèse de normalité ?
    </p>
    <p>
      <strong>Protocole :</strong> Sur un jeu de calibration séparé de ${I('n')} jours ${I('(X_1, Y_1), \\dots, (X_n, Y_n)')}, calculons les résidus signés
      ${I('E_i = Y_i - \\hat{f}(X_i)')}, trions-les par ordre croissant ${I('E_{(1)} \\le E_{(2)} \\le \\dots \\le E_{(n)}')}, posons l’indice entier
      ${I('k = \\lceil (1 - \\alpha)(n + 1) \\rceil')} et la marge conforme ${I('\\hat{Q} = E_{(k)}')}.
    </p>
    <p>
      <strong>Hypothèse unique (Échangeabilité) :</strong> Les ${I('n+1')} couples ${I('(X_1,Y_1), \\dots, (X_n,Y_n), (X_{n+1}, Y_{n+1})')} sont
      <em>échangeables</em> (leur loi jointe est invariante par toute permutation des indices — hypothèse plus faible que i.i.d. !).
    </p>
    <p><strong>Preuve complète en 3 lignes :</strong></p>
    <ol>
      <li>Par échangeabilité des couples, les ${I('n+1')} résidus ${I('\\{E_1, \\dots, E_n, E_{n+1}\\}')} sont aussi échangeables. Donc le rang
        de demain ${I('E_{n+1}')} parmi ces ${I('n+1')} valeurs suit exactement la <strong>loi uniforme discrète sur ${I('\\{1, 2, \\dots, n+1\\}')}</strong> (en brisant les ex-æquo au hasard).</li>
      <li>L’événement ${I('E_{n+1} \\le E_{(k)}')} (où ${I('E_{(k)}')} est le ${I('k')}-ième plus petit parmi les ${I('n')} résidus de calibration)
        est réalisé dès que ${I('E_{n+1}')} ne fait PAS partie des ${I('(n + 1 - k)')} valeurs strictement les plus grandes parmi les ${I('n+1')} résidus,
        c’est-à-dire dès que son rang est dans ${I('\\{1, 2, \\dots, k\\}')} (exactement ${I('k')} positions équiprobables sur ${I('n+1')}) ; cela suppose ${I('k \\le n')}, c.-à-d. ${I('\\alpha \\ge 1/(n+1)')} (sinon ${I('\\hat{Q} = +\\infty')}).</li>
      <li>Par définition de la partie entière supérieure (${I('\\lceil u \\rceil \\ge u')}) :
        ${D(`\\mathbb{P}\\big(Y_{n+1} \\le \\hat{f}(X_{n+1}) + \\hat{Q}\\big) \\;=\\; \\mathbb{P}\\big(E_{n+1} \\le E_{(k)}\\big) \\;\\ge\\; \\frac{k}{n + 1} \\;=\\; \\frac{\\lceil (1 - \\alpha)(n + 1) \\rceil}{n + 1} \\;\\ge\\; 1 - \\alpha. \\qquad \\blacksquare`)}
      </li>
    </ol>
    <p style="margin-bottom:0;">
      <strong>Exemple chiffré :</strong> Avec ${I('n = 19')} jours de calibration et ${I('1 - \\alpha = 0.85')}, on prend
      ${I('k = \\lceil 0.85 \\times 20 \\rceil = \\mathbf{17}')} : ajouter simplement le 17e plus petit résidu ${I('E_{(17)}')} (soit le 3e plus grand) à la prédiction LightGBM
      garantit mathématiquement au moins ${I('17/20 = 85\\%')} de couverture, quelle que soit la loi des absences !
      <em>Attention :</em> cette garantie est <strong>marginale</strong> (en moyenne sur les jours et sur le tirage de la calibration),
      pas conditionnelle à un jour ${I('X_{n+1} = x')} donné.
    </p>
  </div>

  <h2><span class="num-tag">6.</span> Unicité Axiomatique de SHAP, Boucle Fermée DS #6 → DS #1 et Code Python</h2>
  <p>
    Pour expliquer aux responsables d’exploitation <em>pourquoi</em> le modèle demande +3 réservistes demain (pic de grippe + neige + fatigue
    issue de DS #1), on utilise les <strong>valeurs de Shapley (SHAP)</strong>. Lloyd Shapley (1953) a démontré qu’il existe une
    <strong>unique</strong> décomposition additive ${I('\\hat{f}(x) = \\phi_0 + \\sum_{k=1}^p \\phi_k')} satisfaisant quatre axiomes naturels :
    <em>Efficacité</em> (${I('\\sum_k \\phi_k = \\hat{f}(x) - \\mathbb{E}[\\hat{f}]')}), <em>Symétrie</em> (deux variables de contribution marginale identique reçoivent le même poids),
    <em>Variable muette</em> (une variable inutilisée reçoit 0) et <em>Additivité</em> (${I('\\phi_k(f+g) = \\phi_k(f) + \\phi_k(g)')}) :
  </p>
  ${D(`\\phi_k(f, x) \\;=\\; \\sum_{S \\subseteq F \\setminus \\{k\\}} \\frac{|S|!\\,(p - |S| - 1)!}{p!}\\Big(v_x(S \\cup \\{k\\}) - v_x(S)\\Big), \\qquad v_x(S) = \\mathbb{E}\\big[f(X) \\mid X_S = x_S\\big].`)}
  <p>
    Le poids combinatoire ${I('\\frac{|S|!(p-|S|-1)!}{p!}')} est exactement la probabilité que le sous-ensemble ${I('S')} précède la variable ${I('k')}
    dans une permutation aléatoire uniforme des ${I('p')} variables ! Sur les ensembles d’arbres (LightGBM), <strong>TreeSHAP</strong> calcule ces valeurs
    exactes en temps polynomial ${I('\\mathcal{O}(T L D^2)')} au lieu de ${I('\\mathcal{O}(2^p)')}.
  </p>

  <div class="fig">
    <svg viewBox="0 0 700 112" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="arr5" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569"/>
        </marker>
        <marker id="arr5r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#d97706"/>
        </marker>
      </defs>
      <rect x="8" y="10" width="150" height="68" rx="7" fill="#f5f3ff" stroke="#7c3aed" stroke-width="1.6"/>
      <text x="83" y="27" text-anchor="middle" font-size="8.6" font-weight="700" fill="#6d28d9">1. SIGNAUX ML (DS #6)</text>
      <text x="83" y="42" text-anchor="middle" font-size="7.6" fill="#334155">Grippe · Météo · Fatigue</text>
      <text x="83" y="54" text-anchor="middle" font-size="7.6" fill="#334155">Pinball Loss au niveau q*</text>
      <text x="83" y="67" text-anchor="middle" font-size="7.4" font-weight="700" fill="#7c3aed">LightGBM + Conformal</text>

      <line x1="158" y1="44" x2="184" y2="44" stroke="#475569" stroke-width="1.6" marker-end="url(#arr5)"/>

      <rect x="186" y="10" width="150" height="68" rx="7" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.6"/>
      <text x="261" y="27" text-anchor="middle" font-size="8.6" font-weight="700" fill="#0369a1">2. LOI CALIBRÉE F_t</text>
      <text x="261" y="42" text-anchor="middle" font-size="7.6" fill="#334155">Garantie finie ≥ (1 − α)</text>
      <text x="261" y="54" text-anchor="middle" font-size="7.6" fill="#334155">Quantiles P10 · P50 · P84 · P95</text>
      <text x="261" y="67" text-anchor="middle" font-size="7.4" font-weight="700" fill="#0284c7">Explications TreeSHAP</text>

      <line x1="336" y1="44" x2="362" y2="44" stroke="#475569" stroke-width="1.6" marker-end="url(#arr5)"/>

      <rect x="364" y="10" width="150" height="68" rx="7" fill="#ecfdf5" stroke="#059669" stroke-width="1.6"/>
      <text x="439" y="27" text-anchor="middle" font-size="8.6" font-weight="700" fill="#047857">3. NEWSVENDOR (RO)</text>
      <text x="439" y="42" text-anchor="middle" font-size="7.6" fill="#334155">min{R ∈ ℤ+ : F_t(R) ≥ q*}</text>
      <text x="439" y="54" text-anchor="middle" font-size="7.6" fill="#334155">Réserve exacte P84,3</text>
      <text x="439" y="67" text-anchor="middle" font-size="7.4" font-weight="700" fill="#059669">Gain : 12 260 € / 14 j</text>

      <line x1="514" y1="44" x2="540" y2="44" stroke="#475569" stroke-width="1.6" marker-end="url(#arr5)"/>

      <rect x="542" y="10" width="150" height="68" rx="7" fill="#fff1f2" stroke="#e11d48" stroke-width="1.6"/>
      <text x="617" y="27" text-anchor="middle" font-size="8.6" font-weight="700" fill="#be123c">4. ENTRÉE DS #1</text>
      <text x="617" y="42" text-anchor="middle" font-size="7.6" fill="#334155">Met à jour la demande R_t,s</text>
      <text x="617" y="54" text-anchor="middle" font-size="7.6" fill="#334155">de l’ILP Roulement Tramway</text>
      <text x="617" y="67" text-anchor="middle" font-size="7.4" font-weight="700" fill="#e11d48">Boucle fermée temps réel</text>

      <path d="M 617 78 L 617 98 L 83 98 L 83 80" fill="none" stroke="#d97706" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#arr5r)"/>
      <text x="350" y="94" text-anchor="middle" font-size="7.5" font-weight="700" fill="#b45309">Rétroaction : la fatigue du roulement DS #1 déplace la loi d’absence F_t dans DS #6 !</text>
    </svg>
    <div class="fig-cap"><strong>Figure 1 — Chaîne décisionnelle complète Predict-then-Optimize :</strong> les quantiles conformisés par Pinball Loss coïncident exactement avec le fractile critique du Newsvendor et alimentent directement les besoins de réserve de DS #1.</div>
  </div>

  <div class="algo">
    <div class="algo-hdr">PYTHON · LIGHTGBM PINBALL LOSS + CALIBRATION CONFORME EXACTE (DS #6)</div>
<pre class="code-pre">import math, numpy as np, lightgbm as lgb

# 1. Calcul du fractile critique exact du Newsvendor (coût sur-effectif vs coût pénurie)
c_o, c_u = 260.0, 1400.0
q_star = c_u / (c_u + c_o)                                # fractile critique exact = 0.8434 (P84,3)

# 2. Entraînement LightGBM directement aligné sur le coût métier via Pinball Loss au niveau q*
modele = lgb.LGBMRegressor(objective="quantile", alpha=q_star, n_estimators=300, max_depth=5)
modele.fit(X_train, y_train)

# 3. Calibration conforme par séparation : rang k = ceil(q* · (n + 1)) -> garantie finie P(Y <= pred + Q) >= q*
residus_cal = np.sort(y_cal - modele.predict(X_cal))
k = min(len(residus_cal), math.ceil(q_star * (len(residus_cal) + 1)))
q_hat = residus_cal[k - 1]                                # k-ième statistique d'ordre (indexée à partir de 0)

# 4. Taille entière optimale de réserve à transmettre au modèle ILP de roulement (DS #1)
R_etoile_14j = np.ceil(np.maximum(0, modele.predict(X_futur) + q_hat)).astype(int)</pre>
  </div>
  `,
  '05 · DS #6 — Prévision Absentéisme & Newsvendor (Monographie Complète FR)'
);
