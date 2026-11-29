import assert from 'node:assert/strict';
import test from 'node:test';
import { adventureCompanions, adventurePlan } from '../src/adventure-plan.js';
import { fourRegionIds, fourRegions } from '../src/four-regions.js';
import { travelPlaces } from '../src/travel-map.js';
import { storyRegions, worldRegionQuests } from '../src/world-progress.js';

const completedRegions = storyRegions.flatMap(region => worldRegionQuests[region].slice(0, 2));
const completedFestival = fourRegionIds.flatMap(region => Object.keys(fourRegions[region].quests).slice(0, 2));

test('the journal introduces the forest and counts distinct local help toward travel', () => {
  assert.deepEqual(adventureCompanions({}), ['nono']);
  const first = adventurePlan({ completed: [] }, 'workshop', travelPlaces, ['workshop-opening', 'branch', 'forest'], 'nono');
  assert.equal(first.quest, 'forest');
  assert.equal(first.count, 0);
  const next = adventurePlan({ completed: ['forest', 'forest'] }, 'workshop', travelPlaces, ['branch', 'forest'], 'kaede');
  assert.equal(next.quest, 'branch');
  assert.equal(next.count, 1);
});

test('companions offer a local quest or an available next destination once the current region is helped', () => {
  const state = { completed: ['forest', 'branch'], storyKaedeMet: true, mapVisited: ['workshop', 'city'] };
  const unlockedPlaces = travelPlaces.filter(place => ['workshop', 'city', 'river'].includes(place.id));
  assert.deepEqual(adventureCompanions(state), ['nono', 'kaede']);
  const learning = adventurePlan(state, 'workshop', unlockedPlaces, ['forest', 'loop'], 'nono');
  assert.equal(learning.quest, 'loop');
  assert.equal(learning.localProgress, 2);
  const travel = adventurePlan(state, 'workshop', unlockedPlaces, ['loop'], 'kaede');
  assert.equal(travel.destination.id, 'river');
  assert.equal(travel.count, 1);
});

test('the journal follows story, festival and open adventure milestones', () => {
  const plan = state => adventurePlan(state, 'workshop', travelPlaces, [], 'kaede');
  assert.equal(plan({ completed: completedRegions }).action, 'gathering');
  const storyComplete = { storyClimaxComplete: true, completed: completedRegions };
  assert.equal(plan(storyComplete).count, 0);
  assert.ok(fourRegionIds.includes(plan(storyComplete).destination.id));
  const festivalReady = { ...storyComplete, completed: [...completedRegions, ...completedFestival] };
  assert.equal(plan(festivalReady).action, 'festival');
  assert.equal(plan({ ...festivalReady, fourFestivalSeen: true }).action, 'board');
});
