import { SYMBOLS } from './electron-shells-data.js';

// Classroom-friendly rounded standard atomic weights (CIAAW Standard Atomic Weights 2024).
// https://ciaaw.org/atomic-weights.htm
// For elements with no standard atomic weight, do not substitute a mass number
// of one radioactive isotope: such a value would be misleading.
const SOURCE = 'H:1.008 He:4.0026 Li:6.94 Be:9.0122 B:10.81 C:12.011 N:14.007 O:15.999 F:18.998 Ne:20.180 Na:22.990 Mg:24.305 Al:26.982 Si:28.085 P:30.974 S:32.06 Cl:35.45 Ar:39.95 K:39.098 Ca:40.078 Sc:44.956 Ti:47.867 V:50.942 Cr:51.996 Mn:54.938 Fe:55.845 Co:58.933 Ni:58.693 Cu:63.546 Zn:65.38 Ga:69.723 Ge:72.630 As:74.922 Se:78.971 Br:79.904 Kr:83.798 Rb:85.468 Sr:87.62 Y:88.906 Zr:91.222 Nb:92.906 Mo:95.95 Ru:101.07 Rh:102.906 Pd:106.42 Ag:107.868 Cd:112.414 In:114.818 Sn:118.710 Sb:121.760 Te:127.60 I:126.904 Xe:131.293 Cs:132.905 Ba:137.327 La:138.905 Ce:140.116 Pr:140.908 Nd:144.242 Sm:150.36 Eu:151.964 Gd:157.249 Tb:158.925 Dy:162.500 Ho:164.930 Er:167.259 Tm:168.934 Yb:173.045 Lu:174.96669 Hf:178.486 Ta:180.948 W:183.84 Re:186.207 Os:190.23 Ir:192.217 Pt:195.084 Au:196.967 Hg:200.592 Tl:204.383 Pb:207.2 Bi:208.980 Th:232.038 Pa:231.036 U:238.029';
export const ATOMIC_MASSES = Object.freeze(Object.fromEntries(
  SOURCE.split(' ').map(entry => {
    const [symbol, weight] = entry.split(':');
    return [symbol, Number(weight)];
  })
));
const SYMBOL_SET = new Set(SYMBOLS);
const SUBSCRIPTS = '₀₁₂₃₄₅₆₇₈₉';
export const normalizeFormula = value => String(value ?? '')
  .replace(/[₀-₉]/g, digit => String(SUBSCRIPTS.indexOf(digit)))
  .replace(/\s+/g, '')
  .replace(/[·•.]/g, '·');

export function calculateMolarMass(input) {
  const formula = normalizeFormula(input);
  if (!formula || formula.length > 140) throw new Error('Қосылыстың формуласын енгізіңіз (140 таңбадан аспасын).');
  if (!/^[A-Za-z0-9()[\]{}·]+$/.test(formula))
    throw new Error('Формуланы элемент таңбалары, индекстер және жақшалар арқылы жазыңыз. Ион зарядын енгізбеңіз.');
  const parts = formula.split('·');
  if (parts.some(part => !part)) throw new Error('Кристаллогидраттағы «·» таңбасының екі жағында да формула болуы керек.');
  if (/^\d/.test(parts[0])) throw new Error('Формуланың алдындағы реакция коэффициентін алып тастаңыз (мысалы, 2H₂O емес, H₂O).');

  const totals = new Map();
  function add(symbol, count) {
    const next = (totals.get(symbol) || 0) + count;
    if (!Number.isSafeInteger(next) || next > 1000000) throw new Error('Формула индекстері тым үлкен.');
    totals.set(symbol, next);
  }
  function readFragment(fragment, factor) {
    let position = 0;
    function readCount() {
      const start = position;
      while (position < fragment.length && /[0-9]/.test(fragment[position])) position++;
      if (start === position) return 1;
      const count = Number(fragment.slice(start, position));
      if (!Number.isSafeInteger(count) || count < 1 || count > 10000) throw new Error('Индекстер 1–10000 аралығында болуы керек.');
      return count;
    }
    function group(closer = '', depth = 0) {
      if (depth > 10) throw new Error('Жақшалар тым терең орналасқан.');
      const atoms = new Map();
      let hasItem = false;
      function addLocal(symbol, count) {
        const next = (atoms.get(symbol) || 0) + count;
        if (!Number.isSafeInteger(next) || next > 1000000) throw new Error('Формула индекстері тым үлкен.');
        atoms.set(symbol, next);
      }
      while (position < fragment.length) {
        const char = fragment[position];
        if (closer && char === closer) {
          position++;
          if (!hasItem) throw new Error('Бос жақшаны қолданбаңыз.');
          return atoms;
        }
        if (')]}'.includes(char)) throw new Error('Жақшалар дұрыс жабылмаған.');
        if ('([{'.includes(char)) {
          position++;
          const end = char === '(' ? ')' : char === '[' ? ']' : '}';
          const inner = group(end, depth + 1);
          const count = readCount();
          for (const [symbol, n] of inner) addLocal(symbol, n * count);
          hasItem = true;
          continue;
        }
        if (/[A-Z]/.test(char)) {
          let symbol = fragment[position++];
          if (position < fragment.length && /[a-z]/.test(fragment[position])) symbol += fragment[position++];
          if (!SYMBOL_SET.has(symbol)) throw new Error('Белгісіз химиялық элемент: ' + symbol);
          if (!(symbol in ATOMIC_MASSES))
            throw new Error(symbol + ' элементіне стандартты атомдық масса берілмейді; изотоптың массасын бөлек көрсету керек.');
          addLocal(symbol, readCount());
          hasItem = true;
          continue;
        }
        throw new Error('Формула қате. Мысалы: Ca(OH)₂ немесе CuSO₄·5H₂O.');
      }
      if (closer) throw new Error('Ашылған жақша жабылмаған.');
      if (!hasItem) throw new Error('Бос химиялық формула.');
      return atoms;
    }
    for (const [symbol, count] of group()) add(symbol, count * factor);
  }
  parts.forEach((part, index) => {
    let coefficient = 1;
    if (index > 0 && /^\d/.test(part)) {
      const match = part.match(/^([1-9]\d*)(?=[A-Z([{])/);
      if (!match) throw new Error('Кристаллогидрат коэффициенті қате жазылған.');
      coefficient = Number(match[1]);
      if (!Number.isSafeInteger(coefficient) || coefficient > 10000)
        throw new Error('Кристаллогидрат коэффициенті тым үлкен.');
      part = part.slice(match[1].length);
    }
    readFragment(part, coefficient);
  });
  const breakdown = [...totals].map(([symbol, count]) => ({
    symbol, count, atomicMass: ATOMIC_MASSES[symbol], contribution: count * ATOMIC_MASSES[symbol]
  }));
  const molarMass = breakdown.reduce((sum, row) => sum + row.contribution, 0);
  if (!Number.isFinite(molarMass)) throw new Error('Формула тым үлкен.');
  return { formula, breakdown, molarMass, relativeMolecularMass: molarMass };
}

export function attachMolarMassCalculator() {
  const form = document.getElementById('molar-mass-form');
  if (!form) return;
  const input = document.getElementById('molar-formula');
  const result = document.getElementById('molar-result');
  const copy = document.getElementById('molar-insert');
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[c]));
  const fmt = (n, places = 4) => n.toLocaleString('kk-KZ', { maximumFractionDigits: places });
  let current = null;

  function compute() {
    try {
      current = calculateMolarMass(input.value);
      const r = current;
      const rows = r.breakdown.map(({symbol, count, atomicMass, contribution}) =>
        '<tr><th scope="row">' + esc(symbol) + '</th><td>' + count + '</td><td>' +
        fmt(atomicMass, 6) + '</td><td>' + fmt(contribution, 6) + '</td></tr>').join('');
      result.innerHTML = '<p class="molar-total"><strong>M(' + esc(r.formula) + ') ≈ ' +
        fmt(r.molarMass, 4) + ' г/моль</strong></p>' +
        '<p>M<sub>r</sub>(' + esc(r.formula) + ') ≈ ' + fmt(r.relativeMolecularMass, 4) +
        ' (өлшемсіз).</p>' +
        '<div class="molar-table-wrap"><table class="molar-table"><thead><tr><th>Элемент</th>' +
        '<th>Атом саны</th><th>A<sub>r</sub></th><th>Үлесі</th></tr></thead><tbody>' +
        rows + '</tbody></table></div><p class="molar-working">Есептеу: ' +
        r.breakdown.map(({count, atomicMass}) => count + ' × ' + fmt(atomicMass, 6)).join(' + ') +
        ' ≈ <strong>' + fmt(r.molarMass, 4) + '</strong></p>';
      result.dataset.state = 'ok';
      copy.disabled = false;
    } catch(error) {
      current = null;
      result.textContent = error.message;
      result.dataset.state = 'error';
      copy.disabled = true;
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    compute();
  });
  document.querySelectorAll('[data-molar-example]').forEach(button => {
    button.addEventListener('click', () => {
      input.value = button.dataset.molarExample;
      compute();
      input.focus();
    });
  });
  copy.addEventListener('click', () => {
    if (!current) return;
    const firstNotes = document.querySelector('#exercise-content [data-task] [data-notes]');
    if (!firstNotes) return;
    const suffix = 'M(' + current.formula + ') ≈ ' + fmt(current.molarMass, 4) + ' г/моль';
    firstNotes.value = (firstNotes.value ? firstNotes.value + '\n' : '') + suffix;
    firstNotes.dispatchEvent(new Event('input', { bubbles: true }));
    firstNotes.focus();
  });
}
