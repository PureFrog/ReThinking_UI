import test from 'node:test';
import assert from 'node:assert/strict';
import {load} from './load-app.mjs';
const QB=await load('core/quiz-books');

test('a book turns gold when every page is right; a miss bookmarks the page and it comes back first',()=>{
 const b=QB.BOOKS[0];let p=QB.blankQuiz();const day='2026-11-02';
 let r=QB.answerBook(p,b.id,0,1-b.questions[0].answer,day);assert.equal(r.right,false);assert.equal(r.reward,false);p=r.progress;assert.ok(QB.hasMark(p,b));assert.equal(QB.nextQuestion(p,b),0);
 for(const i of [0,1,2]){r=QB.answerBook(p,b.id,i,b.questions[i].answer,day);p=r.progress;assert.equal(r.gold,i===2)}
 assert.ok(QB.isGold(p,b));assert.equal(QB.hasMark(p,b),false);assert.equal(QB.firstOpenBook(p).id,QB.BOOKS[1].id);
 assert.equal(p.daily.paid,3);const b2=QB.BOOKS[1];r=QB.answerBook(p,b2.id,0,b2.questions[0].answer,day);assert.equal(r.reward,false,'only 3 paid a day');
 assert.equal(QB.answerBook(r.progress,b2.id,1,b2.questions[1].answer,'2026-11-03').reward,true,'the next day pays again');
 for(const book of QB.BOOKS)for(const q of book.questions)for(const s of [q.q,q.why,...q.options])assert.doesNotMatch(s,/매수하|매도하|사세요|파세요|오를 거|목표가/);
});
