import test from 'node:test';
import assert from 'node:assert/strict';
import {cards, nextReview, intervals} from '../src/tr08Quiz.ts';

test('each question can be completed with unique controls',()=>{
  assert.equal(new Set(cards.map(c=>c.id)).size,cards.length);
  for(const card of cards) {
    const choices=[...card.steps,...card.extras];
    assert.equal(new Set(choices).size,choices.length);
    assert.ok(card.steps.length && card.extras.length);
  }
});
test('reviews advance only when due, cap at 90 days and reset after misses',()=>{
  let now=1000, state;
  for(const days of [...intervals,90]) {
    state=nextReview(state,true,now);
    assert.equal(state.due,now+days*86400000);
    assert.deepEqual(nextReview(state,true,now+1),state);
    now=state.due;
  }
  const missed=nextReview(state,false,now);
  assert.deepEqual(missed,{stage:0,due:now});
  assert.deepEqual(nextReview(missed,true,now),{stage:1,due:now+86400000});
});
