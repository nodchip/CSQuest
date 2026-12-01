import assert from 'node:assert/strict';
import test from 'node:test';
import { adventureCompanions, adventurePlan } from '../src/adventure-plan.js';
import { getQuestDefinition } from '../src/quest-registry.js';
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
  const state = { completed: ['forest', 'forest'] };
  const next = adventurePlan(state, 'workshop', travelPlaces, ['branch', 'forest'], 'nono');
  assert.equal(next.quest, 'branch');
  assert.equal(next.count, 1);
  const earlyTravel = adventurePlan(state, 'workshop', travelPlaces, ['branch'], 'kaede');
  assert.match(earlyTravel.advice, /あと一つ手伝えば/);
  assert.equal(earlyTravel.quest, undefined);
  assert.equal(earlyTravel.action, undefined);
});

test('companions offer different actions in a region that still needs help', () => {
  const state = { completed: ['forest', 'branch'], storyKaedeMet: true, mapVisited: ['workshop', 'city'] };
  const unlockedPlaces = travelPlaces.filter(place => ['workshop', 'city', 'river'].includes(place.id));
  assert.deepEqual(adventureCompanions(state), ['nono', 'kaede']);
  const learning = adventurePlan(state, 'city', unlockedPlaces, ['city-sort'], 'nono');
  assert.equal(learning.quest, 'city-sort');
  assert.equal(learning.localProgress, 0);
  const travel = adventurePlan(state, 'city', unlockedPlaces, ['city-sort'], 'kaede');
  assert.equal(travel.destination.id, 'river');
  assert.equal(travel.count, 1);
  assert.equal(travel.quest, undefined);
  assert.equal(adventurePlan(state, 'city', unlockedPlaces, [], 'nono').action, 'board');
});

test('Nono recommends a playable story activity ahead of supplementary requests', () => {
  const completed = ['forest', 'branch'];
  const routes = {
    river: 'river',
    city: 'city-sort',
    harbor: 'harbor-message',
    archive: 'archive-search',
    windmill: 'windmill-lamp',
    mountain: 'mountain-connect',
    valley: 'data-record',
    sky: 'tower-forward',
    mist: 'gate-verify',
    forge: 'forge-bits',
    station: 'station-fcfs',
  };
  for (const [region, quest] of Object.entries(routes)) {
    assert.equal(getQuestDefinition(quest).region, region);
    const ready = ['another-ready-lesson', quest];
    const plan = adventurePlan({ completed }, region, travelPlaces, ready, 'nono');
    assert.equal(plan.quest, quest);
    assert.ok(plan.advice);
    assert.equal(adventurePlan({ completed }, region, travelPlaces, [ready[0]], 'nono').quest, ready[0]);
    assert.equal(adventurePlan({ completed: [...completed, quest] }, region, travelPlaces, ready, 'nono').quest, ready[0]);
  }
});

test('the journal follows story, festival and open adventure milestones', () => {
  const plan = state => adventurePlan(state, 'workshop', travelPlaces, [], 'kaede');
  const gathering = { completed: completedRegions };
  assert.equal(plan(gathering).milestone, 'gathering');
  assert.equal(adventurePlan(gathering, 'workshop', travelPlaces, ['workshop-steps'], 'nono').milestone, 'gathering');
  const storyComplete = { storyClimaxComplete: true, completed: completedRegions };
  assert.equal(plan(storyComplete).count, 0);
  assert.ok(fourRegionIds.includes(plan(storyComplete).destination.id));
  const festivalReady = { ...storyComplete, completed: [...completedRegions, ...completedFestival] };
  assert.equal(plan(festivalReady).milestone, 'festival');
  assert.equal(adventurePlan(festivalReady, 'workshop', travelPlaces, ['workshop-steps'], 'nono').milestone, 'festival');
  const openAdventure = { ...festivalReady, fourFestivalSeen: true };
  assert.equal(plan(openAdventure).action, 'map');
  assert.equal(adventurePlan(openAdventure, 'workshop', travelPlaces, [], 'nono').action, 'board');
});

test('festival preparation shows the actions available on the first visit', () => {
  const state = { completed: completedRegions, storyClimaxComplete: true };
  for (const [region, quest] of Object.entries({
    garden: 'garden-logic',
    observatory: 'observatory-classify',
    tailor: 'tailor-design',
    guide: 'guide-signs',
  })) {
    assert.equal(getQuestDefinition(quest).region, region);
    const plan = adventurePlan(state, region, travelPlaces, ['another-ready-lesson', quest], 'nono');
    assert.equal(plan.quest, quest);
    assert.ok(plan.advice);
    assert.equal(plan.localProgress, 0);
  }
});
