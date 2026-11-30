import {existsSync} from 'node:fs';
import {worldRegionQuests} from '../src/world-progress.js';
import {gardenAdvancedIds} from '../src/endgame-garden.js';
import {fourRegionIds,fourResults} from '../src/four-regions.js';
import {newEntrances} from '../src/new-entrances.js';
import {archiveQuestGroups} from '../src/archive-quest-groups.js';
import {cityQuestGroups} from '../src/city-quest-groups.js';
import {forgeStationQuestGroups} from '../src/forge-station-quest-groups.js';
import {harborQuestGroups} from '../src/harbor-quest-groups.js';
import {lateRegionQuestGroups} from '../src/late-region-quest-groups.js';
import {mountainQuestGroups} from '../src/mountain-quest-groups.js';
import {riverQuestGroups} from '../src/river-quest-groups.js';
import {towerGateQuestGroups} from '../src/tower-gate-quest-groups.js';
import {valleyQuestGroups} from '../src/valley-quest-groups.js';
import {windmillQuestGroups} from '../src/windmill-quest-groups.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';

// These older illustrations have filenames that predate result-<quest-id>.webp.
const earlierArt={
  'workshop-opening':'result-opening.webp',
  forest:'forest-herb-handoff.webp',
  branch:'result-branch.webp',
  loop:'result-loop.webp',
  river:'result-river.webp',
  'city-sort':'result-city-sort.webp',
  'city-queue':'result-city-queue.webp',
  'harbor-message':'result-harbor.webp',
  'archive-search':'result-archive-search.webp',
  'archive-filter':'result-archive-filter.webp',
  'windmill-lamp':'result-windmill-lamp.webp',
  'windmill-order':'result-windmill-order.webp',
  'mountain-connect':'mountain-result-connect.webp',
  'mountain-hops':'mountain-result-hops.webp',
  'mountain-time':'mountain-result-time.webp',
  'search-bfs':'search-bfs.webp',
  'search-weighted':'search-weighted.webp',
  'search-compare':'search-compare.webp',
  'data-record':'data-record.webp',
  'data-filter':'data-filter.webp',
  'data-join':'data-join.webp',
};

const illustrations=ids=>Object.fromEntries(ids.map(id=>[id,earlierArt[id]??`result-${id}.webp`]));
const missingFor=art=>Object.entries(art)
  .filter(([,file])=>!existsSync(new URL(`../data/art/${file}`,import.meta.url)))
  .map(([id])=>id);

const mainStory={...worldRegionQuests,workshop:['workshop-opening',...worldRegionQuests.workshop]};
const report=Object.entries(mainStory).map(([region,ids])=>{
  const art=illustrations(ids);
  const missing=missingFor(art);
  return {region,total:ids.length,illustrated:ids.length-missing.length,art,missing};
});

// Simulate completing each newly available request so prerequisite-gated
// variants are counted only in the phase in which they can be reached.
function reachableQuests(endgame,completed=[]){
  const reached=new Set(completed);
  let previousSize;
  do {
    previousSize=reached.size;
    const done=[...reached];
    const groups=[
      workshopQuestGroups(done,endgame,true),
      archiveQuestGroups(done,endgame),cityQuestGroups(done,endgame),
      harborQuestGroups(done,endgame),mountainQuestGroups(done,endgame),
      riverQuestGroups(done,endgame),valleyQuestGroups(done,endgame),
      windmillQuestGroups(done,endgame),
      ...['sky','mist'].map(region=>towerGateQuestGroups(region,done,endgame)),
      ...['forge','station'].map(region=>forgeStationQuestGroups(region,done,endgame)),
      ...fourRegionIds.map(region=>lateRegionQuestGroups(region,done,endgame)),
    ];
    for(const region of groups){
      for(const group of region){
        for(const id of group.available)reached.add(id);
      }
    }
  }while(reached.size!==previousSize);
  return reached;
}

const before=reachableQuests(false);
const after=reachableQuests(true,before);
const ordinaryEndgame=[...after].filter(id=>!before.has(id)&&!gardenAdvancedIds.includes(id));
const catalogMainStory=Object.values(mainStory).flat();
const catalogMatches=new Set(catalogMainStory).size===catalogMainStory.length
  &&catalogMainStory.every(id=>after.has(id))
  &&gardenAdvancedIds.every(id=>after.has(id)&&!before.has(id));
const gardenArt=illustrations(gardenAdvancedIds);
const gardenStoryEndgame={art:gardenArt,missing:missingFor(gardenArt)};
const missingAlt=Object.entries({...fourResults,...newEntrances}).filter(([,quest])=>!quest.endingAlt).map(([id])=>id);
const missingQuestArt=missingFor(illustrations(Object.keys({...fourResults,...newEntrances})));
console.log(JSON.stringify({mainStory:report,gardenStoryEndgame,ordinaryEndgame:ordinaryEndgame.length,catalogMatches,missingAlt,missingQuestArt},null,2));

if(process.argv.includes('--check')&&(!catalogMatches||gardenStoryEndgame.missing.length||missingAlt.length||missingQuestArt.length||report.some(row=>row.missing.length))){
  process.exitCode=1;
}
