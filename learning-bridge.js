import {LESSONS} from './syllabus-map-data.js';
import {SCHOOL_UNITS} from './school-curriculum.js';

/* Source mapping: school KTZs grades 7–11 and 2026/27 first-year
   "Бейорганикалық химияның теориялық негіздері" 15-week syllabus.
   Formative learning checks are original, nonvalidated activities. */
export const BRIDGE_LEARNING_VERSION='2026-12-26.v1';
export const BRIDGE_LEARNING_PATHS = [
  {
    "week": 1,
    "prereq": [
      [
        7,
        "atoms-substances"
      ],
      [
        7,
        "formulas-masses"
      ],
      [
        8,
        "mole-avogadro"
      ]
    ],
    "codes": "7.1.2.1; 7.1.2.11; 8.1.1.1–8.1.1.3",
    "gap": "Моль саны мен реакциядағы эквиваленттік факторды бірдей ұғым деп қабылдау.",
    "bridge": "H₂SO₄ толық бейтараптанғанда (M=98 г/моль) оның эквиваленттік молярлық массасы қандай?",
    "options": [
      "98 г/экв",
      "49 г/экв",
      "196 г/экв"
    ],
    "correct": 1,
    "why": "Толық бейтараптану кезінде екі H⁺ қатысады: z=2, Mэкв=98/2=49 г/экв. z нақты реакцияға тәуелді.",
    "model": "Эквивалент санын заттың тұрақты қасиеті емес, реакциядағы рөлі анықтайды."
  },
  {
    "week": 2,
    "prereq": [
      [
        8,
        "equations-conservation"
      ],
      [
        8,
        "stoichiometry-gases"
      ],
      [
        9,
        "limiting-mixtures"
      ]
    ],
    "codes": "8.2.3.5; 9.2.3.1",
    "gap": "Коэффициенттерді жаттап, шектеуші реагентті анықтамай есептеу.",
    "bridge": "2H₂ + O₂ → 2H₂O. 3 моль H₂ және 1 моль O₂ берілсе, қанша моль H₂O түзіледі?",
    "options": [
      "3 моль",
      "1 моль",
      "2 моль"
    ],
    "correct": 2,
    "why": "1 моль O₂ тек 2 моль H₂-мен әрекеттеседі. O₂ — шектеуші реагент, сондықтан 2 моль H₂O түзіледі.",
    "model": "Теңдеудің коэффициенттері мольдік қатынасты білдіреді; нақты шығымның шарты бөлек тексеріледі."
  },
  {
    "week": 3,
    "prereq": [
      [
        7,
        "acids-indicators"
      ],
      [
        8,
        "oxides"
      ],
      [
        8,
        "salts-genetic"
      ]
    ],
    "codes": "7.3.4.1–7.3.4.4; 8.4А (КТЖ бөлімінің коды тексеріледі)",
    "gap": "Оксид, негіз, тұздарды жіктеп, амфотерліктің реакция жағдайына тәуелділігін түсіндірмеу.",
    "bridge": "Al(OH)₃ қандай қосылыстармен әрекеттесе алады?",
    "options": [
      "Тек қышқылмен",
      "Тек сілтімен",
      "Қышқылмен де, күшті сілтінің артық мөлшерімен де"
    ],
    "correct": 2,
    "why": "Al(OH)₃ — амфотерлі гидроксид; ортаға байланысты қышқылдық және негіздік қасиет көрсете алады.",
    "model": "Реакция өнімін жазғанда орта, концентрация және заттың нақты күйі ескеріледі."
  },
  {
    "week": 4,
    "prereq": [
      [
        7,
        "structure-isotopes"
      ],
      [
        8,
        "electrons-ions"
      ],
      [
        10,
        "atomic-orbitals"
      ]
    ],
    "codes": "7.1.2.5–7.1.2.7; 8.1.3.1–8.1.3.5; 10.1.3.1–10.1.3.4",
    "gap": "Ион түзілуін ядро өзгерісімен шатастыру және электрон қабатының моделін нақты траектория деп қабылдау.",
    "bridge": "Na атомы Na⁺ ионына айналғанда не өзгереді?",
    "options": [
      "Протон саны 11-ден 10-ға азаяды",
      "Электрон саны 11-ден 10-ға азаяды",
      "Нейтрон саны 1-ге кемиді"
    ],
    "correct": 1,
    "why": "Na электрон береді; протон саны 11 күйінде сақталады, ал электрон саны 10 болады.",
    "model": "Қабаттық схема — қарапайым үлгі, кванттық орбиталь — ықтималдық сипаттамасы."
  },
  {
    "week": 5,
    "prereq": [
      [
        8,
        "electrons-ions"
      ],
      [
        10,
        "atomic-orbitals"
      ]
    ],
    "codes": "8.1.3.1–8.1.3.5; 10.1.3.1–10.1.3.4",
    "gap": "Орбитальды электронның шеңбер бойындағы нақты жолы ретінде қабылдау.",
    "bridge": "Атомдық орбиталь нені сипаттайды?",
    "options": [
      "Электронның нақты геометриялық траекториясын",
      "Электронды табу ықтималдығының кеңістіктік үлестірілуін",
      "Протонның ядродан тыс қозғалысын"
    ],
    "correct": 1,
    "why": "Орбиталь электрон күйінің ықтималдық сипаттамасымен байланысты; классикалық орбита емес.",
    "model": "|ψ|² — ықтималдық тығыздығы, электронның дайын қозғалыс жолы емес."
  },
  {
    "week": 6,
    "prereq": [
      [
        7,
        "periodic-table"
      ],
      [
        8,
        "periodicity"
      ],
      [
        10,
        "periodic-properties"
      ]
    ],
    "codes": "7.2.1.2; 8.2.1.1–8.2.1.7; 10.2.1.1–10.2.1.4",
    "gap": "Периодтық трендті тек ереже ретінде есте сақтап, тиімді ядролық зарядпен негіздемеу.",
    "bridge": "Na-дан Cl-ға дейін период бойымен атом радиусы жалпы қалай өзгереді?",
    "options": [
      "Артады",
      "Кемиді",
      "Бірдей қалады"
    ],
    "correct": 1,
    "why": "Бір периодта электрондар шамамен сол негізгі деңгейге қосылады, тиімді ядролық заряд өседі де радиус жалпы кішірейеді.",
    "model": "Периодтық тренд — жалпы заңдылық; нақты элементтің ауытқуын электрондық конфигурация арқылы талдау қажет."
  },
  {
    "week": 7,
    "prereq": [
      [
        8,
        "bonding"
      ],
      [
        10,
        "bonding-geometry"
      ],
      [
        11,
        "transition-complexes"
      ]
    ],
    "codes": "8.1.4.1–8.1.4.6; 10.1.4.1–10.1.4.9; 11.2.2.18",
    "gap": "Полярлы байланыс пен молекуланың қорытқы диполін бір нәрсе деп ойлау.",
    "bridge": "CO₂ молекуласында полярлы C=O байланыстары бар. Неге тұтас молекула полярсыз?",
    "options": [
      "CO₂ сызықтық, байланыс дипольдері өзара өтеледі",
      "Көміртекте электрон мүлдем жоқ",
      "CO₂-де коваленттік байланыс жоқ"
    ],
    "correct": 0,
    "why": "Сызықтық CO₂ молекуласындағы қарама-қарсы екі байланыс диполі өтеледі; H₂O бұрыштық болғандықтан толық өтелмейді.",
    "model": "Гибридтену 10-сыныпта бар; ЖОО-дағы тереңдеу — ВБӘ, орбиталь қабысуы, модельдердің шектері."
  },
  {
    "week": 8,
    "prereq": [
      [
        8,
        "bonding"
      ],
      [
        10,
        "bonding-geometry"
      ],
      [
        11,
        "transition-complexes"
      ]
    ],
    "codes": "8.1.4.1–8.1.4.6; 10.1.4.1–10.1.4.9",
    "gap": "Льюис формуласымен кез келген молекуланың магниттік қасиетін толық түсіндіруге болады деп есептеу.",
    "bridge": "O₂ молекуласының парамагниттілігін қандай белгі түсіндіреді?",
    "options": [
      "Барлық электрондары жұпталған",
      "O₂-де иондық байланыс бар",
      "МО теориясы бойынша екі жұптаспаған электрон бар"
    ],
    "correct": 2,
    "why": "Негізгі күйдегі O₂-нің π* молекулалық орбитальдарында екі жұптаспаған электрон болады.",
    "model": "Молекулалық орбитальдар моделі электрондарды тұтас молекула ауқымында қарастырады."
  },
  {
    "week": 9,
    "prereq": [
      [
        8,
        "reaction-energy"
      ],
      [
        10,
        "enthalpy"
      ],
      [
        10,
        "entropy-gibbs"
      ]
    ],
    "codes": "8.3.1.3; 10-сыныптың термохимия тарауы (кодты нақтылау)",
    "gap": "Реакцияның энергетикалық қолайлылығы мен жылдамдығын шатастыру.",
    "bridge": "Тұрақты температура мен қысымда ΔG < 0 болса, не айтуға болады?",
    "options": [
      "Тура бағыт термодинамикалық қолайлы, бірақ жылдамдық туралы қорытынды жоқ",
      "Реакция міндетті түрде лезде өтеді",
      "Реакция кез келген температурада жылу бөледі"
    ],
    "correct": 0,
    "why": "ΔG<0 тура бағыттың термодинамикалық қолайлылығын білдіреді; реакция жылдамдығы активтену тосқауылына тәуелді.",
    "model": "Энтальпия, энтропия және Гиббс энергиясы әртүрлі физикалық шамалар."
  },
  {
    "week": 10,
    "prereq": [
      [
        9,
        "reaction-rate"
      ],
      [
        9,
        "equilibrium"
      ],
      [
        10,
        "kinetics"
      ],
      [
        10,
        "industrial-equilibrium"
      ]
    ],
    "codes": "9.3.2.1–9.3.2.4; 9.3.3.1–9.3.3.4; 10.3.2.1–10.3.3.7",
    "gap": "Катализатор тепе-теңдік константасын және тепе-теңдік орнын өзгертеді деген қате түсінік.",
    "bridge": "Температура тұрақты болса, катализатор тепе-теңдік константасы K-ны өзгерте ме?",
    "options": [
      "Иә, арттырады",
      "Жоқ, тепе-теңдікке жетуді жылдамдатады",
      "Иә, кемітеді"
    ],
    "correct": 1,
    "why": "Катализатор тура және кері реакциялардың жылдамдығына әсер етеді, бірақ сол температурадағы K мәнін өзгертпейді.",
    "model": "Кинетика — жылдамдықты, термодинамика — энергетикалық бағыт пен тепе-теңдікті түсіндіреді."
  },
  {
    "week": 11,
    "prereq": [
      [
        8,
        "solutions"
      ],
      [
        9,
        "electrolytes"
      ],
      [
        11,
        "acid-base-ph"
      ]
    ],
    "codes": "8.3.4.5–8.3.4.8; 9.4.1.3–9.4.1.7",
    "gap": "Еріген зат массасын еріткіш массасымен немесе ерітінді көлемін басқа көлеммен шатастыру.",
    "bridge": "0,20 моль зат 0,50 л ерітіндіде болса, молярлық концентрация қандай?",
    "options": [
      "0,10 моль/л",
      "2,5 моль/л",
      "0,40 моль/л"
    ],
    "correct": 2,
    "why": "c=n/V=0,20/0,50=0,40 моль/л. V — ерітіндінің соңғы көлемі.",
    "model": "Молярлық концентрация мектепте енгізілген; университетте оны тәжірибе дәлдігі мен бірліктерге байланыстырамыз."
  },
  {
    "week": 12,
    "prereq": [
      [
        9,
        "electrolytes"
      ],
      [
        9,
        "ionic-reactions"
      ],
      [
        9,
        "salt-hydrolysis"
      ]
    ],
    "codes": "9.4.1.2–9.4.1.7",
    "gap": "Барлық еріген зат молекула күйінде ғана болады деп есептеу; иондық және молекулалық теңдеулерді шатастыру.",
    "bridge": "Ag⁺ пен Cl⁻ иондары араласқанда, иондық көбейтінді Ksp-ден артық болса, не күтіледі?",
    "options": [
      "AgCl тұнбасының түзілуі термодинамикалық қолайлы",
      "Ерітіндіде ион болмайды",
      "AgCl міндетті түрде толық ериді"
    ],
    "correct": 0,
    "why": "Q>Ksp болса ерітінді аса қаныққан, AgCl тұнбасының түзілуі қолайлы; түзілу жылдамдығы бөлек мәселе.",
    "model": "Бөлшектік модель: ерітіндідегі қозғалмалы иондар және олардан түзілетін қатты фаза."
  },
  {
    "week": 13,
    "prereq": [
      [
        9,
        "salt-hydrolysis"
      ],
      [
        11,
        "acid-base-ph"
      ],
      [
        11,
        "buffers"
      ]
    ],
    "codes": "9.3.4.3–9.3.4.5; 11.3.4.1–11.3.4.4",
    "gap": "Бейтарап тұз бен ерітінді ортасының бейтараптығын бір нәрсе деп қабылдау.",
    "bridge": "NH₄Cl сулы ерітіндісінің ортасы әдетте қандай?",
    "options": [
      "Сілтілік",
      "Қышқылдық",
      "Міндетті түрде бейтарап"
    ],
    "correct": 1,
    "why": "NH₄⁺ — әлсіз негіз NH₃-тің конъюгат қышқылы; суда гидролизденіп H₃O⁺ мөлшерін арттырады.",
    "model": "Сұйылтылған ерітінділерде pH концентрациямен жуық есептеледі; дәлірек модель белсенділікті ескереді."
  },
  {
    "week": 14,
    "prereq": [
      [
        10,
        "bonding-geometry"
      ],
      [
        11,
        "transition-complexes"
      ]
    ],
    "codes": "10.1.4.1–10.1.4.9; 11.2.2.18",
    "gap": "Координациялық санды ион зарядымен шатастыру; лиганд донорлығын елемеу.",
    "bridge": "[Cu(NH₃)₄]²⁺ кешенінің координациялық саны қанша?",
    "options": [
      "2",
      "6",
      "4"
    ],
    "correct": 2,
    "why": "Төрт монодентатты NH₃ лиганды Cu орталығына байланысқан; координациялық сан — 4.",
    "model": "Координациялық сан, тотығу дәрежесі және ион заряды — бөлек сипаттамалар."
  },
  {
    "week": 15,
    "prereq": [
      [
        9,
        "redox"
      ],
      [
        10,
        "redox-balance"
      ],
      [
        10,
        "galvanic-cells"
      ],
      [
        11,
        "electroplating"
      ]
    ],
    "codes": "9.2.2.3–9.2.2.8; 10.2.3.1–10.2.3.4; 11.2.3.4–11.2.3.6",
    "gap": "Тотығуды электрон қосып алу деп ойлау немесе анод пен катодты заряд белгісімен ғана анықтау.",
    "bridge": "Zn → Zn²⁺ + 2e⁻ өзгерісі қандай электродтық процесс?",
    "options": [
      "Тотықсыздану",
      "Гидролиз",
      "Тотығу"
    ],
    "correct": 2,
    "why": "Zn атомы 2 электрон береді; бұл тотығу. Гальваникалық элементте тотығу анодта жүреді.",
    "model": "Электрондар сыртқы тізбекте анодтан катодқа өтеді, ерітіндіде зарядты иондар тасымалдайды."
  }
];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storageKey=owner=>'chembridge.learning-bridge.'+BRIDGE_LEARNING_VERSION+'.'+encodeURIComponent(String(owner));
export function gradeBridgeCheckpoint(week,answer){
 const item=BRIDGE_LEARNING_PATHS.find(x=>x.week===week);
 if(!item||!Number.isInteger(answer)||answer<0||answer>=item.options.length)return null;
 return {correct:answer===item.correct,correctAnswer:item.options[item.correct],explanation:item.why};
}
export function gradeUniversityTransfer(week,answer,reason){
 const l=LESSONS.find(x=>x.week===week);
 if(!l||!Number.isInteger(answer)||!Number.isInteger(reason)||answer<0||reason<0||answer>=l.choices.length||reason>=l.reason.length)return null;
 return {correct:answer===0&&reason===0,answerCorrect:answer===0,reasonCorrect:reason===0,correctAnswer:l.choices[0],correctReason:l.reason[0]};
}
export function bridgeProgress(value){
 const progress={};
 if(!value||value.version!==BRIDGE_LEARNING_VERSION||typeof value.records!=='object'||!value.records)return progress;
 for(const p of BRIDGE_LEARNING_PATHS){
  const row=value.records[p.week];
  if(!row||typeof row!=='object')continue;
  const attempts=Number.isInteger(row.attempts)&&row.attempts>=0&&row.attempts<=10000?row.attempts:0;
  progress[p.week]={bridgeDone:row.bridgeDone===true,transferDone:row.transferDone===true,attempts};
 }
 return progress;
}
const getUnit=([grade,slug])=>SCHOOL_UNITS.find(u=>u.grade===grade&&u.slug===slug);

function stageVisual(kind){
 if(kind==='school')return '<div class="cb-lb-visual cb-lb-visual-school" aria-hidden="true"><span class="cb-lb-atom-core"></span><span class="cb-lb-atom-orbit cb-lb-atom-orbit-a"></span><span class="cb-lb-atom-orbit cb-lb-atom-orbit-b"></span><span class="cb-lb-atom-electron cb-lb-atom-electron-a"></span><span class="cb-lb-atom-electron cb-lb-atom-electron-b"></span><span class="cb-lb-visual-label">АТОМ</span></div>';
 if(kind==='bridge')return '<div class="cb-lb-visual cb-lb-visual-bridge" aria-hidden="true"><span class="cb-lb-network-line cb-lb-network-line-a"></span><span class="cb-lb-network-line cb-lb-network-line-b"></span><span class="cb-lb-network-line cb-lb-network-line-c"></span><span class="cb-lb-network-node cb-lb-network-node-a"></span><span class="cb-lb-network-node cb-lb-network-node-b"></span><span class="cb-lb-network-node cb-lb-network-node-c"></span><span class="cb-lb-network-node cb-lb-network-node-d"></span><span class="cb-lb-visual-label">БАЙЛАНЫС</span></div>';
 return '<div class="cb-lb-visual cb-lb-visual-university" aria-hidden="true"><span class="cb-lb-mo-core"></span><span class="cb-lb-mo-lobe cb-lb-mo-lobe-a"></span><span class="cb-lb-mo-lobe cb-lb-mo-lobe-b"></span><span class="cb-lb-mo-orbit"></span><span class="cb-lb-visual-label">ОРБИТАЛЬ</span></div>';
}
function schoolKnowledgeScheme(p){
 const chips=p.prereq.map(ref=>{
  const unit=getUnit(ref);if(!unit)return '';
  return '<li><a data-lb-school href="'+esc(unit.path)+'"><span class="cb-lb-chip-grade">'+unit.grade+'-сынып</span><span class="cb-lb-chip-title">'+esc(unit.title)+'</span><span class="cb-lb-chip-open">Тақырыпты қайталау →</span></a></li>';
 }).join('');
 return '<div class="cb-lb-knowledge-map"><div class="cb-lb-knowledge-head"><span>Нені білу керек?</span><small>Мектептегі тірек тақырыптар</small></div><ol class="cb-lb-knowledge-track">'+chips+'</ol></div>';
}

function schoolReferences(p){
 return p.prereq.map(ref=>{
  const unit=getUnit(ref);
  if(!unit)return '';
  return '<li><span class="cb-lb-grade">'+unit.grade+'-сынып</span><a data-lb-school href="'+esc(unit.path)+'">'+esc(unit.title)+' →</a></li>';
 }).join('');
}
export function learningBridgePanel(week,record={}){
 const p=BRIDGE_LEARNING_PATHS.find(x=>x.week===week),l=LESSONS.find(x=>x.week===week);
 if(!p||!l)return '<p>Тақырып табылмады.</p>';
 const doneBridge=record.bridgeDone===true,doneTransfer=record.transferDone===true;
 const bridgeChoice=p.options.map((x,i)=>'<label><input type="radio" name="bridge-answer" value="'+i+'" required><span>'+esc(x)+'</span></label>').join('');
 const uChoices=l.choices.map((x,i)=>'<label><input type="radio" name="transfer-answer" value="'+i+'" required><span>'+esc(x)+'</span></label>').join('');
 const reasons=l.reason.map((x,i)=>'<label><input type="radio" name="transfer-reason" value="'+i+'" required><span>'+esc(x)+'</span></label>').join('');
 return '<div class="cb-lb-lesson" data-lb-current="'+week+'">'+
 '<header class="cb-lb-lesson-head"><span class="cb-lb-overline">ДӘРІС '+week+' / 15 · МЕКТЕП–ЖОО ӨТПЕЛІ МОДУЛІ</span><h4>'+esc(l.title)+'</h4><p>Нақты 2026–2027 силлабусы бойынша. Әр тақырыпта алғышарт → қате түсінікті түзету → жоғары деңгейде қолдану тізбегін орындаңыз.</p></header>'+
 '<div class="cb-lb-stages">'+
 '<article class="cb-lb-stage cb-lb-school"><span class="cb-lb-step">01 · МЕКТЕП</span><div class="cb-lb-stage-title"><h5>Нені білу керек?</h5>'+stageVisual('school')+'</div><p>'+esc(l.school)+'</p>'+schoolKnowledgeScheme(p)+'<p class="cb-lb-codes"><strong>КТЖ мақсаттары:</strong> '+esc(p.codes)+'</p></article>'+
 '<article class="cb-lb-stage cb-lb-bridge"><span class="cb-lb-step">02 · САБАҚТАСТЫҚ КӨПІРІ</span><div class="cb-lb-stage-title"><h5>Не жетіспеуі мүмкін?</h5>'+stageVisual('bridge')+'</div><p>'+esc(p.gap)+'</p><p><strong>Өтпелі түсіндіру:</strong> '+esc(p.model)+'</p><span class="cb-lb-state">'+(doneBridge?'✓ Өтпелі сұрақ орындалды':'Өтпелі тапсырманы орындаңыз')+'</span></article>'+
 '<article class="cb-lb-stage cb-lb-university"><span class="cb-lb-step">03 · ЖОО · 1-КУРС</span><div class="cb-lb-stage-title"><h5>Қалай тереңдейді?</h5>'+stageVisual('university')+'</div><p>'+esc(l.university)+'</p><p><strong>Қолдану жағдайы:</strong> '+esc(l.context)+'</p><a data-lb-school href="/universitet/teoriya">Университет дәрістеріне өту →</a><span class="cb-lb-state">'+(doneTransfer?'✓ Жаңа жағдайға қолданылды':'Жаңа жағдайда тексеріңіз')+'</span></article>'+
 '</div>'+
 '<div class="cb-lb-activities"><section class="cb-lb-activity"><h5>1. Өтпелі сұрақ · қате түсінікті түзету</h5><p>Мектеп білімін еске түсіріп, жаңа ұғыммен байланысын түсіндіріңіз.</p><form data-lb-form="bridge"><fieldset><legend>'+esc(p.bridge)+'</legend>'+bridgeChoice+'</fieldset><button type="submit">Жауабымды түсіндірумен тексеру</button></form><p class="cb-lb-feedback" data-lb-feedback="bridge" role="status"></p></section>'+
 '<section class="cb-lb-activity"><h5>2. Университетте қолдану · жауап + дәлел</h5><p>Мектептегі білімді ғылыми модель немесе есеппен негіздеңіз.</p><form data-lb-form="transfer"><fieldset><legend>'+esc(l.question)+'</legend>'+uChoices+'</fieldset><fieldset><legend>Жауапты қандай дәлел негіздейді?</legend>'+reasons+'</fieldset><button type="submit">Қолдануды тексеру</button></form><p class="cb-lb-feedback" data-lb-feedback="transfer" role="status"></p></section></div>'+
 '<details class="cb-lb-representations"><summary>3. Макро → бөлшек → формула: құбылысты үш деңгейде түсіндіру</summary><div class="cb-lb-rep-grid">'+['Бақыланатын құбылыс','Бөлшектер моделі','Таңбалық тіл'].map((name,i)=>'<article><strong>'+name+'</strong><p>'+esc(l.visual[i])+'</p></article>').join('')+'</div><p><strong>Ойлану тапсырмасы:</strong> '+esc(l.transfer)+'</p><p>Бұл — түсіндіру мен пікірталасқа арналған тапсырма. Ашық жауап автоматты түрде ғылыми бағаланбайды.</p></details>'+
 '<div class="cb-lb-navigation"><button type="button" data-lb-nav="'+Math.max(1,week-1)+'" '+(week===1?'disabled':'')+'>← Алдыңғы дәріс</button><p>Өтпелі және қолдану тексерулері екеуі де дұрыс орындалса, осы дәріс жаттығуы толық орындалды деп көрсетіледі.</p><button type="button" data-lb-nav="'+Math.min(15,week+1)+'" '+(week===15?'disabled':'')+'>Келесі дәріс →</button></div></div>';
}
export function learningBridgeView(){
 return '<section class="cb-learning-bridge" id="cb-learning-bridge" aria-labelledby="cb-lb-title">'+
 '<header class="cb-lb-header"><span class="tj-eyebrow">НЕГІЗГІ ОҚУ КӨПІРІ · 15 ДӘРІС</span><h3 id="cb-lb-title">Мектептен университетке: 15 тақырыптың шынайы оқу жолы</h3><p>Төмендегі модульдер тек сәйкестік кестесі емес: мектептегі тірек білімді анықтап, қате түсінікті түзетіп, университеттік есепке көшуге мүмкіндік береді.</p><p class="cb-lb-source">Дереккөздер: 7–11-сынып химия КТЖ-лары; 6B01524 «Химия (IP)» 2026–2027 «Бейорганикалық химияның теориялық негіздері» силлабусы (15 дәріс); Ж.Ә. Шоқыбаев және т.б. практикумы (2013). Бұл жаттығулар валидтелген диагностикалық шкала емес.</p></header>'+
 '<div class="cb-lb-toolbar"><p data-lb-progress aria-live="polite">15 дәрістің оқу тапсырмалары</p><p data-lb-storage class="cb-lb-storage"></p></div>'+
 '<nav class="cb-lb-selector" aria-label="Университеттің 15 дәрісін таңдау">'+LESSONS.map(l=>'<button type="button" data-lb-week="'+l.week+'" aria-pressed="'+(l.week===1?'true':'false')+'" aria-controls="cb-lb-panel"><span>'+l.week+'.</span> '+esc(l.title)+'</button>').join('')+'</nav>'+
 '<div id="cb-lb-panel" data-lb-panel>'+learningBridgePanel(1)+'</div><p data-lb-status role="status" aria-live="polite"></p></section>';
}
export function bindLearningBridge(section,state){
 const host=section.querySelector('.cb-learning-bridge');if(!host)return;
 const owner=state.user?.id??null;
 const key=owner?storageKey(owner):null;
 let records={},current=1,saved=true;
 if(key){try{records=bridgeProgress(JSON.parse(localStorage.getItem(key)||'null'));}catch{saved=false;}}
 function persist(){
  if(!key||state.user?.id!==owner)return;
  try{localStorage.setItem(key,JSON.stringify({version:BRIDGE_LEARNING_VERSION,records}));saved=true;}catch{saved=false;}
 }
 const refreshRoute=personalRoute(host,key,show,records,owner,()=>show(current));
 function update(){
  refreshRoute();
  const full=BRIDGE_LEARNING_PATHS.filter(p=>records[p.week]?.bridgeDone&&records[p.week]?.transferDone).length;
  const label=host.querySelector('[data-lb-progress]');if(label)label.textContent='Оқу жолы: '+full+' / 15 дәріс жаттығуы толық орындалды';
  host.querySelector('[data-lb-storage]').textContent=key?(saved?'Жаттығулардың көшірмесі осы браузерде сақталады. Сервер күйін төменнен қараңыз.':'Браузерге көшірме сақталмады. Сервер күйін тексеріңіз.'):'Қонақ режимі: жаттығуға болады, бірақ нәтиже сақталмайды.';
  host.querySelectorAll('[data-lb-week]').forEach(b=>{
   const w=Number(b.dataset.lbWeek),done=records[w]?.bridgeDone&&records[w]?.transferDone;
   b.setAttribute('aria-pressed',String(w===current));
   b.classList.toggle('cb-lb-complete',Boolean(done));
   b.setAttribute('aria-label',w+'-дәріс'+(done?', жаттығу орындалды':''));
  });
 }
 function fixLinks(){
  const prefix=location.pathname.startsWith('/himya-platforma/')||location.pathname==='/himya-platforma'?'/himya-platforma':'';
  if(!prefix)return;
  host.querySelectorAll('[data-lb-school]').forEach(a=>{const href=a.getAttribute('href');if(href?.startsWith('/')&&!href.startsWith(prefix+'/'))a.setAttribute('href',prefix+href);});
 }
 function show(n){
  if(!Number.isInteger(n)||n<1||n>15)return;
  current=n;host.querySelector('[data-lb-panel]').innerHTML=learningBridgePanel(current,records[current]);
  fixLinks();update();host.querySelector('[data-lb-status]').textContent=n+'-дәрістің мектеп–ЖОО көпірі ашылды.';
 }
 host.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!host.contains(b))return;
  if(b.hasAttribute('data-lb-week'))show(Number(b.dataset.lbWeek));
  if(b.hasAttribute('data-lb-nav'))show(Number(b.dataset.lbNav));
 });
 host.addEventListener('submit',e=>{
  const form=e.target.closest('[data-lb-form]');if(!form||!host.contains(form))return;
  e.preventDefault();
  const kind=form.dataset.lbForm,feedback=host.querySelector('[data-lb-feedback="'+kind+'"]');
  const data=new FormData(form),row=records[current]||(records[current]={bridgeDone:false,transferDone:false,attempts:0});
  let result;
  if(kind==='bridge'){
   const raw=data.get('bridge-answer');if(raw===null)return;const ans=Number(raw);result=gradeBridgeCheckpoint(current,ans);if(!result)return;
   row.bridgeDone=row.bridgeDone||result.correct;
   feedback.innerHTML=(result.correct?'<strong class="cb-lb-success">✓ Дұрыс.</strong>':'<strong class="cb-lb-retry">Қайталау қажет.</strong>')+' <span>'+esc(result.explanation)+'</span>'+(result.correct?'':' <a href="#cb-lb-panel">Мектеп алғышарттарын қайта қараңыз.</a>');
  }else if(kind==='transfer'){
   const rawAnswer=data.get('transfer-answer'),rawReason=data.get('transfer-reason');if(rawAnswer===null||rawReason===null)return;result=gradeUniversityTransfer(current,Number(rawAnswer),Number(rawReason));if(!result)return;
   row.transferDone=row.transferDone||result.correct;
   feedback.innerHTML=(result.correct?'<strong class="cb-lb-success">✓ Жауап пен дәлел дұрыс.</strong>':'<strong class="cb-lb-retry">Қосымша түсіндіру.</strong>')+' Дұрыс жауап: '+esc(result.correctAnswer)+'. Негіздеме: '+esc(result.correctReason)+'.';
  }else return;
  row.attempts=Math.min(10000,(row.attempts||0)+1);
  persist();update();refreshRoute.sync();
  if(row.bridgeDone&&row.transferDone)host.querySelector('[data-lb-status]').textContent=current+'-дәріс бойынша екі қалыптастырушы тапсырма орындалды. Бұл — меңгеру деңгейі туралы зерттеу қорытындысы емес.';
 });
 fixLinks();update();
 return {show};
}

// Each row pairs two short formative probes with one lecture.
// The first option in each source tuple is the key; rotate it for display.
const probes=[
 ['Зат мөлшері','36 г суда қанша моль бар? M = 18 г/моль.|2|18|0,5','22 г CO₂ үшін M = 44 г/моль. Зат мөлшері қанша?|0,5 моль|2 моль|22 моль','Зат мөлшерін табу үшін массаны молярлық массаға бөліңіз.'],
 ['Стехиометрия','2H₂ + O₂ → 2H₂O. 4 моль H₂ толық жанғанда қанша O₂ жұмсалады?|2 моль|4 моль|8 моль','N₂ + 3H₂ → 2NH₃. 6 моль H₂ толық жұмсалса, қанша NH₃ түзіледі?|4 моль|2 моль|6 моль','Теңдеудегі коэффициенттер зат мөлшерлерінің қатынасын береді.'],
 ['Заттардың кластары','Қай зат негізге жатады?|Ca(OH)₂|CaO|CaCl₂','Қай зат тұзға жатады?|K₂SO₄|KOH|SO₃','Негіз құрамында металл катионы мен гидроксид ионы, орта тұзда катион мен қышқыл қалдығы болады.'],
 ['Атом құрылысы','Mg²⁺ ионында неше электрон бар? Z = 12.|10|12|14','Cl⁻ ионында неше электрон бар? Z = 17.|18|16|17','Бейтарап атомның электрон саны Z-ке тең. Оң ион электрон жоғалтады, теріс ион қосып алады.'],
 ['Орбитальдар','Бір орбитальға ең көбі неше электрон сыяды?|2|6|8','Үш p-орбитальға барлығы ең көбі неше электрон сыяды?|6|3|8','Бір орбитальда спиндері қарама-қарсы екі электронға дейін болады.'],
 ['Периодтық заң','Li, Na, K қатарында атом радиусы қалай өзгереді?|Артады|Кемиді|Өзгермейді','Қай атомның радиусы ең кіші?|F|Cl|Br','Негізгі топ бойымен төмен қарай электрон қабаттарының саны артады.'],
 ['Химиялық байланыс','Қай молекулада полярлы коваленттік байланыс бар?|HCl|Cl₂|N₂','Қай байланыс полярсыз коваленттік байланысқа жатады?|O–O|O–H|H–F','Бірдей атомдарда электртерістілік бірдей, ортақ электрон жұбы тең бөлінеді.'],
 ['Молекулалық орбитальдар','Қай бөлшек парамагнитті болады?|Жұптаспаған электроны бар|Барлық электроны жұптасқан|Электроны жоқ','Молекулада екі жұптаспаған электрон бар. Ол қандай қасиет көрсетеді?|Парамагниттік|Диамагниттік|Магнит өрісімен әрекеттеспейді','Жұптаспаған электрондар парамагниттік қасиет туғызады.'],
 ['Энергетика','Тұрақты қысымда жылу бөлінсе, реакция энтальпиясының өзгерісі қандай?|ΔH < 0|ΔH > 0|ΔH = 0','ΔH = +25 кДж болатын процесс қандай?|Эндотермиялық|Экзотермиялық|Жылу әсері жоқ','Тұрақты қысымда жүйе жылу сіңірсе ΔH оң, бөлсе теріс болады.'],
 ['Химиялық тепе-теңдік','Динамикалық тепе-теңдікте не теңеседі?|Тура және кері реакция жылдамдықтары|Барлық концентрациялар|Барлық зат массалары','Жабық жүйеде тепе-теңдік орнады. Жағдай өзгермесе не болады?|Екі реакция да бірдей жылдамдықпен жүреді|Реакциялар тоқтайды|Тек кері реакция жүреді','Тепе-теңдік кезінде екі бағыттағы жылдамдық бірдей, концентрациялар уақыт бойынша тұрақты.'],
 ['Ерітінділер','0,3 моль тұздан 1,5 л ерітінді дайындалды. Концентрациясы қанша?|0,2 моль/л|0,45 моль/л|5 моль/л','250 мл 2 моль/л ерітіндіде қанша зат бар?|0,5 моль|8 моль|500 моль','c = n/V. Көлемді литрге айналдырыңыз.'],
 ['Диссоциация','CaCl₂ толық диссоциацияланғанда бір формулалық бірліктен неше ион түзіледі?|3|2|1','1 моль Na₂SO₄ толық диссоциацияланса, қанша Na⁺ түзіледі?|2 моль|1 моль|3 моль','Формуладағы индекстерді иондар алдындағы коэффициенттерге айналдырыңыз.'],
 ['Ерітіндінің pH мәні','25 °C-та pH = 4. Ерітінді ортасы қандай?|Қышқыл|Сілтілі|Бейтарап','25 °C-та қай ерітінді сілтілі?|pH = 9|pH = 7|pH = 5','25 °C-та бейтарап су үшін pH = 7. Төмен мән қышқыл, жоғары мән сілтілі ортаны көрсетеді.'],
 ['Комплексті қосылыстар','[Ag(NH₃)₂]⁺ ионындағы орталық атомды көрсетіңіз.|Ag|N|H','[Cu(H₂O)₆]²⁺ ионындағы лигандты таңдаңыз.|H₂O|Cu²⁺|H₂','Комплексте орталық металл ионына лигандтар координациялық байланыспен қосылады.'],
 ['Тотығу-тотықсыздану','Fe²⁺ → Fe³⁺ + e⁻ қай процесс?|Тотығу|Тотықсыздану|Гидролиз','Cu²⁺ + 2e⁻ → Cu қай процесс?|Тотықсыздану|Тотығу|Диссоциация','Электрон беру — тотығу, электрон қосып алу — тотықсыздану.']
];
function probe(i,phase){
 const [q,...answers]=probes[i][phase+1].split('|');
 const key=[1,0,2,2,1,0,1,2,0,2,1,0,0,2,1][i];
 const at=(key+phase*(1+i%2))%3;
 return {q,at,choices:answers.map((_,j)=>answers[(j-at+3)%3])};
}
function readRounds(value){
 return Array.isArray(value)?value.filter(r=>r&&Number.isSafeInteger(r.time)&&r.time>0&&r.time<9e15&&Array.isArray(r.answers)&&r.answers.length===15&&r.answers.every(x=>[0,1,2].includes(x))).slice(0,2):[];
}
function marks(rounds){
 return rounds.map((r,k)=>r.answers.map((a,i)=>a===probe(i,k).at));
}

// Small, private-to-account formative results. Never use for grading or access control.
// Each lecture and round has its own key so independent updates do not overwrite one another.
function routeFields(rounds,records){
 const fields={};
 marks(rounds).forEach((row,k)=>{
  const r=rounds[k];
  fields['cb15_v1_d'+k]=[r.time,r.answers.join(''),row.filter(Boolean).length];
 });
 for(let n=1;n<=15;n++){
  const r=records[n];
  if(r&&(r.attempts||r.bridgeDone||r.transferDone))fields['cb15_v1_w'+n]=4*r.attempts+Number(r.bridgeDone)+2*Number(r.transferDone);
 }
 return fields;
}
function mergeRoute(meta,rounds,records){
 const remote=[];
 for(let k=0;k<2;k++){
  const v=meta['cb15_v1_d'+k];
  if(v==null){if(k===0&&meta.cb15_v1_d1!=null)throw Error('round order');break;}
  if(!Array.isArray(v)||typeof v[1]!=='string'||!/^([012]{15})$/.test(v[1]))throw Error('round');
  const r=readRounds([{time:v[0],answers:Array.from(v[1],Number)}])[0];
  if(!r)throw Error('time');
  if(rounds[k]&&(rounds[k].time!==r.time||rounds[k].answers.join('')!==v[1]))throw Error('conflict');
  remote.push(r);
 }
 const rows={};
 for(let n=1;n<=15;n++){
  const v=meta['cb15_v1_w'+n];
  if(v==null)continue;
  if(!Number.isInteger(v)||v<0||v>40003)throw Error('record');
  const old=records[n];
  rows[n]={bridgeDone:!!(v&1)||!!old?.bridgeDone,transferDone:!!(v&2)||!!old?.transferDone,attempts:Math.max(Math.floor(v/4),old?.attempts||0)};
 }
 Object.assign(records,rows);
 for(const r of remote.slice(rounds.length))rounds.push(r);
}
async function syncRoute(store,owner,rounds,records){
 async function account(patch){
  const session=await store.validSession();
  if(!owner||!session?.access_token||session.user?.id!==owner)throw Error('session');
  const u=await store.request('/auth/v1/user',{headers:store.headers(session.access_token),cache:'no-store',
   ...(patch?{method:'PUT',body:JSON.stringify({data:patch})}:{})});
  if(u?.id!==owner||store.session()?.user?.id!==owner)throw Error('session');
  return u.user_metadata||{};
 }
 const meta=await account();
 mergeRoute(meta,rounds,records);
 const expected=routeFields(rounds,records);
 const different=(m,k)=>JSON.stringify(m[k])!==JSON.stringify(expected[k]);
 const patch=Object.fromEntries(Object.keys(expected).filter(k=>different(meta,k)).map(k=>[k,expected[k]]));
 if(Object.keys(patch).length){
  await account(patch);
  const check=await account();
  if(Object.keys(expected).some(k=>different(check,k)))throw Error('verify');
 }
 return Object.keys(expected).length;
}

function personalRoute(host,key,show,records,owner,restore){
 const box=document.createElement('section');
 box.className='cb-route';box.id='personal-route';box.tabIndex=-1;
 host.querySelector('.cb-lb-toolbar').after(box);
 box.innerHTML=`<style>
 .cb-route{padding:clamp(14px,3vw,30px);margin:18px 0;border:1px solid #acd9d6;border-radius:22px;background:linear-gradient(120deg,#eefbf7,#f0f6ff);color:#133653;scroll-margin-top:100px;overflow-wrap:anywhere}
 .cb-route .cr-body :is(h4,p,strong,legend,label,small){color:inherit}
 .cb-route h4{font-size:clamp(21px,3vw,29px);margin:8px 0}
 .cb-route .cr-body button,.cb-route-return{background:#09665f;color:white;border:0;border-radius:12px;padding:12px 16px;font:inherit;font-weight:650;cursor:pointer;white-space:normal;height:auto;min-height:44px;max-width:100%;margin:4px 6px 4px 0}
 .cb-route .cr-body button:hover,.cb-route-return:hover{background:#124365}
 .cb-route .cr-body button.secondary{background:white;color:#145850;border:1px solid #8cbab6}
 .cb-route progress{width:100%;accent-color:#058071;height:14px}
 .cb-route fieldset{min-width:0;border:0;padding:0;margin:14px 0}
 .cb-route legend{font-weight:700;font-size:1.12em;margin:10px 0}
 .cb-route label{display:flex;gap:12px;background:white;border:1px solid #bbd4e0;border-radius:12px;align-items:center;margin:8px 0;padding:14px;cursor:pointer}
 .cb-route label:has(:checked){background:#d6f5ed;border-color:#09665f}
 .cb-route input[type=radio]{width:18px;height:18px;accent-color:#09665f}
 .cb-route .cr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:10px;margin:14px 0}
 .cb-route .cr-card{background:white;padding:14px;border-radius:14px;border:1px solid #d4e5ed}
 .cb-route .cr-card b{display:block;font-size:1.35em}
 .cb-route summary{cursor:pointer;padding:12px 0;font-weight:bold}
 .cb-route .cr-line{border-top:1px solid #bed5df;padding:12px 0}
 .cb-route .cr-line p{margin:6px 0}
 #cb-lb-panel,.cb-learning-bridge .cb-lb-activity{scroll-margin-top:96px}
 </style><div class="cr-body"></div>`;
 const body=box.lastElementChild;
 const back=document.createElement('button');back.className='cb-route-return';back.type='button';back.textContent='↑ Менің оқу жолым';
 host.querySelector('[data-lb-panel]').after(back);
 function focus(){box.focus({preventScroll:true});box.scrollIntoView({block:'start'});}
 back.onclick=focus;
 const id=key&&key+'.diagnostic.v1';
 let rounds=[],saved=true,draft=null,i=0;
 if(id)try{rounds=readRounds(JSON.parse(localStorage.getItem(id)||'[]'));}catch{saved=false;}
 const btn=(action,label,alt=false)=>`<button type="button" class="${alt?'secondary':''}" data-act="${action}">${action==='start'&&paused?'Жалғастыру →':label}</button>`;
 const count=a=>a.filter(Boolean).length;
 function render(){
 const phase=rounds.length;
 const note=!id?'Қонақ режимі. Нәтижені серверде сақтау үшін тестке дейін жүйеге кіріңіз.':saved?'Нәтиженің жергілікті көшірмесі осы браузерде сақталады.':'Жергілікті көшірме сақталмады. Сервер күйін тексеріңіз.';
 if(draft){
 const {q,choices}=probe(i,phase);
 body.innerHTML=`<small>${phase?'ҚАЙТА ТЕКСЕРУ':'КІРІС ДИАГНОСТИКАСЫ'} · ${i+1} / 15</small><h4>${probes[i][0]}</h4>
 <progress aria-label="Белгіленген жауаптар" max="15" value="${draft.filter(Number.isInteger).length}"></progress>
 <form data-cr><fieldset><legend>${esc(q)}</legend>${choices.map((c,j)=>`<label><input required type="radio" name="cr" value="${j}" ${draft[i]===j?'checked':''}>${esc(c)}</label>`).join('')}</fieldset>
 ${i?btn('prev','← Артқа',true):''}<button type="submit">${i===14?'Нәтижені көру':'Келесі →'}</button>${btn('pause','Кейін жалғастыру',true)}</form><small>Аяқталмаған жауаптар осы бетте ғана қалады.</small>`;
 return;
 }
 const scores=marks(rounds),last=scores.at(-1);
 const top='<small>CHEMBRIDGE · 15 ТАҚЫРЫП</small><h4>Менің оқу жолым</h4>';
 if(!phase){
 body.innerHTML=top+'<p>15 сұраққа жауап беріңіз. Қай мектеп тақырыбын қайталау керегін көріп, сол ұғымды 1-курс есебінде қолданып көріңіз.</p>'+btn('start','Кіріс диагностикасын бастау →')+'<p><small>'+note+' Бұл жаттығу ресми бағаға әсер етпейді.</small></p>';return;
 }
 const done=j=>records[j+1]?.bridgeDone&&records[j+1]?.transferDone;
 const step=j=>done(j)?'Талдау':records[j+1]?.bridgeDone?'ЖОО тапсырмасы':last[j]?'Өтпелі тапсырма':'Мектеп тақырыбын қайталау';
 const order=probes.map((_,j)=>j).sort((a,b)=>Number(!!done(a))-Number(!!done(b))||Number(last[a])-Number(last[b]));
 const next=order[0],diff=count(last)-count(scores[0]);
 const details=body.querySelector('details')?.open;
 body.innerHTML=top+`<div class="cr-grid">${scores.map((s,k)=>`<div class="cr-card">${k?'Қайта тексеру':'Кіріс'}<b>${count(s)} / 15</b><progress aria-label="Дұрыс жауаптар" max="15" value="${count(s)}"></progress><small>${new Date(rounds[k].time).toLocaleDateString('kk-KZ')}${k?' · Айырма '+(diff>0?'+':'')+diff+' жауап':''}</small></div>`).join('')}
 <div class="cr-card">Екі тапсырмасы орындалған дәрістер<b>${order.filter(done).length} / 15</b><small>Барлық талпыныс · ${order.reduce((s,j)=>s+(records[j+1]?.attempts||0),0)}</small></div></div>
 <strong>${done(next)?'Барлық дәріс аяқталды':'Келесі қадам · '+probes[next][0]}</strong>
 <p>${done(next)?'Нәтижеңізді қарап, қиындық тудырған сұрақтарды талдаңыз.':last[next]?'Тірек сұраққа дұрыс жауап бердіңіз. Енді біліміңізді есепте қолданыңыз.':probes[next][3]}</p>
 ${done(next)?'':btn(next,step(next)+' →')}${phase===1?btn('start','Қайта тексеру · 15 жаңа сұрақ',true):''}
 <details ${details?'open':''}><summary>Тақырыптар бойынша талдау · ${15-count(last)} сұрақты қайталау керек</summary>
 ${order.map(j=>`<div class="cr-line"><strong>${j+1}. ${probes[j][0]}</strong>
 <p>${scores.map((s,k)=>(k?'Қайта':'Кіріс')+(s[j]?' ✓ дұрыс':' × қате')).join(' → ')} · ${records[j+1]?.attempts||0} талпыныс</p>
 ${scores.map((s,k)=>{if(s[j])return '';const p=probe(j,k);return '<p>'+esc(p.q)+' Сіздің жауабыңыз — '+esc(p.choices[rounds[k].answers[j]])+'. Дұрысы — '+esc(p.choices[p.at])+'.</p>';}).join('')}
 ${scores.some(s=>!s[j])?'<p>'+probes[j][3]+'</p>':''}${btn(j,done(j)?'✓ Қайта қарау':step(j),true)}</div>`).join('')}</details>
 <p><small>${note} Әр тақырыпқа бір сұрақтан берілді. Екі нұсқаның күрделілігі тең екені тексерілмеген. Нәтиже оқу бағытын таңдауға арналған.</small></p>`;
 }
 const status=document.createElement('div');
 status.setAttribute('role','status');
 status.style.cssText='padding:10px 0;color:#164b60;font-weight:600';
 box.prepend(status);
 let busy=false,pending=false,initial=true,store;
 const sync=async()=>{
  if(!id||!owner)return;
  if(busy){pending=true;return;}
  busy=true;
  if(initial)body.inert=true;
  window.removeEventListener('online',retryOnline);
  status.textContent='Сервердегі нәтижелер тексерілуде…';
  try{
   if(!store)store=(await import('./store.js')).createStore();
   const before=JSON.stringify(records),phaseBefore=rounds.length;
   const total=await syncRoute(store,owner,rounds,records);
   if(!box.isConnected)return;
   try{
    localStorage.setItem(id,JSON.stringify(rounds));
    localStorage.setItem(key,JSON.stringify({version:BRIDGE_LEARNING_VERSION,records}));
    saved=true;
   }catch{saved=false;}
   status.textContent=total?'✓ Серверге сақталды · нәтиже қайта оқылып, тексерілді.':'Серверге қосылды. Аяқталған тапсырмалар аккаунтыңызға сақталады.';
   if(draft&&phaseBefore!==rounds.length){draft=null;i=0;}
   if(before!==JSON.stringify(records))restore();
   if(!draft){if(paused&&rounds.length!==pausedPhase)paused=null;render();}
  }catch(error){
   status.textContent=error.message==='conflict'?'Бұл браузердегі және сервердегі жауаптар әртүрлі. Екі нұсқа да өзгеріссіз қалды. ': 'Серверге сақталғаны расталмады. Интернет пен аккаунтыңызды тексеріңіз. ';
   const retry=document.createElement('button');retry.type='button';retry.textContent='Қайта тексеру';retry.onclick=sync;status.append(retry);
   if(box.isConnected)window.addEventListener('online',retryOnline,{once:true});
  }finally{
   initial=false;body.inert=false;busy=false;
   if(pending){pending=false;void sync();}
  }
 };
 function retryOnline(){if(box.isConnected)void sync();}
 let paused=null,pausedPhase=-1;
 body.onchange=e=>{if(e.target.name==='cr'&&draft){draft[i]=Number(e.target.value);body.querySelector('progress').value=draft.filter(Number.isInteger).length;}};
 body.onclick=e=>{
 const action=e.target.closest('[data-act]')?.dataset.act;if(action==null)return;
 if(action==='start'){if(rounds.length>=2)return;draft=paused||Array(15).fill(null);if(!paused)i=0;paused=null;}
 else if(action==='prev')i=Math.max(0,i-1);
 else if(action==='pause'){paused=draft;pausedPhase=rounds.length;draft=null;}
 else{
 const j=Number(action);show(j+1);
 const panel=host.querySelector('[data-lb-panel]');
 const target=records[j+1]?.bridgeDone&&!records[j+1].transferDone?panel.querySelector('[data-lb-form="transfer"]')?.parentElement:panel;
 (target||panel).scrollIntoView({block:'start'});return;
 }
 render();focus();
 };
 body.onsubmit=e=>{
 e.preventDefault();if(!draft)return;
 const raw=new FormData(e.target).get('cr');if(raw===null)return;draft[i]=Number(raw);
 if(i<14)i++;
 else if(draft.includes(null))i=draft.indexOf(null);
 else{
 rounds.push({time:Date.now(),answers:draft});draft=null;void sync();
 if(id)try{localStorage.setItem(id,JSON.stringify(rounds));saved=true;}catch{saved=false;}
 }
 render();focus();
 };
 render();
 if(location.hash==='#personal-route')requestAnimationFrame(focus);
 const refresh=()=>{if(!draft)render();};refresh.sync=sync;
 if(id)void sync();
 return refresh;
}
