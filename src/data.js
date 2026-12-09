// Programme muscu + foot, version 3 : données partagées par la page et le texte pour Notes.
// Dosage de base = semaine sans match. mt = ce qui change en semaine avec match. p1 = transition.
const EX = {
  // Jambes
  vit: { n: "Sprints et sauts", m: "Vitesse, explosivité", k: "skill", c: "Pogos 2 × 15, sauts verticaux 3 × 3, puis 4 accélérations de 15-20 m en ligne droite. Récupère complètement (60-90 s) entre chaque effort.", y: "La vitesse est la qualité la plus utile au foot et la première à souffrir de la fatigue, donc elle passe en premier.", q: "pogo jumps acceleration drills football" },
  sqe: { n: "Squat Smith explosif", m: "Quadriceps, fessiers (puissance)", c: "Commence à 40-50 kg et monte tant que la barre reste rapide. Descente contrôlée, montée la plus rapide possible, arrête la série dès que la vitesse baisse.", y: "La puissance est maximale vers 40-70 % du max, d'où une charge légère soulevée le plus vite possible, sans fatiguer les jambes pour le vendredi.", q: "smith machine speed squat", ref: "40 kg × 5" },
  nord: { n: "Nordic curl", m: "Ischios (prévention)", c: "Genoux sur un coussin, pieds bloqués sous le boudin de la machine à tirage (ou sous la barre de la Smith verrouillée en bas). Corps gainé, freine la descente le plus longtemps possible, puis repousse-toi avec les mains.", y: "L'exercice le plus étudié contre la blessure aux ischios, la blessure musculaire la plus fréquente au foot. Il divise ce risque environ par deux (van Dyk 2019).", q: "nordic hamstring curl gym setup" },
  cph: { n: "Copenhagen (levier court)", m: "Adducteurs (prévention)", c: "Allongé sur le côté, genou du dessus posé sur le banc, monte le bassin, corps aligné.", y: "41 % de problèmes d'aine en moins chez 652 footballeurs qui le faisaient (Harøy 2019).", sd: "côté", q: "copenhagen adduction short lever" },
  hack: { n: "Hack squat", m: "Quadriceps, fessiers", c: "Descends au moins à la parallèle, plus bas si le genou va bien. Genoux dans l'axe des pieds, pousse sur tout le pied.", y: "Ton exercice lourd pour les cuisses. Sur machine, le dos fatigue moins qu'au squat libre, pour des gains musculaires comparables.", q: "hack squat technique", ref: "nouveau, à calibrer" },
  bulg: { n: "Fentes bulgares (haltères)", m: "Quadriceps, fessiers, adducteurs", c: "Pied arrière sur le banc, genou avant dans l'axe, buste légèrement penché vers l'avant.", y: "Le travail sur une jambe, comme au foot. Il développe la force, l'équilibre et les fessiers en étirement.", sd: "jambe", q: "bulgarian split squat technique" },
  ext45: { n: "Extension au banc à lombaires (45°)", m: "Lombaires, fessiers, ischios", c: "Bassin calé juste sous le bord du coussin, dos droit et gainé. Descends en pliant les hanches, remonte jusqu'à l'alignement sans te cambrer. Disque contre la poitrine quand 12 répétitions deviennent faciles.", y: "Ce qui manquait pour les lombaires, qui travaillent fort pour garder le dos droit. Il fait aussi grossir la longue portion des ischios plus que le Nordic (Bourne 2017).", q: "45 degree back extension glute ham" },
  lcu: { n: "Leg curl assis", m: "Ischios", c: "Buste penché en avant, descente lente en 3 s, amplitude complète.", y: "Assis, les ischios travaillent étirés et grossissent davantage qu'au leg curl allongé (Maeo 2021).", q: "seated leg curl technique" },
  lext: { n: "Leg extension (dossier incliné)", m: "Quadriceps (droit fémoral)", c: "Dossier incliné vers l'arrière, pause 1 s en haut, descente lente.", y: "Le squat ne fait pas grossir le droit fémoral, le muscle de la frappe. Une variante suffit.", q: "leg extension reclined backrest" },
  mol: { n: "Mollets debout à une jambe", m: "Mollets", c: "Jambe tendue, pause 2 s en bas en étirement, monte le plus haut possible.", y: "Jambe tendue, les mollets grossissent bien plus qu'en position assise (Kinoshita 2023).", sd: "jambe", q: "single leg standing calf raise" },
  // Push
  dih: { n: "Développé incliné haltères (30°)", m: "Pecs (surtout le haut), épaules avant, triceps", c: "Banc à 30°, omoplates serrées et basses, descends jusqu'à l'étirement des pecs, coudes à environ 45°.", y: "Remplace le couché haltères à plat, qui faisait doublon avec le bench barre du samedi. L'incliné développe davantage le haut des pecs sans perdre le milieu (Chaves 2020).", q: "incline dumbbell press technique", ref: "34 kg (facile)" },
  dips: { n: "Dips lestés", m: "Pecs (bas), triceps", c: "Buste légèrement penché, descends sans douleur à l'épaule, remonte sans à-coup.", y: "Gros exercice pecs et triceps en étirement, où tu progresses bien.", q: "weighted dips technique", bw: 1, ref: "max +60 kg × 1" },
  ext: { n: "Extension triceps au-dessus de la tête (corde)", m: "Triceps (surtout la longue portion)", c: "Dos à la poulie, coudes près de la tête, descends loin derrière la tête, tends complètement.", y: "Triceps = ton point faible. Bras au-dessus de la tête, il a grossi environ 1,4 fois plus qu'au pushdown (Maeo 2023).", q: "overhead cable triceps extension rope technique", ref: "nouveau, commence vers 35 kg et ajuste" },
  pd: { n: "Pushdown barre en V", m: "Triceps", c: "Coudes collés au corps, extension complète, remontée contrôlée.", y: "Complète l'extension au-dessus de la tête sans la remplacer, avec une charge lourde qui ne gêne pas le coude.", q: "v bar triceps pushdown technique", ref: "70 kg × 8" },
  el: { n: "Élévations latérales à la poulie", m: "Épaules (faisceau latéral)", c: "Un bras à la fois, poulie basse derrière toi, monte jusqu'à l'horizontale, descente lente.", y: "Deux fois par semaine près de l'échec suffit pour des épaules déjà fortes, sans fatigue générale.", sd: "bras", q: "cable lateral raise behind the back", ref: "14 kg × 12 aux haltères" },
  crp: { n: "Crunch à la poulie", m: "Abdos", c: "Enroule la colonne vers le bassin, les hanches ne bougent pas.", y: "Les abdos se développent comme les autres muscles, avec de la charge et de la progression.", q: "cable crunch technique" },
  obl: { n: "Rotation du buste à la poulie (woodchop)", m: "Obliques", c: "Bras tendus, tourne le buste en pivotant sur le pied arrière, bassin gainé.", y: "Les obliques servent à chaque frappe et à chaque changement de direction.", sd: "côté", q: "cable woodchopper technique" },
  // Pull
  trac: { n: "Tractions lestées", m: "Grand dorsal, biceps", c: "Départ bras tendus, poitrine vers la barre, descente contrôlée en 2 s.", y: "Le meilleur tirage vertical, et celui qui fait progresser le muscle-up. Ta largeur de dos est bonne, donc un seul exercice vertical suffit.", q: "weighted pull ups technique", bw: 1, ref: "séries à +10 kg" },
  rb: { n: "Rowing barre", m: "Dos (épaisseur), lombaires", c: "Buste penché à 30-45°, dos neutre, tire vers le nombril. Sangles autorisées.", y: "Gros exercice d'épaisseur, qui fait aussi travailler les lombaires à environ 40 % de leur maximum (Fenwick 2009). Jamais la veille d'un match.", q: "barbell row technique", ref: "nouveau, à calibrer" },
  rpp: { n: "Rowing poitrine appuyée (machine ou poulie)", m: "Dos (épaisseur)", c: "Poitrine contre l'appui, tire les coudes loin derrière toi, descente lente.", y: "Le dos travaille sans fatiguer les lombaires, donc tu peux aller près de l'échec.", q: "chest supported row machine technique" },
  fp: { n: "Face pull (corde)", m: "Arrière d'épaule, trapèzes moyens, coiffe des rotateurs", c: "Poulie à hauteur du visage, tire la corde vers le front en écartant les mains, coudes hauts, pouces vers l'arrière à la fin.", y: "Remplace l'oiseau. En plus de l'arrière d'épaule, il renforce les rotateurs de l'épaule, sollicités par tous tes développés et muscle-ups.", q: "face pull technique" },
  cbay: { n: "Curl bayesian (poulie)", m: "Biceps", c: "Dos à la poulie, bras derrière le corps, seul l'avant-bras bouge.", y: "Le biceps travaille étiré, bras derrière le corps. C'est ton curl principal.", sd: "bras", q: "bayesian cable curl technique", ref: "18 kg × 8" },
  cmar: { n: "Curl marteau haltères", m: "Brachial, avant-bras", c: "Prise neutre, coudes fixes, sans élan.", y: "La prise neutre vise le brachial et l'avant-bras, qui épaississent le bras.", q: "hammer curl technique" },
  hiit: { n: "HIIT vélo", m: "Cardio", k: "cardio", c: "3 min d'échauffement, puis 3 × (4 min à 85-90 % de ta FC max, effort 8/10, + 3 min facile).", y: "Sans match, il te manque du cardio. Deux séances de ce type par semaine gardent ton endurance de latéral.", q: "4x4 interval training bike" },
  // Haut + callisthénie
  hs: { n: "Handstand", m: "Équilibre, épaules, gainage", k: "skill", c: "Au mur, ventre face au mur : 3 à 4 × 20-40 s, puis 5 à 8 essais en libre. Arrête avant la fatigue.", y: "C'est de l'équilibre, qui progresse avec des essais fréquents et frais, pas avec la fatigue. Pour aller plus vite, ajoute 5 min au mur chez toi 2 à 3 fois par semaine.", q: "handstand chest to wall drills" },
  mu: { n: "Muscle-up", m: "Dos, pecs, triceps", c: "Répétitions nettes, transition fluide, sans kipping. Garde toujours 2 répétitions en réserve.", y: "Ta compétence de callisthénie, travaillée en début de séance pour des répétitions propres.", q: "strict muscle up technique", bw: 1, ref: "max 5 d'affilée" },
  dcb: { n: "Développé couché barre", m: "Pecs, triceps, épaules avant", c: "Omoplates serrées, touche le bas des pecs, pieds ancrés au sol.", y: "Ton développé lourd de la semaine, pour la force. Que du haut du corps, donc sans effet sur le match.", q: "barbell bench press technique" },
  seal: { n: "Rowing haltères poitrine appuyée (banc incliné)", m: "Dos (épaisseur), trapèzes moyens", c: "Poitrine collée au banc, étirement complet en bas, coudes vers l'arrière, pause 1 s en haut.", y: "Le meilleur rowing d'épaisseur pour un footballeur, sans aucune charge sur le bas du dos la veille du match.", q: "chest supported dumbbell row incline bench" },
  shr: { n: "Shrugs haltères", m: "Trapèzes (haut)", c: "Monte les épaules vers les oreilles, pause 1 s en haut, sans rouler les épaules.", y: "Le haut des trapèzes ne travaille presque nulle part ailleurs.", q: "dumbbell shrug technique" },
  bf: { n: "Barre au front EZ (banc incliné)", m: "Triceps", c: "Banc à 30°, descends la barre derrière la tête, coudes fixes.", y: "Deuxième exercice triceps en étirement, car la barre descend derrière la tête.", q: "incline skull crusher ez bar behind head", ref: "30 kg × 12" },
  cpup: { n: "Curl pupitre (barre EZ ou machine)", m: "Biceps, brachial", c: "Descends jusqu'au bras presque tendu, 2 à 3 s à la descente, sans rebond.", y: "Charge le biceps bras tendu, là où il grossit le plus (Pedrosa 2023). Remplace le curl araignée, qui ne travaille que bras plié.", q: "preacher curl technique" },
  rlj: { n: "Relevés de jambes suspendu (ou dragon flag)", m: "Abdos, fléchisseurs de hanche", c: "Enroule le bassin vers le haut, sans balancier. Dragon flag : 4 à 8 répétitions.", y: "Bas des abdos et fléchisseurs de hanche, utiles pour la frappe et le sprint.", q: "hanging leg raise technique" }
};

const SESS = {
  PUSH: { name: "Push", day: "Lundi", col: "#c8391f", focus: "Pecs, triceps, épaules, abdos", dur: "≈ 70 min",
    mtNote: "lendemain de match, commence par 8 à 10 min de vélo facile pour délier les jambes.",
    warm: [
      "Rameur ou vélo : 4 min, facile à modéré",
      "Dislocations d'épaules à l'élastique : 1 × 10",
      "Écartés à l'élastique (band pull-aparts) : 2 × 15",
      "Rotation externe à la poulie, coude collé au corps : 2 × 12-15 par bras, léger",
      "Pompes scapulaires : 1 × 10",
      "Montée en charge au développé incliné : 10 répétitions à 50 %, 5 à 70 %, 2 à 85 %"
    ],
    items: [
      { blk: "Pecs", e: "dih", s: 3, r: "6-10", rest: "2-3 min", rir: "1-2" },
      { e: "dips", s: 3, r: "6-10", rest: "2-3 min", rir: "1-2" },
      { blk: "Triceps", e: "ext", s: 4, r: "8-12", rest: "90 s", rir: "0-1" },
      { e: "pd", s: 3, r: "10-15", rest: "60-90 s", rir: "0-1" },
      { blk: "Épaules", e: "el", s: 3, r: "12-20", rest: "60 s", rir: "0-1" },
      { blk: "Abdos", e: "crp", s: 3, r: "10-15", rest: "60 s", rir: "0-1" },
      { e: "obl", s: 2, r: "10-12", rest: "60 s", rir: "1" }
    ] },
  JAMBES: { name: "Jambes", day: "Mardi", col: "#1f62d6", focus: "Vitesse, prévention, force", dur: "≈ 85 min (≈ 75 min avec match)",
    mtNote: "jamais à l'échec, finis chaque série en sachant que tu pouvais en faire plus. Le vendredi, tes jambes doivent être fraîches.",
    warm: [
      "Vélo ou footing léger : 4 min",
      "Corde à sauter : 2 × 30 s",
      "Balanciers de jambe avant-arrière et sur le côté : 10 par jambe",
      "Fentes marchées avec rotation du buste : 6 par jambe",
      "Pont fessier : 1 × 12, puis marche latérale avec mini-élastique : 2 × 10 pas par côté",
      "Équilibre sur une jambe : 2 × 30 s par jambe, puis saut sur une jambe avec réception stable : 2 × 5 par jambe"
    ],
    items: [
      { blk: "Vitesse et puissance", e: "vit", r: "10 min" },
      { e: "sqe", s: 3, r: "3-5", rest: "2 min", rir: "3+" },
      { blk: "Prévention", e: "nord", s: 3, r: "4-6", rest: "2 min", rir: "-", p1: { s: 2, r: "3-5" }, mt: { s: 2 } },
      { e: "cph", s: 2, r: "6-10", rest: "60 s", rir: "-", p1: { s: 2, r: "5-6" } },
      { blk: "Force et muscle", e: "hack", s: 3, r: "6-10", rest: "2-3 min", rir: "1-2", mt: { rir: "2-3" } },
      { e: "bulg", s: 2, r: "6-10", rest: "90 s", rir: "2", note: "Seulement si le genou reste à 2/10 maximum, sinon presse à une jambe." },
      { e: "ext45", s: 3, r: "8-12", rest: "90 s", rir: "1-2", mt: { s: 2, rir: "2-3" } },
      { e: "lcu", s: 3, r: "8-12", rest: "90 s", rir: "0-1", mt: { s: 2, rir: "1-2" } },
      { blk: "Finition", e: "lext", s: 2, r: "10-15", rest: "90 s", rir: "0-1", mt: { rir: "1-2" } },
      { e: "mol", s: 3, r: "8-12", rest: "60 s", rir: "0-1", mt: { rir: "1" } }
    ] },
  PULL: { name: "Pull", day: "Mercredi", col: "#0a8178", focus: "Dos, arrière d'épaule, biceps", dur: "≈ 60 min, + 24 min de HIIT sans match",
    mtNote: "",
    warm: [
      "Rameur : 4 min",
      "Rotations du buste à quatre pattes : 8 par côté",
      "Tractions scapulaires (bras tendus, seules les omoplates bougent) : 2 × 8",
      "Écartés à l'élastique : 1 × 15",
      "Montée en charge : 1 à 2 séries de 5 tractions au poids du corps"
    ],
    items: [
      { blk: "Dos", e: "trac", s: 3, r: "5-8", rest: "2-3 min", rir: "1-2" },
      { e: "rb", s: 3, r: "6-10", rest: "2-3 min", rir: "2" },
      { e: "rpp", s: 3, r: "8-12", rest: "2 min", rir: "1" },
      { blk: "Arrière d'épaule", e: "fp", s: 3, r: "12-15", rest: "60-90 s", rir: "1" },
      { blk: "Biceps", e: "cbay", s: 3, r: "8-12", rest: "90 s", rir: "0-1" },
      { e: "cmar", s: 2, r: "10-15", rest: "60-90 s", rir: "0-1" },
      { blk: "Cardio", e: "hiit", r: "24 min", only: "libre", note: "Semaines sans match seulement." }
    ] },
  HAUT: { name: "Haut + callisthénie", day: "Samedi", col: "#6a3fd1", focus: "Handstand, muscle-up, bench, dos, épaules, bras, abdos", dur: "≈ 75 min, + 24 min de HIIT sans match",
    mtNote: "veille de match, donc 60 min maximum, rien pour les jambes et 2 répétitions en réserve sur les gros exercices.",
    warm: [
      "Rameur ou vélo : 3 min",
      "Poignets : cercles 10 par sens, bascules paumes au sol 2 × 10, dos de la main 1 × 10",
      "Dislocations d'épaules à l'élastique : 1 × 10, puis Y-raise léger sur banc incliné : 1 × 12",
      "Pompes scapulaires : 1 × 10, puis tractions scapulaires : 1 × 8",
      "Montée en charge au bench, au moment du bench : 10 répétitions à 50 %, 5 à 70 %, 2 à 85 %"
    ],
    items: [
      { blk: "Callisthénie", e: "hs", r: "10 min", mt: { r: "5 min" } },
      { e: "mu", s: 4, r: "1-3", rest: "2 min", rir: "2", mt: { s: 3 } },
      { blk: "Force", e: "dcb", s: 3, r: "5-8", rest: "2-3 min", rir: "1-2", mt: { rir: "2" } },
      { e: "seal", s: 3, r: "8-12", rest: "2 min", rir: "1", mt: { rir: "2" } },
      { blk: "Épaules et trapèzes", e: "el", s: 3, r: "12-20", rest: "60 s", rir: "0-1", ss: "A1", mt: { s: 2, rir: "1-2" } },
      { e: "shr", s: 3, r: "10-15", rest: "60 s", rir: "1", ss: "A2", mt: { s: 2 } },
      { blk: "Bras", e: "bf", s: 3, r: "8-12", rest: "90 s", rir: "0-1", ss: "B1", mt: { s: 2, rir: "1-2" } },
      { e: "cpup", s: 3, r: "8-12", rest: "90 s", rir: "0-1", ss: "B2", mt: { s: 2, rir: "1-2" } },
      { blk: "Abdos", e: "rlj", s: 3, r: "8-15", rest: "60 s", rir: "0-1", mt: { s: 2, rir: "1-2" } },
      { blk: "Cardio", e: "hiit", r: "24 min", only: "libre", nodl: 1, note: "Semaines sans match seulement, pas pendant la décharge." }
    ] }
};

// Lundi = 0. "dim" = match ou repos selon la semaine.
const WEEK = ["PUSH", "JAMBES", "PULL", "repos", "foot", "HAUT", "dim"];
const DAYNAMES = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const DAYLABEL = { repos: "Repos", foot: "Foot (club)", dim: "Match, ou repos sans match" };

const WT = {
  libre: { name: "Semaine sans match", short: "Sans match", desc: "Trêve ou dimanche sans match. Dosage complet et 2 HIIT vélo (mercredi et samedi)." },
  match: { name: "Semaine avec match", short: "Avec match", desc: "Jambes allégées et jamais à l'échec, samedi de 60 min maximum, pas de HIIT." }
};

// def = type de semaine par défaut ; mod = réglage automatique du dosage.
const PHASES = [
  { id: "P0", name: "Fin de saison", when: "7 au 13 déc.", from: "2026-12-07", to: "2026-12-13", def: "libre", mod: "transition", rule: "Garde ta semaine actuelle. Mercredi : jambes divisées par deux, sans échec. Samedi : séance courte, rien pour les jambes. Le nouveau programme démarre le lundi 14 décembre." },
  { id: "P1", name: "Transition", wk: "S1-S2", when: "14 au 27 déc.", from: "2026-12-14", to: "2026-12-27", def: "libre", mod: "transition", rule: "1 série de moins sur les exercices à 3 séries ou plus, et 1 répétition de plus en réserve. Le temps de trouver tes charges et d'apprendre les nouveaux exercices." },
  { id: "P2", name: "Hypertrophie", wk: "S3-S8", when: "28 déc. au 7 févr.", from: "2026-12-28", to: "2027-02-07", def: "libre", mod: null, rule: "Séries complètes. Gros exercices à RIR 1-2, isolation à RIR 0-1." },
  { id: "P3", name: "Décharge", wk: "S9", when: "8 au 14 févr.", from: "2027-02-08", to: "2027-02-14", def: "libre", mod: "decharge", rule: "Moitié des séries, mêmes charges, RIR 3-4. Un seul HIIT (mercredi)." },
  { id: "P4", name: "Pré-saison", when: "15 févr. au 1er match", from: "2027-02-15", def: "libre", mod: null, rule: "Semaines sans match par défaut. Passe en « avec match » les semaines de match amical." },
  { id: "P5", name: "Saison", when: "dès le 1er match", def: "match", mod: null, rule: "Semaines avec match par défaut. Passe en « sans match » quand il n'y a pas de match le dimanche." }
];

const ANALYSE = {
  ok: [
    "Les bons gros exercices du haut du corps : développé haltères, dips lestés, tractions lestées.",
    "De l'explosivité chaque semaine : pogos, accélérations, squat explosif à vitesse maximale.",
    "Des séries proches de l'échec (RIR 1-2), un des deux grands leviers de l'hypertrophie avec le volume."
  ],
  ko: [
    "Aucun exercice pour les ischios, alors que c'est la blessure musculaire la plus fréquente au foot.",
    "Rien pour les adducteurs (blessures d'aine) ni pour les lombaires.",
    "Jambes le mercredi : 48 h avant l'entraînement du vendredi, d'où tes courbatures. Le mardi laisse 72 h.",
    "Beaucoup d'isolation pour les cuisses (4 leg extensions) et peu de travail lourd : le squat explosif développe la puissance, pas le muscle.",
    "Pecs et dos travaillés vraiment une seule fois par semaine, avec seulement 2 séries de développé haltères.",
    "Ton point faible, le triceps, sans extension bras au-dessus de la tête, la position où il grossit le plus (Maeo 2023).",
    "Le curl araignée, qui travaille le biceps bras plié, la position la moins efficace.",
    "Pas d'échauffement structuré ni de travail des rotateurs de l'épaule, malgré beaucoup de développés et de muscle-ups.",
    "Des charges retenues de mémoire : sans suivi écrit, une stagnation passe inaperçue."
  ]
};

const CHANGES = [
  ["Développé couché haltères à plat", "Développé incliné haltères (30°)", "Le plat est déjà travaillé au bench barre du samedi. L'incliné développe davantage le haut des pecs (Chaves 2020)."],
  ["Écarté à la poulie", "Retiré", "Pecs = point fort et 9 séries de développés par semaine. L'intérêt d'un écarté en plus n'est pas démontré."],
  ["Rowing haltère unilatéral", "Rowing barre et 2 rowings poitrine appuyée", "Plus de charge pour l'épaisseur du dos ; l'unilatéral devient redondant."],
  ["Tirage vertical unilatéral", "Retiré", "Ta largeur de dos est bonne : tractions et muscle-ups suffisent."],
  ["Oiseau", "Face pull", "Même travail de l'arrière d'épaule, plus les rotateurs de l'épaule."],
  ["Curl araignée", "Curl pupitre", "Charge le biceps en étirement (Pedrosa 2023)."],
  ["Barre au front et pushdown seuls", "Extension au-dessus de la tête en premier", "Environ 1,4 fois plus de croissance du triceps qu'au pushdown (Maeo 2023). Pushdown et barre au front restent en complément."],
  ["Leg extension en 4 variantes", "1 variante, dossier incliné", "Seul le droit fémoral a besoin d'isolation, le reste grossit au hack squat."],
  ["Hip thrust unilatéral", "Retiré", "Squat et fentes font autant grossir les fessiers (Plotkin 2023)."],
  ["Tibial, réaction, corde, équilibre", "Corde et équilibre dans l'échauffement", "Aucune donnée pour le tibial ; le reste prend 3 minutes à l'échauffement."],
  ["Bras le jour des jambes", "Bras les jours du haut", "Les jambes restent seules le mardi, sans fatigue en plus."],
  ["Rien", "Nordic, Copenhagen, leg curl assis, banc à lombaires, hack squat, abdos et obliques", "Les muscles qui manquaient, surtout ceux qui protègent des blessures du foot."]
];

// Exercices gardés : chacun a passé le même examen que les nouveaux.
const KEEP = [
  ["Dips lestés", "pecs et triceps chargés en étirement, et tu y progresses bien."],
  ["Tractions lestées", "le tirage vertical le plus complet, et la base du muscle-up."],
  ["Développé couché barre", "ton exercice de force du haut du corps, le samedi."],
  ["Curl bayesian", "le biceps chargé bras derrière le corps, donc en étirement."],
  ["Élévations latérales", "le seul exercice qui cible vraiment le faisceau latéral. Passées à la poulie, qui charge aussi le bas du mouvement."],
  ["Barre au front et pushdown", "gardés en complément, après l'extension au-dessus de la tête."],
  ["Squat explosif, pogos, accélérations", "la vitesse et la puissance, les qualités qui comptent le plus sur le terrain."],
  ["Fentes bulgares, mollets, curl marteau", "chacun travaille un muscle ou une qualité que rien d'autre ne couvre assez."],
  ["Muscle-up et handstand", "tes objectifs de callisthénie, une fois par semaine, en début de séance et sans fatigue."]
];

// Couverture : séries directes par semaine, calculées à partir des séances.
const COVER = [
  ["Pectoraux", ["dih", "dips", "dcb"], ""],
  ["Dos, largeur", ["trac", "mu"], ""],
  ["Dos, épaisseur", ["rb", "rpp", "seal"], ""],
  ["Lombaires", ["ext45"], "rowing barre"],
  ["Trapèzes (haut)", ["shr"], ""],
  ["Épaules, avant", [], "tous les développés et les dips"],
  ["Épaules, côté", ["el"], ""],
  ["Épaules, arrière et rotateurs", ["fp"], "rotation externe à l'échauffement du lundi"],
  ["Triceps", ["ext", "pd", "bf"], "développés, dips, muscle-ups"],
  ["Biceps", ["cbay", "cpup"], "tous les tirages"],
  ["Brachial, avant-bras", ["cmar"], "la prise sur les tirages"],
  ["Abdos", ["crp", "rlj"], ""],
  ["Obliques", ["obl"], ""],
  ["Quadriceps", ["sqe", "hack", "bulg", "lext"], ""],
  ["Fessiers", ["sqe", "hack", "bulg", "ext45"], ""],
  ["Ischios", ["nord", "lcu", "ext45"], ""],
  ["Adducteurs", ["cph"], "fentes bulgares"],
  ["Moyen fessier", [], "échauffement du mardi (marche latérale, équilibre) et fentes bulgares"],
  ["Mollets", ["mol"], "pogos et sprints"],
  ["Vitesse, explosivité", ["vit", "sqe"], ""],
  ["Cardio", ["hiit"], "le foot, qui suffit en saison"],
  ["Équilibre", ["hs"], "échauffement du mardi"]
];

const SOURCES = [
  ["Chaves 2020", "développé incliné et haut des pecs", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7449336"],
  ["Maeo 2023", "triceps bras au-dessus de la tête", "https://pubmed.ncbi.nlm.nih.gov/35819335/"],
  ["Pedrosa 2023", "curl pupitre en étirement", "https://pmc.ncbi.nlm.nih.gov/articles/PMC9960616"],
  ["Fenwick 2009", "rowings et lombaires", "https://pubmed.ncbi.nlm.nih.gov/19197209/"],
  ["Maeo 2021", "leg curl assis contre allongé", "https://pubmed.ncbi.nlm.nih.gov/33009197/"],
  ["Bourne 2017", "extension à 45° et Nordic", "https://acuresearchbank.acu.edu.au/item/8q534/impact-of-the-nordic-hamstring-and-hip-extension-exercises-on-hamstring-architecture-and-morphology-implications-for-injury-prevention"],
  ["Plotkin 2023", "hip thrust contre squat", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10593473/"],
  ["Kinoshita 2023", "mollets debout contre assis", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10753835"],
  ["van Dyk 2019", "Nordic et blessures aux ischios", "https://doi.org/10.1136/bjsports-2018-100045"],
  ["Harøy 2019", "Copenhagen et problèmes d'aine", "https://search.pedro.org.au/physiotherapy-choices/record-detail/55148"],
  ["Thorborg 2017", "échauffement FIFA 11+", "https://pubmed.ncbi.nlm.nih.gov/28087568/"],
  ["Rønnestad 2011", "une séance jambes par semaine en saison", "https://nih.brage.unit.no/nih-xmlui/handle/11250/171044"],
  ["Swinton 2024", "charge et puissance", "https://link.springer.com/article/10.1007/s40279-024-02006-3"]
];

const RULES = [
  "Progression : quand toutes tes séries atteignent le haut de la fourchette au RIR visé, ajoute la plus petite charge possible (+2,5 kg barre ou machine, haltère suivant, +1,25 à 2,5 kg de lest).",
  "RIR : gros exercices à 1-2, isolation à 0-1 (la dernière série peut aller à l'échec). En semaine avec match, jamais d'échec aux jambes.",
  "Repos : 2-3 min sur les gros exercices, 60-90 s sur l'isolation. Pour un superset A1 / A2, enchaîne les deux, puis repos.",
  "Tempo : descente contrôlée en 2-3 s, montée explosive.",
  "Stagnation : 3 séances sans progrès sur un exercice, vérifie d'abord sommeil et fatigue, puis change de fourchette ou de variante.",
  "Genou : 2/10 maximum pendant l'exercice et rien de pire le lendemain. Sinon, presse à une jambe au lieu des fentes bulgares, et hack squat jusqu'à la parallèle seulement.",
  "Jambes encore courbaturées à l'entraînement du vendredi : enlève 1 série à chaque exercice de jambes la semaine suivante.",
  "Semaine à deux matchs : le mardi, seulement sprints et sauts, 1 série de Nordic et 1 de Copenhagen.",
  "Avant le foot (vendredi et dimanche), si le club n'en fait pas : 8 à 10 min de gammes de course, d'équilibre sur une jambe et de réceptions de saut. Ce type d'échauffement réduit les blessures d'environ 39 % (Thorborg 2017).",
  "En saison, si tu te sens usé plusieurs semaines de suite : une semaine à moitié des séries.",
  "Suivi chaque dimanche : poids moyen (3 pesées à jeun), tour de taille, courbatures du vendredi sur 10, douleur au genou sur 10."
];

const pad2 = n => String(n).padStart(2, "0");
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
function parseD(s) { const p = String(s).split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); }
function isoD(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
function fmtD(s) { const d = parseD(s); return d.getDate() + " " + MOIS[d.getMonth()]; }
function mondayOf(s) { const d = parseD(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return isoD(d); }
const lc = t => t.charAt(0).toLowerCase() + t.slice(1);

function phaseOf(day, premierMatch) {
  for (const p of PHASES) {
    if (p.id === "P4") { if (day < premierMatch) return p; continue; }
    if (p.id === "P5") return p;
    if (day <= p.to) return p;
  }
  return PHASES[5];
}

// Prescription d'un exercice selon le type de semaine (libre | match) et le réglage (transition | decharge | null).
function presc(it, wt, mod) {
  const o = { s: it.s || 0, r: it.r, rest: it.rest || "", rir: it.rir || "", opt: !!it.opt, note: it.note || "", hide: false };
  if (it.only && it.only !== wt) o.hide = true;
  if (it.nodl && mod === "decharge") o.hide = true;
  if (wt === "match" && it.mt) Object.assign(o, it.mt);
  if (!it.s) return o;
  if (mod === "transition") {
    if (it.p1) Object.assign(o, it.p1);
    else {
      if (o.s >= 3) o.s -= 1;
      if (/\d/.test(o.rir)) o.rir = o.rir.replace(/\d+/g, d => String(Number(d) + 1));
    }
  } else if (mod === "decharge") {
    o.s = Math.max(1, Math.ceil(o.s / 2));
    if (/\d/.test(o.rir)) o.rir = "3-4";
  }
  return o;
}

function restSec(rest) {
  const m = String(rest).match(/(\d+)(?:-(\d+))?\s*(min|s)/);
  if (!m) return 90;
  const a = Number(m[1]), b = m[2] ? Number(m[2]) : a, mid = (a + b) / 2;
  return Math.round(m[3] === "min" ? mid * 60 : mid);
}
function topReps(r) { const m = String(r).match(/(\d+)\s*$/); return m ? Number(m[1]) : 0; }

// Ce qui change entre deux prescriptions, ex. "2 × 8-12 · RIR 1-2".
function diffText(a, b, ex) {
  const parts = [];
  if (a.s !== b.s || a.r !== b.r) parts.push(b.s ? b.s + " × " + b.r + (ex.sd ? " /" + ex.sd : "") : b.r);
  if (a.rir !== b.rir && b.rir && b.rir !== "-") parts.push("RIR " + b.rir);
  return parts.join(" · ");
}

function coverRows() {
  const all = Object.values(SESS).flatMap(s => s.items);
  const count = (ids, wt) => {
    let sets = 0, mins = [];
    for (const it of all) if (ids.includes(it.e)) {
      const p = presc(it, wt, null);
      if (p.hide) continue;
      if (it.s) sets += p.s; else mins.push(p.r);
    }
    return [mins.length ? (mins.length > 1 ? mins.length + " × " : "") + mins[0] : "", sets ? sets + " séries" : ""].filter(Boolean).join(" + ");
  };
  return COVER.map(([g, ids, plus]) => ({ g, ex: ids.map(e => EX[e].n), plus, libre: count(ids, "libre"), match: count(ids, "match") }));
}

// "9 séries (6 avec match)", "2 × 24 min, sans match seulement"…
function coverCount(r) {
  if (!r.libre) return "";
  if (r.match === r.libre) return r.libre;
  if (!r.match) return r.libre + ", sans match seulement";
  const a = r.libre.match(/^(\d+) séries$/), b = r.match.match(/^(\d+) séries$/);
  return r.libre + " (" + (a && b ? b[1] : r.match) + " avec match)";
}

function itemLines(it, i) {
  const ex = EX[it.e], base = presc(it, "libre", null), mt = presc(it, "match", null);
  const head = (i + 1) + ". " + (it.ss ? it.ss + " · " : "") + ex.n;
  const L = [];
  if (!it.s) L.push(head + " · " + base.r);
  else {
    L.push(head);
    L.push("   " + base.s + " × " + base.r + (ex.sd ? " /" + ex.sd : "") + " · repos " + base.rest + (base.rir && base.rir !== "-" ? " · RIR " + base.rir : ""));
  }
  if (!it.only) { const d = diffText(base, mt, ex); if (d) L.push("   Avec match : " + d); }
  L.push("   " + ex.c);
  if (ex.y) L.push("   Pourquoi : " + lc(ex.y));
  if (it.note) L.push("   Note : " + lc(it.note));
  L.push("   " + ex.m + (ex.ref ? " · Repère : " + ex.ref : ""));
  return L.join("\n");
}

function sessionText(key) {
  const s = SESS[key];
  const out = [s.day.toUpperCase() + " · " + s.name.toUpperCase(), s.focus + " · " + s.dur];
  if (s.mtNote) out.push("Semaine avec match : " + s.mtNote);
  out.push("", "ÉCHAUFFEMENT", s.warm.map((w, i) => (i + 1) + ". " + w).join("\n"));
  s.items.forEach((it, i) => {
    if (it.blk) out.push("", "— " + it.blk.toUpperCase() + " —");
    out.push(itemLines(it, i));
    if (i < s.items.length - 1 && !s.items[i + 1].blk) out.push("");
  });
  return out.join("\n");
}

function weekText() {
  return WEEK.map((k, i) => DAYNAMES[i].slice(0, 3) + " : " + (SESS[k] ? SESS[k].name.toUpperCase() + " · " + lc(SESS[k].focus) : lc(DAYLABEL[k]))).join("\n");
}

function notesText(premierMatch) {
  const sep = "━━━━━━━━━━━━━━━━";
  const pm = premierMatch ? fmtD(premierMatch) : "date à confirmer";
  const cov = coverRows();
  return [
    "PROGRAMME MUSCU + FOOT · VERSION 3",
    "8 décembre 2026",
    "",
    "LA SEMAINE",
    weekText(),
    "",
    "DEUX TYPES DE SEMAINE",
    "• " + WT.libre.name + " : " + lc(WT.libre.desc),
    "• " + WT.match.name + " : " + lc(WT.match.desc),
    "Dans la page de suivi, un bouton te permet de choisir le type de chaque semaine.",
    "",
    "CETTE SEMAINE (7 au 13 déc.)",
    "• Garde ton programme actuel.",
    "• Mercredi : jambes divisées par deux, sans échec. Bras normaux.",
    "• Samedi : séance courte, rien pour les jambes, pas d'échec.",
    "• Dimanche 13 : dernier match. Le nouveau programme démarre le lundi 14 décembre.",
    "",
    "CALENDRIER",
    PHASES.slice(1).map(p => "• " + (p.id === "P5" ? "Dès le 1er match (" + pm + ")" : p.when.charAt(0).toUpperCase() + p.when.slice(1)) + " · " + p.name + (p.wk ? " (" + p.wk + ")" : "") + " : " + lc(p.rule)).join("\n"),
    "",
    "LÉGENDE",
    "3 × 6-10 = 3 séries de 6 à 10 répétitions",
    "RIR 1-2 = finir la série avec 1 à 2 répétitions en réserve",
    "A1 / A2 = superset : A1 puis A2, repos après la paire",
    "/bras, /jambe, /côté = séries faites de chaque côté",
    "Avec match : … = ce qui change en semaine avec match",
    "",
    sep,
    Object.keys(SESS).map(sessionText).join("\n\n" + sep + "\n"),
    "",
    sep,
    "RÈGLES",
    RULES.map(r => "• " + r).join("\n"),
    "",
    sep,
    "ANALYSE DE TON ANCIEN PROGRAMME",
    "Ce qui était bien :",
    ANALYSE.ok.map(t => "• " + t).join("\n"),
    "Ce qui manquait ou freinait :",
    ANALYSE.ko.map(t => "• " + t).join("\n"),
    "",
    "CE QUI CHANGE ET POURQUOI",
    CHANGES.map(c => "• " + c[0] + " → " + c[1] + ". " + c[2]).join("\n"),
    "",
    "CE QUI RESTE ET POURQUOI",
    KEEP.map(k => "• " + k[0] + " : " + k[1]).join("\n"),
    "",
    "TOUS LES MUSCLES (séries directes par semaine)",
    cov.map(r => "• " + r.g + (r.libre ? " · " + coverCount(r) : "") + " · " + (r.ex.length ? r.ex.join(", ") + (r.plus ? ". Aussi : " + r.plus : "") : "pas d'exercice dédié, " + r.plus)).join("\n"),
    "• Pas d'exercice dédié pour le tibial antérieur : aucune donnée d'hypertrophie ni de prévention.",
    "",
    "SOURCES",
    SOURCES.map(s => "• " + s[0] + ", " + s[1] + " : " + s[2]).join("\n")
  ].join("\n");
}

if (typeof module !== "undefined") module.exports = { KEEP, coverCount, EX, SESS, WEEK, WT, PHASES, RULES, ANALYSE, CHANGES, COVER, SOURCES, DAYNAMES, DAYLABEL, phaseOf, presc, restSec, topReps, notesText, sessionText, coverRows, diffText, fmtD, parseD, isoD, mondayOf, lc };
