import {archiveQuestGroups} from './archive-quest-groups.js?v=region-navigation84';
import {cityQuestGroups} from './city-quest-groups.js?v=region-navigation84';
import {forgeStationQuestGroups} from './forge-station-quest-groups.js?v=region-navigation84';
import {harborQuestGroups} from './harbor-quest-groups.js?v=region-navigation84';
import {lateRegionQuestGroups} from './late-region-quest-groups.js?v=region-navigation84';
import {mountainQuestGroups} from './mountain-quest-groups.js?v=region-navigation84';
import {riverQuestGroups} from './river-quest-groups.js?v=region-navigation84';
import {towerGateQuestGroups} from './tower-gate-quest-groups.js?v=region-navigation84';
import {valleyQuestGroups} from './valley-quest-groups.js?v=region-navigation84';
import {windmillQuestGroups} from './windmill-quest-groups.js?v=region-navigation84';
import {workshopQuestGroups} from './workshop-quest-groups.js?v=region-navigation84';
import {workshopGroupPlacements} from './workshop-regional-assignments.js';
import {fourRegionIds, festivalReady, fourQuests} from './four-regions.js?v=quest-endings1';
import {expansionQuests} from './adventure-expansion.js';
import {forgeStationQuests} from './forge-station.js?v=wording-world1';
import {completeQuest, journeyQuests} from './workshop-journey-data.js?v=wording-workshop1';
import {legacyQuestTitles} from './legacy-quest-titles.js?v=region-navigation84';
import {midQuests} from './midgame.js';
import {mountainQuests} from './mountain.js?v=wording-world1';
import {newEntrances} from './new-entrances.js?v=quest-endings1';
import {towerGateQuests} from './tower-gate.js';
import {collectCompletedQuests,hasCompletedOpening,summarizeQuestCollection} from './quest-collection.js';

export function allQuestGroups(adventure, includeEndgame = false) {
  const done = adventure.completed;
  const endgame = includeEndgame || !!adventure.storyClimaxComplete && festivalReady(done);
  const regions = {
    workshop: [],
    city: cityQuestGroups(done, endgame),
    river: riverQuestGroups(done, endgame),
    harbor: harborQuestGroups(done, endgame),
    archive: archiveQuestGroups(done, endgame),
    windmill: windmillQuestGroups(done, endgame),
    mountain: mountainQuestGroups(done, endgame),
    valley: valleyQuestGroups(done, endgame),
    ...Object.fromEntries(['sky', 'mist'].map(region => [region, towerGateQuestGroups(region, done, endgame)])),
    ...Object.fromEntries(['forge', 'station'].map(region => [region, forgeStationQuestGroups(region, done, endgame)])),
    ...Object.fromEntries(fourRegionIds.map(region => [region, lateRegionQuestGroups(region, done, endgame)])),
  };
  for (const group of workshopQuestGroups(done, endgame, hasCompletedOpening(adventure))) {
    const placement = workshopGroupPlacements[group.id];
    if (placement) regions[placement.region].push({...group, title: placement.title});
    else regions.workshop.push(group);
  }
  return regions;
}

const firstTitles = {
  'workshop-opening': '工房に灯りを届ける',
  'city-sort': '市場の品札を並べる',
  'city-queue': 'ギルドの荷物を届ける',
  'harbor-message': '知らせを届ける',
};

const dedicatedActivities = {
  'archive-utfmessage-ascii': {activity: 'utf8-message', historyKey: 'utfmessageAsciiHistory', goal: '伝言を表す印を順に並べる'},
  'archive-utfmessage-kana': {activity: 'utf8-message', historyKey: 'utfmessageKanaHistory', goal: '伝言を表す印を順に並べる'},
  'archive-utfmessage-combine': {activity: 'utf8-message', historyKey: 'utfmessageCombineHistory', goal: '文字の順を変えると、伝言の印がどう変わるか比べる'},
  'garden-matrix-operations': {activity: 'matrix-operations', historyKey: 'matrixOperationsHistory', goal: '行と列を確かめて、新しい配置を作る'},
};

const fixedViews = {
  'workshop-opening': ['quest', 'opening-done'],
  forest: ['forest-quest', 'forest-done'],
  'harbor-message': ['harbor-quest', 'harbor-result'],
};
const sharedViews = [
  {field: 'activeQuest', views: ['journey-quest', 'journey-done']},
  {field: 'cityQuest', views: ['city-quest', 'city-result']},
  {field: 'midActive', views: ['mid-quest', 'mid-result']},
  {field: 'mountainActive', views: ['mountain-quest', 'mountain-result']},
  {field: 'expansionActive', views: ['expansion-quest', 'expansion-result']},
  {field: 'towerGateActive', views: ['tower-gate-quest', 'tower-gate-result']},
  {field: 'forgeStationActive', views: ['forge-station-quest', 'forge-station-result']},
  {field: 'fourActive', views: ['four-quest', 'four-result']},
  {field: 'newActive', views: ['new-quest', 'new-result']},
];
const sharedViewFields = new Map(sharedViews.flatMap(({field, views}) => views.map(view => [view, field])));
const questIdsByView = new Map(Object.entries(fixedViews).flatMap(([id, views]) => views.map(view => [view, id])));
const startByActivity = {
  journey: 'journey-quest',
  'four-regions': 'four-quest',
  expansion: 'expansion-quest',
  'tower-gate': 'tower-gate-quest',
  'forge-station': 'forge-station-quest',
  midgame: 'mid-quest',
  mountain: 'mountain-quest',
  scenarios: 'new-quest',
};
export const gatheringQuest = {
  id: 'world-finale',
  region: 'city',
  title: '道と知らせをつなぐ集い',
  activity: 'gathering',
  view: 'world-finale',
  historyKey: 'storyClimaxHistory',
  completionField: 'storyClimaxComplete',
};
questIdsByView.set(gatheringQuest.view, gatheringQuest.id);

const activities = [
  ['journey', journeyQuests],
  ['four-regions', fourQuests],
  ['expansion', expansionQuests],
  ['tower-gate', towerGateQuests],
  ['forge-station', forgeStationQuests],
  ['midgame', midQuests],
  ['mountain', mountainQuests],
  ['scenarios', newEntrances],
];
const groupCatalog = allQuestGroups({completed: [], executed: true}, true);

export const questDefinitions = new Map();
for (const [region, groups] of Object.entries(groupCatalog)) {
  for (const group of groups) {
    for (const id of group.quests) {
      if (questDefinitions.has(id)) {
        if (questDefinitions.get(id).region !== region) throw new Error(`Quest in two regions: ${id}`);
        continue;
      }
      const activity = activities.find(([, definitions]) => Object.hasOwn(definitions, id));
      const authored = activity?.[1][id];
      const title = firstTitles[id] ?? legacyQuestTitles[id] ?? authored?.title;
      if (!title) throw new Error(`Missing quest title: ${id}`);
      const dedicated = dedicatedActivities[id];
      const view = fixedViews[id]?.[0] ??
        (id === 'city-sort' || id === 'city-queue' ? 'city-quest' : startByActivity[activity?.[0]]) ?? id;
      questDefinitions.set(id, {
        id, region, title, goal: authored?.goal, activity: activity?.[0] ?? 'custom',
        ...dedicated,
        view,
        activeField: sharedViewFields.get(view),
      });
      if (view === id) questIdsByView.set(id, id);
    }
  }
}

export function getQuestDefinition(id) {
  return id === gatheringQuest.id ? gatheringQuest : questDefinitions.get(id);
}

export function completedQuestIds(adventure) {
  return collectCompletedQuests(adventure,questDefinitions);
}

export const questCollectionProgress = (adventure,completed=completedQuestIds(adventure))=>
  summarizeQuestCollection(completed,questDefinitions.size,adventure.storyClimaxComplete);

export function regionalQuestProgress(completed) {
  const progress = {};
  for (const {id,region} of questDefinitions.values()) {
    const count = progress[region] ??= {done:0,total:0};
    count.total++;
    if (completed.has(id)) count.done++;
  }
  return progress;
}

export function questAtView(place, adventure) {
  const field = sharedViewFields.get(place);
  return getQuestDefinition(field ? adventure?.[field] : questIdsByView.get(place));
}

export function applyQuestProgress(adventure, id, changes, done) {
  Object.assign(adventure, changes);
  if (!done) return;
  const field = getQuestDefinition(id)?.completionField;
  if (field) adventure[field] = true;
  else adventure.completed = completeQuest(adventure.completed, id);
}
