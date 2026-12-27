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
 function update(){
  const full=BRIDGE_LEARNING_PATHS.filter(p=>records[p.week]?.bridgeDone&&records[p.week]?.transferDone).length;
  const label=host.querySelector('[data-lb-progress]');if(label)label.textContent='Оқу жолы: '+full+' / 15 дәріс жаттығуы толық орындалды';
  host.querySelector('[data-lb-storage]').textContent=key?(saved?'Бұл браузерде аккаунт бойынша сақталады. Ресми зерттеу нәтижесі емес.':'Сақтау қолжетімсіз: жауаптар тек ашық бетте қалады.'):'Қонақ режимі: жаттығуға болады, бірақ нәтиже сақталмайды.';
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
  persist();update();
  if(row.bridgeDone&&row.transferDone)host.querySelector('[data-lb-status]').textContent=current+'-дәріс бойынша екі қалыптастырушы тапсырма орындалды. Бұл — меңгеру деңгейі туралы зерттеу қорытындысы емес.';
 });
 fixLinks();update();
 return {show};
}
