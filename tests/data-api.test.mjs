import test from 'node:test';
import assert from 'node:assert/strict';
import { filterMatches, getAvailableDates, getAvailableMaps } from '../src/lib/dataApi.js';
const data=[{map_id:'A',date:'2026-02-10'},{map_id:'B',date:'2026-02-10'},{map_id:'A',date:'2026-02-11'}];
test('map and date filters compose',()=>assert.deepEqual(filterMatches(data,{mapId:'A',date:'2026-02-11'}),[data[2]]));
test('empty filters do not leak matches',()=>assert.deepEqual(filterMatches(data,{mapId:'B',date:'2026-02-11'}),[]));
test('dimensions are unique and sorted',()=>{assert.deepEqual(getAvailableMaps(data),['A','B']);assert.deepEqual(getAvailableDates(data),['2026-02-10','2026-02-11']);});
