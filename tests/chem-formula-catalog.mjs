import test from 'node:test';
import assert from 'node:assert/strict';
import {COMPOUNDS,FORMULA_CATEGORIES,prettyFormula,searchCompounds} from '../chem-formula-catalog.js';
import {calculateMolarMass} from '../chem-molar-mass.js';
test('formula reference contains broad categories and at least 150 entries',()=>{
 assert.ok(COMPOUNDS.length>=150);
 assert.equal(new Set(FORMULA_CATEGORIES).size,8);
 assert.ok(FORMULA_CATEGORIES.every(c=>COMPOUNDS.some(x=>x.category===c)));
});
test('search by formula, unicode formula and Kazakh compound name',()=>{
 assert.ok(searchCompounds('H2SO4').some(x=>x.name==='Күкірт қышқылы'));
 assert.ok(searchCompounds('H₂SO₄').some(x=>x.formula==='H2SO4'));
 assert.ok(searchCompounds('ас тұзы').some(x=>x.formula==='NaCl'));
});
test('display formula preserves hydrate coefficient and formats indices',()=>{
 assert.equal(prettyFormula('CuSO4·5H2O'),'CuSO₄·5H₂O');
 assert.equal(prettyFormula('Ca(OH)2'),'Ca(OH)₂');
});
test('catalog examples are accepted by molar mass calculator',()=>{
 for(const item of COMPOUNDS) assert.ok(calculateMolarMass(item.formula).molarMass>0,item.formula);
});
