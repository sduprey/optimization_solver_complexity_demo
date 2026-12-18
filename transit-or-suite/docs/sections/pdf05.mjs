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

  <p>
    <strong>Vérification chiffrée (loi discrète de la section 3) :</strong> avec ${I('\\mu_t = 0\\cdot 0.10 + 1\\cdot 0.25 + 2\\cdot 0.30 + 3\\cdot 0.22 + 4\\cdot 0.13 = 2.03')}
    et ${I('R = 3')} : surplus espéré ${I('\\mathbb{E}[(3-\\tilde{A}_t)_+] = 3(0.10) + 2(0.25) + 1(0.30) = 1.10')}, déficit espéré
    ${I('\\mathbb{E}[(\\tilde{A}_t-3)_+] = 1(0.13) = 0.13')}. Coût net : ${I('260 \\times 1.10 + 1400 \\times 0.13 = 286 + 182 = 468')} €.
    Forme brute : ${I('-260 \\times 2.03 + 260 \\times 3 + 1660 \\times 0.13 = -527.8 + 780 + 215.8 = 468')} €. Les deux écritures donnent bien le même nombre.
  </p>
  <div class="box box-slate">
    <div class="box-title">À retenir</div>
    <ul style="margin-bottom:0;">
      <li>${I('c_o')} se paie quand il y a <em>trop</em> de réserve, ${I('c_u')} quand il y en a <em>trop peu</em>.</li>
      <li>Coût net ${I('(c_o, c_u)')} et coût brut ${I('(c_s, c_{\\text{pen}}) = (c_o,\\; c_o + c_u)')} ne diffèrent que d’une constante : même ${I('R^*')}. Erreur classique : prendre ${I('c_{\\text{pen}} = c_u')} dans la forme brute, ce qui déplace l’optimum.</li>
    </ul>
  </div>

  <div class="box box-emerald">
    <div class="box-title">Pourquoi c’est utile sur le terrain</div>
    <p style="margin-bottom:0;">Les budgets d’exploitation parlent souvent en coût « brut » (salaire d’astreinte + pénalité contractuelle par course
      supprimée), alors que la théorie du newsvendor est écrite en coût « net ». L’équivalence dit comment traduire l’un dans l’autre sans se tromper :
      ${I('c_o = c_s')} et ${I('c_u = c_{\\text{pen}} - c_s')}. Avec ${I('c_s = 260')} € et une pénalité brute de ${I('1\\,660')} €, on retrouve ${I('c_u = 1\\,400')} € et ${I('q^* = 0.8434')} ;
      prendre ${I('c_u = 1\\,660')} par erreur donnerait ${I('q = 0.8646')} et une réserve trop grosse chaque jour.</p>
  </div>

  <h2><span class="num-tag">3.</span> Deux Preuves Complètes d’Optimalité : Discret Entier ET Continu</h2>

  <div class="box box-sky">
    <div class="box-title">Intuition : faut-il ajouter un réserviste de plus ?</div>
    <p style="margin-bottom:0;">
      Avec déjà ${I('R')} réservistes, un ${I('(R+1)')}-ième ne sert à rien si ${I('\\tilde{A}_t \\le R')} (probabilité ${I('F_t(R)')}, on perd ${I('c_o')}),
      et évite une course annulée si ${I('\\tilde{A}_t > R')} (probabilité ${I('1 - F_t(R)')}, on économise ${I('c_u')}). On l’ajoute tant que
      ${D(`\\underbrace{c_u\\,\\big(1 - F_t(R)\\big)}_{\\text{gain espéré}} \\;>\\; \\underbrace{c_o\\,F_t(R)}_{\\text{perte espérée}} \\quad\\Longleftrightarrow\\quad F_t(R) \\;<\\; \\frac{c_u}{c_u + c_o}.`)}
      Le coût de la <strong>pénurie</strong> est au numérateur : ici une course annulée coûte ${I('1400/260 \\approx 5.4')} fois un réserviste inutile,
      donc à l’optimum on accepte d’avoir trop de réserve environ 5,4 fois plus souvent que pas assez, soit ${I('84.3\\,\\%')} contre ${I('15.7\\,\\%')}.
      La preuve A rend ce raisonnement exact sur les entiers.
    </p>
  </div>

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

  <div class="box box-sky" style="break-inside:auto;">
    <div class="box-title">Compléments de preuve : existence du minimum et dérivées de Leibniz détaillées</div>
    <p>
      <strong>Lemme 1 (le minimum existe).</strong> Comme ${I('F_t(R) \\to 1')} quand ${I('R \\to \\infty')} et ${I('q^* < 1')}, l’ensemble ${I('\\{R : F_t(R) \\ge q^*\\}')}
      est non vide, donc son plus petit élément ${I('R^*_t')} existe. De plus ${I('\\Delta C(R) \\to (c_o + c_u) - c_u = c_o > 0')} : au-delà d’un certain rang, chaque réserviste
      supplémentaire coûte presque ${I('c_o')}, le coût tend vers l’infini, et le minimum ne peut pas « fuir » vers ${I('R \\to \\infty')}.
    </p>
    <p>
      <strong>Pourquoi « premier ${I('R')} avec ${I('\\Delta C \\ge 0')} » est un minimum global.</strong> Pour ${I('R < R^*')}, ${I('\\Delta C(R) < 0')} donc
      ${I('C(0) > C(1) > \\dots > C(R^*)')}. Pour ${I('R \\ge R^*')}, la suite ${I('\\Delta C')} étant croissante, ${I('\\Delta C(R) \\ge \\Delta C(R^*) \\ge 0')}, donc
      ${I('C(R^*) \\le C(R^*+1) \\le \\dots')} Un télescopage ${I('C(R) - C(R^*) = \\sum_{s = R^*}^{R-1} \\Delta C(s) \\ge 0')} conclut.
    </p>
    <p>
      <strong>Leibniz pas à pas (cas continu).</strong> La règle ${I('\\frac{d}{dR}\\int_{g(R)}^{h(R)} k(a, R)\\,da = k(h(R), R)\\,h^{\\prime}(R) - k(g(R), R)\\,g^{\\prime}(R) + \\int_{g(R)}^{h(R)} \\partial_R k(a,R)\\,da')}
      appliquée aux deux termes donne :
    </p>
    ${D(`\\begin{aligned}
       \\frac{d}{dR} \\int_0^R (R - a) f_t(a)\\,da &= \\underbrace{(R - R) f_t(R)}_{=0} + \\int_0^R f_t(a)\\,da = F_t(R), \\\\[3pt]
       \\frac{d}{dR} \\int_R^{\\infty} (a - R) f_t(a)\\,da &= -\\underbrace{(R - R) f_t(R)}_{=0} - \\int_R^{\\infty} f_t(a)\\,da = -\\big(1 - F_t(R)\\big).
     \\end{aligned}`)}
    <p style="margin-bottom:0;">
      D’où ${I('C^{\\prime}_{\\text{net}}(R) = c_o F_t(R) - c_u (1 - F_t(R))')}, la version continue exacte de ${I('\\Delta C(R)')}. Le lien avec le cas discret est direct :
      ${I('\\Delta C(R) = C(R+1) - C(R)')} est un « taux de variation sur un pas de 1 », la dérivée est sa limite pour un pas infinitésimal.
      <em>Contrôle numérique :</em> pour la loi discrète, ${I('C_{\\text{net}}(3) = 468')} € et ${I('C_{\\text{net}}(4) = 512.2')} €, soit bien ${I('\\Delta C(3) = 44.2 = 1660 \\times 0.87 - 1400')}.
    </p>
  </div>

  <div class="box box-slate">
    <div class="box-title">À retenir</div>
    <ul style="margin-bottom:0;">
      <li>Réserve optimale : le <strong>premier</strong> entier ${I('R')} tel que ${I('F_t(R) \\ge c_u/(c_u + c_o)')}, sans aucun arrondi (ici ${I('R^* = 3')}, car ${I('F_t(2) = 0.65 < 0.8434 \\le F_t(3) = 0.87')}).</li>
      <li>Moyen mnémotechnique : « coût de la pénurie sur coût total » ; plus la pénurie est chère, plus le quantile visé est haut.</li>
    </ul>
  </div>

  <div class="box box-emerald">
    <div class="box-title">Pourquoi c’est utile sur le terrain</div>
    <p style="margin-bottom:0;">La règle « premier ${I('R')} tel que ${I('F_t(R) \\ge q^*')} » se lit directement sur un tableau de probabilités
      cumulées, sans optimiseur : c’est elle que l’on peut afficher au régulateur chaque matin (« avec 3 réservistes, 87 % de chances de tout couvrir ; il faut 84,3 % »).
      Et si l’on renégocie la pénalité SLA, le nouveau ${I('q^*')} se recalcule de tête.</p>
  </div>

  <h2><span class="num-tag">4.</span> Intégration Complète du Déficit Espéré Gaussien ${I('\\mathbb{E}[(\\tilde{A}_t - R)_+]')}</h2>
  <p>
    Pour chiffrer exactement combien de courses annulées sont évitées en passant de la moyenne P50 au quantile P84,3 lorsque
    ${I('\\tilde{A}_t \\sim \\mathcal{N}(\\mu, \\sigma^2)')}, calculons l’intégrale exacte du déficit espéré sans sauter une seule étape. (La loi normale est ici une
    <em>approximation</em> d’un nombre entier positif d’absents ; elle est raisonnable quand ${I('\\mu')} est grand devant ${I('\\sigma')} : pour ${I('\\mu = 6,\\ \\sigma = 2.5')},
    ${I('\\mathbb{P}(\\tilde{A}_t < 0) = \\Phi(-2.4) \\approx 0.8\\,\\%')}.)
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

  <p>
    <strong>Intuition :</strong> ${I('\\mathbb{E}[(\\tilde{A}_t - R)_+]')} est le nombre moyen d’absences <em>non couvertes</em> par jour : la queue droite de la loi
    au-delà de ${I('R')}, pondérée par la distance à ${I('R')}. Monter ${I('R')} de la moyenne vers le quantile ${I('q^*')} « coupe » cette queue.
    <strong>Exemple du notebook</strong> (${I('\\mu = 6,\\; \\sigma = 2.5')}) : à ${I('R = 6')}, déficit ${I('2.5 \\times 0.399 = 0.997')} et coût
    ${I('(260 + 1400) \\times 0.997 \\approx 1\\,656')} €/jour ; à ${I('R = 6 + 1.008 \\times 2.5 = 8.52')}, déficit ${I('0.205')} et coût
    ${I('260\\,(8.52 - 6 + 0.205) + 1400 \\times 0.205 \\approx 996')} €/jour (on utilise ${I('\\mathbb{E}[(R-\\tilde{A}_t)_+] = R - \\mu + \\mathbb{E}[(\\tilde{A}_t-R)_+]')}).
    Les 12 260 € cités plus haut proviennent du scénario de 14 jours de l’application, avec des ${I('\\mu_t, \\sigma_t')} propres à chaque jour et une réserve entière.
  </p>
  <div class="box box-sky" style="break-inside:auto;">
    <div class="box-title">Fonction de perte normale ${I('L(z)')}, dérivée, et coût optimal en forme fermée</div>
    <p>
      Notons ${I('L(z) = \\phi(z) - z\\,(1 - \\Phi(z))')} la <strong>fonction de perte normale standard</strong>, de sorte que ${I('\\mathbb{E}[(\\tilde{A}_t - R)_+] = \\sigma L(z)')}.
      <strong>Lemme 2.</strong> ${I('L^{\\prime}(z) = -(1 - \\Phi(z))')}. <em>Preuve.</em> ${I('\\phi^{\\prime}(z) = -z\\,\\phi(z)')} et ${I('\\Phi^{\\prime} = \\phi')}, donc
      ${I('L^{\\prime}(z) = -z\\phi(z) - (1 - \\Phi(z)) + z\\,\\phi(z) = -(1 - \\Phi(z))')}. ${I('\\square')} (Interprétation : augmenter ${I('R')} d’une petite quantité réduit le déficit
      en proportion de la probabilité de pénurie.)
    </p>
    <p>
      <strong>Coût net gaussien.</strong> Avec ${I('\\mathbb{E}[(R - \\tilde{A}_t)_+] = R - \\mu + \\sigma L(z)')} et ${I('R - \\mu = \\sigma z')} :
    </p>
    ${D(`\\begin{aligned}
       C_{\\text{net}}(R) &= c_o\\,\\sigma z + (c_o + c_u)\\,\\sigma L(z), \\\\[3pt]
       \\frac{dC_{\\text{net}}}{dR} = \\frac{1}{\\sigma}\\frac{dC_{\\text{net}}}{dz} &= c_o - (c_o + c_u)\\big(1 - \\Phi(z)\\big) = 0 \\iff \\Phi(z^*) = \\frac{c_u}{c_u + c_o}.
     \\end{aligned}`)}
    <p>
      On retrouve le fractile critique, ce qui valide la formule. En reportant ${I('1 - \\Phi(z^*) = \\frac{c_o}{c_o + c_u}')} dans le coût, les termes en ${I('z^*')} se compensent :
    </p>
    ${D(`C_{\\text{net}}(R^*) = c_o \\sigma z^* + (c_o + c_u)\\sigma\\phi(z^*) - (c_o + c_u)\\sigma z^* \\frac{c_o}{c_o + c_u} = (c_o + c_u)\\,\\sigma\\,\\phi(z^*).`)}
    <p style="margin-bottom:0;">
      <strong>Contrôle numérique</strong> (${I('\\mu = 6,\\ \\sigma = 2.5')}) : ${I('z^* = \\Phi^{-1}(0.8434) = 1.0084')}, ${I('\\phi(z^*) = 0.2399')}, donc
      ${I('C_{\\text{net}}(R^*) = 1660 \\times 2.5 \\times 0.2399 = 995.7')} €/jour, exactement la valeur du notebook. À ${I('R = \\mu')} (${I('z = 0')}) : ${I('C = 1660 \\times 2.5 \\times 0.3989 = 1\\,655.6')} €.
      Le coût optimal est <strong>proportionnel à ${I('\\sigma')}</strong> : diviser l’incertitude de prévision par deux divise le coût par deux. C’est la justification
      économique d’un meilleur modèle ML.
    </p>
  </div>

  <div class="box box-slate">
    <div class="box-title">À retenir</div>
    <ul style="margin-bottom:0;">
      <li>Déficit gaussien : ${I('\\sigma\\,\\big(\\phi(z) - z(1 - \\Phi(z))\\big)')} avec ${I('z = (R - \\mu)/\\sigma')}.</li>
      <li>Passer de P50 à P84,3 divise ici les absences non couvertes par environ 5 (−79 %) pour seulement ${I('1.008\\,\\sigma')} réservistes de plus.</li>
    </ul>
  </div>

  <div class="box box-emerald">
    <div class="box-title">Pourquoi c’est utile sur le terrain</div>
    <p style="margin-bottom:0;">La formule ${I('C^* = (c_o + c_u)\\,\\sigma\\,\\phi(z^*)')} chiffre la valeur d’un meilleur prévisionniste :
      si un nouveau modèle fait passer ${I('\\sigma')} de 2,5 à 2,0 absents, le coût quotidien attendu baisse de ${I('1660 \\times 0.5 \\times 0.2399 \\approx 199')} €/jour,
      soit environ 73 000 € par an pour un dépôt. C’est l’argument à présenter pour financer un projet de données.</p>
  </div>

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

  <p>
    <strong>Pourquoi la pinball loss vise un quantile (intuition) :</strong> avec ${I('q = 0.5')}, elle vaut ${I('\\tfrac12|y - \\hat{y}|')}, dont le minimiseur
    est la <em>médiane</em>. En penchant les poids, on penche la cible : à ${I('q^* = 0.8434')}, sous-prévoir d’une unité coûte ${I('0.8434')} et sur-prévoir
    d’une unité coûte ${I('0.1566')}, rapport ${I('0.8434 / 0.1566 \\approx 5.4 = 1400 / 260')}. Le modèle relève sa prévision jusqu’au point où
    une fraction ${I('q^*')} des observations est en dessous. Convention de signe (celle de LightGBM, paramètre <code>alpha</code> ${I('= q')}) : le poids ${I('q')} porte sur
    ${I('(y - \\hat{y})_+')}, c’est-à-dire sur la <strong>sous-prévision</strong>. Pour une loi entière (dérivée non définie aux sauts), le même calcul
    à gauche et à droite donne ${I('\\hat{y}^* = \\min\\{y : F(y) \\ge q\\}')}, exactement le ${I('R^*')} de la section 3.
  </p>

  <div class="fig">
    <svg viewBox="0 0 520 140" xmlns="http://www.w3.org/2000/svg">
      <line x1="40" y1="110" x2="480" y2="110" stroke="#475569" stroke-width="1.2"/>
      <line x1="260" y1="20" x2="260" y2="114" stroke="#94a3b8" stroke-dasharray="4 3"/>
      <polyline points="60,94.3 260,110 460,25.7" fill="none" stroke="#7c3aed" stroke-width="3"/>
      <text x="262" y="126" text-anchor="middle" font-size="10" fill="#334155">y = ŷ</text>
      <text x="470" y="126" text-anchor="end" font-size="10" fill="#334155">erreur y − ŷ →</text>
      <text x="70" y="82" font-size="10" fill="#6d28d9">pente 1 − q = 0.157 (sur-prévision, y &lt; ŷ)</text>
      <text x="275" y="32" font-size="10" fill="#6d28d9">pente q = 0.843 (sous-prévision, y &gt; ŷ)</text>
    </svg>
    <div class="fig-cap"><strong>Figure 2 — Pinball loss ${I('\\mathcal{L}_q')} en fonction de l’erreur ${I('y - \\hat{y}')}</strong> (axe horizontal à l’échelle ; la branche de droite est 5,4 fois plus raide que celle de gauche) :
      la pénalité est un « V » dissymétrique, d’où une prévision tirée vers le haut.</div>
  </div>

  <div class="box box-sky" style="break-inside:auto;">
    <div class="box-title">Théorème 1 bis (version générale, sans densité) — Preuve par dérivées à droite et à gauche</div>
    <p>
      Soit ${I('Y')} quelconque avec ${I('\\mathbb{E}|Y| < \\infty')} et ${I('R(\\hat{y}) = \\mathbb{E}[\\mathcal{L}_q(Y, \\hat{y})]')}. Pour chaque ${I('y')}, ${I('\\hat{y} \\mapsto \\mathcal{L}_q(y, \\hat{y})')}
      est convexe (maximum de deux fonctions affines : ${I('\\mathcal{L}_q(y,\\hat{y}) = \\max\\{q(y - \\hat{y}),\\, (1-q)(\\hat{y} - y)\\}')}), donc ${I('R')} est convexe.
    </p>
    <p>
      <strong>Dérivée à droite.</strong> Pour ${I('h > 0')} petit : si ${I('y \\le \\hat{y}')}, ${I('\\frac{\\mathcal{L}_q(y,\\hat{y}+h) - \\mathcal{L}_q(y,\\hat{y})}{h} = 1 - q')} ; si ${I('y > \\hat{y}')},
      le quotient vaut ${I('-q')} dès que ${I('h < y - \\hat{y}')}. Ces quotients sont bornés par ${I('\\max(q, 1-q)')}, donc par convergence dominée
      ${I('R^{\\prime}_{+}(\\hat{y}) = (1-q)\\,\\mathbb{P}(Y \\le \\hat{y}) - q\\,\\mathbb{P}(Y > \\hat{y}) = F(\\hat{y}) - q')}.
      <strong>Dérivée à gauche</strong> (même calcul, ${I('h < 0')}) : ${I('R^{\\prime}_{-}(\\hat{y}) = \\mathbb{P}(Y < \\hat{y}) - q')}.
    </p>
    <p>
      <strong>Condition d’optimalité.</strong> Une fonction convexe est minimale en ${I('\\hat{y}')} si et seulement si ${I('R^{\\prime}_{-}(\\hat{y}) \\le 0 \\le R^{\\prime}_{+}(\\hat{y})')}, soit
    </p>
    ${D(`\\mathbb{P}(Y < \\hat{y}) \\;\\le\\; q \\;\\le\\; \\mathbb{P}(Y \\le \\hat{y}) \\qquad\\Longleftrightarrow\\qquad \\hat{y} \\text{ est un quantile d’ordre } q \\text{ de } Y.`)}
    <p>
      <strong>Contrôle sur la loi discrète de la section 3</strong> (${I('q = q^*')}) : en ${I('\\hat{y} = 3')}, ${I('\\mathbb{P}(Y < 3) = 0.65 \\le 0.8434 \\le 0.87 = \\mathbb{P}(Y \\le 3)')} : c’est le minimiseur.
      Valeurs de ${I('R(\\hat{y})')} : 0.4753 (${I('\\hat{y}=2')}), 0.3786 (2.5), <strong>0.2819</strong> (3), 0.2952 (3.5), 0.3086 (4). Et ${I('0.2819 = 468/1660 = C_{\\text{net}}(3)/(c_u + c_o)')} :
      la pinball loss espérée est exactement le coût newsvendor divisé par ${I('c_u + c_o')}.
    </p>
    <p style="margin-bottom:0;">
      <strong>Version empirique (ce que fait LightGBM).</strong> Sur des données ${I('y_1, \\dots, y_N')}, minimiser ${I('\\frac{1}{N}\\sum_k \\mathcal{L}_q(y_k, \\hat{y})')} revient à appliquer
      le théorème à la loi empirique : le minimiseur est un quantile empirique d’ordre ${I('q')}. Avec des variables ${I('X')}, LightGBM applique ce principe feuille par feuille :
      il approche le quantile <em>conditionnel</em> ${I('F_{Y|X}^{-1}(q)')}.
    </p>
  </div>

  <div class="box box-sky">
    <div class="box-title">Intuition du rang conforme : demain est « un jour de calibration comme les autres »</div>
    <p style="margin-bottom:0;">
      Prenez ${I('n = 19')} résidus de calibration et le résidu de demain : 20 nombres. Si rien ne distingue demain des autres jours (échangeabilité),
      le résidu de demain a autant de chances d’être le 1er, le 2e, … ou le 20e plus petit : probabilité ${I('1/20')} pour chaque rang.
      La probabilité qu’il soit parmi les 17 plus petits vaut donc ${I('17/20 = 85\\,\\%')}, et c’est exactement l’événement « demain ${I('\\le')} 17e plus petit
      résidu de calibration ». Point essentiel : le modèle ${I('\\hat{f}')} doit avoir été entraîné sur d’autres jours que ceux de la calibration.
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

  <div class="box box-sky" style="break-inside:auto;">
    <div class="box-title">Lemme 3 (uniformité du rang) et borne supérieure de la couverture — Preuves</div>
    <p>
      <strong>Pourquoi un modèle entraîné à part.</strong> Si ${I('\\hat{f}')} a été ajusté sur d’autres données, ${I('E_i = Y_i - \\hat{f}(X_i)')} est la même fonction fixe appliquée à
      chaque couple ; l’échangeabilité des couples passe donc aux résidus. Si au contraire ${I('\\hat{f}')} avait vu les jours de calibration, leurs résidus seraient
      artificiellement petits (sur-apprentissage) et ne ressembleraient plus à celui de demain : la garantie tomberait.
    </p>
    <p>
      <strong>Lemme 3.</strong> Si ${I('(E_1, \\dots, E_{n+1})')} est échangeable et sans ex-æquo (presque sûrement), le rang ${I('\\rho')} de ${I('E_{n+1}')} est uniforme sur ${I('\\{1, \\dots, n+1\\}')}.
      <em>Preuve.</em> Notons ${I('\\rho_j')} le rang de ${I('E_j')}. Échanger les indices ${I('j')} et ${I('n+1')} ne change pas la loi du vecteur, donc
      ${I('\\mathbb{P}(\\rho_{n+1} = r) = \\mathbb{P}(\\rho_j = r)')} pour tous ${I('j, r')}. Sans ex-æquo, exactement un indice a le rang ${I('r')} :
      ${I('\\sum_{j=1}^{n+1} \\mathbb{P}(\\rho_j = r) = 1')}. Les ${I('n+1')} termes étant égaux, chacun vaut ${I('1/(n+1)')}. ${I('\\square')}
    </p>
    <p>
      <strong>Proposition 4 (encadrement exact).</strong> Sans ex-æquo et avec ${I('k \\le n')} :
    </p>
    ${D(`1 - \\alpha \\;\\le\\; \\mathbb{P}\\big(E_{n+1} \\le E_{(k)}\\big) \\;=\\; \\frac{k}{n+1} \\;<\\; \\frac{(1-\\alpha)(n+1) + 1}{n+1} \\;=\\; 1 - \\alpha + \\frac{1}{n+1}.`)}
    <p>
      <em>Preuve.</em> L’événement équivaut à ${I('\\rho \\le k')} (au plus ${I('k-1')} résidus de calibration sont sous ${I('E_{n+1}')}), de probabilité ${I('k/(n+1)')} par le Lemme 3 ;
      puis ${I('(1-\\alpha)(n+1) \\le k < (1-\\alpha)(n+1) + 1')} par définition de la partie entière supérieure. ${I('\\square')}
      La méthode n’est donc pas seulement sûre : elle est aussi <strong>presque exacte</strong>, elle ne sur-couvre pas de plus de ${I('1/(n+1)')}.
      Avec des ex-æquo, l’égalité devient « ${I('\\ge')} » (les ex-æquo ne peuvent qu’ajouter des cas favorables).
    </p>
    <p style="margin-bottom:0;">
      <strong>Contrôle numérique (notebook) :</strong> ${I('n = 100')}, ${I('1 - \\alpha = q^* = 0.8434')}, ${I('k = \\lceil 0.8434 \\times 101 \\rceil = \\lceil 85.18 \\rceil = 86')} ;
      couverture théorique ${I('86/101 = 0.8515')}, comprise entre ${I('0.8434')} et ${I('0.8434 + 1/101 = 0.8533')}. L’écart entre ces 85 % et les 97 % observés en test vient de l’arrondi
      supérieur de la réserve et de la variabilité d’un échantillon de 100 jours.
    </p>
  </div>

  <p>
    <strong>Résultats du notebook</strong> (400 jours synthétiques : 200 d’entraînement, ${I('n = 100')} de calibration, 100 de test ;
    ${I('k = \\lceil 0.8434 \\times 101 \\rceil = 86')}, marge ${I('\\hat{Q} = +0.71')}, réserves arrondies à l’entier supérieur) :
  </p>
  <table>
    <thead><tr><th>Stratégie</th><th class="num">Couverture</th><th class="num">Courses annulées (100 j)</th><th class="num">Coût net total</th></tr></thead>
    <tbody>
      <tr><td>LightGBM MSE (moyenne)</td><td class="num">86 %</td><td class="num">24</td><td class="num">54 920 €</td></tr>
      <tr><td>LightGBM Pinball (${I('q^* = 0.843')})</td><td class="num">93 %</td><td class="num">10</td><td class="num">54 560 €</td></tr>
      <tr><td>Pinball + Conforme</td><td class="num">97 %</td><td class="num">5</td><td class="num">65 240 €</td></tr>
    </tbody>
  </table>
  <p>
    Lecture : le coût est minimal quand la couverture est proche de ${I('q^*')} ; la prédiction conforme achète une <em>garantie</em> de couverture,
    pas un coût minimal. Ici la marge ${I('\\hat{Q}')} et l’arrondi supérieur (pour ${I('Y')} entier, ${I('Y \\le \\hat{f} + \\hat{Q} \\iff Y \\le \\lfloor \\hat{f} + \\hat{Q} \\rfloor')},
    donc l’arrondi inférieur suffirait pour la garantie) la poussent à 97 %, d’où un coût plus élevé.
  </p>
  <div class="box box-slate">
    <div class="box-title">À retenir</div>
    <ul style="margin-bottom:0;">
      <li>MSE prédit la moyenne ; la pinball loss au niveau ${I('q^*')} prédit le quantile ${I('q^*')}, et son espérance est le coût newsvendor divisé par ${I('c_u + c_o')}.</li>
      <li>Conforme : ajouter le ${I('k')}-ième plus petit résidu de calibration, ${I('k = \\lceil (1-\\alpha)(n+1) \\rceil \\le n')}, garantit ${I('\\ge 1 - \\alpha')} de couverture <strong>en moyenne</strong>, quelle que soit la loi.</li>
      <li>La garantie est marginale (pas jour par jour) et suppose des jours échangeables : une dérive saisonnière la casse.</li>
    </ul>
  </div>

  <div class="box box-emerald">
    <div class="box-title">Pourquoi c’est utile sur le terrain</div>
    <p style="margin-bottom:0;">La pinball loss fait apprendre directement « combien d’absents ne seront dépassés que dans 15,7 % des cas »,
      et la calibration conforme <em>certifie</em> cette promesse sur des données récentes, sans supposer de loi normale. En pratique, on recalibre ${I('\\hat{Q}')} chaque semaine
      sur les derniers jours (une simple statistique d’ordre, aucun ré-entraînement) pour suivre la saison, ce qui préserve l’hypothèse d’échangeabilité au plus près.</p>
  </div>

  <h2><span class="num-tag">6.</span> Unicité Axiomatique de SHAP, Boucle Fermée DS #6 → DS #1 et Code Python</h2>
  <p>
    Pour expliquer aux responsables d’exploitation <em>pourquoi</em> le modèle demande +3 réservistes demain (pic de grippe + neige + fatigue
    issue de DS #1), on utilise les <strong>valeurs de Shapley (SHAP)</strong>. Lloyd Shapley (1953) a démontré qu’il existe une
    <strong>unique</strong> décomposition additive ${I('\\hat{f}(x) = \\phi_0 + \\sum_{k=1}^p \\phi_k')} satisfaisant quatre axiomes naturels :
    <em>Efficacité</em> (${I('\\sum_k \\phi_k = \\hat{f}(x) - \\mathbb{E}[\\hat{f}]')}), <em>Symétrie</em> (deux variables qui apportent le même gain ${I('v_x(S \\cup \\{k\\}) - v_x(S)')} à <em>toute</em> coalition ${I('S')} reçoivent la même valeur),
    <em>Variable muette</em> (une variable qui n’apporte rien à aucune coalition, ${I('v_x(S \\cup \\{k\\}) = v_x(S)')} pour tout ${I('S')}, reçoit 0) et <em>Additivité</em> (${I('\\phi_k(f+g) = \\phi_k(f) + \\phi_k(g)')}) :
  </p>
  ${D(`\\phi_k(f, x) \\;=\\; \\sum_{S \\subseteq F \\setminus \\{k\\}} \\frac{|S|!\\,(p - |S| - 1)!}{p!}\\Big(v_x(S \\cup \\{k\\}) - v_x(S)\\Big), \\qquad v_x(S) = \\mathbb{E}\\big[f(X) \\mid X_S = x_S\\big].`)}
  <p>
    Le poids combinatoire ${I('\\frac{|S|!(p-|S|-1)!}{p!}')} est exactement la probabilité que l’ensemble des variables placées <em>avant</em> ${I('k')} soit exactement ${I('S')}
    dans une permutation aléatoire uniforme des ${I('p')} variables (${I('|S|!')} ordres pour ${I('S')}, ${I('(p-|S|-1)!')} pour les autres, sur ${I('p!')} au total). Sur les ensembles d’arbres (LightGBM), <strong>TreeSHAP</strong> calcule ces valeurs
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
      <text x="261" y="54" text-anchor="middle" font-size="7.6" fill="#334155">Quantiles P10 · P50 · P80 · P95</text>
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
    <div class="fig-cap"><strong>Figure 1 — Chaîne décisionnelle complète Predict-then-Optimize :</strong> le modèle Pinball vise le fractile critique ${I('q^*')} du Newsvendor, la calibration conforme garantit une couverture ${I('\\ge q^*')}, et la réserve entière qui en résulte alimente les besoins de DS #1.</div>
  </div>

  <div class="box box-amber">
    <div class="box-title">Les poids de Shapley pas à pas, et l’exemple du notebook (${I('p = 3')})</div>
    <p>
      <strong>Intuition :</strong> on fait entrer les variables une par une dans un ordre au hasard et on note de combien la prédiction bouge quand
      ${I('k')} arrive ; ${I('\\phi_k')} est la moyenne de ce gain sur les ${I('p!')} ordres. Avec ${I('p = 3')} il y a ${I('3! = 6')} ordres. Pour la variable ${I('k')} :
      ${I('S = \\emptyset')} (${I('k')} arrive en premier) dans 2 ordres, poids ${I('2/6 = 1/3')} ; chaque ${I('S')} à un élément dans 1 ordre, poids ${I('1/6')} ;
      ${I('S')} égal aux deux autres dans 2 ordres, poids ${I('1/3')}. C’est bien ${I('\\frac{|S|!\\,(p - |S| - 1)!}{p!}')}, et la somme vaut ${I('\\tfrac13 + \\tfrac16 + \\tfrac16 + \\tfrac13 = 1')}.
      <strong>Efficacité :</strong> dans chaque ordre, les gains successifs se télescopent en ${I('v_x(F) - v_x(\\emptyset) = \\hat{f}(x) - \\phi_0')}.
    </p>
    <p style="margin-bottom:0;">
      <strong>Jour de crise du notebook</strong> (grippe 8,5 ; météo 0,90 ; fatigue 4,2), modèle pinball, ${I('v_x(S)')} calculé en fixant ${I('x_S')} et en moyennant
      les autres variables sur les données d’entraînement (égal à l’espérance conditionnelle car les variables y sont indépendantes) :
      ${I('\\phi_0 = 7.201')}, grippe ${I('+1.217')}, météo ${I('+0.876')}, fatigue ${I('+0.716')}, total ${I('10.010 = \\hat{f}(x)')}.
      Réserve transmise à DS #1 : ${I('\\lceil 10.010 + 0.71 \\rceil = 11')} conducteurs.
    </p>
  </div>

  <div class="box box-sky" style="break-inside:auto;">
    <div class="box-title">Théorème 5 (unicité de Shapley) — Esquisse de preuve par les jeux d’unanimité</div>
    <p>
      Un « jeu » est une fonction ${I('v')} sur les coalitions ${I('S \\subseteq F')} avec ${I('v(\\emptyset)')} fixé ; on travaille avec ${I('w(S) = v(S) - v(\\emptyset)')}, nul en ${I('\\emptyset')}.
      Ces jeux forment un espace vectoriel de dimension ${I('2^p - 1')}. Pour ${I('T \\ne \\emptyset')}, le <strong>jeu d’unanimité</strong> ${I('u_T(S) = 1')} si ${I('T \\subseteq S')}, 0 sinon.
    </p>
    <ol>
      <li><strong>Les ${I('u_T')} forment une base.</strong> Ils sont ${I('2^p - 1')} ; on montre par récurrence sur ${I('|S|')} que tout ${I('w')} s’écrit
        ${I('w = \\sum_T c_T u_T')} avec ${I('c_T = \\sum_{R \\subseteq T} (-1)^{|T| - |R|} w(R)')} (inversion de Möbius) : en effet ${I('\\sum_{T \\subseteq S} c_T = w(S)')}.</li>
      <li><strong>Les axiomes fixent la valeur sur chaque ${I('c\\,u_T')}.</strong> Une variable ${I('k \\notin T')} n’apporte rien à aucune coalition (variable muette) : ${I('\\phi_k = 0')}.
        Les variables de ${I('T')} jouent des rôles identiques (symétrie), donc reçoivent la même part ; l’efficacité impose que ces parts somment à ${I('c\\,u_T(F) = c')} :
        ${I('\\phi_k(c\\,u_T) = c/|T|')} pour ${I('k \\in T')}.</li>
      <li><strong>L’additivité étend à tout jeu.</strong> ${I('\\phi_k(w) = \\sum_T \\phi_k(c_T u_T) = \\sum_{T \\ni k} c_T / |T|')} : il n’y a qu’un choix possible. Il reste à vérifier que la formule
        combinatoire satisfait les quatre axiomes (c’est direct, l’efficacité étant prouvée ci-dessous) ; elle est donc <em>la</em> solution. ${I('\\square')}</li>
    </ol>
    <p>
      <strong>Efficacité par télescopage.</strong> Pour un ordre ${I('\\pi = (k_1, \\dots, k_p)')} des variables, les gains d’arrivée sont
      ${I('v(\\{k_1\\}) - v(\\emptyset),\\ v(\\{k_1,k_2\\}) - v(\\{k_1\\}),\\ \\dots')} ; leur somme se télescope en ${I('v(F) - v(\\emptyset)')}. La moyenne sur les ${I('p!')} ordres
      conserve cette somme : ${I('\\sum_k \\phi_k = v_x(F) - v_x(\\emptyset) = \\hat{f}(x) - \\phi_0')}.
    </p>
    <p style="margin-bottom:0;">
      <strong>Exemple exact avec interaction (modèle de l’application MathLab).</strong> ${I('f(g, m, a) = 2 + 0.45\\,g + 2.2\\,m^2 + 0.55\\,a + 0.08\\,g\\,m')}, variables
      indépendantes uniformes sur ${I('[0,10] \\times [0,1] \\times [0,5]')}, jour ${I('x = (8.5;\\ 0.9;\\ 4.2)')}. Base ${I('\\phi_0 = 2 + 2.25 + 2.2/3 + 1.375 + 0.2 = 6.558')}.
      Termes additifs : grippe ${I('0.45 \\times 3.5 = 1.575')}, météo ${I('2.2 \\times (0.81 - 1/3) = 1.049')}, fatigue ${I('0.55 \\times 1.7 = 0.935')}.
      Interaction ${I('0.08\\,g\\,m')} : ${I('v(\\emptyset) = 0.2')}, ${I('v(g) = 0.34')}, ${I('v(m) = 0.36')}, ${I('v(g,m) = 0.612')}, d’où
      ${I('\\phi_g = \\tfrac12(0.14 + 0.252) = 0.196')} et ${I('\\phi_m = \\tfrac12(0.16 + 0.272) = 0.216')}. Totaux : ${I('\\phi_g = 1.771')}, ${I('\\phi_m = 1.265')}, ${I('\\phi_a = 0.935')},
      et ${I('6.558 + 1.771 + 1.265 + 0.935 = 10.529 = f(x)')}. L’interaction (0,412) est partagée entre les deux variables qui la créent, jamais attribuée à la fatigue.
    </p>
  </div>

  <div class="box box-slate">
    <div class="box-title">À retenir</div>
    <ul style="margin-bottom:0;">
      <li>Valeur de Shapley = gain moyen apporté par une variable sur tous les ordres d’arrivée ; les poids combinatoires sont des probabilités.</li>
      <li>Efficacité : base + contributions = prédiction, exactement (calcul exact sur les ${I('2^p')} coalitions, ou TreeSHAP en temps polynomial sur les arbres).</li>
    </ul>
  </div>

  <div class="box box-emerald">
    <div class="box-title">Pourquoi c’est utile sur le terrain</div>
    <p style="margin-bottom:0;">Un responsable d’exploitation n’acceptera pas « le modèle dit 11 » sans explication. La décomposition SHAP
      répond : « 7,2 absents en temps normal, +1,2 à cause de la grippe, +0,9 pour la neige, +0,7 pour la fatigue du roulement ». Le dernier terme renvoie directement
      à DS #1 : alléger les enchaînements tardif → matin réduit mécaniquement la réserve nécessaire, et la boucle DS #6 → DS #1 devient un levier de pilotage.</p>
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
