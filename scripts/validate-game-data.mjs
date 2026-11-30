import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const data = JSON.parse(readFileSync(new URL('../data/game.json', import.meta.url), 'utf8'));
const required = ['BALANCE','MODES','TYPES','ETYPES','UP','PCT','SXP','PTN','DT','DE','NAMES','MODS','RANKS','UC','PAL','WIKI'];
for (const key of required) assert.ok(data[key] && typeof data[key] === 'object', 'Missing game data section: ' + key);

const wiki = data.WIKI;
for (const key of ['towerStrategy','enemyStrategy','waveModifiers','modeInfo','guide','updates']) assert.ok(wiki[key], 'Missing wiki content: ' + key);
assert.equal(typeof wiki.guide, 'string');
assert.equal(typeof wiki.updates, 'string');
assert.ok(wiki.waveModifiers.length > 0, 'No wave modifier wiki entries');

for (const key of Object.keys(data.TYPES)) {
  assert.ok(data.DT[key], 'Missing tower description: ' + key);
  assert.ok(wiki.towerStrategy[key], 'Missing tower strategy: ' + key);
}
for (const key of Object.keys(data.UP)) assert.ok(data.TYPES[key], 'Upgrade paths reference unknown tower: ' + key);
for (const key of Object.keys(data.ETYPES)) {
  assert.ok(data.DE[key], 'Missing enemy description: ' + key);
  assert.ok(wiki.enemyStrategy[key], 'Missing enemy strategy: ' + key);
}
for (const key of Object.keys(data.MODES)) assert.ok(wiki.modeInfo[key], 'Missing mode wiki entry: ' + key);
for (const [key, entry] of Object.entries(wiki.towerStrategy)) assert.ok(Array.isArray(entry) && entry.length === 3, 'Invalid tower strategy: ' + key);
for (const [key, entry] of Object.entries(wiki.enemyStrategy)) assert.ok(Array.isArray(entry) && entry.length === 2, 'Invalid enemy strategy: ' + key);
for (const entry of wiki.waveModifiers) assert.ok(Array.isArray(entry) && entry.length === 5, 'Invalid wave modifier entry');
console.log('Game data valid: ' + Object.keys(data.TYPES).length + ' towers, ' + Object.keys(data.ETYPES).length + ' enemies, ' + Object.keys(data.MODES).length + ' modes, ' + wiki.waveModifiers.length + ' modifiers.');
