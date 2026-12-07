import { describe, expect, it } from 'vitest';
import { CalculatorMode } from '../types';
import { filterPersonalTools, normalizeToolText, personalCategories, personalTools } from '../data/personalTools';
describe('personal tool directory',()=>{
  it('keeps all 21 existing calculators reachable without duplicate ids',()=>{
    expect(personalTools).toHaveLength(21);expect(new Set(personalTools.map(t=>t.id)).size).toBe(21);
    for(const tool of personalTools)expect(personalCategories.some(c=>c.id===tool.category)).toBe(true);
    expect(personalTools.some(t=>t.id===CalculatorMode.Ephemeris)).toBe(true);
    expect(personalTools.some(t=>t.id===CalculatorMode.VipSignals)).toBe(true);
  });
  it('normalizes Persian and Arabic characters and zero-width spaces',()=>{
    expect(normalizeToolText('  محاسبه‌گر عربي كی ')).toBe('محاسبه گر عربی کی');
    expect(filterPersonalTools('محاسبه گر ابجد','all',[],false).map(t=>t.id)).toEqual([CalculatorMode.Abjad]);
  });
  it('combines favourites, search and category without losing entries',()=>{
    expect(filterPersonalTools('','esoteric',[CalculatorMode.Abjad],true).map(t=>t.id)).toEqual([CalculatorMode.Abjad]);
    expect(filterPersonalTools('','sky',[CalculatorMode.Abjad],true)).toEqual([]);
  });
});
