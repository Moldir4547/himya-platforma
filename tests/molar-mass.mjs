import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateMolarMass, normalizeFormula} from '../chem-molar-mass.js';

const close = (actual, expected, tolerance = .025) =>
  assert.ok(Math.abs(actual - expected) < tolerance, `Expected ${actual} to be close to ${expected}`);

test('simple molecule and ASCII/unicode subscripts', () => {
  close(calculateMolarMass('H2O').molarMass,18.015);
  close(calculateMolarMass('H₂O').molarMass,18.015);
  assert.equal(normalizeFormula(' H₂SO₄ '),'H2SO4');
});
test('sulfuric acid and ionic compounds', () => {
  close(calculateMolarMass('H2SO4').molarMass,98.072);
  close(calculateMolarMass('NaCl').molarMass,58.44);
  close(calculateMolarMass('Ca(OH)2').molarMass,74.092);
});
test('nested parentheses and bracketed compounds', () => {
  close(calculateMolarMass('Al2(SO4)3').molarMass,342.15);
  const r=calculateMolarMass('K4[Fe(CN)6]');
  assert.equal(r.breakdown.find(x=>x.symbol==='C')?.count,6);
  assert.equal(r.breakdown.find(x=>x.symbol==='N')?.count,6);
  assert.equal(r.breakdown.find(x=>x.symbol==='K')?.count,4);
});
test('hydration dot with leading multiplier', () => {
  close(calculateMolarMass('CuSO4·5H2O').molarMass,249.68);
  assert.equal(calculateMolarMass('CuSO4·5H2O').breakdown.find(x=>x.symbol==='H')?.count,10);
  close(calculateMolarMass('CuSO4.5H2O').molarMass,249.68);
});
test('reject missing, syntactically invalid, unsafe and unsupported formulas', () => {
  for(const formula of ['', '2H2O','H0O','Ca(OH2','Na)Cl','Qq2','H₂O+','H₂O<script>','Fe()3','CuSO4·','CuSO4·0H2O','TcO4']) {
    assert.throws(()=>calculateMolarMass(formula),Error,formula);
  }
});
