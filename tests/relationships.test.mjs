import test from 'node:test';
import assert from 'node:assert/strict';
import {load} from './load-app.mjs';
const RL=await load('core/relationships');

test('closeness climbs five stages, capped per day, with a run of visit days paying more',()=>{
 assert.deepEqual(RL.STAGES,['처음 만남','아는 사이','친구','단짝','가족 같은']);
 let r=RL.gain(undefined,5,'2026-11-01');assert.equal(r.rel.points,5);assert.equal(r.rose,null);
 r=RL.gain(r.rel,5,'2026-11-01');assert.equal(r.rel.points,RL.DAILY_CAP,'the cap stops the same day');
 r=RL.gain(r.rel,3,'2026-11-02');assert.equal(r.rel.points,RL.DAILY_CAP+3);assert.equal(r.rose,1,'a stage reached is reported once');
 assert.equal(RL.gain(r.rel,1,'2026-11-02').rose,null);
 const free=RL.gain(r.rel,20,'2026-11-02',false);assert.equal(free.rel.points,r.rel.points+20,'the retrospective is outside the cap');assert.equal(free.rose,2);
 for(const [p,s] of [[0,0],[7,0],[8,1],[25,2],[50,3],[89,3],[90,4],[500,4]])assert.equal(RL.stageOf(p),s,String(p));
 let v=RL.visitGain(undefined,'2026-11-01');assert.equal(v.rel.points,RL.POINTS.visit);assert.equal(RL.visitGain(v.rel,'2026-11-01').rel,v.rel,'the second visit of a day pays nothing');
 v=RL.visitGain(v.rel,'2026-11-02');assert.equal(v.rel.points,RL.POINTS.visit*2+RL.POINTS.streak);assert.equal(v.rel.streak,2);
 assert.equal(RL.visitGain(v.rel,'2026-11-05').rel.streak,1,'a gap starts the run again');
});
test('each stage scene plays once, lowest first',()=>{
 let r={points:60,stage:3,daily:{}};assert.equal(RL.pendingScene(r),1);r=RL.markScene(r,1);r=RL.markScene(r,2);assert.equal(RL.pendingScene(r),3);
 r=RL.markScene(r,3);assert.equal(RL.pendingScene(r),null);assert.ok(RL.sceneSeen(r,RL.LUON_REVEAL));assert.equal(RL.pendingScene({points:0,stage:0,daily:{}}),null);
 assert.equal(RL.closeness(r),.75);
});
