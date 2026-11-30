import test from 'node:test';
import assert from 'node:assert/strict';
import {load} from './load-app.mjs';
const {drafts,applyDrafts,HELD}=await load('core/portfolio');
const {MOCK_CAPTURE,kindOf,COMPANY_KINDS}=await load('content/portfolio');
const {heldDays}=await load('core/model');
const tree=(id,name,rate,plot)=>({id,name,kind:0,price:1000,quantity:1,date:'2026-08-01',rate,plot,lossDays:rate<=-20?40:0});

test('a first capture: every line becomes a tree on the free plots, sized by how long it was held',()=>{
 const {rows,missing}=drafts(MOCK_CAPTURE,[]);assert.equal(rows.length,4);assert.deepEqual(missing,[]);
 rows[2].held='half';rows[3].keep=false;
 const r=applyDrafts([],rows,[],[0,1,2,5],kindOf,1000);
 assert.deepEqual(r.planted.map(h=>[h.name,h.plot]),[['클래시스',0],['네오위즈',1],['하림',2]]);
 assert.equal(heldDays(r.planted[2].date),HELD.find(h=>h.id==='half').days,'held time is the tree size');
 assert.equal(r.planted[0].kind,COMPANY_KINDS['클래시스']);assert.ok([0,1,2].includes(kindOf('처음보는회사')));
 assert.equal(r.planted[2].rate,-13);
});
test('a later capture: same names take the new rate, new names are planted, missing ones only go when said',()=>{
 const holdings=[tree(1,'클래시스',3,0),tree(2,'에이치엘비',-30,1),tree(9,'푸른칩테크',-2,4)];
 const {rows,missing}=drafts([...MOCK_CAPTURE,{name:' 클래시스 ',rate:1}],holdings);
 assert.equal(rows.length,4,'a name read twice counts once');assert.deepEqual(missing.map(h=>h.name),['푸른칩테크']);
 assert.equal(rows.find(r=>r.name==='클래시스').existing,1);
 const kept=applyDrafts(holdings,rows,[],[2,3],kindOf);assert.equal(kept.holdings.length,5,'not gone unless the player says so');
 const r=applyDrafts(holdings,rows,[9],[2,3,4],kindOf);
 assert.equal(r.holdings.find(h=>h.id===1).rate,12.4);assert.equal(r.updated,2);
 assert.equal(r.holdings.find(h=>h.id===2).lossDays,40,'a deep loss that goes on keeps its days');
 assert.deepEqual(r.gone.map(h=>h.name),['푸른칩테크']);assert.equal(r.planted.length,2);
 const full=applyDrafts(holdings,rows,[],[],kindOf);assert.deepEqual(full.left.map(d=>d.name),['네오위즈','하림'],'no plot left: said, not planted');
});
test('looksForeign: refuses foreign stocks, keeps Korean ones', async()=>{
  const {looksForeign}=await load('core/portfolio');
  const known=n=>['삼성전자','NAVER'].includes(n);
  for(const n of ['테슬라','애플','엔비디아','TSLA','Apple','AAPL','tsmc','알리바바'])assert.equal(looksForeign(n,known),true,n);
  for(const n of ['삼성전자','NAVER','KT&G','HMM','F&F','LG전자','SK하이닉스','클래시스','에이치엘비',''])assert.equal(looksForeign(n,known),false,n);
});
