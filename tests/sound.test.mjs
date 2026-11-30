import test from 'node:test';
import assert from 'node:assert/strict';
import {load} from './load-app.mjs';
import fs from 'node:fs';

test('sound map: docs/sound-map.md and the SLOTS in app/core/sound.ts list the same places',async()=>{
 const {SLOTS,EVENT_SLOTS}=await load('core/sound');
 const doc=fs.readFileSync(new URL('../docs/sound-map.md',import.meta.url),'utf8');
 const listed=[...doc.matchAll(/^\| `([a-z-]+)` \|/gm)].map(m=>m[1]);
 assert.deepEqual([...listed].sort(),Object.keys(SLOTS).sort());
 for(const s of Object.values(EVENT_SLOTS))assert.ok(s in SLOTS,s);
});
