import {regionalWorkshopChains, workshopGroupPlacements} from './workshop-regional-assignments.js';
import {hasCompletedOpening} from './quest-collection.js';

// Each rule names a previously available group whose two completed quests
// introduce a related group. A completed quest always preserves its group.
export function unlockedQuestGroups(groups, plan, completed) {
 const done=new Set(completed), ids=new Set(plan.start);
 // A group added without a rollout rule remains reachable until a rule is
 // deliberately assigned; this also protects saves across content updates.
 for(const group of groups)if(!plan.start.includes(group.id)&&!Object.hasOwn(plan.after,group.id))ids.add(group.id);
 for(const group of groups)if(group.quests.some(id=>done.has(id)))ids.add(group.id);
 for(const [id,source] of Object.entries(plan.after)){
  const prerequisite=groups.find(group=>group.id===source);
  if(prerequisite&&new Set(prerequisite.quests.filter(quest=>done.has(quest))).size>=2)ids.add(id);
 }
 return groups.filter(group=>ids.has(group.id));
}

// City: preparations lead to planning; arranging the market's cards leads
// from merging sorted runs to sorting by digits.
export const cityGroupPlan={
 start:['local','dependency','sorting'],
 after:{coinplan:'dependency',mergeruns:'sorting',radixparcel:'mergeruns'}
};

// At the riverside, counting combinations leads into sampling, while the
// watergate's tools lead into the transformation of number cards.
export const riverGroupPlan={
 start:['local','types','herbcomb'],
 after:{numbers:'types',samplingbias:'herbcomb',intervalsample:'samplingbias'}
};

export const mountainGroupPlan={
 start:['routes','ropegcd','primroads'],
 after:{search:'routes',astar:'search',negativejourney:'astar'}
};

export const harborGroupPlan={
 start:['local','counting','cooperation'],
 after:{'parallel-map':'counting',performance:'parallel-map',deadlock:'cooperation',onebox:'deadlock',condition:'onebox',rendezvous:'condition'}
};

// Each row is a path through related work. A one-quest group is always a
// leaf, so it cannot prevent the next group from opening.
const chains={
 workshop:[
  ['start','flower'],
  ['instructions','debug','refactor','invariant','recursion','fiblantern','boxcollection'],
  ['scrolltokens','scopelight','closurejourney','lambdajourney','sharingjourney','streamjourney'],
  ['typed-lanterns','reusable-pouches','compatible-tools','type-reasoning','valid-transformations','propositions-and-types'],
  ['reading-spell-scrolls'],
  ['programs-as-data'],
  ['machine-workshop'],
  ['runtime-craft'],
  ['functional-machines'],
  ['object-design'],
  ['logic-rules'],
  ['script-tools'],
  ['event-signals'],
  ['parallel-work'],
  ['aspect-tools'],
  ['low-level-craft'],
  ['analysis-tools'],
  ['machine-code'],
  ['advanced-constructs'],
  ['language-choices'],
  ['formal-rules'],
  ['formal-practice'],
  ['design-principles'],
  ['inclusive-languages'],
  ['computer-building-blocks'],
  ['clock-state-and-work'],
  ['shared-workshop-resources'],
  ['trust-the-workshop-copy'],
  ['keep-the-workshop-running'],
  ['protect-the-workshop-records'],
  ['plan-and-share-the-workshop'],
  ['tools-under-one-operating-system'],
  ['inside-the-operating-system'],
  ['work-together-without-losing-count'],
  ['protect-the-workshop-and-its-records'],
  ['keep-memory-for-each-job'],
  ['guide-the-workshop-machines'],
  ['organize-the-workshop-files'],
  ['make-the-archive-reliable'],
  ['share-one-machine-with-many-workrooms'],
  ['keep-the-workshop-running-through-trouble'],
  ['choose-how-to-maintain-the-workshops-tools'],
  ['build-the-circuits-that-run-the-workshop'],
  ['read-the-codes-inside-the-workshop'],
  ['see-how-the-workshop-runs-its-instructions'],
  ['connect-the-workshops-devices-without-losing-work'],
  ['choose-the-path-that-runs-the-workshops-machine'],
  ['choose-the-workshops-machines-under-real-limits'],
  ['divide-the-workshops-orders-among-different-machines'],
  ['guard-the-workshops-calculating-machines'],
  ['follow-the-workshops-quantum-experiments'],
  ['keep-the-workshops-machines-usable-over-time'],
  ['split-and-coordinate-work-in-the-workshop'],
  ['communicate-between-workshops-and-devices'],
  ['coordinate-the-workshops-parallel-activities'],
  ['test-the-workshops-parallel-designs'],
  ['build-parallel-and-distributed-algorithms'],
  ['represent-and-work-with-the-workshops-records'],
  ['choose-a-strategy-that-fits-the-problem'],
  ['compare-the-cost-of-solving-the-problem'],
  ['match-a-rule-to-a-machine'],
  ['choose-algorithms-for-the-people-who-use-them'],
  ['recognize-where-intelligent-tools-can-help'],
  ['find-a-solution-in-a-space-of-possibilities'],
  ['choose-how-to-represent-and-update-knowledge'],
  ['reason-about-uncertainty-over-time-and-between-people'],
  ['make-claims-and-follow-their-evidence'],
  ['make-a-plan-and-adjust-it-in-use'],
  ['build-agents-that-can-work-with-others'],
  ['read-meaning-in-the-words-and-their-context'],
  ['curriculum-ai-robotics'],
  ['curriculum-ai-vision'],
  ['curriculum-ai-social-effects'],
  ['curriculum-ai-machine-learning'],
  ['curriculum-git-visualization'],
  ['curriculum-git-rendering'],
  ['curriculum-git-modeling'],
  ['curriculum-git-shading'],
  ['curriculum-git-animation'],
  ['curriculum-git-simulation'],
  ['curriculum-git-immersion'],
  ['curriculum-git-interaction'],
  ['curriculum-git-image'],
  ['curriculum-git-physical'],
  ['curriculum-git-sep'],
  ['curriculum-hci-user'],
  ['curriculum-hci-accountability'],
  ['curriculum-hci-accessibility'],
  ['curriculum-hci-evaluation'],
  ['curriculum-hci-design'],
  ['curriculum-hci-sep'],
  ['curriculum-se-teamwork'],
  ['curriculum-se-tools'],
  ['curriculum-se-requirements'],
  ['curriculum-se-design'],
  ['curriculum-se-construction'],
  ['curriculum-se-validation'],
  ['curriculum-se-refactoring'],
  ['curriculum-se-reliability'],
  ['curriculum-se-formal'],
  ['curriculum-sec-foundations'],
  ['curriculum-sec-society'],
  ['curriculum-sec-coding'],
  ['curriculum-sec-crypto'],
  ['curriculum-sec-engineering'],
  ['curriculum-sec-forensics'],
  ['curriculum-sec-governance'],
  ['curriculum-spd-web'],
  ['curriculum-spd-mobile'],
  ['curriculum-spd-robot'],
  ['curriculum-spd-embedded'],
  ['curriculum-spd-game'],
  ['curriculum-spd-interactive'],
  ['curriculum-spd-sep-mobile'],
  ['curriculum-spd-sep-web'],
  ['curriculum-spd-sep-game'],
  ['curriculum-spd-sep-robotics'],
  ['curriculum-spd-sep-interactive']
 ],
 archive:[
  ['local','collections','linkedletters','listjourney','stack','expressions','strings','utfmessage','versions','filenames','fileaccess'],
  ['tree','treeorders','bst-delete','avlbranches','quickstones'],
  ['complexity','lowerbound','hash','shelfresize','bloomjourney','scrollretrieval','bayesscrolls'],
  ['history-calculation','history-networks','history-mobile','history-perspectives']
 ],
 windmill:[['village','reliability','energy-window'],['scatter'],['patterns','prefix']],
 valley:[
  ['delivery','lists','relations','query-join','leftjoin','sqlnull','group-ledger'],
  ['transactions','rowbalance','journal','ledgersplit','shardjourney'],
  ['replicajourney','distributedjourney','quorumjourney','twophasejourney'],
  ['record-lifecycle','connected-ledgers','remote-queries','private-counter','restore-audit','record-responsibility','harvest-reports','analysis-methods','analysis-pilot'],
  ['storage-patterns','graph-supplies'],
  ['model-views','ledgers-in-time','spatial-shelves'],
  ['normal-forms-review','recovery-foundations','concurrent-orders'],
  ['query-languages','shared-procedures'],
  ['structured-scrolls','nested-indexes','working-ledgers']
 ],
 forge:[
  ['lights','numbers','signedlamps','carrysigns','rounding-stones','lampneg','switch'],
  ['storage','boxes','cache','cacheways','writepolicy','sharingshelves','flashshelves'],
  ['cpu','instructionhazard','io','dmagems','objects','forktales']
 ],
 station:[['delivery','priority','agingwork','office'],['tools','spacefit','replacement','cowpages','tlbjourney','ringparcel']],
 sky:[
  ['local','layers','ipv4pieces','window','handshaketowers','congestion','retryeffect'],
  ['address','dns-expiry','route-prefix','adjacency-route','pagerankjourney'],
  ['http','etagmap','crypto','paritylantern','events','clockjourney']
 ],
 mist:[['local','security','injection','signature','availability'],['automata','nfagate','gatetests']],
 tailor:[['local-0'],['local-2','testing']],
 guide:[
  ['local-0','local-4','local-14','local-16','local-18','local-24','local-26','local-28'],
  ['local-2','usability','textcontrast','dialogroute'],
  ['local-2','local-6','local-8','local-10','local-12','local-22'],
  ['local-6','local-30','local-32','local-34'],
  ['local-4','local-20','local-62','local-64','local-66'],
  ['local-4','local-40','local-42','local-44','local-46','local-48'],
  ['local-2','local-36','local-38','local-50'],
  ['local-36','local-52','local-54','local-56','local-58','local-60'],
  ['requirements','study-review','ethics','privacy']
 ],
 garden:[
  ['local-0','local-4','local-6','local-8','local-10','local-12','local-14','local-16','local-18','local-20','local-22','local-24','local-26','local-28'],
  ['local-2','vector','lightdot','matrix','spanjourney','eigenjourney','svdjourney','rayprojection','color','image','pixelwindow','depth'],
  ['quantifiers','relations','logic-rules','garden-advanced','constraint','flowerunion','squareinduction','modulo-wheel']
 ],
 observatory:[
  ['local-0','local-4','local-6','local-8','local-10','local-12','local-14','local-16','local-18','local-20','local-22','local-24','local-26','local-28','local-30','local-32','local-34','local-36','local-38'],
  ['local-2','forecast','probability','event-independence','threedraws','warningprior','statistics','variance','interquartile','regression','supervised','confusioncards','foldchoice','pcajourney','cluster'],
  ['agent','planning','local-search','descent','derivative','lightintegral','eulerlantern','guardian','reward-route','layers']
 ]
};

function planFromChains(paths){
 const roots=new Set(),after={};
 for(const path of paths){
  roots.add(path[0]);
  for(let i=1;i<path.length;i++)after[path[i]]=path[i-1];
 }
 return {start:[...roots].filter(id=>!Object.hasOwn(after,id)),after};
}

export const questGroupPlans={
 ...Object.fromEntries(Object.entries(chains).map(([region,paths])=>[region,planFromChains(paths)])),
 city:cityGroupPlan,river:riverGroupPlan,mountain:mountainGroupPlan,harbor:harborGroupPlan,
 workshop:planFromChains(chains.workshop.map(path=>path.filter(id=>!workshopGroupPlacements[id])).filter(path=>path.length))
};
for (const [region, paths] of Object.entries(regionalWorkshopChains)) {
 const added=planFromChains(paths);
 const original=questGroupPlans[region];
 questGroupPlans[region]={start:[...original.start,...added.start],after:{...original.after,...added.after}};
}

// `known` also preserves groups visible before upgrading an old save. The
// first baseline is silent; later unlocks remain pending until the menu opens.
export function updateQuestGroupNotices(state, groupsByRegion, legacy=false){
 const completion=region=>region==='workshop'&&hasCompletedOpening(state)?[...state.completed,'workshop-opening']:state.completed;
 if(state.questGroups===undefined){
  const known={};
  for(const [region,groups] of Object.entries(groupsByRegion)){
   const visible=legacy?groups:unlockedQuestGroups(groups,questGroupPlans[region],completion(region));
   known[region]=visible.filter(group=>group.available.length||group.complete).map(group=>group.id);
  }
  state.questGroups={known,pending:{}};
  return;
 }
 // Keep rolled-out and unread groups when their request giver moves.
 for (const key of ['known','pending']) {
  const map=state.questGroups[key];
  const original=map.workshop??[];
  const kept=[];
  for (const id of original) {
   const placement=workshopGroupPlacements[id];
   if (!placement || !groupsByRegion[placement.region]) {
    kept.push(id);
    continue;
   }
   const related=map[placement.region]??[];
   if (!related.includes(id)) map[placement.region]=[...related,id];
  }
  if (map.workshop) map.workshop=kept;
 }
 for(const [region,groups] of Object.entries(groupsByRegion)){
  const known=new Set(state.questGroups.known[region]??[]);
  const pending=new Set(state.questGroups.pending[region]??[]);
  const plan=questGroupPlans[region];
  const visible=unlockedQuestGroups(groups,plan,completion(region)).filter(group=>group.available.length||group.complete);
  for(const group of visible){
   if(group.complete)pending.delete(group.id);
   else if(!known.has(group.id)&&!plan.start.includes(group.id))pending.add(group.id);
   known.add(group.id);
  }
  state.questGroups.known[region]=[...known];
  state.questGroups.pending[region]=[...pending];
 }
}

export function validQuestGroupNotices(value){
 const validMap=map=>map&&typeof map==='object'&&!Array.isArray(map)&&Object.entries(map).every(([region,ids])=>
  region in questGroupPlans&&Array.isArray(ids)&&new Set(ids).size===ids.length&&ids.every(id=>typeof id==='string'&&id.length>0&&id.length<=100));
 return value&&typeof value==='object'&&validMap(value.known)&&validMap(value.pending);
}
