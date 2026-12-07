// Exercise the new story from a fresh, isolated save. Run through Playwright MCP.
async page=>{
 const c=await page.context().browser().newContext({viewport:{width:1200,height:900},reducedMotion:'reduce'}),p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(String(e)));let stage='start';
 try{
  await p.goto(new URL('./',page.url()).href);
  const dismiss=async()=>{for(let i=0;i<8;i++){if(await p.locator('#story-conversation-next').count())await p.locator('#story-conversation-next').click();else if(await p.locator('#unlock-continue').count())await p.locator('#unlock-continue').click();else break;}};
  const waitForLesson=()=>p.locator('#lesson-load-status').waitFor({state:'detached',timeout:15000});
  const click=async s=>{
   await dismiss();
   if(s==='#return'||s==='#finish'||s.startsWith('#')&&s.endsWith('-finish')){
    await p.locator(`#open-result:visible, ${s}:visible`).first().waitFor({timeout:10000});
    if(!await p.locator(s).isVisible())await p.locator('#open-result').click();
   }
   await p.locator(s).click({timeout:10000});
   if(s==='#continue')await p.locator('#continue').waitFor({state:'detached',timeout:15000});
   await waitForLesson();
   const inlineReview=p.locator('.task-review:has(#inline-quest-reason) button:not(#open-result)').first();
   if(await inlineReview.isVisible()){
    if(!(await p.locator('#inline-quest-reason').innerText()).trim())throw Error('操作の理由が表示されません');
    await inlineReview.click();await waitForLesson();
   }
   if(s==='#new-check'||s==='#four-check'||s==='#search-missing'||s==='[data-expansion-action="hops"]'||s==='[data-fs-action="check"]'||
    s.startsWith('[data-shelf=')||s.startsWith('[data-tg-action=')||s.startsWith('[data-climax-action=')){
    const proceed=p.locator('#new-next');
    if(await proceed.isVisible()){
     if(!(await p.locator('#new-reason').innerText()).trim())throw Error('正答の理由が表示されません');
     await proceed.click();await waitForLesson();
    }
   }
  };
  const actions=async (attr,values)=>{for(const x of values)await click(`[${attr}="${x}"]`);};
  const choose=async(region,id)=>{
   await dismiss();
   const {group,title,activity}=await p.evaluate(async({region,id})=>{
    const adventure=JSON.parse(localStorage.getItem('csquest-workshop-journey-story-v2'));
    const {allQuestGroups,getQuestDefinition}=await import('./src/quest-registry.js');
    const {title,activity}=getQuestDefinition(id);
    return {group:allQuestGroups(adventure,true)[region]?.find(group=>group.quests.includes(id))?.title,title,activity};
   },{region,id});
   if(!group)throw Error(`分類がありません: ${region} ${id}`);
   await click(`#${region}-open-quests`);
   const quest=p.locator('.windmill-quest-menu [data-board-quest="'+id+'"]');
   const openQuest=async()=>{
    if(!await quest.count())return false;
    const other=quest.locator('xpath=ancestor::details[not(@open)]');
    if(await other.count())await other.locator('summary').click();
    await quest.click();
    await waitForLesson();
    return true;
   };
   if(await openQuest())return;
   await p.locator('#region-quest-search').fill(group);
   const choice=p.locator('.windmill-quest-menu .quest-nav-card').filter({hasText:group});
   if(await choice.count()){
    await choice.first().click();
    if(await openQuest())return;
    await click('#windmill-menu-back');
   }
   if(activity==='scenarios'){
    // After festival preparation, the board offers standalone learning requests
    // even if their related local series has yet to unfold.
    await click('#windmill-menu-back');
    await click('.regional-dashboard .open-quest-board');
    await p.locator('#quest-board-name').fill(title);
    const open=p.locator(`#quest-board-results [data-quest-id="${id}"]`);
    if(await open.count()){
     await open.click();
     await waitForLesson();
     return;
    }
   }
   throw Error(`依頼が表示されません: ${region} ${id}`);
  };
  const travel=async id=>{await dismiss();await click(await p.locator('#travel').count()?'#travel':'#back');await click(`[data-travel-place="${id}"]`);await click('#travel-depart');};
  const journey=async moves=>{await click('#accept');await actions('data-command',moves);await click('#execute');await click('#return');await click('#back');};
  const completeNewStage=async()=>{
   const step=p.locator('#new-step'),before=await step.innerText();
   const trial=p.locator('.task-submit button[aria-controls]');
   if(await trial.count())await trial.click();
   await click('#new-check');
   if(await step.innerText()===before)throw Error('場面が進みません '+before);
  };
  const newQuest=async id=>{
   const {quest:q,returnTo}=await p.evaluate(async id=>{
    const adventure=JSON.parse(localStorage.getItem('csquest-workshop-journey-story-v2'));
    const {newEntrances}=await import('./src/new-entrances.js');
    const {workshopQuestPlacements}=await import('./src/workshop-regional-assignments.js');
    const quest=newEntrances[id],moved=workshopQuestPlacements.has(id);
    if(!moved)return {quest,returnTo:null};
    const before=({choices:'workshop','mid-windmill':'windmill','mid-archive':'archive'})[adventure.place]??adventure.place;
    return {quest,returnTo:quest.region===before?null:before};
   },id);
   if(returnTo)await travel(q.region);
   await choose(q.region,id);
   const experiment={
  "workshop-courier-environment":[["color","run","both","run"],["blue","run","green","run","next","run"],["test","run","absent","test","run","blank","either","test","run"]],
  "workshop-parts-of-a-computer":[["run","route:store","run"],["advance","run","advance","advance","run","advance","advance","run"],["high","run","tick","run","low","lock","tick","run"],["run","design:stored","run","design:compact","run"]],
  "workshop-keep-the-spare-ledger-encrypted":[["run","look:staff","run","place:copy","look:carry","run"],["run","seal:changed","run","seal:intact","key:other","run"],["run","layer:records","run","layer:export","run"],["run","key:spare","run","who:former","run"]],
  "workshop-give-each-workroom-the-power-it-needs":[["run","layout:containersOld","run","layout:machines","run"],["run","load:busy","run","mode:capped","run","load:idle","run"],["run","record:closed","run","mode:capped","run"],["run","layout:machines","run","mode:capped","run"]],
  "workshop-align-two-maps-before-opening-a-box":[["run","room:blue","run"],["run","room:blue","run","page:zero","run"],["read","run","swap","read","run"],["run","delivery:grouped","run"]],
  "workshop-measure-what-the-virtual-workroom-adds":[["run","mode:single","run","mode:grouped","run"],["run","mode:read","run","size:large","run","mode:direct","run"],["run","job:memory","run","support:reuse","run","job:io","run"],["run","mode:grouped","run"]],
  "workshop-keep-the-host-and-each-guest-protected":[["run","room:separate","run","room:office","run"],["run","task:edit","run","task:deliver","run","key:intake","run"],["office","run","restrict","office","neighbor","read","run"],["run","shelf:other","run","grant:both","run"]],
  "workshop-rebuild-one-missing-shelf":[["run","plan:separate","run","fault:mistake","run","plan:prior","run"],["flipA","check","run","loseSeal","flipP","check","run","loseBoth","flipB","check","run","flipA","flipB","check","run"],["run","loss:split","run","mode:one","run","mode:two","run"],["run","backup:yes","run"]],
  "workshop-check-the-memory-before-the-next-error":[["run","method:secded","run","error:two","run","method:parity","run"],["flip3","flip5","read","run","case:patrol","flip3","scrub","flip5","read","run","case:burst","flip3","flip5","scrub","read","run"],["run","place:spare","run"],["run","state:repeat","run","state:blocked","run"]],
  "workshop-restore-the-record-and-resume-safely":[["run","stop:after","run"],["open","run","inspect","open","run","clear","inspect","open","run"],["run","wait:five","run","job:slow","run","wait:three","run"],["run","field:clear","run","record:unchecked","run"]],
  "workshop-keep-the-right-result-after-a-guess":[["right","run","right","right","right","run","left","left","run"],["guess","write","read","run","reset","guess","read","undo","run","left","write","run"],["run","rules:verify","run","arrived:first","run","rules:same","run"],["run","plan:verified","run"]],
  "workshop-measure-how-the-many-tiles-move":[["run","size:large","run","layout:skip","run","size:small","run"],["run","which:second","run","profile:rowLarge","run","which:first","run","profile:skipLarge","run","which:second","run"],["run","which:second","run","profile:rowLarge","run","profile:skipLarge","which:first","run"],["profile:rowLarge","run","profile:skipLarge","run","scope:all","run"]],
  "workshop-add-each-pair-without-touching-extra-slots":[["run","assignment:same","run"],["run","plan:wide","run","plan:guard","run"],["run","plan:wide","run","plan:guard","run"],["deliver","order","compare","run","receive","compare","run"]],
  "workshop-keep-the-ledger-while-just-one-worker-holds-it":[["run","plan:atomic","run","plan:separate","run"],["get:east","get:west","run","write:east","free:east","get:west","write:west","free:west","run"],["run","workers:4","run","plan:lock","run","workers:2","run"],["run","plan:long","run","plan:separate","run"]],
  "workshop-estimate-reliability-with-observed-rates-and-two-probability-models":[["run","book:clock","run","duration:long","run"],["run","require:either","run","source:shared","run"]],
  "workshop-design-fault-tolerance-for-two-different-route-services":[["run","method:agree","run","records:diff","run","records:quorum","run"],["run","bank:most","run","judge:gone","run"]],
  "workshop-find-a-shared-point-of-failure-before-counting-two-paths-as-independent":[["run","outage:light","run","layout:lamp","run","outage:records","run","layout:both","run"],["run","source:independent","run","response:stopped","run"]],
  "valley-program-query":[["run","order:matched","run","town:B","run","town:A","limit:six","run","order:short","run"],["run","read:count","run","read:sum","run","order:empty","run"],["run","when:done","run","work:failed","run","when:always","run","work:normal","run"],["minimum:four","run","place:fixed","run","place:named","run","minimum:six","run","minimum:two","run"],["run","method:separate","run","ledger:empty","run"],["run","method:separate","run","method:set","ledger:empty","run"]],
  "workshop-compare-contiguous-row-and-column-layouts-for-real-typed-arrays":[["run","method:category","run","task:visitor","run","method:record","run"],["run","method:category","run","day:all","run","method:record","run"]],
  "workshop-model-two-lantern-stores-with-independent-state-and-checked-operations":[["run","door:port","run","model:shared","door:square","run"],["run","how:check","run","where:port","round:twice","run","how:direct","run"]],
  "workshop-reproduce-a-build-from-a-versioned-recipe-and-declared-inputs":[["run","order:east","run","edition:new","run","edition:old","rules:latest","run"],["run","weaver:west","run","time:agreed","run","weaver:east","run"]],
  "workshop-identify-a-tested-release-by-tag-and-keep-a-rollback-version":[["run","name:newest","workday:after","run","name:fixed","run"],["record:updated","run","action:replace","run","action:copy","run","record:old","action:replace","run"]],
  "workshop-match-a-build-and-continuous-integration-report-to-its-revision":[["run","stamp:known","run","copy:complete","run"],["run","record:B","run","record:C","run","choice:last","run"]],
  "workshop-compare-voice-and-touch-privacy-at-a-busy-route-counter":[["firm:broad","run","desk:plate","firm:just","run","desk:room","run","firm:broad","run"],["run","plan:private","run","visitor:listen","run","visitor:mistake","run","plan:undo","run"]],
  "workshop-design-a-controller-and-redundant-feedback-for-a-guide-device":[["run","press:right","run","wire:cross","run","press:both","wire:straight","run"],["run","board:quiet","run","feedback:both","run","board:vibrate","run"]],
  "workshop-check-text-contrast-and-group-related-parts-of-a-route-notice":[["run","ink:light","run","labels:written","run","ink:dark","run"],["run","layout:apart","run","order:east","run","layout:together","run"]],
  "workshop-compare-privacy-when-using-simulated-vr-ar-and-mixed-reality":[["run","view:lens","run","view:hands","run"],["run","company:near","run","way:local","run","way:paper","run"]],
  "workshop-choose-a-three-dimensional-printing-or-other-fabrication-plan-for-a-part":[["run","shape:upright","run","method:cut","shape:tight","run","method:join","shape:flat","run"],["run","check:made","run","material:steady","run"]],
  "workshop-integrate-traveler-feedback-and-testing-into-a-route-project":[["run","condition:night","run","condition:paper","run","phase:updated","run","condition:night","run"],["run","follow:paper","run","follow:again","run"]],
  "workshop-design-a-reservation-system-with-visible-ownership-and-community-impact":[["run","lists:separate","request:two","run","lists:shared","run"],["run","desk:keeper","run","desk:help","run"]],
  "workshop-track-who-bears-the-material-social-and-privacy-costs-of-route-information":[["run","link:no","run","place:central","run","paper:board","run"],["run","records:minimum","run","village:sparse","run"]],
  "workshop-pick-what-data-an-immersive-bridge-exhibit-really-needs":[["run","supply:enough","run","view:overlay","run","view:move","run","supply:all","run"],["run","plan:stop","run","plan:paper","run"]],
  "workshop-collect-only-the-contact-data-needed-for-a-ferry-cancellation":[["contact","run","number","run"],["run","guard:limited","run","point:done","run","point:other","run"]],
  "workshop-count-the-people-affected-by-a-harbor-outage-without-double-counting":[["run","tally:one","run","tally:both","run"],["run","desk:paper","run","report:open","run"]],
  "workshop-turn-incident-reporting-rules-into-controls-and-check-missing-evidence":[["run","notes:partial","run","notes:known","run","purpose:people","run"],["run","deliver:council","run","deliver:both","run"]],
  "workshop-design-a-harbor-timetable-service-with-security-built-in":[["work:change","run","gate:check","run","work:read","run","person:old","work:change","run","person:keeper","run"],["run","link:missing","run","back:date","run"]],
  "workshop-read-a-useful-path-counter-without-collecting-travel-histories":[["run","send:history","run","send:hide","run"],["run","scope:broad","run","scope:both","run"]],
  "workshop-verify-an-urgent-ferry-message-through-a-known-independent-channel":[["run","source:ledger","run","state:waiting","run"],["run","action:attach","run","action:public","run"]],
  "workshop-choose-a-fresh-challenge-and-keep-a-proof-from-revealing-the-secret":[["run","gate:new","run","rule:bound","run","reply:new","run"],["run","record:fixed","run","open:gold","run","mark:gold","run"]],
  "workshop-send-an-urgent-update-and-keep-a-written-team-decision":[["run","bell","run","rider","book","run"],["guess","fact","run","reset","fact","owner","run"]],
  "workshop-resolve-a-route-design-conflict-without-attacking-colleagues":[["run","place:pass","run","plan:paper","place:market","run","plan:both","run","place:pass","run"],["card:meeting","run","card:trial","run"]],
  "workshop-switch-driver-and-reviewer-roles-during-pair-or-swarm-work":[["run","worker:mio","case:last","run"],["run","path:cancel","people:together","run"]],
  "workshop-merge-two-gate-reports-and-verify-the-common-base":[["run","right:inspect","run"],["records:both","run","gate:confirm","records:one","run","records:both","run"]],
  "workshop-assign-roles-and-follow-a-team-plan-through-a-release-review":[["run","people:check","handoff:note","run"],["run","plan:repair","run"]],
  "workshop-run-a-planning-meeting-and-revise-a-dependent-work-schedule":[["run","people:two","run","map:flood","run"],["run","note:wait","run","note:full","run"]],
  "workshop-choose-how-to-communicate-with-a-sponsor-a-customer-and-users":[["run","person:guild","note:guild","run","person:traveler","run","note:traveler","run"],["run","plan:split","run","event:ordinary","run"]],
  "workshop-choose-a-branching-strategy-and-compare-centralized-and-distributed-work":[["link:closed","run","store:copies","run","link:open","run"],["run","target:published","run","share:both","run"]],
  "workshop-compare-git-merge-and-rebase-with-the-same-final-tree":[["run","method:rewrite","run"],["status:shared","run","status:own","run","status:shared","method:join","run"]],
  "workshop-link-a-requirement-a-design-diagram-and-a-test-result":[["run","gate:closed","run","flow:guard","run","gate:open","run"],["run","plan:part","run","plan:full","run"]],
  "workshop-inspect-a-running-reservation-and-retest-after-an-ide-refactor":[["run","point:end","run","request:two","point:pause","run","point:end","run"],["run","edit:clear","run","request:three","run","edit:compare","request:five","run"]],
  "workshop-classify-three-code-review-findings-by-their-defensive-fix":[["run","finding:page","run","repair:page","run","finding:count","repair:count","run"],["run","sample:note","run","sample:count","run"]],
  "workshop-display-a-harbor-notice-as-text-and-limit-where-links-can-lead":[["letters:strip","run","letters:exact","run","stage:stored","run","stage:layout","run"],["place:other","run","accept:confirm","run","place:official","run","place:none","run"]],
  "workshop-preserve-a-shelf-check-while-choosing-safe-rust-operations":[["index:one","amount:five","run","index:two","amount:two","run","index:minus","amount:one","run","index:three","run","index:zero","amount:none","run","amount:five","run"],["run","test:amount","run","test:both","run"]],
  "workshop-check-the-size-of-a-bounded-receipt-before-reserving-space":[["run","count:seven","run","count:eight","run","count:large","run"],["run","index:fiftySix","run","index:sixty","run"]],
  "workshop-confirm-the-last-ferry-seat-with-one-atomic-decision":[["run","policy:fresh","run","first:west","run"],["run","report:commit","run"]],
  "workshop-compare-when-to-use-a-user-story-or-a-detailed-use-case":[["run","ask:steps","run","note:steps","run","ask:checked","note:checked","run"],["run","ledger:fresh","run","action:leave","run"]],
  "workshop-check-whether-reservation-requirements-are-consistent-and-testable":[["run","seat:full","run","promise:fix","run"],["run","promise:time","run","path:cut","sign:map","run","sign:paper","run"]],
  "workshop-collect-ferry-requirements-from-travelers-staff-and-maintainers":[["run","person:clerk","run","person:keeper","run"],["run","method:talk","run","method:see","run"]],
  "workshop-schedule-early-tests-for-the-riskiest-route-requirements":[["weather","run","origin","paint","weather","run","reset","origin","weather","paint","deliver","run"],["run","plan:time","run","record:fresh","run"]],
  "workshop-assemble-a-reservation-specification-from-checkable-state-transitions":[["send","run","again","run","other","run"],["run","plan:process","run"]],
  "workshop-assemble-and-use-a-ferry-reservation-mockup-to-confirm-a-requirement":[["run","boat:full","run","page:next","run","boat:none","run","page:leave","run"],["run","plan:all","run"]],
  "workshop-compare-three-point-effort-estimates-with-a-recorded-work-log":[["method:all","run","task:model","method:usual","run","method:all","run","task:verify","run"],["run","task:model","run","task:verify","run"]],
  "workshop-separate-a-public-reservation-operation-from-its-storage-details":[["request:closed","run","mode:rules","run","request:repeat","run","request:open","run"],["run","shelf:changed","run","mode:rules","run"]],
  "workshop-trace-dependencies-and-keep-related-reservation-work-together":[["run","design:boundary","run","change:answer","run"],["run","work:policy","run","work:shelf","run"]],
  "workshop-recognize-six-architecture-styles-from-the-way-components-communicate":[["run","plan:extracts","run","plan:views","run"],["run","plan:resources","run","plan:services","run"]],
  "workshop-distinguish-correct-behavior-from-design-smells-in-a-growing-system":[["run","edit:partial","run","edit:shared","run","seats:one","run"],["run","plan:multi","run"]],
  "workshop-compare-an-api-for-consistency-composition-and-extending-it":[["run","desk:cargo","run","format:same","run","desk:seat","run"],["run","choice:optional","run","card:note","run"]],
  "workshop-review-authorized-assessment-records-and-retest-the-fixed-guard":[["run","source:live","run","source:mixed","run"],["run","guard:repair","run","person:duty","run"]],
  "workshop-review-malware-alert-thresholds-using-synthetic-labeled-records":[["run","threshold:mid","run","threshold:high","run"],["run","threshold:mid","run","weather:wind","run","threshold:high","run"]],
  "workshop-restore-a-harbor-service-from-separately-protected-clean-copies":[["run","source:sealed","run","source:paper","run"],["run","policy:verify","run","permission:separate","run"]],
  "workshop-classify-reported-malware-behavior-and-rebuild-an-affected-notice-desk":[["run","record:independent","run","record:borrowed","run","record:blocked","run"],["restore","run","move","keep","run","restore","validate","run"]],
  "workshop-test-bounded-reservation-inputs-and-state-what-the-tests-guarantee":[["run","set:integer","run","set:other","run","set:all","run"],["run","plan:sweeping","run"]],
  "workshop-compare-a-clang-static-finding-and-three-dynamic-observations":[["run","mode:run","run","people:eight","run","people:nine","run"],["run","plan:run","run"]],
  "workshop-write-an-operation-contract-and-check-data-and-time-invariants":[["run","request:zero","run","request:three","run","request:replay","run"],["run","hour:start","run","hour:end","run","request:replay","run"]],
  "workshop-extend-a-reservation-api-without-changing-older-callers":[["run","form:optional","run","card:yes","run","card:no","run"],["run","card:yes","run","change:undo","run"]],
  "workshop-choose-clear-errors-and-recover-internally-when-the-contract-allows-it":[["run","request:one","run","request:replay","run","request:one","free:some","run"],["run","evidence:unknown","run","evidence:fault","run"]],
  "workshop-choose-data-structures-and-a-storage-index-for-a-trip-api":[["run","mode:ordered","run","mode:plain","view:east","run","mode:ordered","run"],["run","when:cold","run","mode:ordered","run"]],
  "workshop-trace-which-ferry-requirements-are-covered-by-a-design-and-tests":[["run","rule:full","run","rule:notice","run"],["run","edition:new","run","runSet:complete","run"]],
  "workshop-measure-the-speed-and-outage-tradeoffs-of-two-ferry-notice-designs":[["run","design:copy","run","design:live","state:outage","run","design:copy","run"],["run","copy:seen","run","place:desk","run"]],
  "workshop-add-a-failing-empty-manifest-test-before-fixing-a-total":[["run","cargo:loaded","run"],["run","edition:fixed","run","edition:tidy","run"]],
  "workshop-validate-a-pickup-count-before-making-a-persistent-change":[["amount:2","run","amount:4","run","amount:0","run","amount:2.5","run","amount:5","run"],["run","when:reopen","run","amount:5","run"]],
  "workshop-separate-user-text-from-its-interpreter-and-protect-managed-records":[["run","task:search","run","task:change","run"],["run","role:official","card:empty","run","card:valid","run"]],
  "workshop-prioritize-critical-harbor-assets-by-dependencies-and-restoration-goals":[["run","stop:lights","run","stop:rescue","run"],["run","rule:ready","run","asset:guide","run","asset:names","run"]],
  "workshop-distinguish-governance-management-and-controls-at-the-harbor-council":[["run","role:leader","run","role:desk","run"],["run","share:council","run","test:fixed","run"]],
  "workshop-apply-a-timetable-update-control-and-confirm-its-audit-evidence":[["run","role:prior","run","role:other","run"],["run","connection:cut","run","reader:auditor","run"]],
  "workshop-reduce-data-exposure-in-program-logs-and-database-exports":[["run","place:export","run","detail:summary","run","place:public","run"],["run","role:keeper","run","age:cleared","run"]],
  "workshop-restore-a-harbor-backup-and-check-its-recovery-and-retention-limits":[["run","copy:morning","plan:late","run","plan:ready","run"],["run","source:copy","run","source:expired","run"]],
  "workshop-protect-a-ferry-manifest-by-tracing-assets-and-trust-boundaries":[["run","place:keeper","run","place:paper","run"],["run","issue:roles","run","issue:papers","run"]],
  "workshop-keep-the-ferry-desk-available-during-an-overload":[["run","day:wide","run","day:fair","run"],["run","day:wide","run","plan:carrier","run","plan:notice","run"]],
  "workshop-protect-the-archive-with-independent-guards-and-safe-defaults":[["run","role:record","run","role:unknown","run","role:notice","asset:schedule","run"],["run","issue:change","run","defense:log","run","defense:copy","issue:loss","run"]],
  "workshop-combine-an-ai-alert-with-a-second-signal-and-compare-errors":[["run","method:bell","run","method:both","run"],["run","event:conflict","run","event:queue","run"]],
  "workshop-compare-four-access-models-when-a-ferry-ledger-changes-hands":[["run","user:prior","run","policy:central","user:holder","run","user:audit","run","policy:job","user:holder","run","policy:checks","user:audit","run"],["run","policy:job","run","policy:checks","run"]],
  "workshop-review-evidence-before-trusting-an-external-archive":[["run","seal:register","run","seal:received","run"],["run","second:region","run"]],
  "workshop-separate-web-cloud-and-mobile-duties-for-a-harbor-service":[["run","place:archive","run","place:portable","run"],["run","guard:small","run","guard:clear","run","connection:up","run"]],
  "workshop-keep-a-structured-log-that-helps-diagnosis-without-exposing-user-data":[["run","fields:small","run","card:white","run"],["run","card:green","run","card:white","run"]],
  "workshop-substitute-workshop-components-and-compare-three-integration-orders":[["run","record:decline","run","tool:check","record:ready","run","tool:book","run"],["run","order:bottom","run","order:middle","run"]],
  "workshop-order-dependent-build-work-around-a-useful-milestone-and-risk-check":[["full","shape","delay","run","notice","full","run"],["shape","run","delay","run","full","run"]],
  "workshop-coordinate-two-legitimate-reservation-requests-with-an-atomic-update":[["north","south","run","clear","south","north","run"],["north","north","run","cancel","run","north","lost","run","south","run"]],
  "workshop-start-a-collection-service-in-a-known-state-with-only-required-privileges":[["run","permit:read","run","permit:write","run"],["run","role:clerk","item:tooMany","run","item:small","run"]],
  "workshop-measure-throughput-and-individual-latency-under-two-queue-orders":[["run","order:lifo","run"],["run","stop:full","size:busy","run","order:lifo","run"]],
  "workshop-promote-a-tested-build-with-a-versioned-handoff-and-a-recovery-plan":[["run","release:candidate","run","release:checked","run"],["run","stored:b","run","option:both","run"]],
  "workshop-use-operational-feedback-to-keep-a-route-information-service-resilient":[["run","gate:unknown","run","gate:west","notice:old","run","notice:none","run"],["run","view:delayed","run","view:next","run"]],
  "workshop-keep-regression-checks-readable-while-the-gate-rules-change":[["run","version:new","run","version:old","case:busy","run","version:new","run","case:saved","run"],["run","notes:hidden","run"]],
  "workshop-compare-usability-and-reliability-evidence-for-a-ferry-notice":[["run","notice:new","run"],["run","exit:broken","run"]],
  "workshop-choose-unit-integration-system-acceptance-and-regression-testing":[["run","level:desk","run","level:all","run"],["run","purpose:regression","run"]],
  "workshop-generate-tests-from-a-ferry-reservation-state-model-and-boundaries":[["run","state:sold","run","state:saved","run"],["run","count:edge","run","count:zero","run","count:over","run"]],
  "workshop-build-a-test-matrix-with-valid-boundary-and-restored-reservation-data":[["run","screen:narrow","run","input:key","run","screen:wide","run"],["run","card:saved","run","card:sold","run","card:invalid","run"]],
  "workshop-test-two-implementations-of-a-public-interface-with-injected-collaborators":[["run","path:runner","run","path:direct","caseName:busy","run","path:runner","run"],["run","retry:again","run","reply:stop","retry:once","run","retry:again","run"]],
  "workshop-compare-opaque-box-and-transparent-box-tests-for-a-ticket-check":[["run","test:over","run","test:zero","run","test:equal","view:inside","run","test:busy","run","test:zero","run"],["run","set:boundary","run"]],
  "workshop-review-a-route-change-together-using-an-observable-regression":[["run","card:old","run","version:optional","run","card:sold","run"],["run","task:verify","run","task:style","run"]],
  "workshop-automate-checks-for-a-small-project-and-report-which-stage-failed":[["run","attempt:writing","run","attempt:mismatch","run"],["run","note:trace","version:different","run","version:same","run"]],
  "workshop-separate-quick-local-precommit-checks-from-shared-postcommit-tests":[["run","where:shared","run"],["run","result:fail","run","result:fixed","run"]],
  "workshop-restore-a-lost-pass-with-an-accessible-private-help-desk":[["run","help:device","run","condition:present","run","help:clerk","condition:lost","run"],["run","record:totals","run","record:limited","run"]],
  "workshop-audit-a-fog-model-for-provenance-independent-testing-and-unintended-harm":[["run","weather:rain","run","place:lower","run","edition:r3","run"],["run","event:closure","run","event:upgrades","run"]],
  "workshop-separate-hardware-boundaries-from-claims-about-speed-and-safety":[["run","machine:closed","run","machine:common","run"],["run","record:installed","run","record:division","run"]],
  "workshop-keep-a-critical-ferry-notice-service-dependable-during-different-failures":[["run","source:copy","run","source:local","run"],["run","source:other","run","source:current","run"]],
  "workshop-build-a-threat-model-from-assets-trust-boundaries-and-verified-observations":[["run","path:clerk","run","path:copy","run"],["run","shelf:public","run","shelf:history","run"]],
  "workshop-compare-ferry-safeguards-by-time-cost-and-remaining-risk":[["run","option:separate","run","option:review","run"],["run","plan:alternate","run","time:after","run"]],
  "workshop-map-observed-security-failures-to-defensive-controls-across-harbor-boundaries":[["run","layer:contents","run","layer:delay","run"],["run","guard:entry","run","guard:source","run"]],
  "workshop-record-a-repeatable-reservation-defect-and-verify-its-fix":[["run","card:old","run","desk:new","run","card:full","run"],["run","phase:fixed","run","phase:verified","run"]],
  "workshop-choose-benchmark-and-event-order-tests-for-different-engineering-domains":[["setup:ready","run","load:busy","run","setup:first","run"],["run","order:record","run","order:missing","run"]],
  "workshop-compare-static-analysis-coverage-and-dynamic-fault-isolation-tools":[["run","method:trail","run","method:runtime","run"],["run","result:stop","run","scope:ordinary","run"]],
  "workshop-automate-bounded-input-tests-and-log-failures-for-replay":[["run","seed:red","run"],["run","version:fixed","run"]],
  "workshop-shared-pouch":[["run","item:light","run","design:generic","run"],["run","bag:lights","run","bag:empty","run"],["run","item:light","run","type:light","run"],["run","type:light","run","task:small","run","type:number","run"]],
  "workshop-plan-tests-for-out-of-order-duplicate-and-missing-route-updates":[["a","b","run","reset","b","a","run","reset","a","a","b","run","reset","a","wait","run"],["complete","run","double","run","missing","run"]],
  "workshop-verify-a-ferry-guide-against-its-interface-and-validate-it-by-following-it":[["run","book:new","run","case:full","run","case:resume","run"],["run","reader:guest","run","book:new","run"]],
  "workshop-judge-compatibility-by-the-contract-and-the-way-each-client-uses-it":[["run","version:fields","run","reader:fixed","run","version:usual","reader:first","run","version:early","run"],["run","rule:opt","run","reader:byId","run"]],
  "workshop-refactor-a-shared-reservation-rule-while-preserving-fees-and-results":[["run","desk:east","run","case:limit","run"],["run","desk:both","run"]],
  "workshop-decide-when-repeated-change-costs-justify-a-small-refactor":[["run","plan:joined","run","changes:five","run","changes:six","run","plan:same","run"],["run","future:longer","run","future:observed","run"]],
  "workshop-choose-semantic-versions-and-integrate-small-changes-on-the-trunk":[["run","change:add","run","change:break","run"],["run","change:large","run","change:trial","run"]],
  "workshop-find-possible-unknown-consumers-before-retiring-a-legacy-interface":[["run","source:counts","run","source:help","run"],["run","report:few","run","report:ready","run"]],
  "workshop-combine-reviews-executable-tests-and-model-checking-to-assess-reliability":[["run","view:one","run","view:all","run"],["run","case:one","run","case:full","run"]],
  "workshop-compare-natural-language-with-a-precise-reservation-model":[["run","spec:model","run","spec:rules","run"],["run","subject:storage","run","subject:network","run"]],
  "workshop-reason-about-shared-state-and-progress-in-a-lock-free-design":[["run","arrival:clear","run","arrival:repeat","run"],["run","report:other","run","report:limit","run"]],
  "workshop-check-a-circular-wait-and-a-noncircular-message-protocol-in-tlc":[["north","run","begin","north","run","south","run"],["usual","run","late","run","lost","run"]],
  "workshop-compare-a-finite-model-check-with-examples-and-safe-generated-tests":[["run","method:saved","run","method:generate","run"],["run","need:old","run","need:range","run"]],
  "workshop-choose-a-published-cryptographic-design-and-manage-the-secret-key":[["run","record:instructions","run","record:people","run"],["run","design:secret","run","design:public","key:notice","run"]],
  "workshop-use-modular-arithmetic-and-compare-independent-events-and-matrix-mixing":[["run","number:three","run","number:four","run"],["run","plan:repeat","run"],["run","work:pair","run","work:divisor","run"]],
  "workshop-choose-which-party-holds-the-key-for-a-private-ferry-message":[["run","way:receiver","run","way:registry","run"],["run","goal:sender","run","goal:minimum","run"]],
  "workshop-verify-a-sealed-message-with-authenticated-encryption-and-distinguish-mac-from-hash":[["run","seal:joined","run","seal:fingerprint","run","seal:shared","run"],["run","letter:other","run","letter:repeat","run"]],
  "workshop-match-cryptographic-protection-to-letters-payments-pairing-and-ballots":[["run","use:letter","run","use:bind","run"],["run","use:vote","run","use:hidden","run"]],
  "workshop-replace-a-lost-key-and-keep-the-scope-of-old-record-verification":[["run","step:handoff","run","step:rotate","run"],["run","rule:revoke","run","event:old","run","event:unknown","run"]],
  "workshop-confirm-key-agreement-and-authenticate-the-other-station":[["run","side:west","run","side:both","run"],["run","proof:also","run"]],
  "workshop-distinguish-an-integrity-fingerprint-from-a-verified-edwards-curve-signature":[["run","method:signature","run","method:covered","run"],["run","message:different","run"]],
  "workshop-compare-quantum-key-distribution-and-a-post-quantum-key-encapsulation":[["run","way:mixed","run","way:noisy","run"],["run","tool:tools","run"]],
  "workshop-accept-ledger-transfers-by-checking-signatures-unspent-records-and-history":[["run","book:east","run","book:broken","run"],["run","give:cedar","run","give:maple","run"]],
  "workshop-examine-a-protected-copy-and-corroborate-a-harbor-incident":[["run","record:copy","run","record:unsigned","run"],["run","range:two","run","range:three","run"]],
  "workshop-design-an-independent-audit-log-with-protected-sequence-and-time":[["run","detail:work","run","detail:talk","run"],["run","store:remote","run","event:gap","run"]],
  "workshop-record-the-length-and-order-of-owned-loopback-ferry-messages":[["run","range:desk","run","range:order","run"],["run","keep:notice","run","keep:check","run"]],
  "workshop-plan-a-limited-mobile-evidence-export-without-changing-the-original":[["run","record:archive","run","record:locked","run"],["run","source:second","run","source:both","run"]],
  "workshop-respond-to-a-harbor-incident-while-preserving-evidence-and-restoring-service":[["run","scan","run","paper","run","copy","run"],["run","open","run","inspect","run","open","run","observe","run"]],
  "workshop-check-evidence-authority-scope-and-jurisdiction-before-using-records":[["run","paper:other","run","paper:more","run"],["run","place:elsewhere","run"]],
  "tower-wired-wireless":[["sender","run","clear","destination","sender","kind","text","seal","run"],["run","pad:exact","run"],["run","damage:changed","run"],["run","wire:shared","run"],["run","count:keep","run"],["run","time:later","run"],["run","loss:letter","run","loss:reply","run"],["run","tower:b","run"]],
  "tower-programmable-relay":[["run","split:equal","run","split:westTwo","run"],["run","plan:east","run","plan:limit","run"],["run","request:record","run"],["run","number:18","run","number:99","run","number:18","envelope:open","run"],["count:eight","run","day:market","run"],["run","request:newOffice","run","signal:fits","run"],["east","send","run","reset","rule","east","send","run"],["run","tag:200","run"],["run","outer:keep","run"],["rule:mix","run","check:isolate","run","rule:separate","run"]],
  "guide-lantern-lifecycle":[["run","plan:short","run","plan:dim","run"],["run","scope:full","run"],["run","town:high","run"],["run","scope:all","run","scope:share","run"],["run","record:water","run","record:workers","run","record:returns","run"],["run","notes:trace","run"],["run","spare:missing","run","method:replace","run"]],
  "guide-system-footprint":[["run","plan:listed","run"],["run","plan:batch","run","plan:urgent","run"],["run","plan:new","run","count:three","run"],["run","scope:all","run","case:order","scope:travel","run","scope:all","run"],["run","plan:duty","run"],["run","scope:all","run","visits:ten","run"],["run","scope:both","run","scope:people","run"]],
  "garden-projected-light":[["run","pull:half","run","pull:none","run"],["run","sample:different","run"],["run","second:calm","run","first:bright","second:bright","run"],["run","levels:under","run"],["run","levels:joint","run"],["run","levels:less","run","levels:separate","run"]],
  "tower-campus-lan":[["run","group:red","run"],["run","seen:before","run"],["run","tag:twenty","run","tag:missing","run"],["run","order:second","run"],["run","rules:revised","run"],["merge","run","reset","local","merge","central","run"],["run","fault:switch","run"],["run","sources:together","run"],["run","review:fault","run","review:capacity","run","review:loop","run"]],
  "tower-mobile-handoff":[["run","gap:far","run","gap:near","note:different","run"],["page","run","detect","register","page","run"],["run","destination:south1","run"],["move","page","run","detect","register","page","run"],["run","listen:b","run","route:b","run"],["run","tower:b","run","place:valley","tower:a","run"],["run","map:have","run","map:none","record:have","run","map:have","run"],["run","area:other","run"]],
  "tower-shared-channel":[["run","count:one","run","count:two","run"],["win","loss","run","win","ack","run"],["run","draw:shared","run"],["run","lot:quarter","run","lot:eighth","run"],["run","load:first","run"],["run","rule:shared","run"],["run","clock:shift","run","clock:same","rule:shared","run"]],
  "garden-compress-patterns":[["run","knob:right","run"],["run","scale:yes","run","knob:right","run"],["run","keep:right","run","keep:all","run"],["run","base:remove","run"],["run","direction:diagonal","run","direction:up","run"],["run","keep:two","run","keep:three","run"]],
  "observatory-curve-fit":[["run","shape:without","run"],["run","shape:without","run","shape:large","run"],["run","shape:without","run"],["run","cost:on","run","shape:half","run"],["run","cost:medium","run","cost:high","run"],["run","cost:medium","run"],["prepare","fit","check","run"]],
  "observatory-light-limits":[["run","order:interleave","run"],["run","start:next","run","width:tenth","run"],["run","width:narrow","run","mirror:scaled","run"],["run","days:8","run","ratio:steady","run"],["run","block:3","run","block:6","run"],["run","distance:0.01","run","bench:turn","distance:0","run","distance:0.25","run","distance:0.01","run"]],
  "observatory-orbit-lights":[["run","gear:reverse","run","gear:fast","run"],["run","stop:half","run","stop:full","run"],["run","side:against","run","arrow:down","side:along","run"],["run","method:spread","run"],["run","view:top","run","view:left","run","view:rest","run"]],
  "observatory-beam-gradient":[["run","size:0.125","run","axis:depth","size:0.5","run","size:0.125","run"],["run","direction:diagonal","run","direction:high","run"],["run","size:long","run"],["run","clock:later","run"],["run","direction:depth","run","direction:both","run"]],
  "guide-network-access":[["run","sample:winter","run","sample:ferry","run"],["run","scheme:help","run","scheme:full","run"],["run","scheme:help","run","scheme:full","run"],["run","organizers:bundled","run"],["run","record:shared","run","board:onsite","run"],["run","route:news","run","route:reply","run"],["run","scheme:desk","run","scheme:private","run"]],
  "guide-message-market":[["run","groups:big","run","groups:split","bridge:on","run"],["run","method:move","run","method:connect","run"],["run","policy:minimum","run","aid:2","run"],["run","book:locked","run","book:kept","bridge:closed","run"],["run","hours:2","run","hours:3","run"],["run","method:move","run","method:connect","run"]],
  "guide-attention-consent":[["run","layout:safety","run"],["run","record:needed","run","task:delivery","run","task:ads","run"],["run","layout:separated","run","layout:preset","run"],["run","layout:separated","run"],["run","stop:ads","run","previous:remove","run"],["run","safety","split","run","stop","run"]],
  "workshop-token-rules":[["run","text:two","run"],["run","rule:whole","run","text:short","run"],["run","task:write","run","text:short","run","text:double","run"],["run","text:double","run","text:stray","run","text:front","run"],["run","text:nested","run","rule:inside","run","text:broken","run"]],
  "workshop-parser-directions":[["run","peek:star","run","peek:close","run","peek:end","run"],["step","step","step","step","step","run"],["step","step","step","step","step","step","run"],["run","text:nested","run","text:broken","run"]],
  "workshop-grammar-repair":[["run","scroll:two","run","rule:several","run","scroll:three","run"],["run","rule:new","run","scroll:broken","run"],["run","work:right","run"]],
  "workshop-broken-scrolls":[["run","scroll:missingEnd","run"],["run","policy:panic","run","policy:insert","run"],["run","scroll:missingNumber","run","scroll:unfinished","run"]],
  "forge-memory-latencies":[["run","timer:2","run"],["run","queue:wait","run"],["run","link:2","run"],["run","place:middle","run","place:whole","run","place:store","run"],["run","large:dram","run","care:refresh","run","fast:dram","run"],["run","size:2","run","pattern:stride","run","size:1","run"],["run","shelf:mid","run","shelf:big","run"],["run","further:30","run","near:40","run"]],
  "forge-memory-workloads":[["run","device:dram","run","device:stone","run"],["run","address:54","run","address:55","run"],["run","size:8","run"],["run","shelf:own","run"],["run","shelf:own","run"],["run","banks:4","run","pattern:stride","run","pattern:dependent","run"]],
  "forge-process-communication":[["run","way:signal","run","way:pipe","run"],["writeA","block","closeA","block","nonblock","run","writeB","closeB","block","block","run"],["run","how:copy","run","how:send","run"],["run","timing:finish","run","timing:early","run"],["run","read:ledger","run"],["run","new:red","run"],["run","medium:box","run","medium:archive","run"],["run","how:pipe","run","how:bell","run"]],
  "observatory-probability-ranking":[["run","score:middle","run","score:high","run"],["run","count:once","run","count:repeat","run"],["run","turns:many","run","turns:few","rule:charge","run","turns:many","run"],["run","cut:middle","run","cut:high","run"],["run","set:tied","run"],["divisor:normal","run","divisor:small","run","divisor:large","run"]],
  "workshop-name-boxes":[["run","area:inside","run"],["run","target:add","run","target:limit","run"],["markA","markB","run"]],
  "workshop-binding-paths":[["run","route:caller","run"],["run","turn:2","run"],["run","place:enclosing","run","place:global","run"],["run","place:inside","run","place:outside","run","place:early","run"]],
  "workshop-shared-lanterns":[["run","method:own","run"],["run","desk:other","run"],["run","board:copy","run"],["run","input:prior","run"]],
  "workshop-execution-plans":[["run","method:prepared","run","method:received","run","method:adapt","run"],["run","method:prepared","run","method:received","run","method:adapt","run","times:20","run","method:read","run","method:prepared","run"],["run","method:received","run","job:large","run","method:adapt","run","method:prepared","run"],["decorated","plain","plain","plain","plain","decorated","run"]],
  "workshop-mold-and-mirror":[["run","factor:5","run","beans:4","run"],["run","tool:decorated","run"],["run","cards:fresh","run"],["fill","make","fill","inspect","fill","run"]],
  "observatory-wind-simulation":[["run","start:2","run"],["steps:2","run","steps:4","run","steps:8","run"],["run","steps:2","run","steps:4","run"],["steps:2","run","steps:4","run","steps:8","run"],["run","team:blue","run","samples:16","run"],["samples:16","run","samples:64","run","team:blue","samples:16","run","samples:64","run"]],
  "observatory-lamp-test":[["rule:above","run","rule:both","run","times:20","run"],["run","rule:above","run","rule:exact","run"],["run","seen:9","run"],["run","times:20","run"],["run","rule:bonferroni","run"]],
  "observatory-stream-integrals":[["run","side:right","run","side:left","marks:12","run","side:right","run"],["end:3","run","start:5","run","end:1","run"],["run","end:2","run","end:3","run"],["run","width:0.5","run","width:0.1","run"],["run","start:0.5","run"],["run","method:raw","run","method:multiply","run"],["run","range:middle","run","range:high","run"]],
  "tower-propagation-paths":[["run","legs:4","run","orbit:low","run"],["run","orbit:low","run","wait:110","run"],["run","when:second","run","target:white","run"],["run","path:blocked","run","path:reflected","run"],["run","path:blocked","run","path:reflected","run"],["run","path:blocked","run","path:reflected","run","kind:visible","path:clear","run","path:blocked","run","path:reflected","run"]],
  "tower-tcp-performance":[["run","start:12","run"],["start:12","run","event:received","run","start:8","run"],["run","event:timeout","run"],["run","beat:150","run"],["run","span:1","run","span:2","run","span:3","run"],["quota:8","run","lane:narrow","run","quota:3","run"],["run","quota:8","run"]],
  "guide-study-plan":[["run","order:recordFirst","run"],["run","people:noHelp","run"],["run","direction:one","run"],["run","direction:one","run"],["run","method:separate","run"]],
  "workshop-expressions":[["oil:5","add:3","run","oil:2","run","add:1","run"],["run","card:place","run","card:check","run"],["run","plan:inside","run"],["run","oil:5","run"],["run","value:name","run"],["run","inspected:no","run"],["run","mode:opposite","run"],["oil:3","run","inspected:no","run","oil:2","inspected:yes","run"],["run","save:save","run"]],
  "valley-ledger-normalization":[["run","mode:split","run","change:insert","run","mode:combined","run","change:delete","run","mode:split","run"],["run","rows:single","run"],["run","find:1","run","find:2","run"],["run","lookup:village","run","lookup:name","run"],["run","layout:1","run","layout:2","run"],["run","lookup:villageHerb","run","lookup:villageShelf","run"],["run","layout:2","run","layout:1","run"]],
  "valley-further-normal-forms":[["run","rule:paired","run"],["run","layout:two","run"],["run","plan:abbc","run","plan:acbc","run","plan:all","run"],["run","rule:omission","run"]],
  "workshop-program-tools":[["run","tool:punch","run","tool:check","run","tool:copy","run"],["run","format:branches","run","format:band","run","format:crate","run"],["run","sample:wrong","run","sample:missing","run"],["run","amount:7","run"]],
  "workshop-shared-reductions":[["run","method:name","run","method:need","run","method:eager","use:constant","run","method:need","run"],["right:far","run","right:near","run"],["run","input:four","run"],["run","copies:separate","run"]],
  "workshop-lamp-dispatch":[["run","visitor:fireFire","run"],["run","visitor:fireFire","run"],["run","lamp:fire","run"],["run","case:wide","run","case:only","run","case:pair","run"],["run","task:copyText","run","task:light","run","task:inspect","run","task:measure","run"]],
  "valley-recovery-twice":[["run","clue:copies","run"],["before:undo","run","before:review","next:undo","last:replay","run","next:replay","last:undo","run"],["run","length:2","run","length:3","run","length:4","run"],["run","length:10","run","length:11","run","length:13","run"]],
  "observatory-lens-balance":[["run","mark:center","run","mark:right","run"],["mark:-1","run","mark:0","run","mark:2","run"],["run","step:0.75","run"],["run","way:balance","run","way:reverse","run"],["run","x:3","run","x:4","run","x:6","run"],["run","x:2","run","x:3","run","x:4","run"]],
  "garden-notice-logic":[["run","rule:both","run","day:rain","rule:anyWeather","run","rule:either","run"],["run","day:broken","run","day:leave","run","day:shut","run"],["run","rules:omission","run"],["run","roster:shared","run"],["run","roster:full","run"],["run","roster:east","run"]],
  "observatory-penalty-tuning":[["run","strength:normal","run","method:l2","run"],["run","strength:normal","run","method:l2","run"],["run","records:larger","run","records:linked","run","method:l2","run"],["run","strength:gentle","run","strength:normal","run","strength:strong","run","method:l2","strength:normal","run"]],
  "workshop-type-rules":[["run","case:mixed","run","case:addition","run"],["run","place:right","run","order:lights","run"],["run","box:light","run","plans:two","run"],["run","input:light","run","device:echoNumber","input:number","run","device:echoLight","input:light","run"],["run","bundle:pair","run","bundle:wrong","run"]],
  "workshop-matching-tools":[["run","map:scout","run","map:map","run","map:label","run"],["run","rule:nominal","run","map:scout","run","rule:structural","map:label","run"],["run","lamp:declared","run","lamp:matching","run"],["run","bag:strict","run","bag:wide","run","amount:one","run"],["run","bag:leaky","run","bag:wide","run"]],
  "garden-loan-logic":[["run","rule:some","run"],["run","before:reserve","run","before:prepare","after:reserve","run"],["run","lid:closed","run"],["run","sample:gap","run","sample:stuck","run","sample:unpacked","run"],["run","bag:white","run","bag:green","run"],["run","check:same","run"],["run","evidence:dry","run","evidence:wet","run"]],
  "workshop-stored-steps":[["run","rule:shallow","run","rule:path","run"],["run","rule:path","run"],["run","rule:partial","run","work:repeat","run","rule:direct","run"],["run","rule:new","run"]],
  "archive-early-computers":[["run","record:builders","run","record:clerks","run"],["run","method:wired","run","method:twice","run"],["run","how:east","run","how:work","run"],["run","method:small","run","method:joined","run"],["run","bench:fast","run","bench:other","run"],["run","work:craft","run","work:public","run"]],
  "workshop-lantern-meanings":[["run","layout:ready","run","oil:two","run"],["run","oil:two","run","oil:five","run"],["run","oil:two","run","oil:five","run"],["run","oil:five","run","oil:wrong","run"],["run","order:second","run"]],
  "workshop-nullable-lanterns":[["run","rule:check","run","place:full","run"],["run","promise:yes","run","promise:all","run"],["run","method:bad","run"],["run","case:dry","run","case:filled","run"]],
  "guide-reading-controls":[["run","rule:mark","run","rule:copy","run","rule:town","run"],["run","record:handoff","run","record:disputed","run"],["run","wish:reader","run","wish:library","run"],["run","promise:caretaker","run","promise:open","run"],["run","permit:format","run","permit:other","run"],["run","case:large","run","case:outage","run"]],
  "guide-computing-contributors":[["run","record:change","run","record:teach","run"],["run","mode:new","run"],["run","event:remove","run","event:same","run"],["run","path:full","run","path:short","run"],["run","work:boards","run","work:towers","run"]],
  "guide-market-services":[["run","period:long","run"],["run","use:some","run","use:always","run"],["run","terms:keep","run","terms:free","run"],["run","income:dues","run","income:partners","run"],["run","report:updates","run","report:purchase","run"],["run","work:write","run","work:collaborate","run"]],
  "guide-notice-exposure":[["run","way:meeting","run","way:board","run"],["run","order:replies","run","order:urgent","run"],["run","summary:trace","run","summary:copied","run"],["run","groups:fromPopular","run","groups:mixed","run"],["run","result:found","run","result:understood","run"],["run","case:insults","run","case:wrongPay","run"],["run","order:urgent","run"]],
  "valley-ledger-benefits":[["run","work:crossroads","run","work:permission","run"],["run","unique:on","access:on","atomic:on","concurrent:on","run"],["run","event:interrupted","run","event:done","run"],["run","turn:one","run","turn:two","run"],["run","record:reusable","run","record:winter","run"]],
  "guide-private-reports":[["run","seal:recipient","run"],["run","record:hall","run","record:stored","run"],["run","purpose:group","run","purpose:raw","run"],["run","truth:no","run"],["run","seen:high","run","seen:low","run"],["run","schedule:twice","run"]],
  "workshop-collection-tradeoffs":[["run","shelf:cycle","run"],["run","step:loose","run","sort:path","run"],["run","batch:two","run","batch:four","run"],["run","policy:close","run"]],
  "workshop-machine-runes":[["run","model:shelf","run"],["run","stage:forFive","run","stage:multiply","run","number:larger","run"],["run","step:action","run","step:result","run"],["run","value:larger","run","value:brim","run"]],
  "guide-open-repair":[["run","rule:borrow","run","rule:share","run"],["run","condition:town","run","condition:sale","run"],["run","rule:replace","run","rule:copy","run"],["run","arrival:record","run","arrival:original","run"],["run","process:review","run","process:inspect","run"],["run","kit:parts","run","kit:workbench","run"]],
  "archive-ai-history":[["run","book:picking","run","book:portraits","run","book:language","run"],["run","piece:wide","run","piece:unsure","run"],["run","scope:trail","run"],["run","deck:novel","run","deck:dusk","run"],["run","draft:pretty","run","draft:wrong","run"],["run","plan:help","run","plan:rush","run"]],
  "workshop-compare-game-platforms-by-memory-heat-display-and-network-budgets":[["run","art:small","run","art:medium","buffer:compact","run"],["run","scheme:remote","run","channel:slow","run"]],
  "workshop-document-evidence-custody-from-collection-through-disposal-and-testimony":[["run","discard","run","record","run","transfer","run","keep","run","pending","run","approved","run"],["run","checked","run","reason","run","who","run"]],
  "workshop-detect-gaps-in-a-harbor-chronicle-by-comparing-independent-records":[["run","which:paired","run","which:protected","run"],["run","alarm:stop","run","alarm:clock","run"]],
  "workshop-recover-a-permitted-note-from-a-verified-training-disk-image":[["run","item:west","run","item:other","run"],["run","place:all","run"]],
  "workshop-compare-encryption-time-and-serialized-size-on-the-same-workbench":[["run","size:large","run"],["run","work:deliver","run"]],
  "workshop-evaluate-cryptographic-failure-records-and-hold-unverified-results":[["run","letter:changed","run"],["run","count:three","run"],["run","report:time","run","report:part","run"]],
  "workshop-compare-symmetric-round-structure-and-choose-a-current-standard":[["run","rule:mix","run","rule:key","run"],["run","record:old","run","record:checked","run"]],
  "workshop-encipher-and-read-a-village-puzzle-with-shifts-and-transpositions":[["run","rule:perm","run","word:second","run"],["run","pair:ends","run"],["run","trial:two","run","trial:perm","run"]],
  "workshop-compare-small-primes-and-curve-points-used-in-public-key-systems":[["run","pair:different","run","pair:notPrime","run"],["run","work:twice","run","mark:other","work:check","run","mark:wrong","run"]],
  "workshop-typed-lanterns":[["run","sample:over","run","sample:lit","run","field:temp","sample:heat","run","field:state","sample:lit","run","field:mark","sample:word","run"],["run","record:maybe","run","day:empty","run","record:list","day:full","run"],["run","input:state","run","input:pointer","run"],["run","path:reverse","run","path:wrong","run"]],
  "workshop-check-reservation-states-with-tlc-and-find-valid-assignments-with-z-three":[["run","view:all","run"],["run","limit:both","run"]],
  "workshop-check-preconditions-and-postconditions-for-booking-and-cancellation":[["run","action:cancel","run","state:full","run","action:book","run"],["run","action:cancel","run"]],
  "workshop-migrate-an-api-default-in-small-steps-while-old-and-new-entry-points-coexist":[["run","desk:next","run","request:three","run","desk:old","run"],["run","phase:both","run","phase:finish","run"]],
  "workshop-rename-a-bound-symbol-with-editor-support-and-check-static-diagnostics":[["run","action:bound","run"],["run","card:name","run"]],
  "workshop-find-an-undocumented-ordering-assumption-before-changing-a-list":[["run","order:time","run","reader:number","run","order:number","run"],["run","source:observed","run","source:unseen","run"]],
  "workshop-types-in-use":[["run","item:word","run","item:light","run"],["run","item:word","run","item:light","run"],["run","plan:specialize","run","item:pp","run"],["run","plan:specialize","run","item:pr","run"]],
  "workshop-estimate-remaining-defects-from-density-and-seeded-toy-errors":[["run","method:seeded","run","method:none","run"],["run","report:easy","run","report:untested","run"]],
  "workshop-check-the-limits-of-tests-for-high-consequence-controls-and-floating-point-results":[["run","signal:none","run","signal:unknown","run"],["run","rule:close","run","value:large","run","value:missing","run"]],
  "workshop-verify-what-a-build-attestation-says-before-trusting-a-startup-chain":[["run","part:mismatch","run","part:unknown","run","part:untested","run","part:earlier","run"],["run","check:wrong","run","room:away","run"]],
  "workshop-trace-security-controls-to-requirements-and-check-rejected-and-allowed-actions":[["run","public","run","guard","run","log","run"],["guest","run","old","run","now","run"]],
  "workshop-trace-a-ferry-contact-record-through-access-correction-and-retention":[["run","viewer:traveler","run","request:correct","run","viewer:public","run"],["run","shelf:copy","run","rule:check","run"]],
  "workshop-review-ai-data-rights-and-protect-confirmation-from-false-messages":[["run","source:lower","run","source:art","run"],["run","evidence:time","run","evidence:clerk","run"]],
  "workshop-choose-which-tests-to-run-immediately-without-losing-coverage-evidence":[["run","plan:main","run","mode:parallel","run","plan:everything","run"],["run","evidence:new","run","evidence:full","run"]],
  "workshop-choose-validation-tools-for-branch-evidence-static-checks-and-safe-input-generation":[["run","tool:inspect","run","tool:generate","run"],["run","range:bounds","run"]],
  "workshop-automatically-repeat-a-test-first-cycle-when-a-manifest-changes":[["run","version:fixed","run","version:tidy","run"],["run","set:extra","run"]],
  "workshop-select-different-tests-for-contracts-speed-and-authorized-access":[["run","record:speed","run","record:permit","run"],["run","record:steady","run"]],
  "workshop-verify-a-gate-notice-against-its-specification-and-validate-the-need":[["run","test:walk","run","sign:route","run"],["run","light:dark","run"]],
  "workshop-measure-elapsed-time-with-a-monotonic-clock-and-repeat-small-operations":[["run","adjust:moved","run","clock:duration","run"],["run","method:batch","run","phase:separate","run"]],
  "workshop-calculate-fixed-work-and-scaled-work-speedups-and-efficiencies":[["run","hands:four","run","hands:eight","run","hands:four","scope:scale","run"],["run","mode:per","run"]],
  "workshop-trace-and-implement-a-change-with-existing-exports-and-saved-records":[["run","place:one","run","place:shared","run"],["run","style:safe","run","record:new","run"]],
  "workshop-use-bounded-storage-and-checked-arithmetic-in-a-collection":[["run","count:four","run","count:five","run"],["run","delta:four","run","delta:five","run"]],
  "workshop-keep-a-model-floodgate-in-a-safe-state-when-sensors-disagree":[["run","signal:agree","run","order:missing","area:clear","run","order:current","run"],["run","guard:local","run","failure:signal","run"]],
  "workshop-choose-a-private-ferry-counter-that-meets-the-wait-time-limit":[["run","plan:minimal","run","plan:source","run"],["run","flow:split","run"]],
  "workshop-compare-the-benefits-and-responsibility-of-outsourcing-a-harbor-archive":[["run","role:port","run","role:both","run"],["run","copies:second","run","event:end","run"]],
  "workshop-assign-a-harbor-requirement-to-the-right-level-of-security-policy":[["run","scope:carry","run","scope:ledger","run"],["run","permit:indefinite","day:after","run","permit:deadline","day:festival","run","day:after","run"]],
  "workshop-catch-a-reservation-error-and-release-the-desk-in-every-case":[["run","state:full","run","state:stop","run"],["run","state:stop","run","plan:always","run"]],
  "workshop-restore-service-with-least-access-and-a-recovery-flow-people-can-use":[["run","record:others","run","role:worker","record:own","run","record:rules","run","role:unconfirmed","record:own","run"],["run","help:alternate","run","situation:confirmed","run"]],
  "workshop-choose-class-entity-and-sequence-diagrams-for-a-ferry-reservation":[["run","figure:records","run","figure:flow","run"],["run","booking:none","run","booking:single","run"]],
  "guide-cross-border-rights":[["run","action:send","run","permit:copy","run"],["run","shelf:trade","run","shelf:distance","run","shelf:desk","run"],["run","record:reply","run","record:leave","run"],["run","copy:quiet","run","copy:fake","run"],["run","report:hill","run","report:river","run"],["run","policy:linked","run","policy:wait","run"]],
  "guide-invention-policy":[["run","policy:funded","run","policy:shared","run"],["run","sheet:art","run","sheet:gear","run"],["run","town:hill","run"],["run","design:draft","run","design:drawn","run"],["run","filing:ordinary","run","filing:mechanism","run"],["run","scope:paid","run","scope:open","run"]],
  "workshop-reconstruct-a-harbor-timeline-from-records-in-several-time-zones":[["run","record:id","run","source:notice","run","source:traveler","run"],["run","mode:same","run","drift:unknown","run"]],
  "archive-history-perspectives":[["run","place:trail","run","place:coin","run"],["run","piece:instructions","run","piece:documents","run"],["run","evidence:distribution","run"],["run","record:cause","run","record:follow","run"],["run","record:cost","run"],["run","tool:new","run","case:puzzle","run","tool:before","run"],["run","task:group","run","place:remote","run"]],
  "archive-mobile-cloud":[["run","tool:touch","run","place:hill","run"],["run","desk:none","run","way:stop","desk:coin","run"],["day:exhibit","run","lease:pool","run","day:common","run"],["run","type:place","run","type:parts","run"],["run","device:keep","run","path:on","run"],["run","publish:friends","run","place:hide","run"]],
  "archive-personal-computers":[["run","parts:desk","run","parts:complete","run"],["run","where:desk","run","backup:copy","run"],["run","visitor:guest","run","edition:shared","run"],["run","rule:objects","run","choice:ledger","run"],["run","device:new","run","device:old","work:paper","run","device:new","run"],["run","reader:string","run","record:full","reader:number","run"]],
  "workshop-verify-that-optimized-code-keeps-the-checked-shelf-contract":[["run","set:positions","run","set:counts","run"],["run","record:tested","run"]],
  "workshop-update-a-verified-ferry-component-and-check-all-installed-versions":[["run","record:inner","run","record:source","run"],["run","step:trial","check:live","run","step:all","run"]],
  "guide-access-law":[["run","reason:private","run","ledger:outside","reason:work","run"],["run","plan:review","run"],["run","rule:intent","run","report:intent","run"],["run","scope:private","run","scope:trial","signal:courts","run"],["run","rule:scope","run","person:other","run"],["run","record:separate","run"]],
  "guide-training-sources":[["run","image:lesson","run","image:diary","run","image:release","run"],["run","image:lesson","run","task:share","run","image:release","run"],["run","step:practice","run","step:publish","run"],["run","plan:examine","run","plan:replace","run"],["run","town:tools","run","record:tools","run"],["run","explain:with","run"]],
  "guide-reading-permissions":[["run","book:original","run","book:passage","run","book:readers","run"],["run","guest:travel","run","plan:large","run"],["reading:general","run","reading:case","run"],["run","method:copy","run"],["run","method:copy","run"],["run","record:tools","run"],["run","record:bound","run"]],
  "valley-record-protection":[["run","phase:road","run","guard:road","run","phase:desk","guard:desk","run"],["person:guest","run","plan:only","run","person:staff","run"],["run","rule:entrust","run","evidence:entrust","run"],["run","plan:empty","run","plan:clean","run"]],
  "guide-safety-dissent":[["entry:motive","run","entry:lamp","run"],["run","case:afraid","desk:afraid","run","case:unseen","desk:unseen","run"],["run","plan:board","run"],["run","plan:scope","run"],["run","plan:none","run","plan:limits","run"],["run","problem:report","run","path:inspect","run"]],
  "guide-public-notices":[["run","plan:open","run","speaker:keep","run"],["run","plan:none","run","plan:narrow","run"],["run","read:more","run","place:door","run"],["reply","run","inspect","reply","run","appeal","run"],["report:clear","run","notice:host","report:vague","run","report:clear","run"],["run","plan:learn","run"],["run","record:voices","run"]],
  "guide-privacy-context":[["run","person:choose","help:choose","run","person:purpose","help:purpose","run"],["policy:need","run","role:care","run","role:board","policy:all","run","policy:need","run"],["run","plan:ask","run","place:hill","run"],["run","scene:record","run","book:record","run"],["run","record:count","run","queue:full","run"],["visitor:help","run","choice:desk","run","visitor:join","run"]],
  "workshop-compose-two-reservation-operations-with-a-clear-failure-outcome":[["run","room:full","run","plan:back","run","plan:wait","run"],["run","plan:match","run"]],
  "workshop-decompose-a-ferry-request-from-the-top-into-tested-layers":[["run","route:through","run","space:open","run"],["run","task:count","plan:record","run","task:notice","plan:events","run"]],
  "archive-network-history":[["run","load:both","run","route:shared","run"],["run","plan:route","run","plan:all","run"],["run","reader:new","script:local","run","script:shared","run"],["run","path:stop","run","record:none","run"],["booth:find","run","details:budget","run","booth:store","run"],["run","tool:reader","run","path:isolated","run"]],
  "workshop-measure-and-plot-a-scan-and-an-index-on-the-same-lookup-work":[["run","method:index","run","batch:large","run","method:scan","run"],["run","setup:with","run","runs:eight","run"]],
  "workshop-run-a-test-matrix-and-distinguish-branch-and-browser-coverage":[["run","sample:typical","run","sample:limits","run"],["run","task:resume","run","bench:wide","run","bench:other","run"]],
  "workshop-trace-a-new-boat-reservation-cap-through-tests-and-saved-records":[["run","rule:ledger","run","ticket:one","run","ticket:old","run"],["run","plan:both","run"]],
  "workshop-distinguish-a-ferry-reservation-feature-from-its-quality-targets":[["run","condition:busy","run","method:keys","run"],["run","part:wait","run","part:input","run"]],
  "guide-research-privacy":[["run","visit:care","rule:care","run","visit:work","rule:work","run"],["actor:check","run","purpose:shop","actor:pass","run","actor:check","run"],["run","wish:fix","run","wish:erase","run","hold:yes","run"],["run","record:keeper","run","record:own","run"],["run","use:care","run","use:festival","run"],["run","invite:choose","run","risk:brief","run","load:shared","run"],["run","plan:explain","run"]],
  "guide-cross-border-safeguards":[["run","work:offer","run","work:visit","run","work:heritage","run"],["run","place:target","run","fee:pay","run"],["run","owner:other","run"],["request:send","run","sender:office","request:hold","run","request:send","run"],["run","plan:separate","run"]],
  "valley-collection-effects":[["run","scope:both","run","record:total","run"],["run","method:open","run","record:topic","run"],["share:check","run","task:ads","share:give","run","share:check","run"],["run","record:friends","run","record:use","run","record:result","run"]],
  "workshop-choose-an-incident-notification-policy-with-separate-authority-and-user-notices":[["run","plan:send","run","moment:day","run","moment:late","plan:full","run"],["run","letter:list","run","letter:clear","run"]],
  "workshop-compare-what-the-public-can-observe-when-private-status-changes":[["run","request:yes","run","request:no","policy:same","run","request:yes","run"],["run","policy:shift","run"]],
  "workshop-validate-a-reservation-number-before-saving-and-normalize-only-the-right-field":[["run","request:eight","run","request:zero","run","request:nine","run","request:decimal","run","request:text","run"],["run","rule:trim","run","field:name","rule:keep","run","field:sealed","rule:trim","run","rule:keep","run"]],
  "workshop-retrieve-dock-names-as-parameters-and-keep-the-query-structure-fixed":[["run","method:separate","run","name:north","run"],["run","sort:name","run","name:stone","run"]],
  "workshop-turn-a-ferry-pass-user-story-into-a-verifiable-functional-requirement":[["seats:zero","run","rule:limit","run","seats:one","run","seats:two","run"],["run","plan:full","run","plan:both","run"]],
  "workshop-compare-a-static-syntax-check-with-a-failed-runtime-test":[["run","check:practice","run","wanted:seven","run"],["run","plan:regular","run","plan:both","run"]],
  "workshop-prepare-a-recovery-plan-for-on-site-remote-hybrid-and-virtual-teams":[["run","people:separate","run","people:mixed","run","people:virtual","run","record:text","run"],["run","plan:helper","run"]],
  "workshop-remove-barriers-so-more-guild-members-can-review-a-change":[["run","time:note","run","copy:named","run"],["run","plan:examples","run"]],
  "workshop-review-a-reservation-change-with-an-inventory-boundary-test":[["run","count:three","run","count:five","run"],["run","count:three","run","count:five","run"]],
  "workshop-choose-private-computation-tools-and-reconstruct-a-toy-secret-from-two-shares":[["run","share:result","run","job:sum","run","share:known","run"],["run","read:pair","run","read:other","run"],["run","tool:single","run","tool:pair","run"]],
  "workshop-keep-a-public-lantern-working-locally-with-limited-sensor-data":[["run","when:no","run","work:local","run","keep:detail","run"],["run","plan:swap","run","plan:audit","run"]],
  "workshop-report-a-harbor-archive-weakness-within-the-agreed-scope":[["run","desk:actual","run","action:pause","run"],["run","permission:current","report:all","run","report:handler","run"]],
  "workshop-compare-two-recent-documented-cases-of-exclusion-in-design":[["run","account:market","run","scope:broad","run"],["run","account:market","run","change:check","run","account:clinic","change:color","run"]],
  "workshop-co-design-an-accessible-detour-with-people-using-different-tools":[["run","plan:reading","run","person:paper","run","plan:shared","run","person:hand","plan:drawing","run","plan:shared","run"],["run","work:sketch","run","work:again","run"]],
  "workshop-clarify-a-spoken-route-request-and-allow-a-text-fallback":[["run","next:ask","run","hear:noise","run","next:written","run","hear:quiet","run"],["run","next:stop","run","next:written","run"]],
  "workshop-recover-from-a-wrong-route-notice-with-an-explicit-undo":[["east","run","publish","seen","run","undo","run","west","deliver","run"],["run","event:lost","run","next:read","run","event:conflict","run"]],
  "workshop-check-a-version-range-and-a-lockfile-before-updating-a-component":[["run","record:kept","run","record:any","run"],["run","cloth:updated","run","memo:fixed","run"]],
  "workshop-send-gate-closure-events-to-independent-subscribers":[["run","where:south","run","to:report","run","to:notice","run"],["run","leave:copy","run"]],
  "workshop-keep-two-tile-pattern-drafts-and-undo-a-change-while-exploring":[["tile:0","save:a","run","tile:4","save:b","run","tile:8","undo","run"],["load:a","run","load:b","run","tile:1","undo","run"]],
  "workshop-adapt-the-same-map-notice-to-wide-and-narrow-layouts":[["run","size:wide","run"],["run","copy:diagram","run","picture:available","run","copy:plan","run"]],
  "workshop-render-a-mono-signal-on-two-channels-and-compare-spatial-cues":[["run","place:middle","run","place:right","run"],["run","sound:path","run","signals:card","run"]],
  "valley-index-tuning":[["run","pages:named","run","pages:namesOnly","run"],["run","seal:part","run","seal:none","run"],["run","books:one","run","books:both","run"],["run","books:one","run","books:both","run"],["run","books:one","run","books:both","run"],["run","mode:copied","run","rate:often","run","mode:separate","run"],["run","write:one","run","write:all","run"]],
  "valley-procedure-calls":[["run","request:look","run","request:write","run"],["run","amount:large","run"],["run","amount:large","run"],["run","mode:finish","run"]],
  "valley-ledger-workloads":[["run","purpose:summary","run"],["update","run","insert","run","remove","run"],["run","read:now","run","read:refreshed","run"],["run","task:edit","run","task:flat","run"],["run","plan:cached","run","day:desk","run","plan:none","run"]],
  "valley-transaction-rules":[["run","rules:safe","run","case:consistency","rules:bare","run","rules:safe","run","case:isolation","rules:bare","run","rules:safe","run","case:durability","rules:bare","run","rules:safe","run"],["run","rule:each","run"],["run","rule:copy","run"],["run","rule:copy","run","rule:order","run"],["run","rule:order","run"]],
  "guide-credentials-codes":[["run","record:guild","run","record:permit","run","record:degree","run","record:program","run"],["run","worker:repair","run","work:notices","run","worker:course","run"],["run","task:detour","run","evidence:repair","run"],["run","book:makers","run","book:learned","run"],["run","evidence:logs","run","evidence:both","run"],["run","checks:travelers","run","checks:full","run"]],
  "guide-accessible-services":[["run","visitor:keys","run","visitor:audio","run","visitor:newWords","run"],["run","ink:dark","run","ink:old","letters:large","run","ink:soft","run"],["run","visitor:keys","run","change:keys","run","change:audio","visitor:audio","run","change:newWords","visitor:newWords","run"],["run","book:ordinance","run","town:west","run"],["run","invitation:letter","run","invitation:follow","run"],["visit:cannot","run","desk:help","run","desk:route","run","visit:read","run"]],
  "guide-license-choices":[["run","purpose:patent","run","guild:bridge","run","guild:river","purpose:reuse","run","guild:hill","run"],["run","bundle:repair","run","bundle:all","run","part:other","run"],["run","copy:scope","run","copy:together","run"],["run","version:current","run","deliver:here","version:prior","run"],["run","edition:three","run","notice:later","run"],["run","credit:shown","run","picture:free","run","market:gift","run"],["run","inventory:parts","run","inventory:complete","scroll:source","run"]],
  "workshop-monitor-failure-windows-and-alert-only-when-the-sample-and-duration-match":[["min:100","run","period:2","run","min:40","run"],["run","read:later","run"]],
  "workshop-calculate-observed-failure-frequency-and-availability-from-a-service-log":[["run","period:market","run"],["run","part:wick","run"]],
  "workshop-set-reliability-requirements-for-a-souvenir-display-and-route-information":[["run","purpose:route","demand:crowd","run","fallback:guess","run","fallback:sign","run"],["run","record:all","run","crowd:quiet","run"]],
  "workshop-reduce-defects-through-requirements-review-tests-and-operational-feedback":[["run","places:full","run","door:south","run","rule:shared","run"],["run","record:old","run","repair:data","run"]],
  "workshop-distinguish-a-service-failure-budget-from-preventing-critical-errors":[["run","answer:open","run","load:small","answer:unknown","run"],["run","copy:old","posting:guess","run","posting:safe","run"]],
  "workshop-inspect-generated-documentation-and-apply-a-small-project-style-guide":[["run","style:shared","run","request:four","run"],["run","rule:limited","need:four","run","posted:fresh","run","rule:seats","run"]],
  "workshop-repeat-a-bounded-random-test-with-the-same-seed-and-input-range":[["run","mark:two","run","mark:one","range:wide","run"],["run","cases:edges","run","cases:replay","run","desk:repaired","run"]],
  "workshop-typing-time":[["run","bench:late","run","route:right","run","bench:early","run"],["run","values:numeric","run","values:text","run"],["run","card:number","run","rack:marked","card:text","run","rack:mixed","run"],["run","bench:late","run","route:right","run"],["run","check:run","run","orders:eight","run"]],
  "workshop-cross-targets":[["run","request:port","run","designed:port","run"],["run","needs:change","run","output:scroll","run"],["run","copy:terms","run","job:pump","run","copy:single","run"],["run","input:large","run","form:bounded","run"]],
  "workshop-exchanged-tiles":[["run","meta:single","run","meta:all","run"],["run","size:two","run","order:column","run"],["run","higher:last","run"],["run","place:remote","run","send:copy","run"]],
  "workshop-gathered-lanterns":[["run","order:first","run","order:skip","run"],["run","scope:full","run","order:first","run"],["run","method:next","run","need:all","run"],["run","memo:totals","run","memo:both","run"]],
  "workshop-keep-a-pending-notice-distinct-from-a-synced-route-update":[["run","time:local","run","time:remote","run","desk:west","run"],["run","steps:read","run","steps:confirm","run"]],
  "workshop-let-travelers-co-design-a-notice-and-share-decisions":[["run","stage:listen","run","stage:first","run","record:keep","run"],["run","who:keeper","run","who:neighbor","run"]],
  "workshop-widen-and-narrow-the-design-questions-in-a-double-diamond":[["run","stage:choose","focus:floor","run","focus:time","run"],["run","layout:turn","run","layout:both","run"]],
  "workshop-make-a-notice-usable-with-one-action-and-clear-feedback":[["run","control:button","run","person:keys","run","control:key","run"],["run","out:text","run","next:back","run"]],
  "workshop-compare-a-route-guide-on-a-small-device-and-a-shared-terminal":[["run","seen:back","run","connection:now","run"],["run","layout:text","run","tool:large","run"]],
  "workshop-balance-cost-privacy-and-usability-when-publishing-a-gate-notice":[["run","budget:seven","run","plan:paper","run","plan:clerk","run"],["run","plan:clerk","run","plan:paper","shift:often","run"]],
  "workshop-choose-an-architecture-for-two-views-of-a-lantern-register":[["run","edits:3","run","design:split","run","edits:0","run"],["run","choice:record","run","choice:appearance","run"]],
  "workshop-keep-research-records-and-share-only-an-appropriate-summary":[["run","recipient:hall","run","document:links","run","document:group","run"],["run","scope:broad","run","scope:small","run"]],
  "workshop-try-two-paper-notices-before-building-a-routing-tool":[["run","direction:east","run","board:direct","direction:west","run","direction:east","run"],["run","direction:east","run","day:east","run","direction:west","run"]],
  "workshop-choose-what-to-build-and-discard-after-a-notice-prototype":[["run","check:offline","run","model:views","check:page","run","model:working","check:offline","run"],["run","record:diary","run","record:whole","run"]],
  "workshop-repeat-a-route-sign-design-after-observing-its-use":[["run","board:direct","run"],["run","light:dark","run","type:bold","run"]],
  "workshop-compare-repairable-game-devices-and-check-worker-protection-before-purchase":[["run","model:open","run","model:heavy","run","return:reuse","run"],["run","record:talk","run","record:checks","run"]],
  "workshop-offer-an-accessible-paid-game-placement-and-review-how-applicants-progress":[["run","reach:all","run","method:both","run","allow:paid","run"],["run","time:working","run","time:after","run"]],
  "workshop-design-a-voluntary-rehabilitation-robot-session-with-a-reachable-stop-control":[["run","information:choices","run","person:other","run","person:ask","run"],["run","reach:near","run","reach:signal","run"]],
  "workshop-assign-professional-duties-to-prompt-authors-and-developers-of-a-notice-helper":[["run","role:makers","run","role:release","run","issue:public","run"],["run","review:both","run","review:hold","run"]],
  "workshop-show-the-public-what-a-notice-assistant-can-do-and-where-to-challenge-it":[["run","post:example","run","post:route","run"],["run","reader:voice","run","correction:version","run","correction:readable","run"]],
  "workshop-review-hand-and-shoulder-strain-in-a-local-lantern-tournament":[["run","change:near","run","report:twist","run","change:height","run"],["run","options:round","run","wish:stop","run","options:now","run"]],
  "workshop-review-fire-and-electrical-risks-before-a-local-network-game-event":[["run","choice:wait","run","case:lights","run","case:ready","choice:open","run"],["run","authority:named","run","report:device","run","report:shop","run"]],
  "workshop-compare-healthy-play-options-without-diagnosing-a-player-from-time-alone":[["run","mode:save","run","notice:control","run"],["run","report:stop","run","report:friends","run"]],
  "workshop-evaluate-mobile-appointment-reminders-with-a-human-help-route":[["run","note:short","run","place:inner","run","place:hall","run"],["run","task:move","run","route:human","run","task:care","run","route:scroll","run"]],
  "workshop-respond-privately-to-a-harassment-report-and-improve-community-practices":[["run","display:hide","run","report:private","run"],["run","desk:support","run","wish:appeal","run","wish:tally","run"]],
  "workshop-check-the-rights-and-provenance-of-original-game-stage-assets":[["run","use:give","run","work:song","run","work:draft","run"],["run","records:history","run","action:hold","run"]],
  "workshop-compare-permission-and-distribution-obligations-for-game-art-and-libraries":[["run","sale:sell","run","rights:nonpay","run","rights:unknown","run"],["run","tool:source","run","bag:whole","run"]],
  "workshop-whose-work-may-we-share":[["run","item:mechanism","run","item:crest","run","item:private","run"],["run","plan:own","run","plan:mechanism","run"],["run","purpose:sell","run","place:other","purpose:show","run"],["run","record:owner","run","record:full","run"]],
  "workshop-share-with-the-right-terms":[["run","plan:granted","run","plan:sheet","run","plan:whole","run"],["run","scope:give","run","plan:whole","run"],["run","papers:copy","run","papers:both","run"],["run","check:current","run"]],
  "workshop-read-the-incident-before-naming-it":[["run","case:task","run","case:crowd","run","case:bargain","run"],["run","fact:closed","run","fact:harm","run"],["run","share:keeper","run","role:helper","run"],["run","path:open","run","path:skip","run"]],
  "workshop-three-ways-a-service-can-fail":[["run","case:changed","run","case:delay","run"],["run","sequence:mix","run","sequence:full","run"],["run","reports:two","run","reports:three","run"],["run","record:spread","run","record:masked","run"]],
  "workshop-seal-the-message-and-check-its-source":[["run","want:public","run","want:name","run"],["run","trial:copy","run","trial:address","run","trial:key","run"],["run","trial:changed","run","trial:other","run"],["run","stamp:fresh","run","purpose:sender","run","purpose:door","run"]],
  "workshop-different-locks-for-different-doors":[["run","ask:ledger","run","who:clerk","ask:change","run","ask:write","run","who:keeper","run"],["run","case:boot","run","case:disk","run","case:boot","defense:all","run","case:disk","run"],["run","entries:action","run","entries:decision","run"],["run","rule:pause","run"]],
  "workshop-which-guard-notices-what":[["run","letter:late","run","letter:new","run","policy:open","run","letter:asked","policy:closed","run"],["run","level:4","run","level:6","run"],["run","cards:new","run","cards:review","run"],["run","desk:watch","run","desk:check","run"]],
  "workshop-grow-branches-and-step-a-cell-garden-using-local-rules":[["run","times:2","run","shape:two","run"],["run","growth:enough","run","growth:whole","run"],["run","turns:2","run","seed:block","run","seed:glider","run"]],
  "workshop-write-display-requirements-for-a-healers-synthetic-training-room":[["run","show:room","run","show:bridge","run"],["run","pose:offset","run","setting:safe","run","pose:lost","run","pose:true","setting:off","run"],["run","scene:covered","run","setting:paper","run"]],
  "workshop-calculate-a-moving-particle-with-three-update-orders":[["run","mode:fresh","run","mode:mid","run"],["run","span:quarter","run","mode:fresh","run","mode:mid","run"],["run","n:two","run","mode:middle","run","mode:half","run"]],
  "workshop-follow-a-smoke-grid-backward-and-compare-a-falling-water-drop":[["run","wind:small","run","wind:wide","run","cell:three","wind:small","run"],["run","take:flip","run","change:pull","run","take:pic","run"],["run","effect:mist","run","effect:water","run"]],
  "workshop-move-smoke-through-a-grid-and-correct-the-flow-in-each-cell":[["run","source:east","run"],["run","wind:right","run","source:east","run","wind:left","run"],["run","wind:again","run","wind:right","run","turns:3","run"]],
  "workshop-read-the-bud-spirits-poses-and-stage-a-clear-jump":[["run","frame:5","run","frame:9","run","frame:19","run"],["run","slice:mid","run","slice:last","run"],["run","frame:21","run","frame:25","run"],["run","background:busy","run","background:clear","plan:landing","run"]],
  "workshop-choose-how-to-make-a-stage-picture-a-moving-sign-and-a-puppet-film":[["run","side:side","run","type:shape","run"],["run","beat:second","run","beat:third","run","board:stay","run"],["run","hold:twice","run","hold:three","run"]],
  "workshop-build-bind-and-export-a-small-leaf-spirit-rig":[["run","body:move","run","chain:body","run"],["run","weight:leaf","run","weight:mostly","run","weight:half","run"],["run","copy:bones","run","copy:all","run"]],
  "workshop-choose-a-still-lantern-display-that-can-be-read-in-light-and-dark":[["run","room:bright","run","ink:bold","run","room:dark","run"],["run","back:light","run","ink:bold","run","back:shade","run"],["run","look:later","run","notice:moving","run"]],
  "workshop-place-in-between-frames-along-a-smooth-motion-curve":[["run","mode:smooth","run","time:middle","run","mode:linear","run"],["run","mode:smooth","run","when:last","run","mode:linear","run"],["run","arrow:quarter","run","sign:same","arrow:half","run"]],
  "workshop-position-a-lantern-arm-by-solving-its-two-hinge-angles":[["run","bend:90","run","base:90","bend:-90","run"],["run","shelf:edge","run","shelf:far","run"],["run","pose:higher","run"]],
  "workshop-compare-popularity-and-personalized-recommendations-on-later-movie-ratings":[["run","order:personal","run","watch:boat","run","watch:none","run"],["run","role:after","run"],["run","limit:ten","run","order:personal","run","limit:twenty","run","order:popular","run"]],
  "workshop-read-real-recommender-data-with-privacy-and-coverage-in-mind":[["run","use:report","run","use:represent","run"],["run","visitor:new","run","visitor:identity","run"],["run","scope:small","run","scope:wide","run"]],
  "workshop-explain-fairness-and-privacy-from-sampling-through-reporting":[["run","select:sharp","run","place:hill","run","select:all","run"],["run","span:hill","run","time:night","run"],["run","view:totals","run","view:one","run"]],
  "workshop-check-data-and-model-license-conditions-before-using-or-sharing-them":[["run","item:same","run","item:private","run"],["run","offer:sell","run","item:same","run","offer:show","run","item:private","run"],["run","share:source","run","share:tool","run"]],
  "workshop-choose-evaluation-for-support-allocation-and-cost-forecasting":[["run","job:light","run","kind:strength","run"],["run","clue:cold","run"],["run","previous:week","run","scope:peak","run"]],
  "workshop-compare-educational-knowledge-tracing-with-real-visual-classification":[["run","outcome:wrong","run","seen:ready","run","outcome:right","run"],["run","which:learned","run","number:five","run"],["run","use:image","run"]],
  "workshop-learn-from-language-tags-and-marked-rover-terrain-with-care":[["run","pick:second","run","note:verb","pick:final","run"],["run","place:rock","run","shade:dark","run"],["run","scope:later","run","scope:field","run"]],
  "workshop-adapt-a-shared-foundation-model-without-assuming-its-training-fits-everyone":[["run","guide:task","run","job:sort","run","guide:none","run"],["run","job:sort","run","guide:more","run","job:note","run"],["run","plan:same","run","plan:check","run"]],
  "workshop-evaluate-a-real-facial-classification-audit-and-question-the-need-to-use-it":[["run","span:hill","run","kind:walk","run","span:river","run"],["run","visitor:returning","run","visitor:new","notice:ask","run","visitor:returning","run"],["run","check:reason","run","check:arrival","run"]],
  "workshop-audit-data-access-and-make-human-supervision-able-to-intervene":[["run","actor:public","run","ledger:routes","run"],["run","response:modify","run","timing:before","response:see","run","response:modify","run"],["run","record:decision","run","record:source","run"]],
  "workshop-compare-inference-energy-emissions-and-the-rest-of-the-lifecycle":[["run","task:image","run","count:large","run","location:far","run"],["run","request:large","run"],["run","scope:train","run","scope:full","run"]],
  "workshop-condition-image-generation-on-the-words-that-matter-at-a-location":[["run","size:color","run","size:paint","run","words:blue","run"],["run","place:bottom","run","place:top","words:blue","run","place:even","run"],["run","words:blue","run","want:lower","run"]],
  "workshop-follow-local-and-global-attention-while-generating-a-long-notice":[["run","position:late","run","scope:global","run","scroll:south","run"],["run","access:future","run","time:later","access:prior","run"],["run","scope:global","run","position:late","run","scope:local","run"]],
  "workshop-keep-power-outages-missing-and-build-an-hourly-record":[["run","sample:one","run","missing:zero","run","sample:many","run","missing:keep","run"],["run","window:july","run","window:august","run"],["run","question:elsewhere","run","question:missing","run"]],
  "workshop-test-power-predictions-by-time-and-check-the-cost-of-missed-peaks":[["run","method:week","run","period:test","run","method:day","run"],["run","scope:peak","run","method:week","run","scope:all","run"],["run","reserve:one","run","reserve:two","run","method:week","reserve:one","run"]],
  "workshop-verify-language-drafts-and-explain-where-image-and-text-generation-fail":[["run","check:ledger","run","note:cart","run"],["run","card:draft","run","card:proof","run"],["run","purpose:trip","run","send:proof","run"]],
  "workshop-use-only-the-records-needed-and-protect-the-training-data":[["run","fields:path","run","fields:houses","run"],["run","review:verify","run","copy:new","run"],["run","source:derived","run","source:both","policy:replace","run"]],
  "workshop-leave-a-human-able-to-stop-an-ai-decision-and-count-its-energy":[["run","handoff:worker","run","handoff:home","run"],["run","policy:edit","run","problem:unknown","run","policy:stop","run"],["run","crew:short","run","crew:other","run"]],
  "workshop-define-what-the-next-hours-power-forecast-must-answer":[["run","field:town","run","field:peak","run"],["run","record:week","run","record:later","run"],["run","focus:busy","run","method:week","run","focus:all","run"]],
  "workshop-check-the-prediction-target-and-measure-whose-need-was-missed":[["run","target:need","run"],["run","village:hill","run","village:both","run"],["run","village:hill","run","village:river","target:need","run","village:hill","run"]],
  "workshop-look-at-who-was-offered-help-and-design-a-way-to-appeal":[["run","target:need","run"],["run","notice:grounds","run","review:check","run"],["run","desk:both","run"]],
  "workshop-trace-a-candidate-score-and-know-what-its-explanation-proves":[["run","record:fix","run","record:rule","run"],["run","evidence:visit","run","evidence:outcomes","run"],["run","samples:inspect","run","samples:cold","run"]],
  "workshop-use-an-image-generator-for-a-draft-and-check-relationships":[["run","draft:wide","run","request:gate","run"],["run","use:repair","run","draft:checked","run","request:gate","run"],["run","plan:individual","run"]],
  "workshop-combine-separate-sense-reports-and-keep-conflicting-evidence":[["run","sample:other","run","retain:total","run"],["run","report:both","run","parcel:hard","run","parcel:brick","report:touch","run"],["run","report:both","run"]],
  "workshop-compare-statistical-digit-classifiers-on-the-same-held-out-tags":[["run","method:neighbor","run","method:centroid","run","label:8","method:rule","run"],["run","label:5","run","label:8","run"],["run","style:blocks","run","method:centroid","run","style:detail","run"]],
  "workshop-train-and-check-a-convolutional-network-on-written-digits":[["run","stage:filtered","run","band:1","run","stage:pooled","run"],["run","round:3","run","label:5","run","label:8","run"],["run","use:after","run","use:nearest","run"]],
  "workshop-define-an-ai-assistance-task-around-need-and-check-its-performance":[["run","task:need","run"],["run","paper:later","run","paper:before","case:b","run","paper:later","case:d","run"],["run","time:later","run","limit:3","run","rule:money","run"]],
  "workshop-join-segments-into-a-shape-and-tell-a-ring-from-a-tile":[["bottom","top","run","right","top","left","run"],["run","shape:ring","run"],["run","view:coarse","run","view:hidden","run"]],
  "workshop-compare-generated-repairs-with-the-details-that-survived":[["run","restore:average","run","amount:much","run","restore:noise","run"],["run","candidate:b","run","candidate:contrast","run"],["run","step:2","run","step:6","run"]],
  "workshop-hear-an-event-read-spoken-words-and-recognize-a-voice-separately":[["run","ask:words","run","ask:speaker","run","example:yuri","run","ask:words","run","ask:event","run","example:bell","run","ask:words","run","ask:speaker","run"],["run","example:bell","run","example:mina","ask:words","run","ask:tone","run","example:yuri","run"],["run","example:covered","run"]],
  "workshop-draw-a-touch-map-and-turn-where-a-light-shines-into-tones":[["finger:3","run","stand:empty","run","stand:present","finger:1","run"],["run","mode:number","run","press:left","run","mode:full","run"],["run","lamp:right","run","mode:count","run","lamp:left","run"]],
  "workshop-read-robot-employment-research-and-choose-rights-for-workers":[["run","what:pay","run","scope:all","run","what:jobs","run"],["run","plan:taught","run","plan:pilot","run"],["run","read:map","run","read:portrait","run","read:map","request:score","run"]],
  "workshop-keep-human-oversight-and-read-where-responsibility-lies":[["run","paper:keeper","run","paper:guild","run"],["conflict","resume","run","halt","run","inspect","resume","run"],["run","rule:review","run","rule:never","run"]],
  "workshop-read-real-ink-samples-and-find-edges-with-neighbor-differences":[["run","exposure:dim","run","width:coarse","run","exposure:bright","run"],["run","min:8","run","min:13","run"],["run","job:flaw","run","mode:place","run","job:count","run"]],
  "workshop-split-pictures-by-brightness-boundaries-and-connected-regions":[["limit:5","run","scene:shadow","run","limit:3","run"],["run","scene:shadow","run","scene:texture","run"],["run","seed:5","run","seed:2","difference:6","run"]],
  "workshop-count-which-trails-cross-a-random-two-color-split":[["run","A","run","C","run"],["run","policy:linked","run"],["run","count:1000","run","seed:second","run"]],
  "workshop-review-why-each-method-fits-its-problem":[["run","method:halve","run","method:rest","run"],["run","method:duplicate","run","method:save","run"],["run","case:bound","run","case:improve","run"],["run","case:prune","run","case:sample","run"],["run","method:nested","run"],["run","method:light","run"]],
  "workshop-carry-with-a-person-using-space-and-clear-signals":[["run","tick:2","run","space:6","run","tick:1","run"],["run","signal:card","run","signal:step","run","action:pull","run"],["run","team:human","run","rule:wait","run"]],
  "workshop-ask-before-helping-and-check-when-old-success-does-not-transfer":[["run","where:stop","run","action:rest","run","where:again","action:ask","run"],["run","prior:little","run"],["run","paper:wet","run","care:all","run"]],
  "workshop-stop-exploring-a-branch-that-cannot-improve-the-answer":[["run","policy:prune","run","load:heavy","run","policy:all","run"],["run","plan:bound","run","road:low","run","plan:all","run"],["run","method:bounds","run"]],
  "workshop-find-the-same-product-by-repeating-or-calling-smaller-steps":[["run","max:4","run","max:6","run"],["run","max:4","run","max:6","run"],["run","mode:ask","run","max:6","run","mode:repeat","run"]],
  "workshop-cover-every-trail-using-disjoint-pairs-as-a-bound":[["middle","run","clear","first","last","run"],["run","field:cross","run"],["run","count:2","run"]],
  "workshop-reroute-earlier-flow-to-let-more-water-through":[["long","run","bottom","run"],["bottom","run","reverse","run"],["run","corner:mid","run","corner:right","run","corner:past","run"]],
  "workshop-check-whether-the-first-best-choice-stays-best":[["run","rule:fewest","run","money:plain","run","rule:largest","run"],["run","method:long","run","method:end","run"],["run","first:A","run"]],
  "workshop-rearrange-the-list-before-looking-for-matches":[["run","method:organized","run","method:wrong","run"],["run","method:shelf","run","add:one","run"],["run","method:shelf","run","asks:6","run","method:row","run"]],
  "workshop-use-a-known-solution-to-answer-a-different-question":[["run","pair:b","run"],["run","trial:b","run","trial:c","run","trial:d","run"],["run","mark:bc","run","mark:bd","run"]],
  "workshop-keep-running-totals-only-when-the-frequent-questions-pay-for-them":[["run","range:late","run","range:first","run"],["run","method:totals","run","order:8","run","method:row","run"],["run","state:new","run"]],
  "workshop-keep-the-guild-counter-open-for-valid-requests":[["run","entry:form","run","entry:role","run"],["run","rule:each","run"],["run","notice:others","run","who:visitor","notice:public","run"]],
  "workshop-follow-the-archive-mark-through-a-hash-block":[["run","text:short","run"],["run","slot:15","run","slot:16","run","slot:17","run"],["run","round:64","run","text:changed","run"]],
  "workshop-choose-the-quantum-method-that-matches-the-puzzle":[["run","task:hint","run","method:basis","run","task:pair","method:paired","run"],["run","result:4","run","result:8","run","result:12","run"],["run","step:marked","run","step:spread","run"]],
  "workshop-shorten-the-next-measuring-question-by-using-the-remainder":[["run","steps:2","run","steps:3","run","pair:second","steps:1","run"],["run","pick:14","run","pick:28","run"],["run","pair:second","run"]],
  "workshop-weigh-the-parts-the-guild-takes-back":[["run","path:return","run","path:material","run","sort:better","run"],["run","view:certified","run","view:rest","run"],["run","record:air","run","reused:spare","run"]],
  "workshop-count-all-the-power-used-by-the-computing-hall":[["run","plan:rest","run","plan:idle","run"],["run","plan:rest","run","plan:idle","run"],["run","plan:rest","source:smoke","run","source:wind","run"]],
  "workshop-verify-the-machine-in-each-power-mode":[["run","option:b","run","option:c","run"],["run","option:b","run","work:busy","run","option:a","run"],["run","evidence:consumption","run","evidence:whole","run"]],
  "workshop-pack-the-record-so-the-receiver-can-check-it":[["run","n:256","run","order:little","run","n:257","order:big","run"],["run","option:fold","run","bundle:varied","run","option:raw","run"],["run","box:short","run","box:unknown","run","box:large","run","box:unproved","run"]],
  "workshop-choose-the-new-seal-for-each-message":[["run","job:verify","run","tool:author","run","job:hide","tool:notice","run"],["run","example:bad","run","check:author","run","example:good","run"],["run","parcel:kept","run","there:ready","run","parcel:daily","run"]],
  "workshop-join-the-light-pairs-between-three-towers":[["run","link:west","run","link:east","run"],["run","symbol:s1","run","gate:x","run","symbol:s2","gate:z","run","symbol:s3","gate:both","run"],["run","attempt:3","run","hold:short","run"]],
  "workshop-change-the-valley-slowly-to-find-the-lowest-place":[["run","section:0.5","run","section:1","run"],["time:0.1","run","time:1","run","time:8","run","time:16","run"],["run","tool:steady","run","tool:gate","run"]],
  "workshop-mend-or-replace-the-guilds-machine":[["run","year:3","run","plan:replace","run","year:6","run"],["run","plan:replace","run","power:0.1","run","plan:repair","run"],["run","plan:replace","run","plan:repair","durable:no","run"]],
  "workshop-build-a-period-trial-for-the-boxes":[["run","mode:all","run","sample:85","run"],["run","sample:85","run","sample:171","run","sample:256","run"],["run","neighbor:8","run","neighbor:9","run"],["run","base:4","run"]],
  "workshop-make-the-marked-shelves-easier-to-find":[["run","step:mark","run","step:spread","run"],["run","round:3","run","round:4","run","shelf:many","round:1","run","shelf:wide","round:3","run"],["run","sample:miss","run"]],
  "workshop-match-the-qubit-to-the-signal-it-leaves":[["run","room:cage","run","tool:ray","run","room:neutral","run","room:spin","tool:spark","run","room:light","tool:pane","run"],["run","room:cage","read:glow","signal:one","run","room:neutral","signal:zero","run","room:spin","read:load","signal:one","run","room:light","read:arrival","signal:lost","run"],["run","prepared:1","run","loss:lost","run"]],
  "workshop-read-the-two-checks-before-correcting-the-light":[["run","place:line","run"],["run","method:calibrated","run","method:changed","run"],["run","error:l","run","error:m","run","error:r","run","error:two","run"],["run","chance:0.2","run","chance:0.05","epochs:5","run"]],
  "workshop-send-two-marks-to-restore-the-light":[["run","work:after","run"],["run","source:one","symbol:b","run","apply:swap","run","source:plus","symbol:c","apply:turn","run","source:minus","symbol:d","apply:both","run"],["run","stage:waiting","run","stage:received","run"]],
  "workshop-read-the-rule-hidden-in-the-paired-tiles":[["place:1000","run","place:0100","run","place:0010","run","place:0001","run"],["run","stage:phase","run","stage:final","run"],["run","observe:one","run","observe:repeat","run","observe:full","run","door:B","run"]],
  "workshop-send-two-phases-to-the-right-exit":[["run","rule:B","run","rule:C","run","rule:D","run"],["run","rule:one","run","rule:half","run"],["run","stage:reversed","run","stage:combine","run"]],
  "workshop-find-the-rhythm-in-the-fourier-mirrors":[["run","offset:1","run","offset:0","spacing:wide","run"],["run","stage:after","run","stage:record","run"],["run","number:4","run","number:8","run","number:12","run"]],
  "workshop-compare-the-paired-marks-from-two-towers":[["run","view:diagonal","run","origin:minus","run","view:straight","run","origin:swap","run","view:diagonal","run","origin:swapMinus","run","view:straight","run"],["run","bob:b","run","alice:b","run","bob:a","run","mode:bell","run","bob:b","run","alice:a","run","bob:a","run"],["run","left:tilted","run","left:flip","run"]],
  "workshop-decide-when-to-read-the-light":[["run","sample:b","run","sample:c","run"],["run","input:one","run","operation:phase","run","operation:erase","run"],["run","observation:peek","run","observation:again","run"]],
  "workshop-turn-three-gates-to-guide-the-light":[["run","gate:reverse","run","gate:join","run"],["join","join","run","clear","join","cross","join","run","clear","join","reverse","join","run"],["run","count:2","run","gate:reverse","count:1","run","count:2","run","gate:join","count:1","run","count:2","run"]],
  "workshop-follow-the-control-between-two-light-rails":[["run","left:split","run"],["input:00","run","input:10","run","watch:ba","run","input:01","run","watch:ab","run"],["run","step:two","run","step:sign","run","step:two","view:diagonal","run","step:sign","run"]],
  "workshop-add-the-records-without-opening-their-seals":[["run","actor:clerk","job:combine","run","job:open","run","actor:reader","run"],["run","op:mul","run","op:add","wrapping:again","run"],["run","operation:add","run","operation:mul","run"],["run","request:detail","run","request:missing","run"]],
  "workshop-send-one-light-mark-through-two-paths":[["run","trial:10","run"],["run","phase:45","run","phase:90","run","phase:180","run"],["phase:90","run","count:1000","run","phase:45","run"],["run","mark:marked","run"]],
  "workshop-read-the-pattern-behind-two-narrow-slits":[["run","count:1000","run","mark:marked","run"],["run","shape:narrow","run","shape:wide","run"],["shape:narrow","run","view:p","run","shape:wide","run"]],
  "workshop-turn-the-glass-to-measure-a-qubit":[["run","light:a","run","light:b","run"],["run","basis:diagonal","run","light:b","run","basis:straight","run"],["run","basis:diagonal","run","light:r","basis:straight","run","basis:circle","run"]],
  "workshop-measure-the-whole-record-before-moving-it":[["run","request:right","run","request:past","run","request:write","run"],["run","rule:pass","run","request:long","run"],["run","slot:10","run","pass:narrow","slot:8","run","slot:10","run","pass:blank","slot:8","run"],["run","pick:wrong","run","pick:old","run"]],
  "workshop-keep-the-quiet-work-on-a-separate-bench":[["run","route:private","run"],["run","bench:renewed","run","bench:ready","run","bench:busy","run"],["run","event:move","run","event:busy","run"]],
  "workshop-check-the-room-before-sending-the-key":[["run","case:paused","run","case:unclear","run"],["run","report:origin","run","report:query","run","report:config","run","report:revision","run","report:recipient","run"],["run","room:different","run"],["run","evidence:old","run","evidence:moved","run"]],
  "workshop-open-only-the-right-parcel-at-the-guarded-bench":[["run","report:room","run","report:tool","run","report:role","run"],["run","input:type","run","input:size","run","input:range","run"],["run","request:detail","run","request:notes","run","request:sum","who:visitor","run"],["run","weakness:desk","run","weakness:recipe","run","weakness:reply","run"]],
  "workshop-seal-the-records-at-the-right-workbench":[["run","slab:changed","run"],["run","bench:inner","run","bench:outer","run","size:100","run","bench:inner","run"],["run","record:rejected","run","record:waiting","run"],["run","act:key","run","kind:chest","run","act:seal","run"]],
  "workshop-give-each-workroom-a-separate-map":[["run","room:b","run","op:write","run","room:a","slot:5","op:read","run"],["run","job:master","run","job:porter","run","shelf:other","run"],["run","setup:containersNew","run","setup:machines","run"],["run","map:overlap","run","map:proper","sight:hidden","run"]],
  "workshop-recognize-each-seal-without-confusing-their-marks":[["run","plate:different","run","source:self","plate:good","run"],["run","sample:weak","run","sample:noisy","run","sample:near","run","sample:far","run"],["run","allowed:1","run","allowed:2","run","allowed:3","run"],["run","allowed:1","run","sample:new","run","allowed:0","run"]],
  "workshop-check-the-source-of-each-unpredictable-mark":[["run","seed:different","run"],["run","rule:all","run","device:marks","rule:ready","run"],["run","word:flat","run","word:cluster","run","word:alternating","run"],["run","condition:down","run","condition:odd","run"]],
  "workshop-fit-small-calculating-plates-together":[["run","build:side","run","build:stack","run"],["run","build:side","run","build:stack","run"],["run","build:side","run","build:stack","run","build:cool","run"],["run","fault:connection","run","check:joint","run","fault:heat","check:warm","run"]],
  "workshop-learn-which-orders-suit-each-design":[["run","bound:2","run","bound:4","run"],["run","bound:2","run","bound:4","run"],["run","due:15","run","bench:y","due:12","run","bench:z","due:15","run"],["run","due:15","run"]],
  "workshop-send-only-the-total-from-the-store-room":[["run","mode:near","run"],["run","mode:inside","run","request:sort","run","mode:wide","run"],["run","synced:yes","run","request:detail","run"]],
  "workshop-guard-the-assets-that-keep-it-running":[["run","who:visitor","run","item:seal","who:keeper","action:sign","run","item:spare","who:maker","action:start","run","item:room","who:keeper","action:read","run"],["run","incident:seal","run","incident:spare","run","condition:aging","run"],["run","issue:damaged","guard:observe","run","guard:recover","run","issue:lost","run"],["run","backup:ready","run"]],
  "workshop-send-each-number-through-the-multiply-grid":[["tick","tick","tick","run","tick","run"],["run","use:share","run","rows:single","run"],["run","shape:edge","run"],["run","table:special","run","job:large","run","table:near","run","job:batch","run","table:special","run"]],
  "workshop-collect-the-reports-at-the-relay":[["run","method:total","run"],["time:6","run","policy:safe","time:5","run","time:6","run"],["run","limit:512","run","missing:missing","run"],["run","method:total","run","need:detail","run","method:letters","run"]],
  "workshop-let-the-little-lamp-decide-by-the-water":[["run","place:remote","run"],["run","mode:single","run"],["run","place:remote","run","link:offline","run","place:both","run"],["run","report:old","run","report:broken","run","report:restored","run"]],
  "workshop-pass-a-signal-when-the-two-pulses-meet":[["run","interval:long","run","mode:save","run"],["run","travel:2","run","interval:long","travel:1","run"],["run","mode:signal","run"],["run","signal:usual","run","signal:strong","run"]],
  "workshop-follow-the-orders-to-each-bench":[["bench:single","run","bench:same","run","job:mix","run","bench:own","run"],["run","tail:extra","run"],["run","path:split","run"],["run","job:separate","bench:free","run","job:matrix","bench:multiply","run"]],
  "workshop-leave-intermediate-work-near-the-bench":[["run","type:copy","run","transfer:done","run","type:named","transfer:none","run"],["run","keep:last","run"],["run","shelf:mixed","run","shelf:remote","run"],["run","load:8","run","place:far","run","load:1","run"]],
  "workshop-keep-the-record-after-the-lamps-go-out":[["run","power:off","run","place:out","run","place:store","run"],["run","worker:new","run","from:scroll","run"],["run","cut:first","run","order:reverse","run","order:correct","cut:both","run"],["run","cut:both","run","durability:durable","cut:first","run","cut:both","run"]],
  "workshop-trade-an-old-copy-for-the-current-one":[["read:a","run","read:b","run","mode:silent","read:a","read:b","write:a","read:b","run","mode:notify","read:a","read:b","write:a","read:b","run"],["run","order:unfinished","run","order:agreed","run"],["run","layout:two","run"],["run","order:separate","run"]],
  "workshop-choose-a-bench-for-each-kind-of-order":[["run","job:chain","run","method:early","run"],["run","wait:delayed","run","method:ready","run"],["run","bench:special","run","size:80","run","bench:usual","run"],["run","large:special","run"]],
  "workshop-turn-the-clock-to-match-the-work":[["run","point:mid","run","point:high","run"],["run","calc:mid","run","wait:mid","run"],["run","calc:mid","run","wait:mid","run"],["run","calc:mid","run","change:costly","wait:mid","run"]],
  "workshop-light-only-the-cores-the-forge-can-feed":[["run","count:8","run","count:5","run","mode:slow","count:8","run"],["run","count:3","run","count:4","run","mode:slow","count:6","run","count:7","run"],["run","count:5","run","orders:linked","run","count:3","run"],["run","count:5","run","time:long","run","mode:slow","count:6","run"]],
  "workshop-compare-wide-and-narrow-number-slips":[["run","format:narrow","run"],["run","format:narrow","run","test:two","run","format:wide","run"],["run","test:two","run"],["run","value:2.7","run","scale:0.025","run","value:0.12","run"]],
  "workshop-keep-a-message-picture-and-chime":[["run","letter:lamp","run","letter:both","run"],["run","method:flip","run"],["run","width:wide","run","tempo:fast","run"],["run","rule:marked","run","box:art","run","rule:all","run","box:bell","run","rule:marked","run"]],
  "workshop-show-the-flag-after-the-parcel-is-ready":[["write","signal","poll","read","run","strong","write","signal","poll","read","run"],["run","ticket:current","run"],["next","run","read","reply","next","run"],["run","mode:quick","run","sent:new","mode:safe","run"]],
  "workshop-wait-for-everyone-before-opening-the-gate":[["A","open","run","B","C","D","open","run"],["first:A","replace","run","first:B","first:C","first:D","replace","second:A","second:B","second:C","second:D","count","run"],["run","arrived:4","run","mode:lock","run","arrived:2","run","mode:group","run","arrived:4","run"],["run","record:twice","run","record:late","run"]],
  "workshop-find-how-many-benches-to-open":[["run","count:2","run","count:4","run","count:8","run","count:16","run"],["work:grow","run","count:8","run","work:same","run"],["run","traffic:none","run","count:16","run","traffic:full","run"],["run","count:8","run","work:grow","run","count:1","run"]],
  "workshop-run-the-independent-orders-first":[["B","run","A","C","tick","run","tick","tick","B","tick","run"],["run","method:separate","run","finish:A","run","method:shared","run"],["run","chains:two","run","sets:large","run","chains:one","run"],["run","route:wrong","run","rule:later","run"]],
  "workshop-connect-the-control-and-data-path":[["run","stop:off","run"],["tick","run","tick","tick","run","tick","tick","tick","run"],["tick","run","tick","tick","run","tick","run"],["run","input:15","run"]],
  "workshop-count-the-clocks-that-each-order-needs":[["run","clock:second","run"],["run","clock:second","run"],["run","measure:kinds","run","clock:second","run","measure:jobs","run"],["run","wait:same","run","clock:second","run","wait:apart","run"]],
  "workshop-compare-speed-with-energy-and-space":[["run","amount:half","run","bench:second","run","amount:full","run"],["run","pause:wait","run","bench:second","run","pause:work","run"],["run","bench:second","run"],["run","where:whole","run","bench:second","run","where:only","run"]],
  "workshop-compare-one-long-step-with-two-short-ones":[["tick","run","tick","run","tick","run","tick","tick","run"],["run","bench:double","run","source:high","run","bench:single","run"],["run","bench:slower","run","bench:faster","run"],["job:carry","run","bench:overlap","job:own","run","job:carry","run"]],
  "workshop-wire-the-signals-for-each-command":[["run","command:1","run","command:2","run","command:3","run","command:4","run","command:5","run","command:6","run","command:7","run"],["run","job:store","run","job:addi","run"],["run","order:branch","run","value:9","run","order:normal","run"],["run","order:5","run","order:7","run"]],
  "workshop-read-a-control-card-at-each-step":[["run","phase:second","run","op:sub","run","phase:first","run"],["zero","one","run","sub","zero","run","two","three","run"],["run","op:sub","run","op:invalid","run","kind:micro","run","op:sub","run","op:add","run"],["run","rule:skip","run","rule:correct","run"]],
  "workshop-choose-how-deep-the-calculation-line-goes":[["run","layout:six","run"],["run","errors:3","run","layout:six","run","errors:0","run"],["run","job:free","run","time:5","run","job:dependent","run"],["run","tasks:busy","run","layout:six","run","tasks:easy","run"]],
  "workshop-choose-how-to-keep-the-outside-archives":[["run","position:far","run","archive:page","run","position:first","run"],["run","load:large","run","archive:page","run","load:few","run"],["run","archive:page","run","place:desk","run","archive:turn","run"],["break","restore","run","reset","write","copy","break","restore","run"]],
  "workshop-choose-the-right-road-for-each-device":[["run","action:write","run","spot:other","run","action:read","run"],["read","receive","run","ack","run","value","write","commit","ack","run"],["run","symbol:two","run","path:image","run","symbol:old","run","path:ledger","run","symbol:two","run","path:memory","run","symbol:old","run"],["run","issue:image","run","part:branches","run","issue:reply","part:ack","run"]],
  "workshop-give-every-cart-a-turn-at-the-crossing":[["run","policy:round","run"],["tick","run","open","tick","run","tick","tick","run"],["run","pause:three","run"],["run","plan:cycle","run","plan:batch","run"]],
  "workshop-let-the-carrier-move-the-crates":[["run","length:5","run","length:4","direction:wrong","run"],["order","read","run","other","run","block","run","other","read","run"],["run","permit:some","run","permit:more","run","permit:back","run"],["run","who:carrier","run"]],
  "workshop-pass-each-parcel-once-through-the-hatch":[["run","ready:ready","run","offer:offer","run","ready:wait","run"],["tick","tick","run","ready","tick","run","tick","run"],["run","space:two","run","state:drain","run","space:one","run"],["run","pause:three","run"]],
  "workshop-read-the-status-before-taking-the-parcel":[["take","run","check","check","check","take","run","take","run"],["run","limit:2","run","limit:3","run"],["run","day:shut","run"],["run","plan:notice","run","plan:automatic","run"]],
  "workshop-choose-which-bell-to-answer-first":[["run","check:slip","run","check:both","run"],["run","offset:slots","run","bell:fire","run","offset:only","run"],["water","first","fire","guess","second","finish","finish","run","reset","stop","water","fire","run","open","guess","second","finish","first","finish","run"],["run","work:all","run","work:later","run"]],
  "workshop-match-the-devices-to-what-they-sense-and-do":[["run","tool:pointer","run","tool:image","run","tool:temperature","run","tool:screen","run","tool:chime","run","tool:motor","run"],["small","run","large","run","point","run","accept","run"],["run","temp:52","run","lever:stuck","run"],["run","reading:missing","rule:old","run","rule:hold","run"]],
  "workshop-build-a-loop-for-tiles-and-letters":[["run","plan:ready","run","plan:single","load:two","run","plan:ready","run"],["run","load:two","run","load:empty","run"],["run","letter:empty","run","letter:center","run","letter:unfinished","run"],["run","width:one","run","item:words","run","width:four","run"]],
  "workshop-keep-the-way-back-from-two-calls":[["run","tag:there","run"],["call","inside","finish","run","reset","take","keep","call","inside","restore","tidy","finish","run"],["method:skip","run","method:save","run"],["arrangement:other","run","arrangement:undo","run","arrangement:shared","run"]],
  "workshop-answer-the-bell-and-resume-the-work":[["run","plan:bell","run","load:crowd","run","plan:batch","run"],["bell","cargo","back","run","reset","bell","keep","cargo","restore","back","run"],["check","run","sum","signal","check","run","check","run"],["run","what:early","run","what:result","run"]],
  "workshop-choose-where-each-workpiece-lives":[["run","item:sum","run","store:fixed","run","item:check","store:scratch","run","item:parcel","store:rent","run"],["run","entry:constant","run","entry:initial","run","entry:zero","run"],["store:scratch","run","store:rent","run","event:release","run","store:fixed","event:restart","run","store:archive","run"],["run","room:west","run","space:no","run"]],
  "workshop-find-where-each-instruction-begins":[["run","form:short","run","bench:mixed","run","form:long","run"],["spot:0","spot:2","run","spot:4","spot:6","spot:10","run"],["run","style:acc","run","style:two","run","style:three","run"],["run","format:all","run","format:mixed","run"]],
  "workshop-read-the-fields-on-an-instruction-plate":[["run","plate:blue","run"],["run","work:load","run"],["run","distance:eight","run"],["run","note:west","run","bench:others","run"]],
  "workshop-turn-a-rule-into-orders-for-the-shutter":[["run","temp:warm","run","rule:bench","run","temp:cold","run","rule:slip","run"],["run","temp:warm","run"],["write","run","measure","choose","run","open","write","run"],["run","tool:device","run","tool:port","run","method:lever","run"]],
  "workshop-use-the-right-starting-point-for-an-address":[["run","rule:two","run","rule:shelf","run","rule:path","run"],["run","where:threeCells","run","where:third","run"],["run","record:empty","run"],["run","door:deny","run","spot:crooked","door:allow","run","spot:outside","run"]],
  "workshop-connect-the-hearth-controller":[["fetch","run","read","run","compare","run","output","run"],["run","layout:split","run","layout:local","run","copies:empty","run"],["run","temp:19","run","temp:20","run","temp:24","run","temp:20","rule:through","run"],["power","run","fetch","read","compare","output","run"]],
  "workshop-sort-the-orders-by-how-they-run":[["run","inputs:two","run","orders:two","inputs:one","run","inputs:two","run"],["run","tail:extend","run","tail:count","run"],["run","who:stock","run","who:both","run"],["run","group:matched","run"]],
  "workshop-keep-the-shared-count-correct":[["read:east","run","reset","read:west","run"],["read:east","read:west","write:east","write:west","run","reset","add:west","add:east","run"],["run","ready:west","run","ready:both","run"],["read:both","run","write:each","read:first","run","read:both","run"]],
  "workshop-find-three-reasons-the-line-must-wait":[["run","flow:stages","run"],["run","use:arrive","run","use:write","run"],["run","request:later","run","ports:two","request:same","run"],["run","actual:right","run","action:drop","run"]],
  "workshop-find-the-right-scale-for-the-gauge":[["run","format:fine","run"],["run","height:tieZero","run","height:tieTwo","run","height:lowerTie","run"],["run","height:upper","run","height:lowerTie","run","height:lowerOverflow","run"],["run","format:fine","run","format:long","run"]],
  "workshop-keep-small-and-large-readings":[["run","height:eighth","run","height:tenth","run"],["run","height:large","run"],["run","sign:1","run","sign:0","steps:1","run","exp:255","steps:0","run","steps:1","run"],["run","book:pay","method:float","run","method:coins","run","book:height","run","method:float","run"]],
  "workshop-move-a-value-without-changing-it":[["run","group:b10","run","group:b16","run"],["run","fill:lit","run","sign:none","run","fill:dark","run"],["run","copy:decode","run","copy:count","run"],["run","method:trunc","run","value:large","method:small","run","method:wide","run"]],
  "workshop-pack-records-so-another-shop-can-read-them":[["run","order:grouped","run"],["run","field:mark","run","order:grouped","run","field:count","run"],["run","writing:long","run","name:sprout","run","writing:short","run","name:pair","run","writing:long","run"],["run","length:stamps","run"]],
  "workshop-read-the-same-tiles-as-number-or-command":[["run","job:raise","run","bench:stored","run","job:scale","run"],["run","mouth:number","run","mouth:look","run"],["letter","run","letter","run","letter","run"],["run","mouth:tool","run","shelf:script","run","mouth:number","run"]],
  "workshop-match-the-bits-to-the-word-width":[["run","unit:patterns","run","width:two","run","unit:tiles","run","width:four","run","unit:patterns","run"],["run","order:big","run","width:two","run","order:little","run"],["run","bench:wide","kind:large","run","bench:compact","run","kind:address","run"],["run","width:four","order:big","run","order:little","run"]],
  "workshop-follow-the-machines-through-the-ages":[["mainframe","run","eniac","mainframe","microprocessor","warehouse","run"],["run","era:chip","run","era:board","run"],["road:blocked","run","plan:coordinated","run","road:open","run"],["run","claim:hall","run","claim:replacement","run"]],
  "workshop-follow-an-instruction-through-the-bench":[["fetch","run","decode","run","execute","run"],["run","input:three","run"],["run","input:three","run"],["run","bench:overlap","run"]],
  "workshop-share-the-load-without-wasting-power":[["run","0:left","1:left","2:right","3:right","run"],["run","strength:soft","run","pace:slow","run"],["run","team:two","run","team:four","run","work:long","team:one","run","team:two","run","team:four","run"],["team:two","run","team:four","run","deadline:long","team:two","run"]],
  "workshop-let-different-machines-share-the-work":[["run","work:four","run","job:previous","run","work:one","run"],["run","rig:bundle","run","job:previous","run"],["prepare","send","early","run","reuse","run","separate","receive","early","run"],["run","bench:silver","run","order:large","run","bench:wood","run"]],
  "workshop-protect-the-layer-under-the-system":[["install","boot","inspect","run","case:base","install","boot","inspect","run","recover","install","boot","inspect","run"],["run","need:books","run","need:tools","run"],["run","gate:checked","run","gate:open","map:limited","run","gate:checked","run"],["run","work:many","run"]],
  "workshop-guard-the-tools-and-their-maps":[["run","task:other","run","task:direct","run","task:desk","run"],["run","gate:checked","run","gate:open","map:limited","run","gate:checked","run"],["run","work:overlap","run"],["run","store:split","run","stamp:assigned","run"]],
  "workshop-check-the-public-repair-notice":[["post","run","verify","deliver","run","apply","run"],["run","source:elm","run","tool:updated","run"],["run","case:new","route:maker","run","case:regression","route:test","run"],["run","candidate:adapted","run"]],
  "workshop-maintain-the-host-and-each-guest":[["start","run","draft","terms","run"],["run","supplier:cedar","run"],["host","run","east","run"],["run","scope:east","run","scope:all","run"]],
  "workshop-decide-what-maintenance-to-pay-for":[["run","plan:paid","run"],["run","test:long","run"],["run","plan:review","run","plan:apply","run"],["run","plan:night","run","plan:old","run"]],
  "workshop-move-before-the-old-support-ends":[["run","date:after","run"],["run","check:tool","run","check:ledger","run","check:road","run"],["save","bring","read","run","adapt","read","switch","run"],["run","sharing:checks","run","sharing:copy","run"]],
  "workshop-restart-only-the-stalled-work":[["run","state:normal","run"],["inspect","run","replace","load","send","run"],["run","fault:tool","run","plan:alternate","run","fault:whole","plan:whole","run"],["run","limit:two","run"]],
  "workshop-check-the-catalog-before-reopening":[["run","shelf:one","run","shelf:two","run","shelf:three","run"],["run","mode:before","run","mode:after","run"],["run","marker:new","run","content:changed","run"],["check","run","freeze","restore","check","read","reopen","run"]],
  "workshop-send-the-same-order-without-doubling-it":[["run","fault:locker","run","plan:other","run"],["send","lose","run","retry","run","alter","run"],["run","fault:stalled","plan:restart","run","fault:lost","plan:backup","run"],["run","plan:retry","run","plan:backup","run"]],
  "workshop-keep-the-harbor-lights-available":[["run","tower:long","run","start:four","run","tower:frequent","run"],["run","plan:fast","run","plan:prevent","run","plan:spare","run"],["run","stop:busy","run"],["detect","run","isolate","recover","reopen","run"]],
  "workshop-choose-who-runs-the-virtual-machine":[["work","switch","work","run","switch","work","run"],["run","layout:host","run","layout:parts","run"],["run","engine:translate","run","plan:local","engine:assisted","run"],["run","support:shown","run","tool:yes","run"]],
  "workshop-run-the-same-plan-with-different-tools":[["run","kind:instructions","run","kind:rooms","run","kind:service","run","kind:road","run"],["run","engine:emulated","wall:open","run","wall:wall","run"],["run","bench:west","run","input:zero","run","bench:east","run","input:four","run","bench:west","run"],["run","reader:yes","run","tool:yes","run","wall:wall","run"]],
  "workshop-make-a-workroom-inside-a-workroom":[["run","space:three","run"],["run","method:needed","run","method:free","run"],["run","task:limit","run","task:status","run"],["run","support:yes","run","space:three","run"]],
  "workshop-restore-the-archive-from-a-checked-copy":[["run","fault:change","method:check","run","fault:mistake","method:mirror","run","method:older","run"],["compare","run","restore","verify","run"],["run","copy:late","run","crew:early","run"],["fail","near","run","far","verify","reopen","run"]],
  "workshop-follow-a-name-to-the-right-ledger":[["run","room:south","run","name:map","run","room:north","run","room:shared","run"],["run","method:half","run","target:early","run","method:line","run"],["mark","wrong","run","right","run"],["lookup","run","rename","old","run","move","lookup","run"]],
  "workshop-use-the-right-view-of-a-file":[["run","start:boundary","run"],["write","run","shared","write","flush","run"],["run","place:devices","run","place:bench","run"],["run","keep:archive","run"]],
  "workshop-open-different-shelves-through-one-place":[["reserve","run","arrange","connect","run"],["run","source:remote","run","source:bound","run","source:temporary","run"],["run","entry:pipe","run","entry:drop","run"],["disconnect","run","close","disconnect","run","finish","disconnect","run"]],
  "workshop-save-an-older-version-in-a-separate-place":[["run","layout:scattered","run","device:flash","run","layout:compact","run"],["run","task:blocks","run","task:version","run"],["save","run","update","recover","run"],["run","fault:store","run","plan:elsewhere","run"]],
  "workshop-find-the-file-behind-the-shared-path":[["open","run","mount","run","unmount","run"],["run","door:shut","run","door:walk","work:remove","leaf:write","run","door:change","leaf:read","run"],["link","append","run","replace","run"],["run","plan:complete","run"]],
  "workshop-read-the-ledger-with-the-right-mode":[["open","read","run","rename","run"],["run","mode:append","run","mode:write","run","mode:create","run"],["rename","read","run","append","run","replace","run"],["run","job:append","mode:append","run","job:new","mode:create","run"]],
  "workshop-send-one-request-to-different-machines":[["run","crystal:west","run"],["run","staff:yes","permit:no","run","permit:yes","run"],["send","disconnect","cancel","return","run","notice","return","run"],["run","timing:late","run"]],
  "workshop-keep-the-deliveries-moving":[["run","mode:double","run"],["send","send","run","finish","finish","send","finish","run"],["peek","run","start","work","peek","read","run"],["run","method:porter","run","load:64","run","method:hand","run"],["reserve","start","open","run","finish","open","run"]],
  "workshop-choose-the-shelf-behind-the-storage":[["run","tool:wheel","run","tool:stone","run"],["run","mode:near","run","device:stone","run","mode:fifo","run"],["red","blue","erase","run","move","erase","run"],["run","desk:west","run","desk:east","number:4","run","number:0","stone:offline","run","desk:west","run"]],
  "workshop-choose-how-to-place-the-ledger-pages":[["run","mode:linked","run","mode:indexed","run"],["pick:5","run","pick:1","pick:3","pick:1","pick:3","run"],["run","place:west","run","place:entrance","run"],["run","plan:linked","work:last","run","plan:indexed","run"]],
  "workshop-copy-a-page-only-when-it-changes":[["open","run","write","run","copy","run"],["run","mode:shared","run"],["run","room:west","run"],["run","width:wide","run","work:read","run"]],
  "workshop-keep-only-authorized-pages":[["next","next","next","next","run","invalidate","next","next","next","next","run","noteA","noteB","addA","addB","run"],["run","mode:tagged","run"],["run","item:private","run","item:other","run"],["east","west","run","revoke","east","run","discard","east","run","west","run"]],
  "workshop-find-where-each-page-is-kept":[["run","place:302","run","person:west","place:291","run"],["a-write","b-read","b-write","a-read","run","shared","a-write","b-read","b-write","a-read","run"],["write1","write2","run","seal","write1","write2","read2","run"],["read","run","read","run","clear","read","run","missing","read","run","seal","write","run"]],
  "workshop-who-guards-each-room-of-the-machine":[["direct","run","window","verify","copy","run"],["run","target:west","run","target:rent","run","actor:host","run"],["window","run","mechanic","inspect","run","council","run"],["run","part:unknown","run","part:sealed","room:west","run","room:east","book:closed","run"]],
  "workshop-read-the-credential-and-check-the-permission":[["mage-scroll","courier-chest","run","token","mage-scroll","courier-chest","run"],["run","act:write","run","grant:write","run"],["submit","audit","run","verify","other","submit","audit","run","own","submit","audit","run"],["move","supplies","run","revoke","grant","records","run","supplies","run","borrow","supplies","run","close","supplies","run"]],
  "workshop-restore-after-a-maintenance-notice":[["run","notice:print","run","shop:print","run"],["run","route:print","run","route:start","run"],["old","run","bad","run","good","run"],["isolate","install","open","run","activate","restore","open","run","inspect","probe","open","run"]],
  "workshop-keep-the-access-paths-safe":[["run","role:tally","run","act:read","run","role:visitor","run"],["run","plan:reserve","run","resource:cards","plan:open","run","plan:reserve","run","resource:shelf","plan:open","run","plan:reserve","run"],["set","run","light","run","full","run"],["submit","deny","tick","run","reserve","tick","run"]],
  "workshop-choose-how-to-guard-shared-drawers":[["run","mode:fine","run","job:same","run","mode:coarse","run"],["A","B","A","B","run","ordered","A","B","A","A","B","B","B","run"],["observe","next","popA","popB","pushA","compare","run","tagged","observe","next","popA","popB","pushA","compare","run","refresh","compare","run"],["read","retire","scan","touch","run","protected","read","publish","validate","retire","scan","touch","run","clear","scan","run"]],
  "workshop-reserve-the-last-item-once":[["run","method:added","run"],["readA","readB","takeA","takeB","run","split","readA","takeA","readB","run"],["readA","readB","takeA","readB","run","compare","readA","readB","takeA","takeB","run","readB","run"],["run","method:compare","run","amount:zero","run","amount:two","run"]],
  "workshop-share-the-workbench-slots":[["lockA","lockB","run","writeA","lockB","writeB","run"],["A","B","C","run","returnA","C","run"],["waitA","waitB","put","wakeA","takeA","wakeB","checkB","run","put","wakeB","checkB","takeB","run"],["checkA","checkB","claimA","claimB","run","guarded","checkA","checkB","claimA","checkB","run","releaseA","checkB","claimB","run"]],
  "workshop-lend-the-tools-in-a-safe-order":[["A","B","A","run","B","run"],["rollback","A","A","B","B","B","run","ordered","A","B","A","A","B","B","B","run"],["east","run","reset","west","run","finishWest","east","east","finishEast","run"],["run","rule:first","run","return:held","run"]],
  "workshop-wait-for-the-apprentice-to-finish":[["ready","work","pause","bell","run","deliver","run","take","finish","run"],["east","east","run","west","run","east","run"],["start","wait","run","deliver","finish","wait","run","start","run"],["create","join","run","finish","run","late","create","finish","join","run","detached","create","detach","finish","inspect","run"]],
  "workshop-keep-two-forges-working-safely":[["A","B","A","B","A","B","run","atomic","A","B","A","B","B","run"],["run","mode:sleep","run","held:4","run","mode:spin","run"],["callA","callB","return","return","run","local","callA","callB","return","return","run"],["pass","read","run","reset","write","pass","read","run","reset","call","run","reset","defer","write","pass","read","run"]],
  "workshop-give-the-next-worker-a-turn":[["A","B","A","run","B","run"],["A","B","A","A","B","B","B","run","atomic","A","B","A","B","B","run"],["tick","tick","tick","tick","tick","run","aging","tick","tick","tick","tick","tick","run"],["run","rule:wait","run","place:loan","rule:default","run","rule:wait","run"]],
  "workshop-keep-both-ledger-increments":[["east:read","west:read","east:write","west:write","run","reset","east:read","east:write","west:read","west:write","run"],["east:add","run","west:add","run"],["east:read","west:read","east:write","west:write","run","whole","east:read","west:read","run","east:write","west:read","west:write","run"],["arrive","finish","run","defer","arrive","finish","post","run","local","arrive","finish","run","both","arrive","finish","post","run"]],
  "workshop-share-the-bench-or-send-a-note":[["east","east","run","west","run"],["add","run","copy","mark","run","pipe","send","add","run","reply","run"],["run","plan:switch","run","plan:two","run"],["when:wait","run","plan:pipe","when:early","run","when:wait","run"]],
  "workshop-check-who-may-change-the-ledger":[["desk:tool","run","desk:store","run","job:setting","desk:master","run","job:tool","desk:tool","run"],["run","mage-scroll","courier-chest","run"],["request:guest","run","request:count","run","request:outside","run","request:ordinary","run"],["try","run","grant","try","run","revoke","try","run"]],
  "workshop-measure-the-cost-of-crossing-the-gate":[["run","batch:grouped","run"],["next","next","next","next","next","run","tagged","next","next","next","next","next","run"],["run","second:1","run"],["run","work:swaps","run","bench:quick","run"]],
  "workshop-return-the-ledger-through-the-gate":[["run","way:reach","run","way:window","run"],["run","amount:4","run","destination:other","run","destination:own","source:locked","run"],["order","run","reset","lend","order","run","return","resume","run","clock","run"],["run","size:3","run","permit:missing","run"]],
  "workshop-let-the-bell-return-the-work":[["tick","tick","swap","run","resume","run"],["poll","poll","poll","service","run","bell","work","work","work","service","run"],["finish","run","identify","acknowledge","wake","finish","run"],["run","load:10","run","mode:batch","run","mode:poll","run"]],
  "workshop-a-clock-that-returns-the-bench":[["run","mode:batch","run","mode:share","run"],["advance","advance","advance","run","keeper","advance","advance","run","advance","run"],["run","drawer:mapped","run"],["run","plan:two","run","plan:follow","run"]],
  "workshop-ask-the-system-through-its-interface":[["run","desk:loan","run","desk:count","run"],["run","book:missing","run","desk:all","run"],["run","task:open","run","task:drawer","run","task:send","run"],["advance","run","borrow","advance","advance","advance","run"]],
  "workshop-refer-to-a-shared-resource":[["run","resource:address","run","resource:book","run","resource:mail","run"],["read","wait","work","run","arrive","read","run"],["first","run","copy","shared","run","open","separate","run","first","run","close","shared","run"],["run","task:book","run","task:start","run"]],
  "workshop-fit-the-pieces-of-an-operating-system":[["run","layout:layer","run","layout:module","run","layout:micro","run","layout:bundle","run"],["advance","advance","advance","advance","advance","run","separate","advance","advance","advance","advance","advance","advance","advance","advance","run"],["stop","run","separate","stop","run","restart","run"],["run","device:changed","run","device:adapter","run"]],
  "workshop-work-from-the-command-line":[["count","run","open","filter","count","run"],["run","route:reader","run","sort:lamp","run"],["launch","run","lamp","run","launch","run"],["run","book:damaged","run","check:count","run"]],
  "workshop-before-the-gate-starts-working":[["run","check:boot","run","check:desk","run"],["inspect","inspect","inspect","run","outer","inspect","run","inner","inspect","inspect","run","old","inspect","inspect","inspect","run"],["run","ledger:other","run","person:unknown","run"],["run","shelf:on","boot:on","run","desk:on","run"]],
  "workshop-keep-an-old-tool-working-in-a-new-shop":[["run","visitor:guest","run","job:network","run","job:audio","run","job:parallel","run"],["run","plan:ready","run","job:audio","plan:plain","run","plan:ready","run","job:parallel","plan:plain","run","plan:ready","run"],["send","run","retry","run"],["run","desk:bridge","run","task:oversize","run","task:modern","run"]],
  "workshop-choose-a-plan-for-each-machine":[["run","place:lamp","run","place:gate","run"],["advance","advance","advance","advance","advance","run","prioritize","advance","advance","advance","run","separate","advance","advance","run"],["run","rest:light","run","rest:deep","run"],["run","desk:two","run","desk:skip","run"]],
  "workshop-the-same-system-in-different-places":[["run","support:timer","run","place:music","support:stock","run","support:none","run"],["advance","advance","advance","run","old","advance","advance","advance","run"],["poll","poll","poll","service","run","bell","work","work","work","service","run"],["run","stone:B","run","worker:ready","run"]],
  "workshop-an-operating-system-between-tools":[["oil","run","order","run"],["write","run","hand","write","run"],["start","stop","read","run","start","save","stop","read","run"],["run","shelf:second","run","permit:deny","run"]],
  "workshop-design-the-shared-depot":[["run","policy:line","run"],["reply","run","check","reserve","reply","run"],["run","case:race","run","concurrency:serial","run","case:crash","run","storage:disk","run","commit:atomic","run","case:restart","run","case:unauthorized","run","access:checked","run"],["run","fronts:many","run","store:more","run"]],
  "workshop-three-systems-three-jobs":[["run","desk:free","run"],["collect","run","plan","map","shuffle","collect","run"],["read","run","open","read","run","live","open","read","run"],["run","work:cards","run","work:scroll","run"]],
  "workshop-repair-the-altered-mark":[["run","flip:2","run","reset","flip:6","run"],["run","damage:double","run","damage:last","run"],["run","mark:clean","run"],["run","loss:both","run"]],
  "workshop-choose-which-check-to-pay-for":[["run","scheme:crc","run","scheme:extended","run"],["run","damage:pair","run","scheme:extended","run","damage:single","run"],["run","scheme:extended","run"],["run","job:remote","run","scheme:extended","run"]],
  "workshop-send-the-same-request-once-more":[["run","lost:ack","run"],["send","hop","hop","hop","hop","hop","hop","run","timeout","send","hop","hop","hop","hop","hop","hop","run"],["run","job:increment","run","job:key","run"],["send","timeout","run","send","timeout","send","run"]],
  "workshop-keep-a-spare-ledger":[["event","inspect","promote","run","mistake","event","inspect","restore","run"],["backup","run","record","record","run"],["write","readReplica","run","heal","deliver","readReplica","promote","seal","promote","run"],["run","source:separate","run"]],
  "workshop-where-the-failure-begins":[["run","tag:first","run"],["run","mode:guard","run","cause:stamp","mode:raw","run","mode:guard","run"],["run","groups:none","run","handle:explain","run"],["run","cause:stamp","run","cause:missing","run"]],
  "workshop-which-light-stays-on":[["run","light:long","run"],["sail","sail","sail","sail","run","four","sail","run","long","six","sail","sail","sail","sail","run"],["run","repair:quick","run"],["run","chance:lower","run"]],
  "workshop-listen-for-the-busy-step":[["run","route:far","run"],null,["run","interval:short","run"],["run","improve:work","run","improve:wait","run"]],
  "workshop-test-one-ledger-setting":[["run","index:on","run"],["read","run","prepare","switch","read","run"],["run","index:on","run","size:long","run","index:off","run"],["run","guard:skip","run"]],
  "workshop-did-we-actually-time-the-work":[["run","machine:optimized","run","use:consume","run"],["run","count:10","run"],["run","order:b","run","start:warm","run"],["run","span:visitor","run"]],
  "workshop-how-much-more-work":[["run","size:64","run"],["run","size:64","run"],["run","way:binary","run","volume:middle","run","volume:absent","run"],["run","shelf:untidy","run","way:linear","run"]],
  "workshop-track-the-slow-path":[["tick","tick","tick","tick","run","split","tick","tick","tick","tick","run"],["run","rule:stall","run","rule:forward","run"],["advance","run","room","advance","advance","run","deep","advance","advance","advance","run"],["run","retrieval:none","run"]],
  "workshop-benchmarks-from-guild-orders":[["run","orders:large","run"],["run","items:same","run","order:alternate","run"],null,["run","span:all","run"]],
  "workshop-measures-that-answer-the-question":[["tick","run","tick","tick","tick","run","batch","tick","tick","tick","run"],["run","desk:west","run"],["run","desk:west","run"],["run","arrivals:crowd","run"]],
  "workshop-follow-the-cycles":[["run","device:B","run","work:Q","run","device:A","run"],["run","change:fewer","run","change:faster","run"],["run","place:forest","run"],["run","change:near","run","change:noWait","run"]],
  "workshop-the-work-that-cannot-be-shared":[["run","crew:four","run","crew:eight","run"],["run","sketch:short","run"],["run","plan:talk","run","plan:short","run"],["run","load:big","run"]],
  "workshop-machines-keeping-their-place":[["advance","advance","run","three","advance","advance","run"],["run","seed:three","run"],["connect","run","start","connect","close","reply","run"],["run","at:half","run","at:done","run"]],
  "workshop-count-the-same-panels":[["tick","run","tick","tick","tick","tick","tick","run"],["collect","run","a","a","b","b","c","c","tick","tick","collect","run"],["run","crew:three","run"],["run","count:many","run"]],
  "workshop-signals-and-marks":[["run","style:marks","run","time:half","run","style:needle","run"],["run","pulse:none","run","pulse:short","interval:fast","run"],["run","light:stronger","run","light:over","run"],["run","setting:fine","run","setting:wide","run"]],
  "workshop-a-clock-to-keep-bits":[["run","route:shared","run"],["one","run","clock","run","zero","run","clock","run"],["run","order:old","run"],["clock","run","shelf1","permit","clock","run","shelf0","other","clock","run"]],
  "workshop-gate-through-one-shift":[["run","place:stopped","run"],["request","clear","run","passed","shut","run"],["run","place:checking","run","place:stopped","run"],["request","blocked","clear","run","request","clear","passed","shut","end","request","run"]],
  "workshop-one-state-from-many-trails":[["red","run","blue","run"],["run","toggle","run"],["red","blue","run","red","run"],["run","rule:fixed","run"]],
  "workshop-trace-the-ledger-failure":[["run","sheet:broken","run","sheet:zero","run"],["run","policy:report","run"],["advance","run","advance","run"],["run","rule:missing","run","sheet:missing","run","sheet:four","run","sheet:broken","run"]],
  "workshop-overlapping-workbench-steps":[["tick","tick","tick","run","tick","tick","tick","run"],["run","pace:overlap","run","count:single","run"],["run","rule:stall","run","rule:forward","run"],["run","check:2","run"]],
  "workshop-more-hands-more-panels":[["run","workers:2","run","workers:4","run"],["run","workers:2","run","workers:4","run"],["run","workers:8","run"],["workers:8","run","workers:4","run"]],
  "workshop-layers-of-a-tool":[["run","sheet:spaces","run","sheet:zero","run","sheet:missing","run","sheet:broken","run"],["at:window","run","at:reader","run","at:keeper","run","at:shelf","run"],["shelf","run","window","reader","keeper","shelf","return","run"],["run","part:storage","run","part:bad","run"]],
  "workshop-requests-across-a-bridge":[["run","bridge:south","run","bridge:west","run","ask:weight","run"],["lookup","run","choose","send","lookup","deliver","run"],["south","run","timeout","run","reset","error","run","reset","north","run"],["run","bridge:west","run","reply:lost","run"]],
  "workshop-sum-and-carry-gates":[["run","b:on","run","a:on","run"],["add:011","run","add:101","add:110","add:111","run"],["run","form:pairs","run"],["run","p:XOR","sum:XOR","run"]],
  "workshop-languages-and-reading-tools":[["run","rule:changed","run","rule:normal","guide:hill","run"],["run","guide:hill","run"],["run","label:generic","run","label:full","run"],["run","notice:text","run"]],
  "workshop-readable-structure-and-formats":[["run","view:sections","run"],["run","locale:day","run"],["advance","run","back","run","advance","advance","run"],["run","unit:yen","run"]],
  "workshop-names-and-roles":[["run","card:copy","run"],["run","job:device","run"],["run","card:copy","run"],["run","card:known","run"]],
  "workshop-letters-in-shared-records":[["run","card:accent","run"],["run","card:foreign","run","card:broken","run"],["run","mode:normalize","run"],["run","unit:visible","run"]],
  "workshop-design-a-delivery-language":[["run","method:steps","run"],["run","layout:missing","run","layout:normal","run"],["run","method:reverse","run"],["run","herb:moon","place:mountain","run","place:river","run"]],
  "workshop-one-binary-two-hosts":[["run","card:zero","run","card:four","run","card:text","run","card:fraction","run"],["run","label:known","run","card:number","run"],["run","place:hill","run"],["run","place:old","run"]],
  "workshop-energy-across-a-language-tool":[["run","plan:tuned","run","count:many","run","plan:basic","run"],["run","reuse:keep","run","job:changed","run"],["run","intake:clear","run"],["run","scope:delivery","run","scope:making","run"]],
  "workshop-choose-a-verification-method":[["run","method:model","run","job:loads","method:rule","run"],["run","place:hill","run","label:hill","run"],["test","run","fix","test","run"],["run","choose:safety","run"]],
  "workshop-four-design-questions":[["run","plan:independent","run"],["run","work:tie","run","item:sign","run","work:polish","run"],["run","unit:seconds","run","unit:minutes","run"],["run","plan:batch","run","count:three","run"]],
  "workshop-checks-at-the-boundary":[["run","slot:second","run","slot:empty","run"],["move","old","run","new","run"],["run","owner:new","slot:empty","run","slot:first","run","permit:yes","run"],["run","slot:second","run"]],
  "workshop-language-translation-costs":[["run","plan:prepare","run"],["run","plan:prepare","run"],["run","plan:prepare","run","count:many","run","plan:direct","run"],["run","plan:during","run"]],
  "workshop-same-choice-after-mapping":[["run","size:large","run","tool:size","run"],["run","tool:size","run"],["run","side:right","run"],["run","tool:size","run"]],
  "workshop-one-worker-at-a-time":[["run","start:both","run"],["run","rule:loose","run"],["north","run","south","run"],["north","run","south","run","leave","run","south","run"]],
  "workshop-allocation-with-proof":[["run","rule:fit","run"],["run","order:surplus","run"],["run","order:empty","run","order:equal","run"],["run","order:surplus","run"],["run","order:surplus","run"]],
  "workshop-witness-in-tests":[["run","version:new","run","input:three","run"],["run","version:new","run"],["search","run","save","run","repair","retry","run"],["run","version:new","run"]],
  "workshop-functions-with-free-names":[["run","label:fresh","run"],["run","turns:two","run"],["advance","run","advance","advance","run","advance","run"]],
  "workshop-induction-through-trees":[["run","leaf:four","run"],["run","join:both","run"],["run","tree:three","run"],["run","rule:times","run"]],
  "workshop-types-along-a-step":[["run","left:signal","run"],["advance","run","advance","run"],["run","card:jam","run","card:work","run"],["run","card:flag","run"]],
  "workshop-proofs-and-sized-rows":[["run","seal:both","run","rule:either","seal:water","run"],["first","run","second","run"],["run","count:three","run","count:empty","run"],["run","count:two","run","count:empty","size:empty","run"]],
  "workshop-rules-and-storage":[["run","sign:include","run","expression:missing","run"],["write","run","read","add","run","write","run"],["run","room:inside","run"],["run","start:empty","run"]],
  "workshop-four-views-of-rules":[["advance","run","advance","run"],["run","start:one","run","start:two","run","start:three","run"],["run","goal:two","run"],["run","card:note","run"]],
  "workshop-preserved-receipts":[["run","moment:middle","run"],["run","update:good","run"],["empty","run","full","move","run","move","move","run"],["run","update:move","run"]],
  "workshop-possible-path-conditions":[["run","path:low","run"],["run","path:low","result:four","run","result:big","run"],["run","input:three","run","input:eight","run"],["run","limit:all","run","result:big","run"]],
  "workshop-delayed-decisions":[["run","timing:needed","run","choice:off","run"],["run","timing:needed","run"],["take","take","run","take","run","take","take","run"]],
  "workshop-modular-workbenches":[["run","link:common","run"],["run","policy:wrong","run","policy:alternate","run"],["run","link:values","run"]],
  "workshop-system-library-links":[["run","label:measure","run","tail:marked","run"],["run","card:lantern","run","card:inside","run"],["run","place:hill","run","label:hill","run"]],
  "workshop-changing-language-needs":[["run","layout:changed","run","find:mark","run"],["ask","run","local","run","arrive","continue","run"],["run","tool:count","run"]],
  "workshop-consistent-defaults":[["run","order:name","run","action:write","run","order:arrival","run"],["run","order:name","run","action:write","order:skip","run","order:name","run"],["run","design:separate","run"],["run","focus:ease","run"]],
  "workshop-defined-rounds":[["run","when:after","run","limit:three","run"],["run","unread:skip","run","broken:skip","run"],["work","run","begin","test","work","run","count","test","work","count","test","run"]],
  "workshop-expression-rules":[["run","group:add","run"],["run","group:right","run"],["run","group:add","run"],["run","order:grow","run"]],
  "workshop-writing-as-pattern-or-rule":[["run","card:map","run","card:short","run","card:extra","run"],["run","card:map","run","card:extra","run"],["run","mode:calculate","run","stock:nine","run"],["run","tool:sort","run","task:increase","tool:add","run"]],
  "workshop-checked-stock-rules":[["run","amount:one","run"],["run","work:negative","run","work:normal","run"],["run","gate:check","run","value:good","run"]],
  "workshop-task-languages":[["run","threshold:four","sort:bright","run"],["run","columns:both","run"],["run","level:edge","run","level:bright","run"],["run","mode:previous","run"],["run","rule:both","run","request:yes","run","ready:no","run","request:no","run"]],
  "workshop-parallel-workrooms":[["left","run","merge","run","right","merge","run"],["run","place:rooms","run","courier:send","run"],["run","plan:pairs","run"],["run","tables:four","run","load:grow","run"]],
  "workshop-three-rule-actions":[["run","card:map","run","card:torn","run"],["run","operation:calculate","run","operation:confirm","run"],["run","amount:five","run"]],
  "workshop-restarted-routes":[["run","card:torn","run"],["first","run","again","run","more","run"],["run","stock:empty","run"],["run","job:resume","run","job:empty","run"]],
  "workshop-two-character-tools":[["run","order:light","bell:on","run","tool:tower","run"],["run","kind:lamp","run","kind:book","run"],["run","stand:ice","run","item:map","stand:wood","run"],["run","stand:wood","run"]],
  "workshop-modelled-machines":[["run","ready:yes","run"],["run","machine:bridge","run"],["turn","run","inspect","turn","run","safe","wrong","run","lower","run"],["run","rule:full","run"]],
  "workshop-two-machine-codes":[["fold","run","replace","fold","branch","etch","join","run"],["run","machine:turn","run","input:zero","run","machine:straight","run"],["run","part:wrong","run","part:add","run","input:zero","run","input:below","run"]],
  "workshop-agreed-call-slots":[["run","device:wind","run"],["run","route:aligned","run","device:wind","run"],["run","tool:tall","run"],["begin","run","return","run","clear","run"]],
  "workshop-less-machine-work":[["run","order:correct","run","machine:fused","order:fused","run"],["loadA","loadB","add","run","wait","add","other","run","reset","loadA","loadB","other","add","run"],["run","b:r2","c:spill","run"],["run","plan:short","run","job:marks","plan:full","run","plan:short","run"]],
  "workshop-reviewed-suggestions":[["run","spaces:trim","run","order:arrival","run"],["run","candidate:letters","card:arrival","run","candidate:clean","run","card:padding","run","card:empty","run"],["run","candidate:clean","run","scope:tested","run"]],
  "workshop-intervening-calls":[["run","effect:write","run"],["run","evidence:read","run","evidence:separate","run"],["run","evidence:read","run"],["run","helper:call","run"]],
  "workshop-independent-iterations":[["run","bench:chain","run"],["run","first:three","second:two","run","bench:chain","run","first:one","run"],["run","bench:chain","run","plan:wait","run"]],
  "workshop-lock-evidence":[["run","record:locked","run","record:signal","run","record:reads","run"],["read","run","write","signal","run","read","run"],["run","plan:borrow","run"]],
  "workshop-possible-aliases":[["run","order:follow","run"],["oil","run","copy","run","news","run"],["run","pair:oil","run","pair:news","run"],["run","target:news","run"]],
  "workshop-flow-rounds":[["run","round:two","run","stop:body","run"],["run","stop:start","run","stop:test","run"],["round","run","round","run","round","run"],["run","direction:back","run"]],
  "workshop-possible-branches":[["run","permit:yes","run"],["run","order:yes","run","permit:yes","order:no","run","order:yes","run"],["run","rule:short","run","permit:yes","run"],["run","permit:no","run"]],
  "workshop-two-inspections":[["run","sheet:boxes","run","focus:writes","sheet:steps","run"],["run","input:cancel","run"],["run","guard:fixed","run"],["run","input:cancel","run","view:plan","run"]],
  "workshop-joined-definitions":[["path:east","join:closed","run","join:open","run","path:west","run"],["run","pickup:arrived","run","path:east","run"],["run","path:west","run","path:east","cargo:none","run","path:west","run"],["run","track:amount","run","track:road","origin:east","run"]],
  "workshop-bounded-claims":[["run","budget:four","run","task:repeat","run"],["run","claim:widened","run","claim:all","run"],["run","mode:widen","run"],["run","claim:widened","run","claim:all","run"]],
  "workshop-reused-call-frames":[["run","method:ordinary","run","method:tail","run"],["ordinary","advance","run","advance","advance","advance","run","tail","advance","run","advance","run"],["copy","work","run","original","work","run"],["send","run","work","run","return","run"]],
  "workshop-energy-balance":[["run","wheel:quick","run","wheel:strong","run"],["run","wheel:quick","intake:muddy","run","intake:clear","run"],["run","method:book","run","method:scan","count:many","run","method:book","run"],["run","scope:run","batch:full","run","scope:build","run"]],
  "workshop-machine-trays":[["box","wall","test","run","storage","rule","book","task","tray","tag","wall","test","run"],["call","increment","call","increment","call","run","return","run","return","return","run"],["step","step","step","run","step","step","run","step","step","run"],["inspect","run","free","run","judge:dangling","clear","run"]],
  "workshop-branching-machine":[["test","run","back","test","run"],["zero","run","some","run","join","run"],["step","run","round","run","round","run","round","round","run"],["negative","run","zero","run","one","run","three","run","four","run"]],
  "workshop-tile-addresses":[["run","location:second","run","way:indirect","run","way:indexed","row:one","column:two","run"],["column:two","run","row:one","column:zero","run","column:two","run"],["part:power","run","box:second","run","box:first","part:next","run"],["run","kind:list","run","kind:next","run","kind:tool","run"]],
  "workshop-travelling-code":[["copy","run","tag","edit","run"],["end","run","length","run"],["start","west","run","edit","west","run","east","run"],["low","test","run","connect","test","run","high","connect","test","run"]],
  "workshop-woven-records":[["name","run","text","run","both","run"],["caller","run","worker","run","both","run"],["read","enable","write","run","reset","compile","read","enable","write","run","reset","load","read","enable","write","run"],["plain","run","compile","run","load","run"]],
  "workshop-marked-tools":[["run","entry:clerk","run","tool:repair","run","tool:read","run"],["run","mode:mark","run","mode:drafted","run","use:yes","run"],["entry:clerk","run","scope:repair","entry:direct","run","entry:clerk","run"]],
  "workshop-reservation-models":[["batch","run","notice","deliver","deliver","deliver","deliver","run","box","deliver","run","deliver","deliver","deliver","take","take","take","take","run"],["write","run","retry","run"],["same","run","order","run"],["lock","run","box","run","split","run"]],
  "workshop-advice-paths":[["run","scope:write","run","job:write","run"],["run","event:fail","run"],["run","event:fail","run","event:hold","run"]],
  "workshop-packet-load":[["run","size:eight","run"],["run","size:eight","run","size:four","run"],["run","size:two","run","size:four","run","size:eight","run"],["size:eight","run","size:one","run","need:all","size:eight","run","need:both","size:four","run"]],
  "workshop-compute-places":[["job:road","run","job:counter","run","job:compute","station:studios","run","job:phase","station:mirror","run","job:road","station:lantern","run"],["run","staff:two","run","load:seven","staff:three","run","load:two","run","staff:one","run"],["run","people:two","run","place:far","run"],["run","way:again","run","way:turn","run"],["link:outage","run","rule:nearby","run","link:restored","run"]],
  "workshop-joined-batches":[["start","left","join","run","right","join","run"],["measure","run","split","measure","run"],["test","run","odd","drop","test","run","keep","test","run","empty","test","run"],["add","run","right","add","run","subtract","run","left","subtract","run"]],
  "workshop-archive-api":[["verify","run","source","run","copy","verify","run"],["copy","run","copy","run"],["bridge","run","forest","run","copy","forest","run"],["find","source","copy","check","test","run","reset","source","find","copy","check","closed","test","run","open","test","run"]],
  "workshop-guarded-tray":[["hold","put","run","wait","put","run"],["empty","check","run","put","check","take","run"],["notify","inspect","run","unlock","inspect","run"],["start","confirm","run","add","confirm","run","finish","confirm","run"]],
  "workshop-ordered-memory":[["Ry","run","Wx","Ry","Wy","Rx","run","reset","Wx","Wy","Ry","Rx","run"],["none","run","together","run","separate","run"],["signal","write","read","run","loose","look","run","signal","read","run"],["test","run","take","test","run","guides","test","run","bare","test","run"]],
  "workshop-waiting-results":[["wait","tags","run","leave","tags","run"],["suspend","tags","run","reply","run","return","resume","run"],["pending","run","success","run","failure","run"],["tags","run","ask","tags","run","success","run","reset","ask","failure","run"]],
  "workshop-confirmed-parcels":[["send","run","take","run"],["first","second","run","take","run","take","run"],["first","run","retry","run","second","run"],["two","run","one","run"]],
  "workshop-quiet-relays":[["wait","run","lost","wait","run","delayed","wait","run","wait","run"],["send","inspect","run","deliver","inspect","run","finish","inspect","run"],["inspect","run","give","finish","inspect","run"],["send","run","read","run","tidy","run"]],
  "workshop-two-tower-accord":[["one","run","two","run"],["ask","run","offer","run","send","run"],["old","run","few","run","enough","run"],["none","run","one","run","two","run"]],
  "workshop-two-news-sources":[["bell","run","normalize","listen","bell","run","timer","run"],["bell","run","timer","run","red","run"],["bell","timer","red","test","run","reset","bell","red","timer","test","run"]],
  "workshop-signal-subscriptions":[["north","next","next","next","run","reset","north","south","next","next","next","run"],["before","run","after","run"],["next","run","next","next","run","next","run","stop","next","run"],["north","south","next","next","late","run","next","run","next","stop","next","run"]],
  "workshop-brief-signals":[["run","light:long","run"],["site:map","run","site:board","run","site:map","signal:unfold","run","site:cart","signal:obstacle","run","site:desk","signal:request","run"],["run","when:late","run","record:on","run"]],
  "workshop-patterned-notices":[["prefix:on","run","digits:on","color:on","run"],["run","way:one","run","way:ordered","run"],["run","view:colors","run"],["run","kind:order","run","kind:colors","run","set:removed","run"]],
  "workshop-checked-scripts":[["counts","run","roster","run"],["missing","run","invalid","run","empty","run","normal","run"],["early","run","reset","review","post","run","normal","review","post","run"]],
  "workshop-pipe-status":[["count","read","sort","test","run","reset","read","sort","count","test","run"],["separate","run","mixed","run"],["test","run","whole","test","run","finish","test","run"],["start","start","run","finish","run","next","run"]],
  "workshop-archive-streams":[["read","run","empty","read","run"],["replace","run","reset","append","run"],["read","run","existing","protected","run","missing","protected","run"]],
  "workshop-lantern-facts":[["inspect","run","bridge","inspect","run"],["lit","run","permit","run","all","run"],["bridge","ask","run","publish","ask","run"]],
  "workshop-parcel-lists":[["close","join","run","reset","join","close","run"],["tail","next","next","next","run","head","next","next","next","run"],["test","run","empty","test","run","duplicate","test","run"],["all","run","group","run","distinct","run","gate","all","run","group","run"]],
  "workshop-reused-records":[["write","write","write","write","run","reuse","write","write","write","write","run"],["count","count","run","memo","count","run","count","run"],["all","run","prune","run","six","prune","run"],["memo","test","run","plain","prune","test","run","memo","test","run"]],
  "workshop-rules-as-input":[["run","rule:lit","run"],["sum:yes","run","sum:no","order:yes","run","sum:yes","run"],["run","rule:memorized","run","rule:two","run","rule:memorized","cases:new","run","rule:two","run"],["run","permit:lit","stones:three","route:two","run"]],
  "workshop-copper-route":[["copy","run","sum","run","mark","run"],["bridge","carry","run","forest","carry","run"],["next","run","next","run","next","run"],["four","run","five","run","six","run"]],
  "workshop-stamped-routes":[["next","run","next","run","next","run"],["pick","stop","look","test","run","reset","pick","look","stop","test","run"],["none","run","late","run","early","run"],["ledger","run","field","run","bridge","field","run"]],
  "workshop-spirits-and-properties":[["run","scope:all","run"],["run","a:yes","run","a:no","b:yes","run","a:yes","run"],["run","rule:either","run","rule:noBlue","run"],["run","a:B","b:B","run","a:A","run"]],
  "workshop-two-step-clauses":[["second:forest","run","second:bridge","run"],["run","middle:forest","run","to:market","run"],["run","from:tower","run","rule:both","run"],["second:yes","run","first:yes","run","mark:yes","run"]],
  "workshop-labeled-lamps":[["adjust","run","lamp","adjust","run"],["display","run","stamp","run","lamp","stamp","run"],["tag","run","raise","run","ledger","run"]],
  "workshop-swappable-tools":[["test","run","tint","test","run","log","test","run","tint","test","run"],["before","test","run","after","test","run"],["light","red","run","light","light","run"],["pattern","run","parts","run"]],
  "workshop-inherited-tools":[["light","test","run","record","festival","test","run"],["stop","run","pass","run"],["festival","run","mirror","run"],["festival","run","joined","run"]],
  "workshop-shared-promises":[["unfinished","run","lamp","run","tower","run"],["tower","run","mount","lamp","run"],["lamp","run","unfinished","run","tower","run"],["bare","run","light","run","archive","run"]],
  "workshop-inventory-robot-camera-observations-and-delete-data-without-a-defined-purpose":[["watch","run","count","run","incident","run","advance","run"],["request","run","checks","ask","run","recipient","period","ask","run"]],
  "workshop-trace-an-assisted-news-draft-to-evidence-and-assign-editorial-accountability":[["west","run","east","run","revise","run"],["publish","run","source","review","disclose","desk","publish","run","correct","run"]],
  "workshop-evaluate-native-and-shared-mobile-development-for-ordinary-and-device-specific-work":[["show","run","share","show","run"],["ring","run","fit","ring","run","update","ring","run"]],
  "workshop-protect-a-mobile-ferry-booking-with-server-side-authorization":[["public","run","private","run","owner","private","run"],["expire","update","run","valid","blank","update","run","filled","update","run","update","run"]],
  "workshop-collect-permitted-motion-samples-and-log-each-mobile-batch-once":[["measure","run","allow","measure","run","turn","measure","run","wait","measure","run"],["send","run","reach","send","run","send","run"]],
  "workshop-keep-call-confirmation-and-message-delivery-states-separate-on-a-mobile-device":[["open","run","cancel","run","open","call","run","letter","run"],["queue","run","accept","run","retry","run","deliver","run","read","run"]],
  "workshop-choose-a-stop-using-location-permission-accuracy-and-a-ferry-data-api":[["look","run","approx","look","run","precise","look","run","far","look","run"],["east","fetch","run","west","fetch","run","cut","fetch","run"]],
  "workshop-keep-a-mobile-ar-route-marker-aligned-and-offer-a-non-camera-guide":[["look","run","turn","look","run","anchor","look","run"],["look","run","dark","look","run","deny","guide","run"]],
  "workshop-adapt-a-mobile-schedule-to-window-width-text-size-and-changing-device-use":[["layout","run","wide","layout","run","half","layout","run"],["pick","tap","run","rotate","key","run","disconnect","key","run"]],
  "workshop-test-a-mobile-slip-after-rotation-permission-changes-and-process-restart":[["choose","rotate","run","revoke","run","ask","cut","restart","run"],["observe","run","sim","rotate","observe","run","field","weak","observe","run"]],
  "workshop-balance-a-mobile-sensor-upload-budget-against-a-notification-deadline":[["try","run","together","try","run","half","try","run"],["send","run","split","send","run","late","send","run"]],
  "workshop-separate-screen-state-and-persistent-repository-data-in-a-mobile-notice":[["ask","run","fetch","run","choose","send","close","run","reopen","run","confirm","run"],["cut","read","run","second","read","run","first","cache","read","run","connect","read","run"]],
  "workshop-keep-public-schedules-separate-from-private-web-booking-records":[["public","run","owner","book","run","seal","guest","book","run","owner","book","run"],["check","run","cancel","check","run","reset","minimal","log","run","cancel","next","check","run","reset","next","check","run"]],
  "workshop-trace-data-residency-access-and-deletion-through-web-service-copies":[["local","run","backup","run","public","run","desk","run"],["delete","run","clean","run","restore","run","filter","restore","run","age","run"]],
  "workshop-choose-a-semantic-document-structure-and-a-native-control-for-a-notice":[["scan","run","mark","scan","run","label","scan","run"],["toggle","toggle"]],
  "workshop-review-a-web-notice-for-text-contrast-keyboard-focus-and-control-names":[["measure","run","dark","measure","run"],["inspect","run","name","inspect","run","tab","activate","run","tab","activate","run"]],
  "workshop-keep-a-small-mobile-notice-usable-with-minimal-device-permissions":[["inspect","run","stack","inspect","run","select","close","reopen","run"],["manual","run","near","deny","run","near","allow","run","revoke","manual","run"]],
  "workshop-match-a-mobile-language-toolchain-and-device-test-to-a-harbor-app":[["try","run","late","try","run","old","early","try","run","fallback","try","run"],["try","run","wrap","try","run","actual","try","run"]],
  "workshop-turn-online-and-offline-traveler-needs-into-testable-web-requirements":[["open","run","cut","open","run","empty","open","run"],["present","run","change","run","owner","change","run"]],
  "workshop-request-a-bounded-page-of-ferry-times-and-handle-an-interrupted-mobile-connection":[["read","run","next","run","outer","read","run","cut","read","run","restore","east","read","run"],["send","run","restore","check","run","send","run"]],
  "workshop-select-a-web-framework-and-hosting-boundary-for-two-notice-services":[["check","run","counters","check","run","reuse","check","run"],["test","run","work","test","run","store","roles","test","run"]],
  "workshop-choose-between-resource-requests-events-and-on-demand-processing-for-harbor-work":[["ask","run","receive","repeat","dispatch","run","reset","ledger","receive","repeat","dispatch","run"],["start","run","reset","prepare","start","run","reset","prepare","store","start","move","start","run","reset","many","prepare","start","run"]],
  "workshop-choose-between-a-shared-software-service-and-an-installed-counter-tool":[["reserve","read","run","local","read","run","copy","read","run"],["disconnect","read","run","local","read","run","connect","copy","read","run"]],
  "workshop-compose-independent-timetable-and-booking-services-and-check-failure-isolation":[["halt","ask","run","independent","ask","run","gate","ask","run"],["read","run","book","run","resume","book","run"]],
  "workshop-assign-document-style-interaction-and-server-processing-to-the-right-web-layer":[["paint","run","heading","run","switch","west","run"],["first","run","second","run","refresh","run"]],
  "workshop-reuse-a-web-component-with-two-timetable-api-responses":[["east","run","west","run"],["decode","run","rename","decode","run","extend","decode","run"]],
  "workshop-make-a-list-of-commands-easy-to-select-with-different-pointing-devices":[["open","next","escape","run","open","next","choose","run","route","tab","follow","run"],["try","run","wide","try","run","narrow","mouse","try","run"]],
  "workshop-make-an-error-and-its-recovery-visible-without-relying-on-color":[["pointer","run","key","run","named","listen","run"],["submit","run","select","explain","submit","run","place","submit","run"]],
  "workshop-keep-an-immersive-exhibit-easy-to-stop-and-clear-of-obstacles":[["turn","run","steady","turn","run","still","pause","run"],["start","run","clear","start","run","intrude","run","seat","start","stop","run"]],
  "workshop-open-a-confirmation-window-and-return-to-the-tool-that-opened-it":[["cancel","run","confirm","run"],["inspect","run","visible","inspect","run","match","quiet","inspect","run"]],
  "workshop-plan-a-motion-recording-that-can-include-each-performer":[["try","run","wide","try","run","wheel","staff","try","run"],["try","run","rest","try","run","separate","try","run"]],
  "workshop-choose-which-sensors-track-a-head-body-and-hand":[["walk","run","head","walk","run","body","hand","walk","run"],["dim","watch","run","outer","watch","run","screen","watch","run","backup","watch","run"]],
  "workshop-line-up-two-step-recordings-and-add-a-keyframed-flourish":[["blend","run","align","blend","run","right","blend","run"],["blend","run","all","blend","run","arm","blend","run"]],
  "workshop-balance-spring-forces-and-restore-the-distance-between-cloth-pins":[["measure","run","balance","measure","run","right","measure","run"],["slide","run","reset","fix","run","reset","pin","fix","run"]],
  "workshop-keep-a-sleeve-round-while-two-joints-twist":[["apply","run","left","apply","run","half","gentle","apply","run"],["apply","run","turn","apply","run","left","apply","run"]],
  "workshop-blend-face-shapes-and-correct-an-elbow-by-its-pose":[["smile","apply","run","open","apply","run","relax","apply","run"],["apply","run","follow","apply","run","straight","fixed","apply","run","follow","apply","run","bent","apply","run"]],
  "workshop-make-a-flag-move-with-repeatable-and-smooth-gradient-noise":[["sample","run","half","sample","run","edge","sample","run"],["reel","run","detail","reel","run","repeat","run"]],
  "workshop-guide-a-flock-with-three-local-steering-rules":[["separate","run","align","run","gather","run"],["measure","run","limit","measure","run","fly","run"]],
  "workshop-carry-sediment-down-a-heightfield-and-check-what-was-deposited":[["advance","run","advance","run","advance","run"],["flow","run","flow","run","reset","open","flow","run"]],
  "workshop-advance-a-ripple-and-keep-track-of-water-flowing-between-cells":[["advance","run","advance","run","short","advance","run"],["long","pour","run","short","pour","run","pour","run"]],
  "workshop-see-whether-a-point-or-two-edges-really-touch-in-three-dimensions":[["measure","run","raise","measure","run","outside","measure","run"],["measure","run","lower","measure","run","shorten","measure","run"]],
  "workshop-move-a-rigid-lantern-and-calculate-its-twist":[["push","run","strong","push","run","left","push","run"],["push","run","below","push","run","middle","push","run"]],
  "workshop-improve-the-valley-plan-by-combining-differences":[["forward","run","back","run"],["spacing","compare","run","width","compare","run"],["first","simulate","run","repeat","run","second","simulate","run"]],
  "workshop-leave-one-fewer-tag-or-half-the-shelf-after-each-step":[["insert","run","insert","run"],["inspect","right","run","inspect","right","inspect","left","inspect","run"],["linear","run","half","run"]],
  "workshop-combine-the-two-small-patterns-into-one-spectrum":[["blocks","run","alternate","run"],["plain","run","rotate","run"],["pattern","compare","run","single","compare","run"]],
  "workshop-check-every-cargo-combination-that-fits-the-cart":[["next","run","rest","run"],["cloth","tools","weigh","run","tools","oil","weigh","run"],["four","count","run","five","count","run","ten","count","run"]],
  "workshop-review-seven-specialized-ways-to-solve-archive-tasks":[["take","run","repair","run"],["ones","run","reverse","run","ones","tens","run"],["inspect","run","bridge","inspect","run"],["a","c","run","b","c","d","run"],["front","run","back","run"],["b","a","check","run","c","check","run"],["short","run","long","run","wrong","run"]],
  "workshop-compare-two-ways-the-council-accepts-a-ledger":[["left","run","right","rejected","select","run"],["east","stale","run","west","run"],["work","measure","run","stake","measure","run"]],
  "workshop-choose-a-structure-and-follow-what-its-operations-change":[["position","run","lookup","run","presence","run"],["stack","take","run","queue","take","run","priority","take","run"],["unlink","run","cut","run","add","run"],["field","run","slot","run","tooMuch","run","reserve","run"]],
  "workshop-pick-an-archive-design-the-next-keeper-can-maintain":[["range","run","insert","run","key","run"],["existing","setup","test","handoff","run","new","setup","test","handoff","run"],["ties","swap","sort","run","ties","insert","sort","run","near","sort","run","reverse","sort","run"]],
  "workshop-keep-one-entry-for-each-kind-of-flower":[["violet","run","violet","rose","run"],["common","run","only","run","all","run"],["small","marks","run","wide","marks","run","names","run"]],
  "workshop-follow-a-tree-path-or-check-every-branch":[["deep","step","step","step","run","near","step","step","step","step","run"],["deep","finish","run","near","finish","run","guided","finish","run"],["deep","finish","run","near","finish","run"]],
  "workshop-choose-the-branch-and-replace-a-tree-root":[["left","inspect","run","reset","right","left","inspect","run"],["large","run","small","run"],["last","run","middle","run"]],
  "workshop-choose-what-a-balanced-tree-must-keep-true":[["inspect","run","rotate","inspect","run"],["inspect","run","top","left","inspect","run","left","inspect","run"],["take","inspect","run","swapRight","swapChild","inspect","run"]],
  "workshop-keep-finding-keys-after-two-records-choose-the-same-slot":[["chain","one","six","eleven","run","linear","one","six","eleven","run"],["empty","find","run","mark","find","run"],["copy","find","run","rehash","find","run"]],
  "workshop-read-the-same-routes-from-a-list-and-a-grid":[["out","run","back","run"],["list","run","add","grid","run"],["sparse","scan","run","dense","scan","run"]],
  "workshop-read-the-right-value-from-a-row-column-or-string":[["quantities","second","read","run","names","second","read","run"],["units","count","run","points","count","run","clusters","count","run"],["rows","slot4","read","run","columns","slot4","read","run","slot2","read","run"]],
  "workshop-unhook-a-card-without-breaking-its-neighbors":[["next","next","next","run","double","prev","run","loop","next","run"],["tieNext","back","run","tiePrev","detach","forward","back","run"],["removeRed","inspect","run","removeBlue","inspect","run"]],
  "workshop-compare-the-two-guild-calculators-under-the-same-test":[["short","compare","run","equal","compare","run"],["near","measure","run","switch","measure","run"],["bench","measure","measure","run","full","measure","measure","run"]],
  "workshop-find-a-record-without-knowing-which-shelf-holds-it":[["change","findA","run","remove","findB","run"],["blank","run","absent","run"],["sorted","write","find","run","bucket","write","find","run"]],
  "workshop-accept-each-warehouse-order-only-once":[["west","run","east","run","changed","run"],["over","confirm","run","fits","confirm","run"],["pay","payAgain","run","cross","run","open","cross","run"]],
  "workshop-average-deliveries-of-small-and-very-large-values":[["deliver","receive","average","run","deliver","receive","deliver","receive","average","run"],["ordinary","measure","run","exact","measure","run"],["small","local","measure","run","split","measure","run","large","local","measure","run","split","measure","run"]],
  "workshop-trace-four-rays-against-the-glass-sphere":[["world","run","relative","run"],["center","run","near","edge","run","outer","run"],["scan","run","slide","scan","run"]],
  "workshop-move-waiting-jobs-to-the-first-free-workbench":[["finish","run","reset","tick","crate","tick","rush","finish","run"],["tick","crate","tick","rush","tick","run","reset","tick","rush","tick","run"],["tick","rush","return","run","tick","tick","return","run"]],
  "workshop-share-the-edge-temperatures-before-the-next-tick":[["right","run","share","right","run"],["share","left","advance","run","right","advance","run"],["share","left","right","advance","compare","run","share","left","right","advance","compare","run"]],
  "workshop-split-the-guilds-logic-puzzle-into-two-cases":[["red","run","noRed","run"],["red","run","noRed","run","noBlue","red","noRed","run"],["white","test","run","plain","test","run"]],
  "workshop-merge-sorted-piles-and-check-when-helpers-pay-off":[["left","right","right","run","reset","left","right","left","right","left","right","run"],["small","one","measure","run","two","measure","run","large","one","measure","run","two","measure","run"],["draft","run","combine","publish","search","run"]],
  "workshop-mark-the-next-trail-frontier-without-counting-a-place-twice":[["entry","run","bridge","forest","run"],["bridge","forest","run","combine","run"],["advance","advance","advance","run","shortcut","compare","run"]],
  "workshop-choose-where-to-run-each-kind-of-guild-work":[["bell","run","arrive","tags","scale","run"],["local","measure","run","towers","measure","run","rental","measure","run"],["out","measure","run","serial","measure","run","many","measure","run"]],
  "workshop-check-the-matrix-totals-on-more-than-one-calculator":[["row1","col1","fill","run","col2","fill","row2","fill","col1","fill","run"],["large","one","minus","other","sum","run","reset","large","minus","one","other","sum","run","reset","one","large","other","minus","sum","run"],["small","far","measure","run","small","near","measure","run","big","far","measure","run"]],
  "workshop-start-a-calculation-when-a-message-reaches-the-workshop":[["wait","run","blue","wait","wait","wait","run"],["advance","oldest","run","reset","advance","stamp","advance","advance","stamp","run"],["piece","run","piece","run"]],
  "workshop-finish-the-running-total-one-round-at-a-time":[["forward","run","separate","forward","run"],["advance","run","forward","advance","forward","advance","run"],["reverse","advance","run","forward","advance","reverse","advance","run"]],
  "workshop-find-why-the-guild-ledger-stops-answering":[["probe","run","west","write","probe","run"],["west","read","run","write","read","run"],["write","run","west","east","next","run","east","read","run"]],
  "workshop-judge-the-fastest-open-route-before-advising-travelers":[["fewest","run","quickest","run"],["close","all","run","nearest","run"],["shop","all","nearest","run","bank","all","nearest","run"]],
  "workshop-send-the-same-jobs-in-smaller-or-larger-bundles":[["bundle:1","run","bundle:16","run"],["bundle:4","run","bundle:16","run","bundle:8","run"],["rule:full","run","rule:deadline","run"]],
  "workshop-reuse-a-workbench-instead-of-setting-it-up-for-each-order":[["setup","run","work","work","run"],["each","measure","run","reuse","measure","run"],["first","second","run","clear","second","returnTools","run"]],
  "workshop-read-the-checkers-evidence-for-the-guild-gate":[["north","run","south","run"],["unlimited","scan","run","limited","scan","run","fair","scan","run"],["scan","run","jam","scan","run"]],
  "workshop-generate-orders-that-might-overfill-the-waiting-shelf":[["eastCheck","eastPlace","westCheck","westPlace","run","reset","eastCheck","westCheck","eastPlace","westPlace","run"],["separate","scan","run","together","scan","run"],["save","replay","run","together","replay","run"]],
  "workshop-compare-the-time-and-energy-of-many-calculating-benches":[["benches:1","run","benches:3","run"],["bundle:1","run","bundle:40","run","bundle:20","run"],["reply:1","run","reply:4","run"]],
  "workshop-estimate-workbench-space-before-running-the-jobs":[["kind:small","run","kind:large","run"],["large:4","run","large:3","run"],["arrival:spread","run","arrival:together","run"]],
  "workshop-keep-the-original-order-while-work-finishes-out-of-order":[["open","write","close","run","open","close","run"],["red","blue","wait","run","green","wait","wait","run"],["blue","green","red","run","reset","red","blue","green","run"]],
  "workshop-check-what-must-stay-true-before-publishing-the-total":[["redWest","redEast","check","run","redEast","blueEast","greenWest","check","run"],["one","east","join","run","add","join","run"],["west","publish","run","east","decide","publish","run"]],
  "workshop-test-the-counter-when-two-workers-write-together":[["readEast","readWest","writeEast","writeWest","run","reset","readEast","writeEast","readWest","writeWest","run"],["readEast","readWest","mark","run","writeEast","writeWest","mark","run"],["writeOnly","scan","run","whole","scan","run"]],
  "workshop-measure-waiting-and-throughput-at-a-busy-counter":[["arrive","tick","run","tick","run"],["arrive","finish","run","two","arrive","finish","run"],["arrive","arrive","finish","run","reset","arrive","finish","arrive","finish","run"]],
  "workshop-end-the-other-calculations-after-a-number-error":[["boxes","divide","run","reset","divide","stop","run"],["west","report","run","east","report","run"],["wait","wait","run","wait","run","reset","reject","wait","run"]],
  "workshop-test-whether-every-waiting-visitor-can-enter":[["north","south","run","reset","limit","north","south","run"],["south","exit","south","exit","run","north","exit","run"],["next","exit","next","exit","run","turn","next","exit","run"]],
  "workshop-stop-the-other-searches-after-finding-the-right-part":[["east","run","west","select","north","run"],["north","east","report","run","step","report","run"],["early","cancel","run","reset","hold","cancel","publish","run"]],
  "workshop-move-four-lanterns-through-three-workbenches":[["step","step","run","step","run"],["single","finish","run","overlap","finish","run"],["parent","parent","helper","run","reset","parent","helper","run"]],
  "workshop-start-the-next-job-with-its-own-results-and-order":[["north","dispatch","run","south","dispatch","run"],["north","north","run","south","run"],["west","local","run","receive","run"]],
  "workshop-agree-on-a-clock-reading-and-check-the-delays":[["send","arrive","run","reply","return","run"],["mean","run","middle","run"],["even","compare","run","uneven","compare","run"]],
  "workshop-choose-how-to-reserve-or-check-a-ledger-update":[["west","east","run","reread","east","run"],["reserveWest","reserveEast","run","commit","reserveEast","commit","run"],["overlap","version","run","reservation","run","separate","version","run"]],
  "workshop-check-that-a-borrowed-key-still-belongs-to-its-holder":[["tick","inspect","run","loan","inspect","run"],["old","run","new","run"],["cut","new","run","restore","new","run"]],
  "workshop-pass-the-instrument-to-one-responsible-workbench":[["move","west","run","east","run"],["keep","fail","run","return","fail","run"],["borrow","east","run","end","east","run","move","east","run"]],
  "workshop-choose-who-may-read-and-who-must-wait-to-write":[["a","b","write","run","leaveA","leaveB","write","run"],["sequence","start","change","check","run","oldCopy","start","change","check","run","reenter","start","change","check","run"],["spin","tick","tick","tick","run","sleep","tick","tick","tick","run"]],
  "workshop-publish-a-new-record-without-changing-the-copy-being-read":[["overwrite","publish","read","run","copy","publish","read","run"],["copy","other","apply","run","copy","apply","run"],["lock","hold","publish","run","release","publish","retire","run","finish","retire","run"]],
  "workshop-see-who-can-finish-while-the-shared-work-progresses":[["a","run","c","a","run"],["rival","attempt","run","own","attempt","run"],["priority","serve","serve","run","arrival","serve","run"]],
  "workshop-return-the-key-before-asking-for-outside-help":[["manual","take","interrupt","run","scope","take","interrupt","run"],["take","copy","ask","run","release","ask","run"],["copy","release","ask","change","take","apply","run","copy","release","ask","take","apply","run"]],
  "workshop-agree-how-to-take-both-keys-before-starting":[["reverse","first","second","run","ordered","first","second","run"],["split","attempt","run","together","attempt","run"],["same","attempt","attempt","run","stagger","attempt","run"]],
  "workshop-raise-the-shared-tally-only-if-the-old-value-matches":[["old","west","east","run","compare","west","east","run"],["east","run","read","east","run"],["mark","look","run","reset","stock","mark","look","run"]],
  "workshop-give-independent-shelves-separate-keys":[["common","north","run","separate","north","run"],["common","north","tick","tick","run","separate","north","tick","tick","run"],["single","lift","look","run","both","lift","look","run","place","look","run"]],
  "workshop-check-the-kiln-without-keeping-the-attendant-busy":[["steady","runDay","run","backoff","runDay","run"],["ring","check","run","clear","check","run"],["ignore","runDay","run","limit","runDay","run"]],
  "workshop-let-checked-tags-start-the-next-work":[["listen","north","run","south","run"],["tick","handoff","run","tick","handoff","run"],["start","close","run","tick","tick","close","run"]],
  "workshop-keep-the-warehouse-map-after-the-leader-stops":[["single","stop","read","run","triple","stop","read","run"],["stop","read","run","write","read","run"],["stopHill","write","run","restore","read","run"]],
  "workshop-keep-the-incoming-work-within-two-open-slots":[["offer","offer","offer","run","take","offer","run"],["take","run","offer","other","take","run","offer","take","run"],["bell","take","run","offer","run","take","run"]],
  "workshop-decide-when-to-wait-and-when-to-retry-an-update":[["versions","advance","run","lock","advance","run"],["versions","advance","advance","advance","advance","run","lock","advance","advance","advance","advance","run"],["read","b","apply","run","read","b","apply","read","b","apply","run","read","apply","run"]],
  "workshop-close-only-after-the-last-bench-has-finished":[["tick","close","run","tick","tick","close","run"],["tick","tick","close","run","tick","tick","close","run"],["tick","inspect","run","tick","tick","tick","close","run"]],
  "workshop-choose-what-to-tell-each-village-when-the-bridge-is-cut":[["update","read","run","open","sync","read","run"],["permit","saved","run","verified","run","tour","saved","run"],["request","announce","run","open","take","announce","run"]],
  "workshop-compare-confirmations-when-replies-may-disagree":[["silent","inspect","run","conflict","inspect","run"],["read","run","verify","run"],["inspect","run","work","inspect","run"]],
  "workshop-place-a-record-in-the-other-workshops-allowed-tray":[["cross","place","run","display","place","run","inside","place","run"],["place","run","bell","read","run"],["write","read","run","copy","read","run"]],
  "workshop-agree-on-the-entry-after-one-council-room-goes-quiet":[["b","seal","run","c","seal","run"],["d","e","inspect","run","c","inspect","run"],["stale","vote","run","current","vote","run","pledge","run"]],
  "workshop-keep-the-scroll-while-someone-is-still-reading-it":[["borrow","remove","read","run","return","run"],["lookup","run","remove","lookup","run"],["count","returnScroll","run","grace","returnScroll","run","returnDesk","run"]],
  "workshop-read-the-latest-entries-and-keep-their-causes":[["update","read","run","deliver","read","run"],["independent","reply","run","origin","run"],["read","run","toEast","toWest","read","run"]],
  "workshop-estimate-how-many-letters-a-small-counter-can-keep":[["two","slow","measure","run","fast","measure","run"],["two","measure","run","unlimited","measure","run"],["two","fast","measure","run","unlimited","measure","run"]],
  "workshop-take-both-drawer-keys-in-the-same-order":[["a","b","a","run","b","run"],["align","a","b","run","a","a","b","b","b","run"],["align","a","b","a","a","run","align","b","a","b","b","run"]],
  "workshop-watch-two-delivery-slots-with-one-dispatcher":[["east","run","west","run","deliver","east","run"],["other","west","run","deliver","west","run"],["request","read","run","heading","tick","read","run"]],
  "workshop-find-where-two-blocking-messengers-stop":[["step","run","inspect","run"],["reverse","step","run","step","run"],["step","inspect","run","reverse","step","step","inspect","run"]],
  "workshop-let-only-the-authorized-guide-read-the-record":[["seal","send","run","check","send","run"],["unknown","run","visitor","run","guide","run"],["desk","inspect","run","locker","inspect","run"]],
  "workshop-make-room-for-the-letters-the-clerk-cannot-read-yet":[["noShelf","day","run","shelf","day","run"],["refuse","offer","run","hold","offer","work","offer","run"],["roomy","flow","run","pace","flow","run"]],
  "workshop-send-separate-tag-piles-and-sum-the-replies":[["a","bOverlap","c","count","run","b","count","run"],["group","card","run","one","card","group","rule","run"],["receiveA","run","receiveB","receiveC","run"]],
  "workshop-collect-two-depots-reports-without-waiting-in-line":[["west","tick","east","heading","tick","run","reset","west","east","heading","tick","tick","run"],["small","trip","run","large","trip","run","fast","trip","run"],["wait","partial","run","retry","take","run","take","run"]],
  "workshop-check-when-the-other-bench-can-see-the-writing":[["west","west","east","east","run","reset","west","east","west","east","run"],["west","east","west","east","run","publishWest","publishEast","run"],["flag","take","run","stock","raise","flag","take","run"]],
  "workshop-keep-each-workshops-place-in-a-shared-record":[["west","run","east","run"],["divide","find","run","copy","find","run"],["arrive","run","old","run","review","apply","run"]],
  "workshop-choose-an-interface-for-a-distant-calculation":[["pieces","take","run","lines","take","run","take","run"],["send","run","blue","send","run"],["dispatch","second","fileOrder","run","dispatch","second","fileMark","first","fileMark","run"]],
  "workshop-put-each-kind-of-tag-near-the-work-that-uses-it":[["work","run","ship","work","return","ship","work","run","reset","ship","work","work","run"],["paired","read","run","separate","read","run"],["near","west","east","west","run","far","west","east","west","run"]],
  "workshop-choose-how-the-workshops-pass-a-value":[["send","change","receive","run","receive","run"],["read","run","exchange","read","run"],["change","read","run","copy","read","run"]],
  "workshop-read-the-chute-until-all-its-writers-have-left":[["take","run","send","take","run"],["two","take","run","sixteen","take","run","take","run"],["close","take","run","send","close","take","run","take","run"]],
  "workshop-give-each-tally-keeper-a-mailbox":[["postWest","postEast","east","run","west","run"],["ask","west","run","add","ask","west","west","run"],["east","east","west","west","run","reset","west","west","east","east","run"]],
  "workshop-compare-the-workshops-two-new-computing-models":[["all","run","ordered","run"],["turn","run","turn","run","reset","turn","peek","turn","run"],["extend","run","ray","ray","run"]],
  "workshop-count-many-signals-with-fewer-shared-updates":[["each","record","run","local","record","publish","publish","run"],["notice","inspect","run","publish","inspect","run","publish","inspect","run"],["every","deliver","deliver","deliver","run","unique","deliver","deliver","deliver","run"]],
  "workshop-let-many-calculators-filter-and-sum-the-tags":[["raw","next","next","next","next","next","run","double","next","next","next","next","next","run"],["repeat","scan","run","empty","scan","run"],["many","place","run","place","place","run","single","run"]],
  "workshop-start-the-right-work-when-a-request-arrives":[["morning","run","arrival","run"],["fill","run","tick","run"],["order","send","run","marks","send","send","send","run"]],
  "workshop-keep-both-ledgers-correct-when-a-room-closes":[["direct","debit","read","run","draft","debit","read","run","credit","seal","read","run"],["debit","reopen","run","debit","credit","seal","reopen","run"],["copy","advance","advance","run","serial","advance","advance","run","lose","run","serial","backup","advance","advance","lose","run"]],
  "workshop-find-which-worker-and-address-to-use":[["send","run","update","send","run"],["room","dispatch","run","desk","dispatch","run","replace","dispatch","run"],["bell","run","scale","run"]],
  "workshop-send-the-count-to-another-workshop":[["name","send","run","value","send","run"],["outbound","send","run","inbound","send","run"],["reissue","run","same","run"]],
  "workshop-prepare-the-benches-before-calling-more-workers":[["more","more","more","route","try","run","less","try","run"],["assign","run","call","assign","run","tick","assign","run"],["quick","run","steady","run"]],
  "workshop-load-the-cart-before-everyone-has-finished":[["load","run","tick","load","run"],["tick","load","tick","depart","run","tick","tick","depart","run"],["depart","run","repair","tick","tick","depart","run"]],
  "workshop-share-four-jobs-between-two-benches":[["right","run","left","run"],["one","run","two","run"],["alternate","run","parallel","run"]],
  "workshop-separate-paid-offers-from-route-controls-and-make-rewards-optional":[["shared","route","run","separate","offer","decline","route","run"],["timetable","run","start","collect","subscribe","pause","mute","timetable","run","resume","run"]],
  "workshop-review-character-agency-and-community-exclusion-in-a-new-game-story":[["assigned","guide","run","distinct","guide","follow","run","carpenter","follow","run"],["tryGate","run","report","run","resolve","tryGate","run"],["count","run","choices","run","listen","run"]],
  "workshop-make-a-daily-web-ferry-task-completable-with-different-inputs":[["west","first","confirm","run","back","east","later","confirm","run"],["slow","request","beat","run","beat","beat","run","broken","request","beat","beat","beat","run","paper","run"]],
  "workshop-keep-public-route-notices-readable-without-personal-tracking":[["public","run","register","deliver","run","remove","deliver","public","run"],["tablet","run","noTablet","paper","run","sync","desk","run"]],
  "workshop-compare-pocket-route-recommendations-and-give-travelers-a-correction-route":[["counts","run","rates","run","dates","run"],["recommend","run","manual","run","report","inspect","revise","recommend","run"]],
  "workshop-reduce-repeat-notice-transfers-and-check-a-sustainability-goal":[["method:full","change:100","run","method:version","run","change:500","run"],["method:cached","path:narrow","run","method:version","run","path:offline","run"]],
  "workshop-balance-pocket-messages-with-rest-and-an-offline-notice-route":[["policy:all","connection:online","run","policy:urgent","run","policy:silent","run","policy:urgent","connection:offline","run"],["check:delivery","run","check:interview","run","check:notice","run"]],
  "workshop-separate-emergency-notices-from-routine-work-on-pocket-devices":[["all","cancel","send","run","target","send","run","shift","send","run","offer","send","run","unsubscribe","send","run"],["dispatch","run","ask","run","reset","dispatch","queue","morning","read","run"]],
  "workshop-design-a-mobile-location-data-lifecycle-with-a-manual-route":[["near","deny","manual","run","near","allow","run","close","run"],["finish","inspect","run","stop","use","run","visitor","run","keeper","finish","inspect","run"]],
  "workshop-design-a-pocket-route-view-for-larger-text-touch-and-screen-reading":[["tight","large","inspect","run","roomy","inspect","run"],["east","inspect","run","back","text","west","inspect","run","voice","inspect","run"]],
  "workshop-combine-hadamard-and-controlled-not-in-a-small-quantum-simulation":[["split","sample","run","link","sample","run","clear","link","split","sample","run"],["final","sample","run","middle","sample","run"]],
  "workshop-follow-a-quantum-experiment-job-and-check-the-measurement-report":[["send","check","read","run","wait","check","run","wait","check","read","run"],["previous","check","run","partial","check","run","correct","check","keep","run"]],
  "workshop-design-a-screenless-ferry-guide-with-repeat-and-cancel":[["round","run","advance","round","run","advance","square","run"],["round","long","run","advance","run","cards","run"]],
  "workshop-separate-known-tones-from-a-sampled-signal-with-fourier-analysis":[["sound:low","run","sound:high","run","sound:both","run"],["speed:1600","span:short","run","span:long","run","speed:2400","run"]],
  "workshop-check-a-structured-reply-from-a-mock-guild-notice-assistant":[["note","keep","request","run","columns","guess","request","run","keep","request","run"],["form","run","sources","publish","run","correct","form","sources","publish","run"]],
  "workshop-compare-two-counter-programs-on-duplicate-and-missing-ticket-cases":[["tickets:plain","run","tickets:repeat","run","tickets:blank","run"],["size:1","tickets:repeat","run","size:20","run","tickets:blank","run"]],
  "workshop-keep-an-interactive-drawing-tool-responsive-by-batching-updates-without-losing-strokes":[["each","stroke","run","last","stroke","run","batch","stroke","run"],["move","move","run","place","run","undo","run"]],
  "workshop-build-a-quiet-accompaniment-aligned-to-an-original-bell-phrase":[["four","play","run","four","one","three","play","run"],["loud","mix","run","quiet","mix","run"]],
  "workshop-switch-between-delay-counts-and-rates-to-explore-a-harbor-dataset":[["mode:count","run","mode:rate","run"],["bars:rate","scale:count","table:count","run","scale:rate","run","table:rate","run"]],
  "workshop-build-a-data-backed-harbor-story-from-observations-sources-and-uncertainty":[["count","run","rate","run","check","run"],["fewer","review","run","equal","source","review","run","figure","gap","review","run"]],
  "workshop-sort-a-notebook-cell-and-reproduce-its-result-after-restarting-the-kernel":[["prepare","sort","run","append","run","sort","run"],["clear","run","sort","run","prepare","append","sort","seal","run"]],
  "workshop-promote-an-interactive-data-check-to-an-automated-versioned-pipeline":[["bank:all","scope:all","run","bank:west","scope:late","run","bank:east","run"],["ledger:next","rule:strict","run","ledger:incomplete","rule:fill","run","rule:strict","run"]],
  "workshop-give-a-lantern-game-visual-auditory-and-input-alternatives":[["mute","left","goRight","run","label","goRight","run","right","goLeft","run"],["slow","repeat","tryPull","run","fast","tryPull","run","slow","once","tryPull","run"]],
  "workshop-build-a-climate-learning-game-where-observations-and-choices-have-explanations":[["short","run","long","run","ridge","run"],["equal","base","run","retained","changed","run","oneYear","run","both","run"]],
  "workshop-classify-game-genres-by-their-dominant-actions-and-player-goals":[["explore","search","run","role","promise","run","plan","west","west","run","gather","west","east","run"],["rush","wait","west","run","sign","practice","run","begin","west","east","run"]],
  "workshop-find-and-retest-usability-problems-in-an-original-lantern-game":[["light","run","leave","run"],["exit","rebuild","status","light","leave","run","exit","leave","run","resume","light","run"]],
  "workshop-distribute-a-guild-tournament-stream-with-segments-variants-and-edge-caches":[["path:steady","quality:detail","caption:same","run","path:uneven","run","quality:adapt","caption:offset","run","caption:same","run"],["route:direct","demand:same","run","route:villages","run","demand:mixed","run"]],
  "workshop-combine-a-new-platform-affordance-with-accessible-cooperative-learning-rules":[["overlay","mark","west","pour","run","swap","cards","mark","west","pour","run"],["race","west","pour","run","study","east","pour","run"]],
  "workshop-design-a-portable-alarm-from-traveler-needs-clock-state-and-recovery-tests":[["six","run","tick","run","stop","run"],["remove","replace","run","tick","run","clock","tick","run"]],
  "workshop-compare-early-television-games-portable-devices-and-shared-virtual-spaces":[["hall","left","right","run","pocket","left","right","run","mirror","left","right","run","wait","wait","run"],["full","solo","run","plain","cut","shared","run","solo","run"]],
  "workshop-analyze-failure-cases-and-prioritize-protective-actions-for-a-model-lantern":[["fault:normal","run","fault:clock","run","fault:lamp","run"],["watch:shared","run","watch:bell","bell:heard","run","bell:silent","run"]],
  "workshop-check-a-formal-lantern-deadline-and-interpret-a-counterexample":[["read:1","decide:1","light:1","run","read:2","decide:3","light:3","run","read:3","decide:4","run"],["limit:4","wait:0","run","limit:2","run","wait:1","run"]],
  "workshop-distinguish-variable-lifetime-and-protect-shared-measurement-memory":[["first","finish","run","second","run","read","run"],["early","write","read","run","guard","read","run","write","read","run"]],
  "workshop-choose-a-memory-allocation-method-with-a-known-capacity-and-pause-budget":[["request","run","release","run","finish","release","request","run"],["quiet","reclaim","run","busy","reclaim","run","reserve","run"]],
  "workshop-choose-when-offloading-many-independent-operations-to-a-gpu-is-worth-the-copy":[["few","run","many","run"],["send","run","tray","send","read","run","wait","read","run"]],
  "workshop-choose-between-an-fpga-pipeline-and-software-and-specify-the-bridge":[["line:single","count:4","run","line:stages","count:1","run","count:4","run"],["receipt:current","decode:direct","run","decode:signed","run","receipt:old","run","receipt:missing","run"]],
  "workshop-choose-a-robot-platform-by-its-tools-and-where-it-must-move":[["job:lift","tool:arm","run","job:carry","run","tool:cart","run","job:read","tool:reader","run"],["floor:dry","pace:2","run","floor:slick","pace:4","run","pace:2","run"]],
  "workshop-choose-robotics-languages-and-libraries-for-control-simulation-and-observation":[["tool:device","load:idle","run","load:busy","run","tool:desk","load:idle","run"],["source:desk","run","source:ready","bridge:raw","run","bridge:convert","run","source:late","run","source:missing","run"]],
  "workshop-center-a-lantern-with-new-images-after-each-move":[["light:left", "run", "light:right", "run", "light:outside", "run"], ["mode:fresh", "count:1", "run", "count:3", "run", "mode:old", "run"], ["mode:old", "run", "mode:stop", "run", "mode:look", "run"]],
  "workshop-share-which-branch-was-seen-before-two-robots-cross":[["records:old", "run", "records:updated", "run", "records:cleared", "run"], ["plan:center", "run", "plan:swap", "run", "plan:clear", "run"], ["west:old", "east:open", "run", "west:current", "east:blocked", "run", "east:open", "run"]],
  "workshop-wire-sensors-motors-and-rules-into-a-courier":[["scene:clear", "link:rule", "run", "scene:box", "run", "link:direct", "run", "scene:fog", "link:rule", "run"], ["lamp:left", "wires:cross", "run", "lamp:right", "run", "wires:straight", "run"], ["rule:wait", "hall:clear", "run", "rule:plan", "run", "rule:both", "run", "hall:blocked", "run"]],
  "workshop-choose-between-reflex-shortest-route-and-expected-travel-cost":[["rule:react", "run", "rule:short", "run", "rule:mean", "run"], ["route:short", "weather:dry", "run", "weather:wet", "run", "route:long", "run"], ["weather:fog", "run", "weather:dry", "run", "weather:wet", "run"]],
  "workshop-choose-a-world-map-and-plan-for-the-whole-body":[["map:links", "door:narrow", "run", "map:grid", "run", "map:measure", "door:wide", "run"], ["direction:east", "run", "direction:north", "run"], ["mode:pivot", "run", "mode:whole", "run"]],
  "workshop-move-a-lantern-between-body-and-workshop-coordinate-frames":[["turn:none", "run", "turn:left", "run", "turn:right", "run"], ["turn:none", "run", "turn:left", "run", "turn:right", "run"], ["order:offset", "run", "order:rotation", "run"]],
  "workshop-update-a-map-and-position-together-when-landmarks-are-uncertain":[["known:position", "run", "known:mark", "run", "known:none", "run"], ["move:stay", "run", "move:cross", "run"], ["seen:blue", "run", "seen:none", "run"]],
  "workshop-tell-measurement-noise-from-a-slip-before-moving":[["surface:dry", "run", "surface:damp", "run"], ["check:wheel", "run", "check:copy", "run", "check:pillar", "run"], ["next:none", "run", "next:miss", "run", "next:hit", "run"]],
  "workshop-choose-how-to-generate-a-notice-and-check-what-it-claims":[["prefix:start", "run", "prefix:open", "run", "prefix:close", "run"], ["mode:winner", "roll:70", "run", "mode:normal", "run", "mode:favor", "run", "roll:99", "run"], ["gate:east", "check:draft", "run", "check:ledger", "run", "gate:west", "run"]],
  "workshop-choose-the-sensors-and-motion-for-two-real-robot-tasks":[["route:clear", "style:stop", "run", "route:stone", "run", "style:moving", "run"], ["parts:all", "run", "parts:noImage", "run", "parts:noHand", "run"], ["scene:far", "kind:echo", "run", "scene:blink", "run", "kind:flash", "run", "scene:grasp", "kind:touch", "run"]],
  "workshop-use-the-right-earlier-words-with-masked-attention":[["mask:hide", "run", "mask:show", "run"], ["mode:letters", "run", "mode:places", "run"], ["method:same", "keep:discard", "run", "method:separate", "run", "keep:keep", "run"]],
  "workshop-match-a-description-to-a-picture-without-using-a-fixed-image-label":[["mode:raw", "run", "mode:angle", "run"], ["pairs:right", "run", "pairs:swapped", "run"], ["shelf:old", "run", "shelf:added", "run"]],
  "workshop-fit-word-weights-to-the-training-notices-and-classify-new-ones":[["source:samples", "run", "source:all", "run"], ["note:river", "run", "note:light", "run"], ["mode:counts", "run", "mode:pairs", "run"]],
  "workshop-carry-a-fading-record-of-earlier-words":[["strip:start", "run", "strip:empty", "run"], ["order:early", "run", "order:late", "run"], ["count:1", "run", "count:2", "run", "count:4", "run"]],
  "workshop-extract-who-carried-what-and-whether-it-arrived":[["note:lamp", "run", "note:oil", "run", "note:wick", "run"], ["note:box", "run", "note:oil", "run", "note:wick", "run"], ["check:first", "run", "check:wait", "run", "check:confirm", "run"]],
  "workshop-keep-a-negation-in-translation-even-when-word-overlap-is-high":[["action:shut", "until:dawn", "run", "action:open", "run", "action:shut", "until:lamp", "run"], ["version:faithful", "run", "version:reversed", "run"], ["job:search", "tool:search", "run", "job:translate", "run", "tool:translate", "run", "job:assign", "tool:assign", "run"]],
  "workshop-reserve-a-chance-for-an-unseen-word-and-follow-hidden-tags":[["extra:0", "run", "extra:1", "run"], ["book:signal", "run", "book:all", "run"], ["mode:word", "run", "mode:chain", "run"]],
  "workshop-rank-notices-by-rare-words-and-measure-what-was-missed":[["mode:count", "run", "mode:rare", "run"], ["mode:raw", "run", "mode:angle", "run"], ["limit:3", "run", "limit:4", "run", "limit:6", "run"]],
  "workshop-read-who-did-what-and-what-a-messenger-only-intends":[["letter:active", "run", "letter:passive", "run", "letter:reverse", "run"], ["record:split", "run", "record:shared", "run", "record:missing", "run"], ["event:before", "run", "event:during", "run", "event:unclear", "run"], ["message:think", "run", "message:wish", "run", "message:plan", "run", "message:done", "run"]],
  "workshop-count-tagged-words-across-language-archives":[["job:grammar", "book:opinion", "run", "book:grammar", "run", "job:mirror", "book:mirror", "run", "job:opinion", "book:opinion", "run"], ["area:port", "kind:motion", "run", "area:hills", "run", "kind:helper", "run"], ["area:port", "mode:labels", "run", "area:hills", "run", "mode:words", "run"]],
  "workshop-build-a-sentence-one-adjacent-span-at-a-time":[["order:usual", "run", "order:swapped", "run", "order:short", "run"], ["order:usual", "run", "order:swapped", "run", "order:short", "run"], ["mode:all", "run", "mode:best", "run"]],
  "workshop-compare-two-ways-to-attach-the-telescope-in-a-sentence":[["attachment:action", "run", "attachment:object", "run"], ["attachment:action", "run", "attachment:object", "run"], ["kind:max", "run", "kind:sum", "run"]],
  "workshop-ask-what-it-means-for-the-letter-room-to-understand":[["letter:moon", "view:clerk", "run", "view:whole", "run", "letter:star", "run"], ["map:old", "check:walk", "run", "map:new", "check:reply", "run", "check:walk", "run"], ["record:words", "run", "record:trip", "run", "record:both", "run"]],
  "workshop-arrange-the-archive-of-ideas-about-intelligent-machines":[["order:written", "run", "order:event", "run"], ["order:lamp", "pack:lamp", "run", "order:bell", "run", "pack:bell", "run"], ["tool:shape", "sample:shape", "run", "tool:word", "run", "sample:word", "run"], ["clue:round", "run", "clue:long", "run"]],
  "workshop-leave-enough-room-for-the-little-cart-to-stop":[["parts:all", "run", "parts:blind", "run", "parts:noBrake", "run"], ["speed:1", "surface:dry", "run", "speed:2", "run", "speed:1", "surface:wet", "run"], ["road:dry", "look:fresh", "run", "road:wet", "look:old", "run", "look:fresh", "run", "road:fog", "run"]],
  "workshop-decide-how-to-rely-on-an-ai-forecast-at-the-port":[["region:port", "route:direct", "run", "region:hill", "run", "route:paired", "run"], ["region:port", "delivery:bell", "run", "region:hill", "run", "delivery:paper", "run"], ["desk:auto", "run", "desk:watch", "run", "desk:stop", "run"]],
  "workshop-match-three-ai-research-examples-to-their-tasks":[["tool:weather", "run", "tool:listen", "run", "tool:proof", "run"], ["mode:fixed", "samples:valley", "run", "mode:learn", "samples:plain", "run", "samples:valley", "run"], ["tool:weather", "place:fair", "run", "place:field", "run", "tool:listen", "run", "tool:proof", "run"]],
  "workshop-share-the-route-decision-and-learn-from-deliveries":[["mode:alone", "run", "mode:exception", "run", "mode:shared", "run"], ["route:west", "success:1", "run", "route:east", "success:0", "run", "success:1", "run"], ["plan:west", "run", "plan:both", "run"]],
  "workshop-check-the-messenger-when-words-and-pictures-disagree":[["from:first", "request:dock", "run", "from:second", "run", "from:first", "request:rain", "run", "from:second", "run"], ["source:image", "run", "source:voice", "run", "source:check", "run"], ["request:dock", "rule:keyword", "run", "request:rain", "run", "rule:status", "run"], ["sign:moon", "key:reply", "run", "sign:star", "run", "key:meaning", "run"]],
  "workshop-read-five-separate-features-of-a-moving-market":[["rear:open", "view:front", "run", "rear:shut", "run", "view:both", "run", "rear:open", "run"], ["other:wait", "run", "other:enter", "run"], ["surface:dry", "run", "surface:wet", "run"], ["market:live", "beats:0", "run", "beats:2", "run", "market:still", "run"], ["model:cells", "tick:half", "run", "model:scale", "run", "tick:next", "run"], ["sight:near", "beats:0", "run", "sight:wide", "run", "beats:2", "run"]],
  "workshop-compare-work-and-stake-before-adopting-a-shared-ledger":[["method:work", "run", "method:pledge", "run"], ["method:work", "run", "method:pledge", "run"], ["rule:return", "run", "rule:loss", "run"]],
  "workshop-choose-the-gatekeepers-next-action-and-explain-its-goal":[["tool:lamp", "person:near", "run", "person:far", "run", "tool:guide", "person:near", "run", "tool:board", "run"], ["rule:signal", "gate:closed", "run", "rule:reach", "gate:open", "run", "rule:time", "run", "gate:closed", "run"], ["goal:fast", "run", "goal:usual", "run", "goal:deadline", "run"], ["mode:none", "run", "mode:early", "run", "mode:late", "run"]],
  "workshop-check-when-and-where-the-bridge-report-was-made":[["order:arrived", "run", "order:observed", "run"], ["bridge:open", "place:guess", "run", "bridge:check", "run", "place:ask", "run"], ["notes:enough", "run", "notes:history", "run", "notes:noReport", "run"]],
  "workshop-count-the-votes-without-revealing-an-individual-answer":[["answer:yes", "run", "answer:no", "run"], ["votes:50", "run", "votes:60", "run", "votes:65", "run"], ["times:1", "run", "times:2", "run", "times:3", "run"]],
  "workshop-dispatch-a-supply-cart-using-times-and-open-roads":[["route:direct", "run", "route:bridge", "run", "route:ridge", "run"], ["mode:queue", "run", "mode:time", "run"], ["report:earlier", "run", "report:check", "run"]],
  "workshop-check-who-can-receive-supplies-and-challenge-a-decision":[["rule:arrival", "run", "rule:share", "run"], ["view:notice", "desk:yes", "run", "view:owner", "desk:no", "run", "desk:yes", "run"], ["rule:arrival", "count:known", "run", "rule:share", "run", "count:reach", "run"]],
  "workshop-compare-the-energy-of-two-ways-to-sort-the-same-parcels":[["method:shelves", "run", "method:index", "run"], ["method:shelves", "repeat:3000", "run", "method:index", "run", "repeat:1000", "run"], ["method:shelves", "upkeep:short", "run", "method:index", "run", "upkeep:long", "run"]],
  "workshop-rename-the-tied-mark-before-substituting":[["name:moon", "run", "name:star", "run"], ["layout:repeat", "rule:tied", "run", "layout:nested", "run", "rule:label", "run"], ["order:sun", "turns:1", "run", "turns:2", "run", "order:cloud", "run"]],
  "workshop-step-through-the-counting-stones-until-a-rule-returns":[["source:second", "next:add", "run", "source:first", "run", "source:zero", "next:keep", "run", "next:add", "run"], ["times:0", "run", "times:1", "run", "times:3", "run"], ["row:zero", "limit:2", "run", "limit:4", "run", "row:none", "run", "row:blocked", "run"]],
  "workshop-follow-any-accepting-branch-with-the-right-kind-of-memory":[["band:pass", "keep:all", "run", "keep:first", "run", "band:miss", "keep:all", "run", "band:late", "run"], ["band:mirror", "middle:one", "run", "middle:two", "run", "band:different", "middle:all", "run", "band:long", "run"], ["length:2", "run", "length:4", "run", "length:8", "run"], ["mode:wait", "limit:6", "run", "mode:parallel", "limit:4", "run", "limit:6", "run"]],
  "workshop-keep-a-claim-true-through-each-step":[["rule:add", "turns:2", "run", "turns:3", "run", "rule:omit", "run", "rule:stall", "run"], ["rule:small", "run", "rule:large", "run"], ["target:2", "layout:ordered", "run", "target:5", "run", "layout:swapped", "run"]],
  "workshop-compare-the-same-calculation-on-different-models":[["tool:strip", "extra:3", "run", "tool:stamp", "run", "tool:dial", "run", "extra:4", "run"], ["slip:join", "copy:exact", "run", "slip:pause", "run", "copy:mix", "run"], ["trail:finish", "limit:6", "run", "trail:repeat", "run", "trail:slow", "limit:2", "run", "limit:6", "run"]],
  "workshop-put-the-instructions-on-the-reading-bench":[["rule:flip", "strip:br", "run", "rule:copy", "run", "rule:flip", "strip:rb", "run"], ["edge:inside", "run", "edge:edge", "run"], ["rule:flip", "strip:br", "run", "rule:copy", "run", "rule:wait", "run"]],
  "workshop-teach-the-apprentices-how-to-estimate-work":[["n:4", "where:missing", "run", "n:8", "run", "where:first", "run"], ["orders:uniform", "run", "orders:front", "run", "orders:back", "run"], ["n:4", "run", "n:8", "run", "n:16", "run"], ["keep:all", "run", "keep:last", "run"], ["method:line", "speed:1", "run", "method:halve", "run", "speed:3", "run"], ["paths:20", "run", "paths:22", "run", "paths:30", "run"]],
  "workshop-tell-exactly-which-half-the-pattern-remembers":[["pair:reverse", "seal:colors", "run", "seal:copy", "run", "pair:same", "run"], ["pair:short", "run", "pair:blank", "run", "pair:long", "run"], ["pair:same", "seal:copy", "run", "seal:mirror", "run", "pair:reverse", "run", "seal:copy", "run"]],
  "workshop-reach-the-far-gate-by-reusing-the-middle-check":[["stop:wood", "run", "stop:pass", "run", "stop:valley", "run"], ["length:4", "desk:reuse", "run", "length:16", "run", "desk:keep", "run"], ["bits:2", "mode:halt", "run", "bits:4", "run", "mode:cycle", "run"]],
  "workshop-choose-which-reading-device-has-enough-memory":[["band:yes", "run", "band:no", "run", "band:early", "run"], ["order:fits", "run", "order:cross", "run", "order:open", "run"], ["strip:pairs", "run", "strip:missing", "run", "strip:mixed", "run"], ["strip:blue", "run", "strip:red", "run"]],
  "workshop-encode-an-accepting-machine-record-as-conditions":[["input:flower", "rules:all", "run", "input:leaf", "run", "rules:noStart", "run", "rules:noEnd", "run"], ["input:flower", "mark:flower", "run", "mark:leaf", "run", "mark:both", "run"], ["rows:3", "width:2", "run", "rows:5", "run", "rows:9", "width:4", "run"]],
  "workshop-count-work-cells-without-counting-the-read-only-input":[["route:straight", "run", "route:first", "run", "route:second", "run"], ["route:first", "run", "route:second", "run", "route:both", "run"], ["notes:shape", "run", "notes:positions", "run", "notes:full", "run"]],
  "workshop-save-effort-for-the-next-larger-packing-crate":[["n:4", "run", "n:5", "run", "n:9", "run"], ["n:8", "run", "n:9", "run", "n:16", "run"], ["n:8", "fee:2", "run", "n:9", "run", "fee:3", "run", "n:16", "run"]],
  "workshop-count-transitions-per-path-before-counting-all-paths":[["band:even", "run", "band:odd", "run", "band:long", "run"], ["route:left", "run", "route:right", "run", "route:all", "run"], ["n:2", "run", "n:3", "run", "n:4", "run"]],
  "workshop-compare-work-that-outgrows-or-falls-below-a-baseline":[["n:2", "run", "n:8", "run", "n:32", "run"], ["n:2", "work:small", "mark:quarter", "run", "n:8", "run", "n:2", "work:large", "mark:four", "run", "n:8", "run", "work:same", "mark:same", "run"], ["n:8", "bounds:narrow", "run", "n:9", "run", "bounds:fit", "run", "n:32", "run", "n:33", "run"]],
  "workshop-count-work-at-each-level-of-the-packing-tree":[["n:8", "plan:look", "run", "plan:join", "run", "plan:four", "run"], ["n:2", "run", "n:4", "run", "n:8", "run"], ["n:16", "plan:look", "run", "plan:join", "run", "plan:four", "run", "plan:lift", "run"]],
  "workshop-verify-a-trail-without-searching-for-one":[["route:walk", "run", "route:repeat", "run", "route:jump", "run"], ["map:open", "procedure:given", "run", "procedure:all", "run", "map:closed", "procedure:given", "run", "procedure:all", "run"], ["scope:examples", "solver:decide", "run", "scope:all", "solver:check", "run", "solver:decide", "run"]],
  "workshop-turn-clause-tokens-into-a-graph-puzzle":[["rule:group", "run", "rule:strict", "run"], ["0:火", "1:!火", "2:土", "run", "1:風", "run", "0:風", "1:土", "2:!風", "run"], ["case:possible", "rule:strict", "run", "case:blocked", "run", "rule:group", "run"]],
  "workshop-shorten-a-lookup-through-the-orchard":[["shape:line", "target:15", "run", "shape:even", "run", "target:16", "run", "shape:line", "run"], ["layout:slot", "mix:normal", "run", "layout:list", "run", "layout:buckets", "run", "mix:busy", "run", "layout:queue", "run"], ["rule:find", "run", "rule:wide", "run", "rule:deep", "run"]],
  "workshop-plan-an-answer-before-the-gates-open":[["roads:20", "run", "roads:30", "run"], ["procedure:all", "run", "procedure:limited", "run", "procedure:smaller", "run"], ["roads:20", "rate:100000", "run", "roads:30", "run", "rate:1000000", "run"]],
  "workshop-read-one-shelf-half-the-shelves-or-all-of-them":[["n:16", "run", "n:32", "run", "n:64", "run"], ["n:64", "run", "n:128", "run"], ["shelf:located", "method:direct", "run", "shelf:ordered", "run", "method:half", "run", "shelf:mixed", "run", "method:walk", "run"]],
  "workshop-count-powers-subsets-and-parade-orders":[["n:4", "run", "n:8", "run"], ["n:16", "run", "n:32", "run", "n:64", "run"], ["n:4", "run", "n:8", "run"]],
  "workshop-save-two-rows-or-keep-the-whole-ribbon-grid":[["pattern:blue", "run", "pattern:reverse", "run", "pattern:red", "run", "pattern:cross", "run"], ["keep:full", "run", "keep:rolling", "run"], ["keep:full", "run", "keep:rolling", "run", "keep:recompute", "run"]],
  "workshop-put-a-ceiling-and-a-floor-on-work":[["n:1", "cap:low", "run", "cap:high", "run", "n:2", "run", "n:8", "run"], ["n:1", "power:3", "run", "n:4", "run", "power:2", "run"], ["n:1", "limit:fixed", "run", "n:4", "run", "limit:scaled", "run"]],
  "workshop-time-the-same-archive-queries-at-two-scales":[["size:4096", "target:first", "run", "target:absent", "run", "size:65536", "run"], ["size:4096", "run", "size:65536", "run"], ["queries:same", "prepare:omit", "run", "queries:different", "run", "queries:same", "prepare:include", "run"]],
  "workshop-estimate-uncertainty-with-a-paired-confidence-interval-for-a-benchmark":[["rounds:usual", "align:paired", "run", "align:shuffle", "run", "rounds:noisy", "align:paired", "run"], ["order:fixed", "finish:eight", "run", "order:alternate", "run", "finish:favorable", "run"]],
  "workshop-identify-compute-bandwidth-and-latency-bottlenecks-from-timing-components":[["shop:first", "step:none", "run", "step:count", "run", "shop:second", "run", "step:carry", "run", "shop:third", "run", "step:wait", "run"], ["load:low", "arrange:serial", "run", "load:high", "run", "arrange:overlap", "run"]],
  "workshop-estimate-hosting-capacity-bottlenecks-and-cost-for-a-ferry-rush":[["staff:one", "public:gate", "run", "staff:ready", "run", "staff:delayed", "run", "public:separate", "run", "staff:ready", "run"], ["staff:short", "public:separate", "run", "staff:long", "run", "staff:none", "public:gate", "run"]],
  "workshop-measure-crossing-detection-fairness-and-publish-a-useful-explanation":[["place:plaza", "run", "place:shade", "run"], ["numbers:counts", "plan:none", "run", "numbers:rates", "run", "plan:follow", "run"]],
  "workshop-compare-condition-specific-robot-tests-and-interpret-a-published-bias-audit":[["place:plaza", "setting:original", "run", "place:shade", "run", "setting:cautious", "run", "place:plaza", "run", "place:empty", "run", "setting:original", "run"], ["record:academy", "claim:market", "run", "claim:sort", "run", "record:workshop", "claim:market", "run", "claim:all", "run"]],
  "workshop-keep-a-carts-route-and-smooth-its-timing":[["path:direct", "pace:1", "run", "pace:3", "run", "path:around", "run"], ["time:1", "run", "time:2", "run", "time:3", "run"], ["time:2", "run", "time:3", "run"]],
  "workshop-review-clearances-stopping-margins-and-a-safe-pause-for-a-public-service-cart":[["view:corner", "surface:dry", "run", "view:open", "run", "surface:wet", "run"], ["observation:open", "keeper:auto", "run", "observation:crowded", "run", "observation:failed", "run", "observation:open", "keeper:pause", "run"]],
  "workshop-choose-safe-guard-conditions-and-test-timing-in-a-model-drawbridge":[["order:checked", "gate:closed", "reading:fresh", "run", "gate:open", "run", "gate:closed", "reading:old", "run", "reading:missing", "run", "reading:disagree", "run", "order:unchecked", "reading:fresh", "run"], ["work:quiet", "halt:plain", "run", "halt:edge", "run", "work:busy", "halt:plain", "run", "work:quiet", "halt:slow", "run"]],
  "workshop-predict-how-a-warning-policy-changes-the-data-seen-next-day":[["notice:none", "run", "notice:river", "run"], ["roads:equal", "policy:count", "run", "policy:rate", "run", "roads:different", "policy:count", "run", "policy:rate", "run", "policy:independent", "run"]],
  "workshop-design-a-real-time-lantern-response-from-an-end-to-end-latency-budget":[["output:1", "queue:0", "run", "output:3", "run", "output:4", "run", "output:3", "queue:2", "run"], ["use:stop", "load:quiet", "run", "load:busy", "run", "use:heat", "load:quiet", "run", "load:busy", "run"]],
  "workshop-reduce-lantern-power-with-sleep-and-coordinate-loosely-timed-readings":[["awake:100", "wake:fast", "run", "awake:25", "run", "awake:5", "run", "wake:slow", "run"], ["read:early", "urgent:batch", "run", "read:ready", "run", "urgent:separate", "run"]],
  "workshop-assemble-a-small-microcontroller-lantern-program-from-state-clock-and-output":[["clock:connected", "output:connected", "instructions:ledger", "run", "clock:removed", "run", "clock:connected", "output:removed", "run", "output:connected", "instructions:desk", "run"], ["layout:small", "place:desk", "lead:correct", "delay:early", "run", "layout:large", "run", "layout:small", "place:fixture", "lead:wrong", "run", "lead:correct", "delay:late", "run", "delay:early", "run"]],
  "workshop-debug-a-light-controller-by-fixing-the-adapter-units-and-missing-value":[["input:normal", "convert:raw", "run", "convert:convert", "run", "input:below", "convert:raw", "run", "convert:convert", "run", "input:limit", "run"], ["input:zero", "missing:keep", "run", "input:missing", "missing:zero", "run", "missing:keep", "run", "input:old", "run"]],
  "workshop-distinguish-embedded-tasks-by-purpose-resource-budget-and-deadline":[["first:stop", "run", "first:heat", "run", "first:ledger", "run"], ["place:bench", "tool:full", "reading:valid", "run", "place:clock", "run", "tool:simple", "run", "reading:missing", "run"]],
  "workshop-fit-two-sampling-buffers-and-stack-headroom-into-a-small-controller":[["samples:64", "boxes:two", "run", "boxes:one", "run", "samples:512", "boxes:two", "run"], ["samples:64", "rate:4", "run", "rate:8", "run", "samples:32", "run", "samples:512", "run"]],
  "workshop-connect-robot-nodes-with-topics-services-and-a-cancellable-movement-action":[["report", "report", "run", "old", "run", "ask", "reply", "run"], ["request", "accept", "move", "run", "cancel", "run", "stop", "run", "request", "accept", "old", "run", "move", "move", "move", "run"]],
  "workshop-make-a-model-cart-stop-and-communicate-its-state-when-people-share-the-path":[["verify", "move", "run", "person", "move", "run", "blind", "move", "run", "hand", "run"], ["run", "clear", "move", "run", "verify", "move", "run"]],
  "workshop-compute-the-end-of-a-two-link-arm-and-find-two-ways-to-reach-it":[["shoulder:0", "elbow:0", "run", "elbow:90", "run", "shoulder:90", "elbow:-90", "run"], ["target:near", "bend:left", "run", "bend:right", "run", "target:far", "run"]],
  "workshop-pick-up-a-light-model-block-and-respond-to-slip-without-squeezing-harder":[["edge", "3", "try", "run", "middle", "5", "try", "run", "1", "try", "run", "3", "try", "run"], ["grasp", "fast", "run", "lower", "run", "grasp", "slow", "run"]],
  "workshop-plan-a-route-for-a-model-arduino-cart-and-stop-when-the-way-is-blocked":[["find", "run", "move", "run", "move", "move", "move", "move", "move", "move", "run"], ["find", "move", "move", "move", "move", "block-east", "move", "run", "find", "move", "move", "move", "move", "move", "run", "reset", "block-east", "block-north", "find", "run"]],
  "workshop-connect-sensor-controller-and-indicator-for-a-small-cart-application":[["look", "run", "decide", "run", "send", "run"], ["look", "decide", "dark", "send", "run", "look", "decide", "send", "run", "mark", "look", "decide", "send", "run"]],
  "workshop-choose-a-robot-plan-within-tick-budget-clearance-and-battery-limits":[["width:34", "run", "width:36", "run", "width:40", "run"], ["plan:short", "reply:regular", "charge:full", "run", "plan:wide", "run", "plan:short", "reply:late", "run", "reply:regular", "charge:low", "run"]],
  "workshop-connect-the-same-cart-planner-to-a-simulator-and-an-instrumented-model":[["source:table", "convert:meters", "run", "source:track", "convert:raw", "run", "convert:meters", "run"], ["route:table", "signal:now", "ground:smooth", "run", "route:track", "signal:late", "run", "signal:now", "ground:rough", "run", "signal:late", "run"]],
  "workshop-compare-how-the-same-force-accelerates-two-different-model-cart-loads":[["mass:2", "run", "mass:3", "run"], ["mass:2", "floor:0", "delay:0", "run", "floor:2", "run", "floor:0", "delay:0.5", "run"]],
  "workshop-choose-how-to-interpret-and-confirm-a-brain-interface-signal":[["wide", "still", "read", "run", "flicker", "read", "run", "narrow", "read", "run"], ["clear", "run", "confirm", "run", "dim", "run", "list", "copy", "run"]],
  "workshop-clarify-what-a-visitor-means-and-check-the-whole-dialogue-result":[["search", "run", "river", "lend", "run", "borrow", "lake", "tomorrow", "lend", "run"], ["read", "read", "read", "read", "read", "run", "book", "run", "purpose", "run"]],
  "workshop-choose-which-kind-of-touch-feedback-fits-a-workshop-demo":[["touch", "grip", "run", "glove", "run", "force", "brace", "run", "select", "grip", "run"], ["choose", "run", "confirm", "run", "disconnect", "choose", "confirm", "run", "connect", "stop", "choose", "confirm", "run"]],
  "workshop-combine-a-point-and-a-spoken-request-only-when-they-belong-together":[["bridge", "wait650", "ask", "run", "slope", "wait150", "ask", "run"], ["bridge", "ask", "run", "choose", "run", "list", "run"]],
  "workshop-keep-gaze-control-and-augmented-reality-labels-clear-when-tracking-changes":[["look", "run", "confirm", "run", "lost", "run", "list", "run"], ["align", "run", "glare", "run", "lost", "run", "list", "run"]],
  "workshop-turn-a-hand-pose-into-one-command-and-check-false-triggers":[["read", "read", "read", "read", "run", "read", "read", "run", "read", "read", "run", "button", "run"], ["fast", "run", "slow", "run"]],
  "workshop-compare-the-same-swipe-on-two-handheld-platforms":[["device:cedar", "place:edge", "run", "place:center", "run", "place:tab", "run", "device:birch", "place:edge", "run", "place:center", "run", "place:tab", "run"], ["device:cedar", "distance:60", "run", "device:birch", "run", "distance:90", "run", "device:cedar", "run"]],
  "workshop-confirm-a-voice-event-when-two-lantern-names-sound-alike":[["start", "partial", "run", "final", "run", "confirm:aoi", "run"], ["deny", "run", "start", "noise", "run", "start", "cancel", "start", "late", "run", "list:aoi", "run"]],
  "workshop-turn-a-map-card-with-a-touch-gesture-without-blocking-page-scroll":[["swipeLeft", "vertical"], ["cancel", "previous", "next"]],
  "workshop-move-a-game-piece-to-the-flag-with-buttons-or-arrow-keys":[["right", "run", "right", "down", "run"], ["right", "right", "run", "held", "run"]],
  "workshop-route-sensor-messages-and-network-results-to-the-right-lantern-actions":[["light30", "run", "light50", "run", "light70", "run", "light50", "run", "single", "light49", "run", "light51", "run"], ["old", "run", "current", "run", "noReply", "run", "refusal", "run", "wrongNote", "run", "good", "run"]],
  "workshop-ignore-a-stale-mobile-callback-and-test-current-failure-and-view-close":[["all", "east", "west", "reply-2-ok", "reply-1-ok", "run", "current", "east", "west", "reply-2-ok", "reply-1-ok", "run"], ["reply-1-fail", "run", "reply-2-fail", "run", "west", "close", "reply-3-ok", "run"], ["reverse", "run", "fail", "run", "closed", "run"]],
  "workshop-agree-on-a-shared-model-when-two-visitors-act-at-once":[["order:turn", "rule:all", "run", "order:move", "run", "order:turn", "rule:check", "run"], ["events:late", "rule:all", "run", "rule:check", "run", "events:duplicate", "run", "events:missing", "run", "events:recover", "run"]],
  "workshop-select-and-move-a-bridge-support-in-a-virtual-exhibit":[["hold", "back", "run", "reset", "hold", "up", "run", "reset", "hold", "right", "run", "reset", "hold", "back", "turn", "run"], ["tool:hand", "run", "tool:ray", "run", "tool:list", "run"], ["back", "run", "hold", "back", "release", "turn", "run", "hold", "turn", "reset", "run"]],
  "workshop-check-whether-each-visitor-can-complete-the-same-exhibit-task":[["guest:seat", "board:old", "run", "board:list", "run", "guest:read", "board:old", "run", "board:words", "run", "guest:small", "board:old", "run", "board:buttons", "run"], ["guest:seat", "run", "guest:read", "run", "guest:small", "run"]],
  "workshop-compare-two-exhibits-and-work-out-what-affects-presence":[["field:narrow", "delay:slow", "run", "field:wide", "delay:fast", "run", "delay:slow", "run"], ["order:same", "run", "order:mixed", "run"]],
  "workshop-prepare-both-branches-before-the-museum-film-reaches-a-fork":[["path:fall", "prepare:after", "run", "path:mill", "run", "path:fall", "prepare:early", "run"], ["path:fall", "arrival:right", "run", "arrival:both", "run", "path:mill", "arrival:right", "run"]],
  "workshop-watch-an-all-around-recording-and-compare-moving-in-a-modeled-room":[["angle:90", "frame:1", "run", "frame:2", "run", "angle:180", "run"], ["kind:panorama", "seat:left", "run", "seat:right", "run", "kind:geometry", "seat:left", "run", "seat:right", "run", "kind:depth", "run"]],
  "workshop-synchronize-two-views-and-reconstruct-a-spirit-marker":[["front:2", "side:1", "run", "side:2", "run", "front:3", "side:3", "run"], ["side:2", "ruler:raw", "run", "ruler:matched", "run", "side:3", "run"]],
  "workshop-compare-real-overlaid-and-fully-virtual-views-of-a-museum":[["view:label", "seat:front", "run", "seat:behind", "run", "view:table", "seat:front", "run", "seat:behind", "run", "view:dream", "seat:front", "run"], ["opening:wide", "run", "opening:narrow", "run"]],
  "workshop-measure-a-view-update-from-motion-to-light-and-reduce-its-cost":[["rate:60", "run", "rate:90", "run", "rate:120", "run"], ["detail:full", "moment:0", "run", "detail:reduced", "run", "detail:full", "moment:3", "run", "detail:reduced", "run"]],
  "workshop-follow-light-through-the-eye-and-compare-color-luminance":[["lens:fit", "screen:ready", "run", "lens:weak", "run", "lens:fit", "screen:off", "run"], ["board:cream", "size:small", "run", "size:large", "run", "board:night", "run"], ["mark:red", "board:cream", "run", "mark:blue", "run", "mark:red", "board:night", "run", "mark:blue", "run"]],
  "workshop-check-what-a-graph-shows-and-plan-a-test-with-its-readers":[["purpose:worker", "run", "purpose:neighbor", "run", "purpose:festival", "run"], ["start:0", "run", "start:45", "run"], ["order:same", "run", "order:balanced", "run"], ["task:difference", "run", "task:trend", "run"]],
  "workshop-read-vector-fields-and-identify-visualization-applications":[["place:east", "run", "place:north", "run", "place:west", "run"], ["step:1", "run", "step:0.5", "run", "step:0.25", "run"], ["sheet:warm", "run", "sheet:slice", "run", "sheet:hill", "run", "sheet:wind", "run", "sheet:ward", "run"]],
  "workshop-reduce-many-measurements-and-read-them-with-parallel-axes":[["axis:large", "run", "axis:alarm", "run", "axis:all", "run"], ["show:wind", "run", "show:sound", "run", "show:all", "run"], ["range:local", "run", "range:shared", "run"]],
  "workshop-group-a-chart-without-making-color-the-only-way-to-read-it":[["layout:near", "run", "layout:mixed", "run", "layout:frame", "run"], ["keys:color", "tone:color", "run", "tone:gray", "run", "keys:mark", "run"], ["read:large", "run", "read:text", "run"]],
  "workshop-choose-a-map-projection-and-a-rate-that-matches-the-question":[["mode:equal", "band:base", "run", "band:north", "run", "mode:mercator", "band:base", "run", "band:north", "run"], ["projection:area", "run", "projection:mercator", "run"], ["metric:count", "run", "metric:per", "run"]],
  "workshop-display-a-scalar-field-and-find-where-it-crosses-one-value":[["layer:0", "run", "layer:1", "run"], ["target:2", "run", "target:5", "run", "target:7", "run"], ["target:5", "run", "target:7", "run"]],
  "workshop-combine-what-you-see-through-the-front-and-back-of-a-volume":[["style:clear", "run", "style:half", "run", "style:solid", "run"], ["first:red", "run", "first:blue", "run"], ["stride:0.5", "run", "stride:0.2", "run"]],
  "workshop-show-a-spatial-measurement-and-a-category-count-in-different-views":[["dataset:heat", "diagram:map", "run", "diagram:ranks", "run", "dataset:cargo", "run"], ["clean:raw", "run", "clean:edited", "run"], ["label:blank", "run", "label:written", "run"], ["month:all", "window:west", "chosen:none", "run", "month:early", "run", "window:east", "chosen:south", "run"]],
  "workshop-pick-a-statistical-view-and-keep-a-peak-when-cutting-chart-points":[["chart:hours", "run", "chart:rain", "run", "chart:count", "run", "chart:stations", "run"], ["edge:twice", "run", "edge:once", "run"], ["thin:all", "run", "thin:skip", "run", "thin:peaks", "run"]],
  "workshop-compare-word-rates-and-select-formats-that-preserve-the-data":[["mode:count", "run", "mode:rate", "run"], ["view:count", "run", "view:context", "run"], ["source:route", "style:numbers", "run", "style:structure", "run", "source:image", "style:numbers", "run", "style:structure", "run", "source:series", "style:numbers", "run", "style:structure", "run"]],
  "workshop-combine-specialists-with-a-gate-and-check-its-routing":[["rule:average", "sky:dry", "run", "rule:bySky", "run", "sky:wet", "run"], ["weight:most", "run", "weight:half", "run", "weight:quarter", "run"], ["rules:average", "run", "rules:weather", "run", "rules:broken", "run"]],
  "workshop-compare-what-models-can-fit-and-what-the-learning-bound-actually-covers":[["rule:end", "size:2", "run", "rule:middle", "run", "size:3", "run"], ["count:20", "run", "count:100", "run"], ["shapes:old", "sample:8", "run", "shapes:shift", "run"]],
  "workshop-choose-a-gpu-or-a-tpu-by-comparing-parallel-compute-and-transfer":[["bench:square", "job:fork", "run", "job:panel", "run", "bench:main", "job:fork", "run", "bench:wheels", "job:panel", "run"], ["bench:main", "batch:1", "run", "bench:wheels", "run", "bench:main", "batch:20", "run", "bench:wheels", "run"], ["precision:fine", "run", "precision:rough", "run"]],
  "workshop-predict-nearby-with-uncertainty-and-see-how-dimensions-spread-data":[["spot:near", "light:2", "run", "spot:far", "run", "spot:near", "light:4", "run"], ["spot:near", "quality:none", "run", "quality:sheltered", "run", "quality:wind", "run", "spot:far", "quality:sheltered", "run"], ["traits:2", "run", "traits:6", "run"]],
  "workshop-update-a-naive-bayes-decision-and-generate-two-clues-from-a-class":[["clues:none", "run", "clues:moon", "run", "clues:both", "run"], ["clues:moon", "run", "clues:star", "run", "clues:both", "run"], ["mix:half", "run", "mix:low", "run"]],
  "workshop-rank-linked-notices-and-spread-partial-labels-without-guessing-isolated-points":[["route:east", "steps:1", "run", "steps:2", "run", "route:west", "run"], ["ties:0", "run", "ties:1", "run", "ties:2", "run"], ["rule:rank", "run", "rule:cords", "run"]],
  "workshop-compare-shapley-contributions-with-a-local-model-explanation":[["first:copper", "run", "first:silver", "run"], ["posts:2", "run", "posts:7", "run"], ["base:blank", "run", "base:copper", "run"]],
  "workshop-choose-parameters-that-make-the-observed-records-most-likely":[["chance:4", "run", "chance:8", "run", "chance:6", "run"], ["center:2", "variance:fitted", "run", "center:3", "variance:narrow", "run", "variance:wide", "run", "variance:fitted", "run"], ["trials:10", "run", "trials:100", "run"]],
  "workshop-use-a-wider-margin-and-separate-cards-with-a-kernel":[["divider:right", "run", "divider:center", "run"], ["scale:position", "boundary:half", "run", "boundary:mid", "run", "scale:square", "boundary:mid", "run"], ["cost:light", "run", "cost:high", "run"]],
  "workshop-copy-a-demonstration-and-test-two-possible-reward-explanations":[["weather:rain", "run", "weather:dry", "run"], ["priority:wet", "run", "priority:sun", "run"], ["weather:dry", "ask:no", "run", "weather:shade", "run", "weather:dry", "ask:yes", "run"]],
  "workshop-match-learning-methods-to-the-kind-of-evidence-and-task":[["method:crew", "place:hill", "rain:yes", "run", "method:late", "run", "rain:no", "run"], ["copies:1", "source:separate", "run", "copies:2", "run", "source:shared", "run"], ["device:layers", "digit:3", "run", "device:neighbor", "run", "digit:8", "run"]],
  "workshop-learn-from-self-play-and-measure-a-retail-association":[["practice:0", "opponent:1", "run", "practice:40", "run", "practice:0", "opponent:2", "run", "practice:40", "run"], ["time:early", "group:first", "run", "group:all", "run", "time:later", "group:first", "run", "group:all", "run"], ["time:early", "run", "time:later", "run"]],
  "workshop-balance-exploration-and-exploitation-and-model-a-gate-state":[["explore:0", "run", "explore:3", "run", "explore:15", "run"], ["gate:shut", "action:cross", "run", "action:signal", "run", "gate:open", "action:cross", "run"], ["method:map", "first:cross", "run", "first:signal", "run", "method:trial", "run"]],
  "workshop-update-values-and-improve-a-policy-on-the-same-two-state-map":[["round:0", "run", "round:1", "run", "round:2", "run"], ["discount:0.25", "run", "discount:0.5", "run"], ["rule:hold", "run", "rule:improve", "run"]],
  "workshop-use-expected-reward-to-improve-a-policy-and-handle-many-states":[["chance:0.25", "run", "chance:0.75", "run"], ["reward:blue", "direction:up", "run", "direction:down", "run", "reward:white", "direction:up", "run", "direction:down", "run"], ["output:value", "layout:practice", "run", "output:policy", "run", "layout:new", "run", "output:value", "run"]],
  "workshop-compare-a-frozen-neural-tangent-with-a-changing-training-path":[["other:a", "run", "other:b", "run"], ["steps:0", "run", "steps:1", "run"], ["rate:small", "run", "rate:large", "run"]],
  "workshop-compress-two-values-and-see-what-an-autoencoder-cannot-reconstruct":[["panel:left", "run", "panel:right", "run", "panel:even", "run"], ["panel:left", "split:even", "run", "panel:even", "run", "panel:left", "split:left", "run", "panel:even", "run"], ["keep:sum", "run", "keep:sides", "run"]],
  "workshop-train-a-shape-generator-and-check-its-variety":[["style:one", "steps:0", "run", "steps:2", "run", "style:mixed", "steps:0", "run"], ["style:one", "run", "style:mixed", "run", "style:rough", "run"], ["train:clean", "test:clean", "run", "test:faint", "run", "train:mixed", "run", "test:clean", "run"]],
  "workshop-check-real-handwriting-data-for-bias-at-each-decision-stage":[["test:unseen", "run", "test:copied", "run"], ["strokes:normal", "digit:3", "run", "strokes:thin", "run", "digit:5", "run", "digit:8", "run"], ["review:auto", "run", "review:hand", "run"]],
  "workshop-read-a-convolution-filter-and-reuse-it-across-an-image":[["image:rise", "run", "image:fall", "run", "image:even", "run"], ["edge:left", "run", "edge:right", "run"], ["shape:stripe", "run", "shape:square", "run"]],
  "workshop-compare-recurrent-memory-causal-attention-and-generative-output":[["row:early", "run", "row:late", "run"], ["scope:past", "run", "scope:all", "run"], ["device:memory", "row:early", "run", "device:refer", "run", "row:late", "run", "device:memory", "run"]],
  "workshop-choose-the-learning-style-and-tell-ai-from-deep-learning":[["mode:labels", "run", "mode:drawings", "run", "mode:reward", "run"], ["tool:map", "run", "tool:sorter", "run", "tool:picture", "run"], ["word:common", "run", "word:other", "run"]],
  "workshop-test-competing-hypotheses-and-know-when-a-prediction-cannot-be-guaranteed":[["input:0", "run", "input:2", "run"], ["record:old", "search:both", "run", "record:added", "search:short", "run", "search:both", "run", "record:ridge", "run"], ["script:late", "budget:3", "run", "script:repeat", "run", "script:late", "budget:5", "run"]],
  "workshop-trace-a-readable-model-and-find-what-it-cannot-see":[["mend:no", "gate:unknown", "run", "mend:yes", "run", "mend:no", "gate:open", "run", "gate:shut", "run"], ["method:bag", "run", "method:links", "run"], ["rule:forward", "run", "rule:hold", "run"]],
  "workshop-account-for-the-crates-already-due-before-ordering-more":[["sent:0", "run", "sent:3", "run"], ["pending:0", "order:check", "run", "pending:4", "run", "order:repeat", "run"], ["authority:wait", "run", "authority:yes", "run", "authority:no", "run"]],
  "workshop-check-what-a-gesture-and-a-companions-expression-can-tell-you":[["result:missing", "run", "result:found", "run"], ["reply:none", "run", "reply:right", "run", "reply:hatch", "run", "reply:wait", "run"], ["method:voice", "hearing:clear", "run", "hearing:noisy", "run", "method:both", "run"]],
  "workshop-show-who-is-answering-and-keep-the-choice-with-the-person":[["request:path", "run", "request:boat", "run", "request:person", "run"], ["aim:walk", "rule:visitor", "run", "aim:price", "run", "aim:walk", "rule:sponsor", "run"], ["when:late", "choice:stay", "run", "when:early", "run", "choice:handoff", "run"]],
  "workshop-assign-roles-for-shared-cargo-and-compare-a-competing-claim":[["hands:one", "signal:clear", "run", "hands:both", "signal:wait", "run", "signal:clear", "run"], ["delay:none", "tell:no", "run", "delay:late", "run", "tell:yes", "run"], ["rule:first", "other:7", "run", "rule:second", "run", "other:10", "run"]],
  "workshop-update-every-bird-from-the-same-neighbor-snapshot":[["rule:leave", "run", "rule:align", "run", "rule:collect", "run"], ["timing:same", "run", "timing:serial", "run"], ["range:2", "strength:soft", "run", "range:4", "run", "strength:strong", "run"]],
  "workshop-learn-to-pick-the-same-lamp-while-the-other-helper-learns-too":[["other:red", "run", "other:blue", "run"], ["trial:no", "run", "trial:yes", "run"], ["trial:no", "run", "trial:once", "run", "trial:twice", "run"]],
  "workshop-learn-from-the-route-you-chose-before-choosing-again":[["route:east", "trips:1", "run", "route:west", "run", "trips:3", "run"], ["place:hub", "run", "place:end", "run"], ["mode:example", "run", "mode:shape", "run", "mode:reward", "run"]],
  "workshop-let-two-scouts-collect-different-facts-for-one-courier":[["ask:bridge", "run", "ask:ridge", "run", "ask:both", "run"], ["clock:received", "run", "clock:seen", "run"], ["check:later", "run", "check:now", "run"]],
  "workshop-assemble-a-soar-style-gate-helper-from-observations-and-rules":[["gate:unknown", "key:yes", "run", "gate:shut", "run", "key:no", "run"], ["key:no", "run", "key:yes", "run"], ["note:none", "run", "note:east", "run", "note:west", "run"], ["gate:open", "run", "gate:shut", "run", "gate:unknown", "run"]],
  "workshop-plan-for-two-ferry-days-with-action-dependent-chances":[["state:ready", "action:haul", "run", "action:repair", "run", "state:worn", "run", "action:haul", "run"], ["state:ready", "run", "state:worn", "run"], ["action:haul", "run", "action:repair", "run"]],
  "workshop-choose-a-helper-that-can-react-and-remember":[["style:reflex", "gate:closed", "run", "style:paired", "run", "style:notes", "run", "gate:open", "run"], ["report:none", "run", "report:open", "run", "report:shut", "run"], ["priority:plan", "placed:yes", "run", "priority:stop", "run", "placed:no", "run"]],
  "workshop-pay-for-a-forecast-only-when-it-can-change-the-right-decision":[["route:short", "run", "route:long", "run"], ["fee:1", "response:adapt", "run", "response:fixed", "run", "fee:3", "response:adapt", "run"], ["action:haul", "tomorrow:fixed", "run", "tomorrow:adapt", "run", "action:repair", "run", "tomorrow:fixed", "run"]],
  "workshop-turn-a-delivery-job-into-smaller-conditional-tasks":[["stock:yes", "run", "stock:no", "run"], ["stock:yes", "bridge:yes", "run", "stock:no", "run", "bridge:no", "run"], ["ferry:no", "wood:2", "run", "ferry:yes", "wood:1", "run", "wood:2", "run"]],
  "workshop-let-one-cart-wait-off-the-bridge-while-the-other-crosses":[["after:C", "run", "after:E", "run"], ["after:W", "run", "after:E", "run"], ["a:C", "b:C", "run", "b:E", "run", "a:S", "b:C", "run", "a:C", "b:W", "run", "a:E", "run"]],
  "workshop-replan-from-the-ridge-when-the-next-road-closes":[["report:open", "run", "report:closed", "run"], ["plan:old", "run", "plan:new", "run"], ["check:old", "run", "check:open", "run", "check:closed", "run"]],
  "workshop-describe-the-key-door-and-lamp-so-a-planner-can-order-them":[["gate:shut", "run", "gate:open", "run"], ["first:open", "second:take", "third:carry", "run", "first:take", "second:open", "run"], ["gate:shut", "run", "gate:open", "run"]],
  "workshop-protect-the-cleared-path-without-ordering-every-job":[["first:hang", "run", "first:fetch", "run", "first:clear", "run"], ["when:before", "run", "when:middle", "run", "when:after", "run"], ["rule:fixed", "run", "rule:free", "run"]],
  "workshop-build-the-planning-layers-before-lighting-both-lamps":[["depth:1", "run", "depth:2", "run"], ["depth:1", "run", "depth:3", "run"], ["depth:2", "run", "depth:3", "run"]],
  "workshop-follow-three-weather-states-through-two-ferry-days":[["days:1", "run", "days:2", "run"], ["via:0", "run", "via:1", "run", "via:2", "run"], ["start:sunny", "run", "start:mix", "run"]],
  "workshop-update-the-iris-estimate-after-measuring-a-petal":[["mark:45", "run", "mark:50", "run", "mark:55", "run"], ["first:silver", "run", "first:long", "run"], ["garden:0.5", "run", "garden:0.2", "run"]],
  "workshop-keep-symbolic-seals-and-learned-numbers-for-different-jobs":[["store:north", "tower:none", "run", "tower:south", "run"], ["north:store", "south:tower", "run", "north:both", "south:none", "run"], ["gate:1", "river:0", "run", "river:1", "run", "gate:3", "river:3", "run"]],
  "workshop-combine-the-bell-and-dew-using-the-fog-as-a-common-cause":[["bell:yes", "dew:yes", "run", "bell:no", "dew:no", "run"], ["sky:all", "run", "sky:fog", "run", "sky:clear", "run"], ["dew:any", "run", "dew:yes", "run", "dew:no", "run"]],
  "workshop-draw-one-lantern-color-at-a-time-from-its-neighbors":[["same:1", "run", "same:3", "run"], ["order:left", "run", "order:right", "run"], ["hold:free", "start:white", "count:8", "run", "start:blue", "run", "count:64", "run", "hold:white", "run"]],
  "workshop-count-shared-coin-outcomes-only-once":[["heads:0", "run", "heads:1", "run", "heads:2", "run"], ["set:any", "run", "set:both", "run"], ["partner:right", "run", "partner:reverse", "run"]],
  "workshop-ask-what-five-guaranteed-crates-are-worth":[["boat:small", "run", "boat:large", "run"], ["aim:quantity", "run", "aim:early", "run"], ["odds:0.5", "scale:plain", "run", "odds:0.75", "run", "scale:wide", "run"]],
  "workshop-choose-a-mixed-strategy-at-the-two-color-table":[["host:white", "guest:white", "run", "guest:black", "run", "host:black", "run", "guest:white", "run"], ["guest:0.25", "run", "guest:0.5", "run", "guest:0.75", "run"], ["host:0.5", "guest:0.5", "run", "host:0.75", "run", "host:0.5", "guest:0.75", "run"]],
  "workshop-cover-the-ledgers-when-the-expected-damage-justifies-it":[["weather:fog", "run", "weather:bright", "run"], ["goods:ledger", "run", "goods:box", "run"], ["aim:average", "run", "aim:worst", "run"]],
  "workshop-sum-only-the-hidden-weather-states-that-are-needed":[["bell:any", "run", "bell:heard", "run"], ["length:3", "run", "length:5", "run", "length:8", "run"], ["first:A", "run", "first:B", "run"]],
  "workshop-read-the-second-bell-to-reconsider-the-first-days-fog":[["weather:clear", "run", "weather:fog", "run"], ["bell:shut", "run", "bell:quiet", "run", "bell:ring", "run"], ["bell:shut", "run", "bell:quiet", "run", "bell:ring", "run"]],
  "workshop-share-one-mountain-weather-record-between-the-travelers":[["first:west", "second:west", "run", "second:east", "run", "first:east", "run"], ["first:west", "second:west", "run", "second:east", "run"], ["third:west", "run", "third:east", "run"]],
  "workshop-choose-which-kind-of-uncertainty-the-mountain-record-describes":[["sheet:past", "run", "sheet:clues", "run"], ["subset:fogOrLookout", "run", "subset:time", "run"], ["distance:60", "run", "distance:20", "run"]],
  "workshop-close-or-open-an-evidence-path-before-reading-the-lamps":[["shape:fork", "seen:none", "run", "seen:middle", "run", "shape:chain", "run", "seen:none", "run"], ["seen:none", "run", "seen:X", "run", "seen:C", "run"], ["child:shut", "other:shut", "run", "child:open", "run", "other:open", "run"]],
  "workshop-infer-a-hidden-cause-and-compare-two-probabilistic-graph-types":[["sky:all", "run", "sky:rain", "run", "sky:dry", "run"], ["wet:unknown", "misted:unknown", "run", "wet:found", "run", "misted:found", "run"], ["middle:covered", "left:gold", "run", "left:blue", "run", "middle:gold", "run", "left:gold", "run"]],
  "workshop-make-clauses-that-keep-the-gate-rules-equivalent":[["gate:north", "run", "gate:west", "run", "gate:south", "run"], ["south:dark", "run", "south:light", "run"], ["shape:weak", "run", "shape:inverse", "run", "shape:split", "run"], ["scope:first", "lock:off", "run", "scope:all", "run", "lock:on", "run"]],
  "workshop-arrive-at-the-same-gate-from-facts-or-from-a-question":[["kit:both", "run", "kit:lamp", "run"], ["kit:both", "query:pass", "run", "kit:lamp", "run", "kit:both", "query:message", "run"], ["kit:both", "run", "kit:lamp", "run"]],
  "workshop-diagnose-the-mill-with-a-rule-a-case-and-a-component-model":[["fault:supply", "run", "fault:joint", "run", "fault:stone", "run"], ["fix:joint", "run", "fix:stone", "run"], ["fault:supply", "run", "fault:joint", "run", "fault:stone", "run"]],
  "workshop-track-what-a-door-action-changes-and-when-a-track-is-shared":[["order:push", "run", "order:ready", "run", "order:unlock", "run"], ["event:off", "run", "event:keep", "run"], ["track:same", "run", "track:other", "run"], ["track:same", "start:2", "run", "track:other", "run", "track:same", "start:3", "run"]],
  "workshop-ask-for-a-reachable-gate-or-for-a-complete-consistent-plan":[["start:a", "depth:direct", "run", "depth:deep", "run", "start:b", "run"], ["plan:east", "run", "plan:west", "run", "plan:both", "run", "plan:none", "run"], ["closed:none", "run", "closed:east", "run", "closed:west", "run"]],
  "workshop-choose-how-to-plan-the-same-delivery-before-moving":[["gate:open", "run", "gate:shut", "run"], ["gate:east", "key:west", "run", "key:east", "run", "gate:west", "run", "key:west", "run"], ["turns:2", "run", "turns:3", "run"]],
  "workshop-give-the-guilds-records-meanings-that-can-be-combined":[["entry:guard", "run", "entry:empty", "run", "entry:bell", "run"], ["entry:empty", "run", "entry:bell", "run", "entry:guard", "run"], ["way:out", "rule:none", "run", "rule:add", "run", "way:back", "run"], ["ledger:links", "run", "ledger:types", "run", "ledger:custom", "run"]],
  "workshop-join-two-archives-on-a-shared-place-identifier":[["key:label", "run", "key:mark", "run"], ["open:required", "run", "open:optional", "run"], ["alias:none", "run", "alias:same", "run"]],
  "workshop-revise-the-bridge-judgment-when-a-new-notice-arrives":[["notice:pass", "run", "notice:close", "run", "notice:reopen", "run"], ["notice:pass", "weather:rain", "run", "notice:close", "run", "weather:unknown", "run"], ["received:one", "run", "received:two", "run", "received:three", "run"]],
  "workshop-fill-the-endgame-tray-before-claiming-a-game-is-solved":[["take:1", "run", "take:2", "run"], ["rule:regular", "run", "rule:changed", "run"], ["scope:one", "run", "scope:start", "run", "scope:whole", "run"], ["order:more", "run", "order:reply", "run"]],
  "workshop-use-another-practice-game-before-picking-the-festival-move":[["policy:rate", "run", "policy:explore", "run"], ["style:first", "run", "style:best", "run"], ["purpose:practice", "run", "purpose:final", "run"]],
  "workshop-narrow-the-lantern-towers-colors-before-backtracking":[["stock:limited", "run", "stock:free", "run"], ["first:red", "run", "first:green", "run"], ["passes:0", "run", "passes:1", "run", "passes:2", "run"]],
  "workshop-discover-the-jug-puzzle-by-generating-its-next-states":[["case:full", "run", "case:middle", "run", "case:goal", "run"], ["1-0", "0-1", "1-2", "2-0", "1-2", "0-1", "1-2", "2-0"], ["repeat:repeat", "run", "repeat:once", "run"], ["plan:old", "run", "plan:new", "run"]],
  "workshop-choose-which-unmarked-trail-to-examine-next":[["mode:width", "run", "mode:depth", "run", "mode:cost", "run"], ["depth:2", "method:width", "run", "method:deepen", "run", "depth:6", "method:width", "run", "method:deepen", "run"], ["seen:all", "run", "seen:once", "run"]],
  "workshop-test-a-new-lantern-pattern-from-two-parent-patterns":[["card:A", "run", "card:B", "run", "card:C", "run"], ["edit:combineA", "run", "edit:combineB", "run", "edit:flip3", "run", "edit:flip1", "run"], ["method:all", "start:AB", "run", "method:sample", "run", "start:AC", "run"]],
  "workshop-let-a-warmer-search-cross-the-ridge-before-cooling":[["temperature:4", "draw:0.4", "run", "temperature:1", "run", "draw:0.1", "run"], ["schedule:cold", "run", "schedule:cooling", "run", "schedule:warm", "run"], ["schedule:cooling", "run", "schedule:warm", "run", "schedule:cold", "run"]],
  "workshop-choose-a-plan-after-the-tide-can-change-it":[["odds:3", "mode:ship", "run", "mode:cart", "run", "odds:2", "mode:ship", "run", "mode:cart", "run"], ["odds:3", "mode:wait", "run", "mode:book", "run", "odds:2", "mode:wait", "run"], ["trips:1", "tide:rough", "cart:ready", "run", "trips:2", "run", "tide:calm", "run", "cart:spent", "run"]],
  "workshop-search-again-when-the-small-workbench-fills":[["policy:single", "run", "policy:minimum", "run", "policy:maximum", "run"], ["room:2", "mark:lose", "run", "mark:keep", "run", "room:3", "run"], ["bound:open", "run", "bound:use", "run"]],
  "workshop-prune-the-reply-that-cannot-change-the-game-choice":[["response:friendly", "run", "response:counter", "run"], ["depth:1", "run", "depth:2", "run"], ["first:left", "cut:all", "replyOrder:forward", "run", "cut:skip", "run", "first:right", "run", "first:left", "replyOrder:reverse", "run"]],
  "workshop-walk-past-the-first-valley-to-check-the-rest-of-the-ridge":[["mode:lower", "run", "mode:free", "run"], ["site:ridge", "bearing:both", "run", "site:saddle", "bearing:east", "run", "bearing:both", "run", "site:bowl", "run"], ["mode:free", "run", "mode:memory", "run"]],
  "workshop-keep-two-route-candidates-until-the-searches-meet":[["notes:first", "run", "notes:replace", "run"], ["limit:one", "run", "limit:two", "run", "limit:all", "run"], ["back:out", "run", "back:incoming", "run"]],
  "workshop-choose-a-distance-estimate-that-will-not-hide-a-cheaper-path":[["fence:middle", "by:direct", "run", "by:detour", "run", "fence:top", "by:direct", "run"], ["marks:first", "method:sum", "run", "method:estimate", "run", "marks:high", "method:sum", "run"], ["marks:first", "run", "marks:high", "run"]],
  "workshop-test-who-can-view-shared-kiosk-information-after-a-visit":[["viewer:traveler", "after:leave", "run", "after:clear", "run", "viewer:clerk", "run", "viewer:public", "run"], ["restart:old", "fields:extra", "run", "restart:fresh", "run", "fields:needed", "run"]],
  "workshop-compare-broad-side-effects-before-choosing-a-route-notice-system":[["plan:crystal", "area:clear", "run", "area:remote", "run", "plan:paper", "run"], ["plan:crystal", "update:late", "tracking:keep", "run", "plan:paper", "run", "update:early", "run", "tracking:drop", "run"]],
  "workshop-verify-paired-route-times-with-a-real-statistics-package":[["pair:labels", "run", "pair:sorted", "run"], ["sample:early", "direction:gain", "run", "direction:delay", "run", "sample:all", "direction:gain", "run"]],
  "workshop-explore-an-outlying-route-time-with-a-dot-plot-and-effect-sizes":[["sample:early", "run", "sample:all", "run"], ["record:time", "sample:all", "run", "record:condition", "sample:early", "run", "sample:all", "run"]],
  "workshop-choose-tests-for-paired-independent-and-small-count-research":[["case:same", "way:same", "run", "case:other", "run", "way:other", "run", "case:signs", "way:signs", "run"], ["case:same", "run", "case:other", "run", "case:signs", "run"]],
  "workshop-check-the-rules-before-recruiting-travelers-for-a-study":[["desk:waiting", "traveler:yes", "run", "desk:required", "run", "desk:ready", "traveler:no", "run", "traveler:yes", "run"], ["share", "amend", "share", "explain", "decline", "share", "allow", "share"]],
  "workshop-inspect-a-notice-prototype-with-three-usability-heuristics":[["task:send", "board:old", "run", "board:receipt", "run", "task:erase", "board:old", "run", "board:undo", "run", "task:route", "board:old", "run", "board:names", "run"], ["review:one", "board:receipt", "run", "review:journey", "run", "board:all", "run"]],
  "workshop-measure-energy-and-materials-across-two-repair-lifetimes":[["lamp:whole", "run", "lamp:repair", "run"], ["lamp:whole", "replace:none", "supply:smoky", "run", "lamp:repair", "run", "lamp:whole", "supply:clean", "run", "lamp:repair", "replace:once", "run"]],
  "workshop-check-whom-a-signup-design-excludes-and-what-people-consented-to":[["day:open", "crystal:shut", "paper:shut", "run", "crystal:open", "run", "paper:open", "run"], ["purpose:festival", "answer:none", "run", "purpose:future", "run", "answer:yes", "run", "answer:withdraw", "run"]],
  "workshop-match-wayfinding-barriers-to-assistive-tools-and-clear-controls":[["barrier:reader", "aid:lens", "run", "aid:reader", "run", "barrier:lens", "aid:lens", "run", "barrier:switch", "aid:reader", "run", "aid:switch", "run"], ["gate", "gate"]],
  "workshop-inspect-a-keyboard-operated-gate-control-against-web-standards":[["gate", "gate"], ["site:bench", "check:keys", "run", "site:square", "check:names", "run", "check:keys", "run", "check:walker", "run"]],
  "workshop-trace-historical-exclusion-to-choices-in-data-and-media-design":[["record:play", "run", "record:aid", "run", "record:seal", "run"], ["record:play", "plan:changed", "run", "record:aid", "run", "record:seal", "plan:original", "run", "plan:changed", "run"]],
  "workshop-question-assumptions-about-who-needs-an-accessible-gate":[["visitor:steady", "run", "visitor:splint", "run", "visitor:cargo", "run"], ["visitor:steady", "handle:push", "height:high", "run", "visitor:splint", "run", "visitor:cargo", "run", "height:low", "run"]],
  "workshop-plan-user-research-and-co-design-a-gate-grip":[["visit:builder", "invite:none", "run", "visit:final", "invite:agreed", "run", "visit:together", "run"], ["visitor:palm", "fixture:solid", "run", "fixture:plate", "run", "visitor:cord", "run", "fixture:both", "run", "visitor:palm", "run"]],
  "workshop-calculate-the-cost-and-benefits-of-more-accessible-directions":[["years:1", "run", "years:3", "run"], ["annual:22", "run", "annual:14", "run"]],
  "workshop-compare-rights-settings-and-participation-across-villages":[["village:valley", "source:crystal", "run", "source:paper", "run", "village:coast", "run", "source:harbor", "run"], ["village:valley", "voices:owners", "run", "voices:residents", "run", "village:coast", "voices:owners", "run", "voices:residents", "run"]],
  "workshop-agree-on-a-reasonable-accommodation-at-the-festival-desk":[["format:voice", "run", "format:note", "run"], ["traveler:paper", "format:note", "turn:skip", "run", "format:both", "turn:hold", "run", "traveler:voice", "format:note", "run", "format:both", "run"]],
  "workshop-design-one-route-notice-that-works-in-several-conditions":[["pack:call", "weather:clear", "run", "weather:wind", "run", "pack:cards", "weather:night", "run", "pack:mix", "weather:wind", "run", "weather:night", "run"], ["traveler:seated", "height:high", "lever:easy", "run", "height:low", "run", "traveler:cargo", "lever:hard", "run", "lever:easy", "run"]],
  "workshop-provide-visual-audio-and-touch-ways-to-check-a-gate-warning":[["place:quiet", "light:color", "sound:bell", "run", "sound:speech", "run", "place:busy", "run", "light:words", "run"], ["hand:fingers", "control:small", "run", "hand:bandage", "run", "control:wide", "run", "hand:key", "control:small", "run", "control:wide", "run"]],
  "workshop-map-direct-and-indirect-stakeholders-around-a-garden-route":[["person:traveler", "run", "person:neighbor", "run", "person:gardener", "run"], ["plan:garden", "time:day", "gate:open", "board:gate", "run", "time:night", "run", "plan:timed", "run", "time:day", "gate:closed", "run", "board:both", "run"]],
  "workshop-compare-a-rest-reminder-with-a-choice-that-is-hard-to-refuse":[["notice:clear", "action:continue", "run", "notice:bundled", "run", "notice:forced", "run", "action:rest", "run"], ["switch:no", "request:stop", "run", "switch:permanent", "request:resume", "run", "switch:toggle", "request:stop", "run", "request:resume", "run"], ["repeat:once", "run", "repeat:repeat", "run"]],
  "workshop-audit-a-route-ranking-model-with-two-groups-of-travelers":[["group:all", "run", "group:day", "run", "group:hill", "run"], ["contact:square", "check:day", "run", "contact:both", "run", "check:night", "run"], ["sign:old", "register:person", "run", "sign:current", "run", "register:route", "run"]],
  "workshop-assign-owners-and-protect-a-delivery-record-through-retirement":[["phase:start", "owner:runner", "run", "owner:steward", "run", "phase:work", "owner:keeper", "run", "phase:end", "owner:runner", "run"], ["scope:original", "receipt:none", "run", "scope:both", "receipt:copies", "run", "receipt:mark", "run"]],
  "workshop-look-past-faster-replies-when-designing-night-alerts":[["bell:all", "run", "orders:morning", "run", "orders:bell", "bell:quiet", "run", "bell:urgent", "run"], ["listener:awake", "reserve:none", "run", "listener:away", "run", "reserve:watch", "run", "listener:deaf", "reserve:none", "run", "reserve:watch", "run"]],
  "workshop-include-repair-and-disposal-when-choosing-a-guide-lantern":[["kind:whole", "period:1", "run", "kind:parts", "run", "kind:whole", "period:4", "run", "kind:parts", "run"], ["stock:missing", "notice:none", "return:none", "run", "notice:paper", "run", "stock:ready", "return:named", "run"]],
  "workshop-check-who-can-use-the-guilds-new-trail-map":[["weather:desk", "design:first", "run", "weather:sunlight", "run", "design:readable", "run", "weather:cargo", "run", "design:simple", "run"], ["weather:cargo", "copy:none", "run", "weather:rain", "run", "copy:paper", "run"]],
  "workshop-keep-a-library-token-useful-without-publishing-reader-records":[["notice:token", "run", "notice:initials", "run", "notice:full", "run"], ["arrival:lost", "check:number", "cue:written", "run", "check:staff", "run", "arrival:other", "check:number", "run", "check:staff", "run", "arrival:spoken", "run", "cue:both", "run"]],
  "workshop-combine-live-and-recorded-notices-with-a-paper-copy":[["plan:live", "run", "plan:paper", "run", "plan:all", "run"], ["update:none", "run", "update:record", "run", "update:both", "run"]],
  "workshop-find-a-relay-gap-and-coordinate-edits-from-two-villages":[["stop:west", "repair:none", "run", "stop:center", "run", "repair:add", "run"], ["order:east", "rule:last", "run", "order:west", "run", "order:east", "rule:check", "run"]],
  "workshop-coordinate-a-shared-gathering-with-text-and-avatar-gestures":[["channel:public", "steward:none", "run", "channel:private", "run", "steward:named", "run"], ["signal:gesture", "run", "signal:text", "run", "signal:kept", "run"]],
  "workshop-test-a-conflicting-edit-in-a-shared-route-ledger":[["pair:same", "policy:latest", "run", "policy:checked", "run", "pair:new", "run"], ["role:scribe", "policy:checked", "run", "role:keeper", "policy:latest", "run", "policy:checked", "run"]],
  "workshop-set-a-festival-time-and-format-it-for-each-reader":[["zone:tokyo", "language:ja", "run", "zone:la", "run", "language:gb", "run", "language:us", "run"], ["label:short", "order:dayFirst", "run", "order:monthFirst", "run", "label:named", "run"]],
  "workshop-check-what-a-route-symbol-means-to-each-traveler":[["person:carpenter", "run", "person:riverside", "run", "person:keeper", "run"], ["person:carpenter", "sign:alone", "run", "person:riverside", "run", "person:carpenter", "sign:explained", "run", "person:riverside", "run"]],
  "workshop-review-a-small-sample-and-design-route-information-for-more-people":[["recruit:early", "run", "recruit:many", "run", "recruit:broader", "run"], ["design:color", "run", "design:separate", "run", "design:accessible", "run"]],
  "workshop-compare-reach-and-target-size-at-a-trail-control":[["placement:narrow", "run", "placement:near", "run", "placement:far", "run"], ["height:high", "gap:tight", "run", "height:low", "run", "gap:spaced", "run"]],
  "workshop-design-for-resumption-and-review-a-default-choice":[["interruption:after", "cue:none", "run", "cue:color", "run", "cue:labels", "run", "interruption:during", "run"], ["preset:yes", "run", "preset:no", "run"]],
  "workshop-redesign-a-map-for-two-different-travel-conditions":[["style:color", "spacing:tight", "run", "style:marked", "run", "spacing:wide", "run"], ["view:glare", "hand:gloves", "run", "view:inside", "run", "hand:bare", "run"]],
  "workshop-turn-two-needs-into-user-stories-and-check-them":[["notice:paper", "weather:dry", "run", "weather:rain", "run", "notice:covered", "run"], ["method:separate", "arrival:yes", "run", "method:shared", "arrival:no", "run", "arrival:yes", "run"]],
  "workshop-trace-a-travelers-journey-through-a-route-closure":[["weather:rain", "notice:none", "run", "notice:plain", "run", "weather:clear", "notice:none", "run"], ["weather:rain", "notice:plain", "run", "weather:dark", "run", "notice:lit", "run"]],
  "workshop-include-distant-and-present-members-in-a-gate-decision":[["agenda:room", "close:now", "run", "agenda:call", "run", "agenda:shared", "close:later", "run"], ["signal:gesture", "close:later", "run", "signal:written", "close:now", "run", "close:later", "run"]],
  "workshop-write-a-neutral-survey-and-interpret-who-did-not-answer":[["visitor:partial", "question:praised", "run", "question:paired", "run", "question:focused", "run", "visitor:skipped", "question:paired", "run", "question:focused", "run"], ["time:day", "run", "time:evening", "run", "time:all", "run"]],
  "workshop-observe-a-usable-route-finding-task-and-check-your-explanation-of-the-problem":[["request:goal", "run", "request:guide", "run", "request:opinion", "run"], ["notice:first", "run", "notice:split", "run", "notice:plain", "run"]],
  "workshop-separate-who-uses-a-notice-from-who-is-affected":[["person:courier", "run", "person:resident", "run", "person:guard", "run"], ["note:observation", "run", "note:quote", "run", "note:explanation", "run", "note:followup", "run"]],
  "workshop-learn-what-travelers-need-before-replacing-their-route-notices":[["station:shop", "notice:connected", "run", "station:bridge", "run", "notice:small", "run", "notice:updated", "run", "station:entrance", "notice:small", "run", "notice:updated", "run"], ["plan:separate", "delivery:late", "run", "plan:shared", "run", "delivery:all", "run"]],
  "workshop-observe-an-early-prototype-and-repeat-the-design-after-a-change":[["layout:hidden", "help:off", "run", "help:on", "run", "layout:changed", "help:off", "run"], ["layout:changed", "task:route", "run", "task:back", "run", "layout:revised", "run"]],
  "workshop-choose-interviews-observation-or-surveys-for-three-different-questions":[["question:leading", "run", "question:broad", "run", "question:event", "run"], ["method:talk", "run", "method:watch", "run", "method:ask", "run"]],
  "workshop-separate-permissions-for-training-images-from-publication-of-generated-images":[["painting:a", "purpose:practice", "run", "painting:b", "run", "painting:c", "run", "purpose:read", "run"], ["result:close", "venue:room", "run", "result:changed", "venue:other", "run", "venue:hall", "run"]],
  "workshop-match-three-graphics-contributions-to-the-original-work-that-records-them":[["edit:start", "rule:free", "run", "edit:stretch", "run", "rule:equal", "run"], ["topic:sketch", "source:original", "run", "topic:light", "surface:wall", "run", "surface:mirror", "run", "surface:glass", "run", "topic:motion", "source:later", "run", "source:original", "run"]],
  "workshop-offer-a-quiet-mode-without-demanding-private-health-records":[["mode:quiet", "gate:proof", "remember:no", "run", "gate:choice", "run", "remember:yes", "run", "mode:normal", "remember:no", "run"], ["format:rows", "run", "format:totals", "run", "format:only", "run"]],
  "workshop-check-the-source-of-a-suspicious-image-before-accepting-its-claim":[["picture:signed", "record:none", "run", "record:ledger", "run", "picture:unsigned", "record:none", "run", "record:mixed", "run"], ["label:actual", "person:hold", "run", "label:recreated", "person:claim", "run", "person:hold", "run"]],
  "workshop-compare-missed-face-matches-across-test-conditions-without-assuming-a-cause":[["set:a", "run", "set:b", "run", "set:both", "run"], ["light:original", "fallback:no", "run", "light:same", "run", "fallback:yes", "run"]],
  "workshop-let-visitors-pause-an-immersive-exhibit-and-check-their-surroundings":[["stop:end", "view:cover", "run", "stop:hand", "run", "view:open", "run"], ["room:clear", "stop:hand", "view:open", "run", "room:blocked", "stop:end", "view:cover", "run", "stop:staff", "view:open", "run"]],
  "workshop-decide-whether-face-recognition-is-justified-at-a-museum-door":[["method:token", "run", "method:one", "run", "method:all", "run"], ["recheck:off", "alternative:slow", "run", "recheck:on", "run", "alternative:equal", "run"]],
  "workshop-show-which-values-were-estimated-and-why-a-fan-can-appear-to-spin-backward":[["style:blank", "run", "style:guess", "run"], ["rate:4", "mark:same", "run", "rate:8", "run", "rate:4", "mark:marked", "run"]],
  "workshop-make-one-workshop-exhibit-operable-from-seated-or-standing-positions":[["visitor:seated", "controls:grip", "run", "controls:buttons", "run", "visitor:switch", "controls:lowGrip", "run", "controls:switch", "run", "visitor:standing", "controls:grip", "run"], ["visitor:seated", "controls:buttons", "stop:separate", "run", "stop:same", "run", "visitor:switch", "controls:switch", "run"]],
  "workshop-make-the-exhibits-light-and-sound-cues-available-in-other-forms":[["visitor:quiet", "sign:original", "run", "sign:late", "run", "sign:timely", "run", "visitor:reader", "sign:original", "run", "sign:timely", "run"], ["visitor:reader", "sign:timely", "focus:reset", "run", "focus:keep", "run", "visitor:quiet", "sign:late", "run", "sign:timely", "run"]],
  "workshop-share-a-room-plan-without-exposing-private-scans-or-location-tags":[["drawing:full", "attachment:full", "run", "drawing:plan", "run", "attachment:clean", "run"], ["tag:old", "permit:unknown", "run", "tag:new", "run", "permit:checked", "run"]],
  "workshop-check-two-simulated-toolpaths-against-a-tabletop-maze":[["path:groove", "radius:1", "run", "path:straight", "run", "path:groove", "radius:3", "run"], ["origin:origin", "ready:high", "run", "origin:previous", "run", "origin:origin", "ready:low", "run"], ["record:units", "run", "record:turn", "run"]],
  "workshop-connect-workshop-objects-by-the-link-that-fits-their-location":[["station:lamp", "link:cord", "run", "station:meter", "run", "link:hall", "run", "link:touch", "run", "station:token", "run"], ["local:on", "outside:on", "run", "outside:off", "run", "local:off", "outside:on", "run"]],
  "workshop-build-a-network-plan-for-a-token-dispenser-and-handle-a-lost-confirmation":[["link:hall", "gateway:near", "run", "link:relay", "run", "gateway:far", "run"], ["policy:repeat", "known:yes", "run", "policy:ledger", "run", "known:unknown", "run"]],
  "workshop-rotate-and-place-an-instance-without-copying-its-cad-shape":[["order:move", "run", "order:turnMove", "run", "order:moveTurn", "run"], ["width:25", "mode:linked", "run", "width:30", "run", "mode:copy", "run"]],
  "workshop-plan-a-token-tray-prototype-and-reconcile-its-cost-and-time":[["kind:paper", "size:25", "run", "size:23", "run", "kind:solid", "depth:6", "run", "depth:4", "run"], ["support:no", "setup:before", "work:before", "run", "support:yes", "run", "setup:after", "run", "work:after", "run"]],
  "workshop-choose-which-shapes-to-build-by-layering-cutting-or-forming":[["orientation:flat", "support:none", "run", "support:add", "run", "orientation:side", "run", "orientation:flat", "access:open", "run"], ["radius:2", "width:6", "run", "width:3", "run", "radius:1", "run"], ["mold:plain", "run", "mold:deep", "run", "mold:lip", "run"]],
  "workshop-connect-a-virtual-switch-to-a-controller-and-light-an-led":[["wire:open", "button:press", "run", "wire:together", "button:release", "rule:low", "run", "button:press", "run", "button:release", "rule:high", "run", "button:press", "run"], ["load:small", "path:direct", "run", "load:large", "run", "path:separate", "run"]],
  "workshop-send-a-sensor-reading-to-a-servo-and-check-when-it-reaches-the-target":[["reading:dim", "run", "reading:half", "run", "reading:sun", "run", "reading:missing", "run"], ["reading:sun", "ticks:0", "axis:free", "run", "ticks:1", "run", "ticks:7", "run", "axis:stuck", "run", "reading:dim", "ticks:1", "axis:free", "run"]],
  "workshop-model-a-token-tray-with-a-pocket-and-reopen-it-in-a-cad-package":[["shape:flat", "depth:4", "run", "shape:join", "run", "shape:cut", "run", "depth:8", "run"], ["revision:original", "record:old", "run", "revision:new", "run", "record:current", "run"]],
  "workshop-follow-the-image-operations-of-a-trained-digit-recognition-model":[["digit:3", "part:input", "run", "part:filtered", "window:0", "run", "window:1", "run", "part:pooled", "run", "digit:8", "run"], ["practice:before", "digit:3", "run", "practice:after", "run", "digit:5", "run", "digit:8", "run"]],
  "workshop-read-light-with-a-voltage-divider-and-control-the-lantern-brightness":[["light:dark", "side:upper", "run", "light:sun", "run", "side:lower", "run", "light:dark", "run"], ["sample:steady", "interval:1", "smooth:off", "run", "sample:moving", "run", "interval:2", "run", "interval:1", "smooth:on", "run"]],
  "workshop-read-a-turning-dial-and-map-its-voltage-to-a-lamp-setting":[["stop:low", "run", "stop:center", "run", "stop:high", "run"], ["stop:low", "method:whole", "smooth:off", "run", "stop:high", "run", "stop:low", "method:adjusted", "run", "stop:high", "run", "stop:loose", "run", "stop:shaky", "run", "smooth:on", "run"]],
  "workshop-compress-repeated-image-values-and-count-the-cost-of-the-codebook":[["row:plain", "run", "row:bands", "run", "row:mixed", "run"], ["rows:1", "run", "rows:10", "run"]],
  "workshop-compare-cosine-wavelet-and-fourier-coefficients-for-small-patterns":[["patch:top", "run", "patch:left", "run", "patch:corners", "run"], ["patch:top", "run", "patch:left", "run"], ["start:crest", "run", "start:next", "run"]],
  "workshop-prevent-false-stripes-and-test-whether-a-small-authorship-mark-survives":[["count:8", "cycles:2", "soften:off", "run", "cycles:6", "run", "count:16", "run", "count:8", "soften:on", "run"], ["embed:off", "copy:exact", "run", "embed:on", "run", "copy:four", "run"]],
  "workshop-separate-broad-stripes-and-a-fine-checker-pattern-by-frequency":[["band:original", "run", "band:low", "run", "band:high", "run"], ["cloth:plain", "mode:high", "run", "cloth:woven", "run", "mode:paired", "run", "mode:single", "run"], ["band:low", "run", "band:high", "run", "band:combined", "run"]],
  "workshop-restore-a-painted-panel-without-magnifying-its-noise":[["mode:blur", "run", "mode:grain", "run", "mode:steps", "run"], ["blur:half", "grain:some", "method:inverse", "run", "method:balance", "run", "grain:none", "run", "blur:lost", "grain:some", "method:inverse", "run", "method:balance", "run"]],
  "workshop-restore-missing-mosaic-cells-by-solving-a-discrete-poisson-problem":[["passes:0", "run", "passes:1", "run", "passes:8", "run", "passes:32", "run"], ["mode:smooth", "run", "mode:guide", "run"], ["passes:8", "reference:known", "run", "passes:32", "run", "reference:missing", "run"]],"workshop-label-the-patches-of-a-cloth-and-measure-their-shapes":[["mode:four","run","mode:eight","run"],["mode:four","run","mode:eight","run"]],"workshop-clean-a-speck-or-fill-a-hole-by-changing-the-order-of-binary-filters":[["pattern:noise","order:open","run","order:close","run","pattern:hole","order:open","run","order:close","run"],["shape:cross","action:dilate","run","shape:square","run","shape:cross","action:erode","run","shape:square","run"]],"workshop-flip-a-filter-kernel-and-compare-blur-with-sharpening":[["window:skew","direction:straight","run","direction:flipped","run","window:balanced","direction:straight","run","direction:flipped","run"],["mode:box","run","mode:gaussian","run","mode:passes","run"],["pattern:dot","apply:off","run","apply:on","run","pattern:edge","apply:off","run","apply:on","run"]],"workshop-store-point-samples-and-voxels-in-a-sparse-spatial-hierarchy":[["model:points","probe:0.5","run","model:cubes","run","model:interpolated","run","probe:1.5","run"],["box:low","run","box:high","run","box:empty","run"],["pattern:clustered","mode:full","run","mode:sparse","run","pattern:scattered","mode:full","run","mode:sparse","run"]],"workshop-grow-a-finite-fractal-and-restore-branch-positions-in-an-l-system":[["level:0","run","level:1","run","level:2","run"],["remember:no","run","remember:yes","run"],["level:1","run","level:2","run"]],"workshop-classify-points-by-signed-distance-and-combine-solid-shapes":[["point:1","run","point:2","run","point:3","run"],["method:union","run","method:intersect","run","method:subtract","run"],["rule:sum","run","rule:minimum","run"]],"workshop-represent-the-same-curve-and-surface-with-parameters-or-an-equation":[["step:0.25","probe:curve","run","step:0.5","run","probe:other","run"],["u:0.5","v:0.25","run","u:1","v:1","run","v:2","run"],["interval:early","run","interval:late","run"]],"workshop-mesh-an-implicit-surface-and-smooth-the-result-without-losing-its-border":[["edge:first","run","edge:second","run"],["marks:1","run","marks:3","run","marks:15","run"],["join:apart","run","join:same","run"],["amount:0","hold:yes","run","amount:0.5","run","hold:no","run"]],"workshop-find-segment-crossings-and-nearest-points-on-the-workshop-floor":[["rod:2","extend:no","run","rod:5","run","extend:yes","run"],["card:2","run","card:5","run"],["start:2","run","start:4","run","start:5","run"]],"workshop-tessellate-six-faces-and-orient-the-triangles-outwards":[["cut:meet","run","cut:cross","run","cut:single","run"],["join:apart","run","join:share","run"],["order:outer","run","order:inner","run"]],"workshop-choose-mesh-detail-from-screen-error-and-compare-modeling-costs":[["distance:near","detail:coarse","run","detail:fine","run","distance:far","detail:coarse","run"],["size:16","run","size:32","run"],["method:surface","detail:fine","run","method:volume","run","method:rule","run","detail:coarse","run"]],"workshop-build-two-dimensional-shapes-from-points-and-curve-controls":[["height:0","run","height:2","run","height:4","run"],["brush:points","run","brush:edges","run","brush:fill","run"],["segments:2","run","segments:4","run","segments:8","run"]],"workshop-rotate-and-translate-shapes-in-two-and-three-coordinate-dimensions":[["order:turn","run","order:carry","run"],["axis:x","run","axis:y","run"],["mark:point","carry:still","run","carry:move","run","mark:arrow","carry:still","run","carry:move","run"]],"workshop-build-a-small-surface-from-real-laser-scan-points":[["scan:front","run","scan:raw","run","scan:aligned","run"],["mesh:points","run","mesh:flat","run","mesh:depth","run"],["layer:flat","run","layer:depth","run"]],"workshop-trace-light-through-emission-reflection-and-scattering":[["room:clear","shutter:open","run","room:mirror","run","room:mist","run","room:mirror","shutter:closed","run"],["tilt:flat","run","tilt:slant","run"],["area:1","spread:0.5","run","area:3","run","spread:1","run"]],"workshop-assemble-webgl-buffers-and-shaders-and-rotate-a-model":[["angle:0","run","angle:45","run"],["part:points","run","part:faces","run","part:rules","run","part:all","run"],["angle:0","depth:on","run","depth:off","run","angle:45","depth:on","run"]],"workshop-draw-an-original-indexed-model-and-review-how-a-graphics-api-uses-it":[["shape:face","angle:0","run","shape:solid","run","angle:45","run"],["tool:gpu","angle:45","run","tool:paint","run","tool:empty","run"]],"workshop-implement-and-test-an-original-three-turn-lantern-game-in-the-browser":[["east","east","west","restart","wait","east","east"],["east","save","restart","restore","west"]],"workshop-connect-game-rules-emerging-play-and-the-experience-players-report":[["visitor:planned","run","visitor:explore","run"],["visitor:planned","limit:3","run","visitor:explore","run","limit:4","run","visitor:planned","run"]],"workshop-port-a-small-game-and-check-input-save-rendering-and-localization-on-each-platform":[["device:desk","run","device:pocket","mapping:old","run","mapping:fixed","record:old","reader:current","run","reader:both","run"],["device:desk","language:long","layout:single","run","device:pocket","language:short","run","language:long","run","layout:wrap","run"]],"workshop-adapt-the-same-game-actions-to-keys-touch-controllers-and-tracking":[["control:gesture","tracking:pause","run","tracking:fallback","run","control:keys","run","control:touch","run","control:pad","run"],["device:pulse","feedback:vibration","run","device:still","run","feedback:both","run"]],"workshop-select-an-engine-and-development-tools-for-a-story-or-three-dimensional-game":[["work:story","kit:book","run","kit:model","run","work:model","kit:flat","run","kit:model","run"],["art:borrowed","trial:target","run","art:cleared","trial:bench","run","trial:target","run"]],"workshop-iterate-a-game-interface-with-different-players-and-accessible-controls":[["design:first","run","design:labels","run","design:full","run"],["visitors:wide","design:full","run","visitors:next","run","design:follow","run","visitors:wide","run"]],"workshop-select-media-representations-and-check-a-games-uncompressed-memory-needs":[["size:256","sound:2","packageSize:36000","run","packageSize:18000","run","sound:1","run","size:128","sound:2","run"],["notice:none","mute:off","run","notice:early","run","notice:onTime","run"]],"workshop-replace-a-smooth-game-fragment-shader-with-a-two-band-shader":[["palette:smooth","run","palette:bands","run"],["edge:0.25","run","edge:0.5","run","edge:0.75","run"]],"workshop-inspect-a-game-loop-with-a-cpu-sampling-profiler-and-distinct-memory-measures":[["interval:4","start:0","run","start:3","run","interval:1","start:0","run"],["points:2048","extras:none","run","points:4096","run","extras:preloaded","run"]],"workshop-match-cpu-and-gpu-work-in-a-game-frame-and-read-the-memory-path":[["rules:near","paint:near","run","paint:team","run","rules:team","run"],["color:many","store:repeated","run","color:few","run","store:near","run"]],"workshop-order-physics-update-vertex-processing-rasterization-and-fragment-shading":[["first:move","second:cover","third:shape","fourth:paint","run","first:shape","second:move","third:cover","run","first:move","second:shape","run"],["draw:direct","run","draw:tile","run"]],"workshop-keep-game-simulation-consistent-and-reduce-collision-candidates-with-a-grid":[["pace:4","clock:frame","run","pace:8","run","pace:4","clock:fixed","run","pace:8","run"],["arrangement:inside","filter:all","run","filter:left","run","arrangement:edge","filter:all","run","filter:left","run","filter:cover","run"],["response:keep","visible:both","run","visible:one","run","response:separate","run"]],"workshop-estimate-the-frame-time-and-memory-traffic-of-a-lantern-shader":[["screen:full","pace:60","run","screen:half","run","screen:full","pace:30","run"],["screen:full","pace:60","run","pace:30","run"],["layout:close","marks:same","run","layout:spread","run","layout:close","marks:mix","run"]],"workshop-skip-enclosed-objects-that-cannot-be-the-first-ray-hit":[["beam:0","run","beam:2","run"],["policy:keep","run","policy:prune","run"],["method:old","run","method:direct","run","method:fresh","run"]],"workshop-compare-game-platforms-by-memory-heat-display-and-network-budgets":[["run","art:small","run","art:medium","buffer:compact","run"],["run","scheme:remote","run","channel:slow","run"]],"workshop-follow-a-metropolis-chain-of-light-paths-and-count-rejections":[["route:bright","draw:0.75","run","route:dim","draw:0.25","run","draw:0.75","run"],["record:all","run","record:moves","run"],["length:12","links:all","run","length:120","run","links:blocked","run"]],"workshop-see-what-exposure-focus-and-wavelength-change-in-a-picture":[["shutter:1","run","shutter:4","run"],["subject:150","board:75","opening:12","run","subject:300","run","opening:4","run","board:60","opening:12","run"],["source:white","run","source:blue","run"]],"workshop-synthesize-a-view-and-mark-places-absent-from-both-images":[["step:0","run","step:1","run","step:2","run"],["views:first","run","views:both","run"]],"workshop-pass-parent-motion-to-a-lamp-and-clip-lines-to-the-window":[["arm:flat","base:3","run","arm:up","run","base:4","run"],["line:across","run","line:above","run","line:diagonal","run"],["method:move","run","method:cut","run"]],"workshop-find-the-first-ray-hit-and-compare-rendering-directions":[["setup:both","run","setup:far","run"],["origin:light","run","origin:window","run"],["way:raster","run","way:ray","run","way:paths","hops:2","run","hops:8","run"]],"workshop-follow-reflected-and-refracted-rays-through-a-glass-ornament":[["power:wide","run","power:narrow","run"],["finish:smooth","run","finish:rough","run"],["direction:enter","angle:steep","run","direction:leave","run","angle:gentle","run"]],"workshop-add-emission-and-two-reflected-light-directions":[["beam:upright","run","beam:slant","run","beam:both","run"],["shield:open","lamp:on","run","shield:shut","run","lamp:off","run"],["wall:bright","run","wall:covered","run"]],"workshop-connect-light-and-camera-subpaths-and-weight-shared-routes":[["shield:open","run","shield:shut","run"],["rule:double","run","rule:balance","run"],["plan:look","run","plan:both","run"]],"workshop-trace-light-inside-wax-and-check-the-edge-of-a-soft-shadow":[["flower:wax","run","flower:solid","run"],["source:point","run","source:wide","run"]],"workshop-estimate-light-transport-from-sampled-paths-and-check-its-guarantees":[["rays:center","run","rays:all","run"],["correction:no","seed:47","run","correction:yes","run","seed:81","run"],["ways:all","throws:8","run","throws:64","run","ways:omit","throws:8","run","throws:64","run"]],"workshop-record-photon-hits-and-compare-two-gather-radii":[["way:short","run","way:all","run"],["radius:1","run","radius:2","run"],["radius:1","pattern:sparse","run","radius:2","run","radius:1","pattern:dense","run","radius:2","run"]],"workshop-read-color-histograms-and-stretch-contrast-without-using-outliers":[["sample:first","count:separate","run","sample:second","run","sample:first","count:together","run","sample:second","run"],["scale:full","run","scale:trim","run"]],"workshop-sample-a-texture-up-close-and-blend-mipmap-levels-at-a-distance":[["method:nearest","spot:corner","run","method:blend","run","method:nearest","spot:other","run","method:blend","run"],["method:nearest","shift:0","run","shift:1","run","method:blend","run","shift:0","run"],["method:jump","distance:1","run","distance:3","run","method:fade","distance:1","run","distance:3","run"]],"workshop-skip-only-objects-hidden-by-every-depth-in-a-tile":[["object:box","run","object:plaque","run"],["scope:parent","opening:yes","run","opening:no","run","scope:child","opening:yes","run"]],"workshop-draw-a-left-and-right-view-and-check-the-depth-of-two-lights":[["gap:6","run","gap:0","run"],["show:normal","run","show:reverse","run","show:mixed","run"]],"workshop-rotate-the-hue-of-four-pigments-and-keep-the-gray-sample":[["angle:0","run","angle:120","run","angle:-120","run"],["angle:0","run","angle:240","run"]],"workshop-paint-a-cel-shaded-ball-with-three-bands-and-an-outline":[["style:smooth","run","style:bands","run"],["width:0","run","width:2","run","width:4","run"],["method:draw","side:left","run","method:copy","run","method:draw","side:right","run","method:copy","run"]],"workshop-check-shadow-map-depths-with-a-bias-that-does-not-erase-real-shadow":[["view:light","run","view:viewer","run"],["margin:0","run","margin:10","run","margin:500","run"],["detail:fine","margin:10","run","detail:coarse","run","detail:fine","margin:500","run"]],"workshop-connect-light-sensor-readings-to-a-model-led-with-a-stable-threshold-band":[["rule:single","sky:cloud","run","rule:band","run","sky:dusk","run"],["sensor:dark","lamp:works","run","lamp:broken","run","sensor:bad","run"]],"workshop-reserve-real-time-resources-and-limit-blocking-from-a-shared-record":[["day:calm","plan:small","run","day:busy","run","plan:room","run"],["rule:usual","hold:2","run","rule:boost","run","hold:1","run"]],"workshop-record-an-interrupt-quickly-and-defer-slower-work-until-the-main-loop":[["work:report","run","work:note","run"],["cause:bell","save:keep","run","cause:ask","run","cause:damaged","run","cause:bell","save:lose","run"]],"workshop-schedule-two-periodic-jobs-and-interpret-deadline-misses-and-jitter":[["order:short","run","order:long","run"],["load:normal","run","load:busy","run"]],"workshop-compare-a-relational-join-and-a-keyed-notice-document-for-a-web-service":[["store:lookup","run","store:copy","run"],["request:named","way:number","run","way:scan","run","request:late","way:number","run","way:scan","run"]],"workshop-combine-large-query-partitions-by-count-and-sum-in-a-repeatable-interactive-analysis":[["place:all","item:all","run","place:east","run","place:west","run","place:east","item:herbs","run"],["method:means","run","method:totals","run"]],"workshop-clean-support-records-and-keep-track-of-whose-data-is-missing":[["unit:keep","blank:unknown","duplicate:fold","run","unit:convert","blank:zero","duplicate:keep","run","blank:unknown","duplicate:fold","run"],["source:early","run","source:late","run"],["source:desk","run","source:extra","run"]],"workshop-which-copy-should-we-read":[["update:wait","run","update:write","run"],["read:note","run","read:ledger","run"],["read:same","run","read:again","run"],["write","readPrimary","readReplica","deliver","heal","deliver","readReplica"]],"workshop-read-the-new-ledger-from-across-the-valley":[["route:open","read:archive","run","route:closed","run","read:copy","run"],["read","write","read","close","read","reopen","read"],["changed:stay","read:copy","run","changed:update","run","read:archive","run"],["plan:blind","access:editor","run","plan:compare","run","access:reader","run"]],"workshop-record-before-moving-the-shelf":[["stop:0","run","stop:1","run","stop:2","run"],["reserve","record","probe","seal","probe","reserve","attach","clear"],["mode:together","stop:first","run","mode:separate","run","mode:together","stop:both","run"],["source:halt","backup:none","run","source:lost","run","backup:copy","run"]],"workshop-recover-the-last-committed-ledger":[["mode:plain","stop:1","run","mode:journal","run","stop:2","run","stop:3","run"],["stop:1","run","stop:2","run","stop:3","run"],["mode:journal","clear:keep","run","clear:remove","run","mode:append","clear:keep","run","clear:remove","run"],["source:halt","backup:none","run","source:lost","run","backup:copy","run"]],"workshop-recover-a-delivery-without-duplicating-it":[["retry","inspect","collect","case:stuck","inspect","quiesce","reset","retry","collect"],["mode:always","delivery:received","run","mode:number","run","delivery:lost","run"],["order:ahead","run","order:after","run"],["inspect","quiesce","reset","retry","inspect","report","case:removed","inspect","report"]],"workshop-fit-the-busy-ledgers-in-fast-memory":[["place:desk","run","place:shelf","run","place:store","run"],["size:small","distance:near","run","size:middle","run","size:large","run","distance:far","run","size:middle","run"],["speed:normal","space:small","run","speed:fast","run","speed:normal","space:large","run"],["mode:rows","run","mode:columns","run"]],"workshop-finish-the-table-with-fewer-page-loads":[["frames:2","run","frames:3","run"],["frames:3","rule:fifo","run","frames:4","run","rule:lru","run","rule:optimal","run"],["plan:first","run","plan:second","run","plan:pause","run"],["mode:rows","run","mode:columns","run","mode:tiles","run"]],"workshop-make-room-for-the-next-ledger":[["size:2","run","size:4","run","size:6","run"],["move:none","run","move:join","run"],["take","give","give","take"],["job:cards","size:2","run","size:4","run","job:ledger","run","size:2","run"]],"workshop-four-orders-at-the-counters":[["workers:1","run","workers:2","run"],["workers:1","layout:first","run","layout:spread","run","workers:2","run"],["accept:wait","run","accept:soon","run"],["layout:single","work:3","run","layout:stages","run","work:5","run"]],"workshop-give-each-job-enough":[["job:tally","run","job:store","run","job:send","run"],["plan:none","run","plan:short","run","plan:shelf","run"],["send:whole","run","send:split","run"],["stage:working","run","stage:saved","run","stage:cleared","run"]],"workshop-make-a-clock-for-jobs":[["order:fcfs","run","order:rr","run"],["C","A","B","C","A","B","A"],["order:fixed","run","order:aging","run"],["choice:finish","cost:1","run","choice:interrupt","run","cost:2","run","cost:3","run"]],"workshop-choose-what-the-queue-should-protect":[["order:fcfs","run","order:rr","run"],["choice:finish","cost:1","run","choice:interrupt","run","cost:2","run","cost:3","run"],["order:fixed","run","order:aging","run"],["goal:urgent","choice:finish","run","choice:interrupt","run","goal:all","run","choice:finish","run"]],"workshop-show-how-the-archive-solves-search-sort-and-route-tasks":[["shelf:mixed","method:edge","run","method:middle","run","shelf:sorted","run","shelf:tree","method:near","run","method:deep","run"],["method:insert","tie:left","run","method:merge","run","tie:right","run"],["well:skip","square:skip","direct:use","run","well:use","square:use","direct:skip","run","well:skip","direct:use","run"]],"workshop-sort-two-small-piles-before-joining-the-whole-row":[["side:left","run","side:right","run","side:both","run"],["left","right","left","left","right","left","right","left","right"],["task:find","size:4","run","size:8","run","task:sort","run","size:4","run"]],"workshop-count-the-search-when-some-orders-are-missing":[["book:12","run","book:49","run","book:50","run"],["orders:front","run","orders:every","run"],["missing:0","run","missing:8","run","missing:16","run"]],"workshop-passing-lanterns":[["mode:copy","run","mode:direct","run","mode:forward","run","mode:reverse","run"],["where:desk","run","where:shelf","run"],["when:before","uses:2","run","when:each","run","when:first","run","uses:0","run","when:before","run"],["mode:direct","stop:early","run","mode:forward","run","stop:finish","run"],["place:guest","task:double","run","task:note","run","place:local","run"]],"workshop-lantern-procedures":[["room:inside","amount:1","run","room:outside","amount:2","run","room:limit","run"],["place:east","task:oil","run","place:west","run","task:record","run"],["method:count","line:second","run","method:ready","run","line:first","run"],["draw:2","run","draw:4","run"]],"workshop-cistern-views":[["pour"],["pour","pour","pour"],["pour","latch","pour","latch"],["release"]],"workshop-adjust-a-joint-for-inertia-and-speed":[["push:4","run","load:4","run"],["gap:1","speed:0","run","speed:1","run","gap:0","run"],["load:4","target:1","run","target:3","run"]],"workshop-choose-a-rotation-for-a-lantern-between-two-key-poses":[["order:xy","mark:beam","run","order:yx","run"],["route:raw","part:0.5","run","route:short","run"]],"workshop-accelerate-a-repeated-small-rotation-and-check-its-numerical-drift":[["method:direct","steps:64","run","method:repeat","run"],["method:repeat","steps:1024","run","method:correct","run"]],"workshop-place-a-two-joint-arm-and-hold-a-fragile-jar":[["shoulder:0","elbow:0","run","elbow:90","run","shoulder:90","elbow:-90","run"],["shoulder:0","elbow:90","target:near","run","shoulder:90","elbow:-90","run","shoulder:0","elbow:0","target:far","run"],["force:5","run","force:7","run","force:9","run"]],"workshop-judge-when-round-cargo-touches-and-predict-its-rebound":[["mark:outside","run","mark:inside","run"],["radius:1","run","radius:2","run","radius:3","run"],["bounce:0","speed:2","run","bounce:0.5","run","bounce:1","run"]],"workshop-track-a-cart-in-two-frames-and-remove-background-motion":[["position:left","run","position:middle","run","position:right","run"],["frame:border","run","frame:fence","run"],["time:before","run","time:hidden","run","time:after","run"]],"workshop-build-a-circuit-that-follows-the-inputs":[["input:001","run","input:011","run","input:111","run"],["device:select","input:00","run","input:01","run","device:decode","input:10","run"],["input:01","enable:0","run","enable:1","run","input:11","run"],["gate:AND","run","gate:OR","run"]],"workshop-build-a-clocked-calculation-bench":[["bells:0","run","bells:1","run","bells:2","run"],["work:add","right:5","run","work:both","run"],["initial:13","steps:2","run","steps:3","run","steps:4","run","initial:11","run"],["steps:0","run","steps:1","run","steps:2","run","steps:3","run","steps:4","run"]],"workshop-check-the-circuit-after-wiring":[["stage:logic","have:design","run","stage:shape","run","stage:wiring","run","have:parts","run","stage:machine","have:report","run"],["phase:placed","speed:380","run","phase:wired","run","speed:25","run"],["mapping:right","bell:first","run","bell:hold","run","mapping:other","run"],["space:12","pins:assigned","run","space:20","pins:automatic","run","pins:assigned","run"]],"workshop-prepare-two-transfers-for-one-clock":[["mode:same","clocks:1","run","mode:serial","run","mode:same","clocks:2","run"],["mode:direct","bell:0","run","mode:memory","run","bell:1","run"],["count:one","arrange:together","run","arrange:serial","run","count:two","arrange:together","run"],["count:one","arrange:serial","limit:2","run","count:two","arrange:together","run"]],"workshop-wait-until-the-signal-can-arrive":[["path:whole","clock:3.2","run","path:split","run","path:whole","clock:4.5","run"],["medium:fast","run","medium:slow","run"],["mode:unsafe","run","mode:stall","run","mode:forward","run"],["path:whole","jobs:1","run","path:split","run","path:whole","jobs:3","run","path:split","run"]],"workshop-ordered-crafts":[["cool","run","heat","cool","hook","run"],["hook","heat","cool","run","heat","cool","hook","run"],["addTwo","addThree","run","addThree","addTwo","run","setFour","double","run","double","setFour","run"],["run","second","run","pass","run"]],"workshop-shared-counter":[["A:read","B:read","A:write","B:write"],["A:add","B:add"],["A:lock","A:read","B:lock","A:write","A:unlock","B:lock","B:read","B:write","B:unlock"],["A:read","B:read","A:write","B:write","clear","A:add","B:add"]]}[id];if(experiment){for(const [stage,sequence] of experiment.entries()){if(sequence===null){const scenario=q.scenarios[stage];for(const answer of scenario.answer)await click(`[data-new-choice="${answer}"], [data-group-choice="${answer}"]`);await completeNewStage();continue;}if(id==="workshop-open-a-confirmation-window-and-return-to-the-tool-that-opened-it"){for(const action of sequence){if(action==='cancel'||action==='confirm'){await click('#experiment-confirm-open');await click('#experiment-confirm button[value="'+action+'"]');await p.locator('#experiment-status').filter({hasText:action==='cancel'?'確認をやめて、書きかけに戻った。':'今の内容を控えに写した。'}).waitFor();}else await actions("data-experiment-action",[action]);}}else if(id==="workshop-reuse-a-web-component-with-two-timetable-api-responses"){for(const action of sequence){if(action==='east'||action==='west')await p.locator('[data-timetable-action="'+action+'"]').getByRole('button').click();else await actions("data-experiment-action",[action]);}}else await actions("data-experiment-action",sequence);await click("#new-check");}await click("#finish");await click("#new-back");if(returnTo)await travel(returnTo);return;}for(const s of q.scenarios){for(const n of s.answer)await click(`[data-new-choice="${n}"], [data-group-choice="${n}"]`);await completeNewStage();}await click('#finish');await click('#new-back');if(returnTo)await travel(returnTo);};
  const midQuest=async (id,moves)=>{await choose(id.split('-')[0],id,`[data-mid-quest="${id}"]`);await actions('data-mid-action',moves);await click('#finish');await click('#back');};
  const fsQuest=async(id,moves)=>{await choose(id.split('-')[0],id,`[data-fs-quest="${id}"]`);await actions('data-fs-action',moves);await click('#finish');await click('#back');};
  stage='opening';await click('#new');await click('#next');await click('#accept');await actions('data-command',['forward','forward']);await click('#execute');await click('#return');await click('#back');
  const skipKaede=new URL(page.url()).searchParams.has('skip-kaede');stage='workshop';if(!skipKaede){await choose('workshop','forest','#outside');await click('#forest-accept');await actions('data-command',['forward','right','forward']);await click('#execute');await click('#return');await click('#back');}await choose('workshop','branch','[data-encounter="branch"]');await journey(['forward','ifWall','forward']);if(skipKaede){await choose('workshop','loop','[data-encounter="loop"]');await journey(['twice','right','twice']);}await newQuest('workshop-steps');await newQuest('workshop-expressions');await newQuest('workshop-flower-trace');await newQuest('workshop-functions');await newQuest('workshop-two-dispensers');await newQuest('workshop-order-contract');await newQuest('workshop-gate-tests');await newQuest('workshop-build-counter');await newQuest('workshop-recursion-choice');await newQuest('workshop-pure-lists');await newQuest('workshop-function-seals');
  const visits={
   river:async()=>{stage='river';await travel('river');await choose('river','river','#help');await journey(['forward','ifWall','forward']);await newQuest('river-signals');},
   harbor:async()=>{stage='harbor';await travel('harbor');await choose('harbor','harbor-message','#help');await actions('data-point',['light','hill','home']);await click('#finish');await click('#back');await newQuest('harbor-parallel');await newQuest('harbor-structure-choice');await newQuest('harbor-manifest-tools');await newQuest('harbor-dependencies');await newQuest('harbor-board-tools');await newQuest('harbor-work-span');await newQuest('harbor-scaling-tides');},
   city:async()=>{stage='city';await travel('city');await choose('city','city-sort','#market');await actions('data-swap',[0,1,2,1,0]);await click('#finish');await click('#back');await choose('city','city-queue','#guild');for(const s of ['#queue-put','#queue-put','#queue-put','[data-take="A"]','#queue-put','[data-take="B"]','[data-take="C"]','[data-take="D"]'])await click(s);await click('#finish');await click('#back');},
  };
  const reverse=new URL(page.url()).searchParams.has('reverse');for(const id of reverse?['city','harbor','river']:['river','harbor','city'])await visits[id]();
  stage='archive';await travel('archive');await midQuest('archive-search',['pick:0','pick:4']);await midQuest('archive-filter',['book','mountain','test']);await newQuest('archive-searches');await newQuest('archive-title-work');await newQuest('archive-algorithm-choice');await newQuest('archive-search-policy');await newQuest('archive-sort-work');await newQuest('archive-run-sorting');await newQuest('archive-heap-work');await newQuest('archive-distribution-work');await newQuest('archive-pattern-work');await newQuest('archive-common-work');await newQuest('archive-regex-work');await newQuest('archive-gate-states');await newQuest('archive-nested-work');await newQuest('archive-state-elimination');await newQuest('archive-mirror-rules');await newQuest('archive-bounded-scroll');await newQuest('archive-copy-tape');await newQuest('archive-list-scrolls');await newQuest('archive-models');await newQuest('archive-pumping');await newQuest('archive-halting-review');await newQuest('archive-reductions');await newQuest('archive-style-handoff');
  stage='windmill';await travel('windmill');await midQuest('windmill-lamp',['AND','test']);await midQuest('windmill-order',['A','B','C','D']);await newQuest('windmill-signals');
  stage='mountain';await travel('mountain');for(const [id,path] of Object.entries({'mountain-connect':['ridge','village'],'mountain-hops':['ridge','village']})){await choose('mountain',id,`[data-mountain-quest="${id}"]`);await actions('data-mountain-next',path);await click('#finish');await click('#back');}
  await choose('mountain','mountain-time','[data-mountain-quest="mountain-time"]');await actions('data-mountain-next',['forest','stream','village']);await click('#finish');await click('#back');await newQuest('mountain-route-evidence');await newQuest('mountain-spanning-work');
  stage='valley';await travel('valley');for(const [id,path] of Object.entries({'data-filter':['pick:A','pick:D','check'],'data-join':['A:10','B:20','C:10','D:10']})){await choose('valley',id,`[data-expansion="${id}"]`);await actions('data-expansion-action',path);await click('#finish');await click('#back');}await newQuest('valley-records');await newQuest('valley-ledger-io');await newQuest('valley-recover-reading');await newQuest('valley-prepare-orders');await newQuest('valley-database-pipeline');await newQuest('valley-query-cards');await newQuest('valley-schema-cards');await newQuest('valley-program-query');await newQuest('valley-transaction-rules');await newQuest('valley-lock-orders');await newQuest('valley-ledger-keys');await newQuest('valley-ledger-normalization');await newQuest('valley-er-model');await newQuest('valley-document-model');await newQuest('valley-map-reduce');await newQuest('valley-ledger-pages');await newQuest('valley-ledger-indexes');await newQuest('valley-query-operators');await newQuest('valley-query-plans');await newQuest('valley-index-tuning');await newQuest('valley-parallel-queries');
  stage='sky';await travel('sky');for(const [id,path] of Object.entries({'tower-forward':['A:west','B:east','C:west'],'tower-packets':['1','2','3']})){await choose(id.startsWith('tower-')?'sky':'mist',id,`[data-tg-quest="${id}"]`);await actions('data-tg-action',path);await click('#finish');await click('#back');}
  stage='mist';await travel('mist');for(const [id,path] of Object.entries({'gate-verify':['directory','call:trusted','confirmed'],'gate-access':['cycle:ren','cycle:yuno','cycle:yuno','check']})){await choose(id.startsWith('tower-')?'sky':'mist',id,`[data-tg-quest="${id}"]`);await actions('data-tg-action',path);await click('#finish');await click('#back');}await newQuest('gate-ledger-policy');
  stage='forge';await travel('forge');await fsQuest('forge-bits',['toggle:0','toggle:2','check','toggle:1','toggle:2','check']);await fsQuest('forge-cpu',['fetch','decode','execute','fetch','decode','execute']);
  stage='station';await travel('station');await fsQuest('station-fcfs',['B','C','A']);await newQuest('station-sharing');
  stage='climax';await dismiss();await p.getByRole('button',{name:'これまでの出来事を見る'}).click();await p.getByRole('button',{name:/各地をつなぐ集い/}).click();
  await click('[data-climax-action="noon"]');
  if(!(await p.locator('#climax-status').innerText()).includes('港から丘へ来た道が抜けます'))throw Error('誤答の影響が表示されません');
  const steps=await p.evaluate(async()=>(await import('./src/story-climax.js')).climaxSteps);
  for(let i=0;i<steps.length;i++){
   await click(`[data-climax-action="${steps[i].answer}"]`);
   if(i===steps.length-1||steps[i+1].quest!==steps[i].quest){
    if(steps[i].quest===1){
     await p.locator('#success-dialog[open]').waitFor();
     await p.keyboard.press('Escape');
     await p.locator('#success-dialog[open]').waitFor({state:'hidden'});
     await click('#new-next');
    }
    await click('#climax-continue');
   }
  }
  if(!(await p.locator('.scene').innerText()).includes('各地のお手伝いを二つずつ終えると、祭りの知らせが届きます。'))throw Error('新しい旅先を選ぶ前に祭りの準備の説明が表示されません');
  await click('#climax-finish');
  stage='four-regions';const unlocking=await p.locator('#unlock-map').isVisible();if(unlocking)await p.locator('#unlock-map').click();if(await p.locator('.travel-place.is-current[data-travel-place="station"]').count()!==1||await p.locator('#travel-list').inputValue()!==(unlocking?'garden':'station'))throw Error('集いの後に旅の出発地点が変わりました');const regions=await p.evaluate(async()=>{const m=await import('./src/four-regions.js'),needed={garden:'garden-sets',observatory:'observatory-evaluate',tailor:'tailor-testing',guide:'guide-access'};return m.fourRegionIds.map(region=>{const entries=Object.entries(m.fourRegions[region].quests),chosen=entries.slice(0,2),required=entries.find(([id])=>id===needed[region]);if(required&&!chosen.some(([id])=>id===required[0]))chosen.push(required);if(region==='guide')chosen.push(entries.find(([id])=>id==='guide-observe'));return {region,quests:chosen.map(([id,q])=>({id,answers:q.scenarios.map(s=>s.answer)}))};});});
  for(const [index,r] of regions.entries()){if(index)await click('#travel');await click(`[data-travel-place="${r.region}"]`);await click('#travel-depart');for(const q of r.quests){await choose(r.region,q.id,`[data-four-quest="${q.id}"]`);for(const answer of q.answers){for(const i of answer)await click(`[data-four-choice="${i}"], [data-group-choice="${i}"]`);await click('#four-check');}await click('#finish');await click('#four-back');}const extra={garden:'garden-mosaic',observatory:'observatory-devices',guide:'guide-privacy'}[r.region];if(extra)await newQuest(extra);if(r.region==='garden'){await newQuest('garden-output-works');await newQuest('garden-frame-works');await newQuest('garden-media-choices');await newQuest('garden-sampling-studio');await newQuest('garden-color-perception');await newQuest('garden-viewing-geometry');await newQuest('garden-vision-access');await newQuest('garden-exhibit-sources');await newQuest('garden-display-controls');await newQuest('garden-subspace-paths');await newQuest('garden-nullspace-lights');await newQuest('garden-projected-light');await newQuest('garden-compress-patterns');await newQuest('garden-bend-path');await newQuest('garden-mirror-directions');await newQuest('garden-delivery-ledger');await newQuest('garden-flower-routes');await newQuest('garden-infinite-patterns');await newQuest('garden-trellis-recurrences');await newQuest('garden-tile-proofs');await newQuest('garden-feast-counts');await newQuest('garden-notice-logic');await newQuest('garden-loan-logic');await newQuest('garden-path-graphs');await newQuest('garden-growth-orders');}if(r.region==='guide'){await newQuest('guide-release-duty');await newQuest('guide-platform-budgets');await newQuest('guide-platform-io');await newQuest('guide-platform-workbench');await newQuest('guide-web-counter');await newQuest('guide-sign-study');await newQuest('guide-study-findings');await newQuest('guide-study-plan');await newQuest('guide-notice-arguments');await newQuest('guide-community-notices');await newQuest('guide-ethical-lenses');await newQuest('guide-notice-review');await newQuest('guide-bridge-briefing');await newQuest('guide-relay-team');await newQuest('guide-technical-manual');await newQuest('guide-travel-data');await newQuest('guide-private-reports');await newQuest('guide-privacy-context');await newQuest('guide-research-privacy');await newQuest('guide-public-notices');await newQuest('guide-release-quality');await newQuest('guide-safety-dissent');await newQuest('guide-work-conditions');await newQuest('guide-mentored-work');await newQuest('guide-credentials-codes');await newQuest('guide-technology-values');await newQuest('guide-ewaste-policy');await newQuest('guide-lantern-lifecycle');await newQuest('guide-system-footprint');await newQuest('guide-river-observations');await newQuest('guide-context-directions');await newQuest('guide-notice-exposure');await newQuest('guide-accessible-services');await newQuest('guide-civic-review');await newQuest('guide-network-access');await newQuest('guide-rights-exhibit');await newQuest('guide-invention-policy');await newQuest('guide-license-choices');await newQuest('guide-open-repair');await newQuest('guide-reading-permissions');await newQuest('guide-source-review');await newQuest('guide-training-sources');await newQuest('guide-cross-border-rights');await newQuest('guide-reading-controls');await newQuest('guide-market-services');await newQuest('guide-message-market');await newQuest('guide-workforce-access');await newQuest('guide-attention-consent');await newQuest('guide-identity-registration');await newQuest('guide-access-workshop');await newQuest('guide-team-review');await newQuest('guide-shared-terminology');await newQuest('guide-learning-routes');await newQuest('guide-structural-routes');await newQuest('guide-computing-contributors');await newQuest('guide-festival-cultures');await newQuest('guide-trusted-reports');await newQuest('guide-service-continuity');await newQuest('guide-incident-evidence');await newQuest('guide-access-law');await newQuest('guide-workplace-safeguards');await newQuest('guide-release-safeguards');await newQuest('guide-cross-border-safeguards');}if(r.region==='observatory'){await newQuest('observatory-iris-fieldwork');await newQuest('observatory-lamp-regression');await newQuest('observatory-prepare-records');await newQuest('observatory-learning-curves');await newQuest('observatory-penalty-tuning');await newQuest('observatory-model-search');await newQuest('observatory-probability-ranking');await newQuest('observatory-decision-tree');await newQuest('observatory-tree-votes');await newQuest('observatory-feature-basis');await newQuest('observatory-learned-features');await newQuest('observatory-cluster-map');await newQuest('observatory-soft-clusters');await newQuest('observatory-som-grid');await newQuest('observatory-cloud-model');await newQuest('observatory-lamp-counts');await newQuest('observatory-clock-waits');await newQuest('observatory-bell-conditions');await newQuest('observatory-lamp-averages');await newQuest('observatory-forecast-tools');await newQuest('observatory-wind-records');await newQuest('observatory-brightness-inference');await newQuest('observatory-curve-fit');await newQuest('observatory-pattern-summary');await newQuest('observatory-sample-plans');await newQuest('observatory-lamp-test');await newQuest('observatory-light-limits');await newQuest('observatory-pulse-rates');await newQuest('observatory-stream-integrals');await newQuest('observatory-orbit-lights');await newQuest('observatory-taylor-lamps');await newQuest('observatory-beam-gradient');await newQuest('observatory-lens-balance');await newQuest('observatory-wind-simulation');await newQuest('observatory-mirror-arm');}}
  stage='archive-history';await travel('archive');await newQuest('archive-calculation-instruments');await newQuest('archive-early-computers');await newQuest('archive-personal-computers');await newQuest('archive-network-history');await newQuest('archive-mobile-cloud');await newQuest('archive-ai-history');await newQuest('archive-history-perspectives');
  stage='valley-record-lifecycle';await travel('valley');await newQuest('valley-record-lifecycle');await newQuest('valley-ledger-benefits');await newQuest('valley-cloud-ledgers');await newQuest('valley-stream-ledger');await newQuest('valley-remote-queries');await newQuest('valley-agreed-ledgers');await newQuest('valley-private-counter');await newQuest('valley-record-protection');await newQuest('valley-restore-audit');await newQuest('valley-safe-summary');await newQuest('valley-custody-agreement');await newQuest('valley-collection-effects');await newQuest('valley-harvest-reports');await newQuest('valley-harvest-exploration');await newQuest('valley-analysis-methods');await newQuest('valley-data-acquisition');await newQuest('valley-analysis-pilot');await newQuest('valley-archive-storage');await newQuest('valley-partitioned-storage');await newQuest('valley-graph-supplies');await newQuest('valley-spreadsheet-supplies');await newQuest('valley-object-requests');await newQuest('valley-timed-prices');await newQuest('valley-materialized-counts');await newQuest('valley-spatial-shelves');await newQuest('valley-further-normal-forms');await newQuest('valley-equivalent-ledgers');await newQuest('valley-before-page');await newQuest('valley-recovery-twice');await newQuest('valley-transaction-stamps');await newQuest('valley-example-ledger');await newQuest('valley-paths-and-links');await newQuest('valley-procedure-calls');await newQuest('valley-scroll-meaning');await newQuest('valley-array-and-lists');await newQuest('valley-parcel-indexes');await newQuest('valley-mapped-parcels');await newQuest('valley-ledger-workloads');
  stage='garden-prerequisites';await travel('garden');
  for(const [name,sequence] of [
   ['simple',['answer:1:1','counter:none','witness:0','next','answer:0:1','counter:1','witness:2','next','answer:0:0','counter:0','witness:none','next']],
   ['negation',['answer:1:0','counter:1','witness:0','next','answer:1:1','counter:2','witness:none','next','answer:0:0','counter:none','witness:1','next']],
  ]){
   await choose('garden',`garden-quantifiers-${name}`,`#quantifiers-${name}`);
   await actions('data-quantifiers-action',sequence);await click('#quantifiers-finish');await click('#quantifiers-back');
  }
  for(const [name,scenes] of [
   ['relation',[['0:0','0:1','1:1'],['0:1','2:0']]],
   ['function',[['0:0','1:0','2:1'],['0:1','1:0','2:0']]],
  ]){
   await choose('garden',`garden-relations-${name}`,`#relations-${name}`);
   for(const pairs of scenes){await actions('data-relation-pair',pairs);await click('#relation-check');}
   await click('#relation-finish');await click('#relation-back');
  }
  for(const [name,sequence] of [
   ['derive',['answer:アオ','check','answer:ビー','check']],
   ['unify',['answer:アオ','check','answer:なし','check','answer:ビー','check','answer:なし','check']],
  ]){
   await choose('garden',`garden-logic-${name}`,`#logic-${name}`);
   await actions('data-logic-action',sequence);await click('#logic-finish');await click('#logic-back');
  }
  stage='endgame';await choose('garden','garden-shelter','[data-four-quest="garden-shelter"]');for(const answer of [[1,2,3],[2],[1]]){for(const i of answer)await click(`[data-four-choice="${i}"], [data-group-choice="${i}"]`);await click('#four-check');}await click('#finish');await click('#four-back');
  await choose('garden','garden-counterexample','[data-four-quest="garden-counterexample"]');if(!await p.locator('[data-four-choice]').count())throw Error('以前のお手伝いに戻れません');
  await p.reload();await click('#continue');if(!await p.locator('[data-four-choice]').count())throw Error('保存したお手伝いを再開できません');
  stage='workshop-debug';
  await click('#four-back');await travel('workshop');
  for(const [name,sequence] of [
   ['name',['answer:minutes','answer:open']],
   ['comment',['answer:reason','answer:why']],
  ]){
   await choose('workshop','workshop-instructions-'+name,'#instructions-'+name);
   await actions('data-instructions-action',sequence);
   await click('#instructions-finish');await click('#instructions-back');
  }
  for(const [name,sequence] of [
   ['trace',['step','step','mark','next','step','mark','next']],
   ['breakpoint',['point:2','run','step','mark','next','point:1','run','step','mark','next']],
   ['repair',['rule:赤','test:0','test:1','test:2','review','probe:2','conclude:untested']],
  ]){
   await choose('workshop','workshop-debug-'+name,'#debug-'+name);
   await actions('data-debug-action',sequence);
   await click('#debug-finish');await click('#debug-back');
  }
  stage='workshop-state-types';await newQuest('workshop-typed-lanterns');await newQuest('workshop-typing-time');await newQuest('workshop-shared-pouch');await newQuest('workshop-lamp-dispatch');await newQuest('workshop-matching-tools');await newQuest('workshop-types-in-use');await newQuest('workshop-type-rules');await newQuest('workshop-analysis-limits');await newQuest('workshop-safe-transform');await newQuest('workshop-type-equations');await newQuest('workshop-proofs-as-tools');await newQuest('workshop-counted-vectors');await newQuest('workshop-token-rules');await newQuest('workshop-grammar-trees');await newQuest('workshop-grammar-routes');await newQuest('workshop-parser-directions');await newQuest('workshop-parser-plates');await newQuest('workshop-grammar-repair');await newQuest('workshop-broken-scrolls');await newQuest('workshop-program-tools');await newQuest('workshop-name-boxes');await newQuest('workshop-binding-paths');await newQuest('workshop-shared-lanterns');await newQuest('workshop-stored-steps');await newQuest('workshop-lantern-procedures');await newQuest('workshop-module-boundaries');await newQuest('workshop-passing-lanterns');await newQuest('workshop-lantern-meanings');await newQuest('workshop-attribute-trees');await newQuest('workshop-nullable-lanterns');await newQuest('workshop-machine-runes');await newQuest('workshop-execution-plans');await newQuest('workshop-cross-targets');await newQuest('workshop-runtime-holders');await newQuest('workshop-compiler-checks');await newQuest('workshop-collection-tradeoffs');await newQuest('workshop-memory-rooms');await newQuest('workshop-call-frames');await newQuest('workshop-machine-shelves');await newQuest('workshop-named-methods');await newQuest('workshop-starting-tools');await newQuest('workshop-recompiling-tools');await newQuest('workshop-exchanged-tiles');await newQuest('workshop-guest-machines');await newQuest('workshop-shared-reductions');await newQuest('workshop-four-trays');await newQuest('workshop-three-styles');await newQuest('workshop-gathered-lanterns');await newQuest('workshop-shared-mailbox');await newQuest('workshop-mold-and-mirror');await newQuest('workshop-waiting-equations');await newQuest('workshop-inherited-tools');await newQuest('workshop-shared-promises');await newQuest('workshop-labeled-lamps');await newQuest('workshop-swappable-tools');await newQuest('workshop-spirits-and-properties');await newQuest('workshop-two-step-clauses');await newQuest('workshop-copper-route');await newQuest('workshop-stamped-routes');await newQuest('workshop-reused-records');await newQuest('workshop-rules-as-input');await newQuest('workshop-lantern-facts');await newQuest('workshop-parcel-lists');await newQuest('workshop-pipe-status');await newQuest('workshop-courier-environment');await newQuest('workshop-archive-streams');await newQuest('workshop-patterned-notices');await newQuest('workshop-checked-scripts');await newQuest('workshop-brief-signals');await newQuest('workshop-two-news-sources');await newQuest('workshop-cistern-views');await newQuest('workshop-signal-subscriptions');await newQuest('workshop-shared-counter');await newQuest('workshop-ordered-crafts');await newQuest('workshop-quiet-relays');await newQuest('workshop-two-tower-accord');await newQuest('workshop-waiting-results');await newQuest('workshop-confirmed-parcels');await newQuest('workshop-guarded-tray');await newQuest('workshop-ordered-memory');await newQuest('workshop-joined-batches');await newQuest('workshop-archive-api');await newQuest('workshop-packet-load');await newQuest('workshop-compute-places');await newQuest('workshop-reservation-models');await newQuest('workshop-advice-paths');await newQuest('workshop-woven-records');await newQuest('workshop-marked-tools');await newQuest('workshop-tile-addresses');await newQuest('workshop-travelling-code');await newQuest('workshop-machine-trays');await newQuest('workshop-branching-machine');await newQuest('workshop-reused-call-frames');await newQuest('workshop-energy-balance');await newQuest('workshop-joined-definitions');await newQuest('workshop-bounded-claims');await newQuest('workshop-possible-aliases');await newQuest('workshop-flow-rounds');await newQuest('workshop-possible-branches');await newQuest('workshop-two-inspections');await newQuest('workshop-intervening-calls');await newQuest('workshop-independent-iterations');await newQuest('workshop-lock-evidence');await newQuest('workshop-two-machine-codes');await newQuest('workshop-agreed-call-slots');await newQuest('workshop-less-machine-work');await newQuest('workshop-reviewed-suggestions');await newQuest('workshop-three-rule-actions');await newQuest('workshop-restarted-routes');await newQuest('workshop-two-character-tools');await newQuest('workshop-modelled-machines');await newQuest('workshop-writing-as-pattern-or-rule');await newQuest('workshop-checked-stock-rules');await newQuest('workshop-task-languages');await newQuest('workshop-parallel-workrooms');await newQuest('workshop-changing-language-needs');await newQuest('workshop-consistent-defaults');await newQuest('workshop-defined-rounds');await newQuest('workshop-expression-rules');await newQuest('workshop-delayed-decisions');await newQuest('workshop-modular-workbenches');await newQuest('workshop-system-library-links');await newQuest('workshop-rules-and-storage');await newQuest('workshop-four-views-of-rules');await newQuest('workshop-preserved-receipts');await newQuest('workshop-possible-path-conditions');await newQuest('workshop-functions-with-free-names');await newQuest('workshop-induction-through-trees');await newQuest('workshop-types-along-a-step');await newQuest('workshop-proofs-and-sized-rows');await newQuest('workshop-same-choice-after-mapping');await newQuest('workshop-one-worker-at-a-time');await newQuest('workshop-allocation-with-proof');await newQuest('workshop-witness-in-tests');await newQuest('workshop-choose-a-verification-method');await newQuest('workshop-four-design-questions');await newQuest('workshop-checks-at-the-boundary');await newQuest('workshop-language-translation-costs');await newQuest('workshop-design-a-delivery-language');await newQuest('workshop-one-binary-two-hosts');await newQuest('workshop-energy-across-a-language-tool');await newQuest('workshop-languages-and-reading-tools');await newQuest('workshop-readable-structure-and-formats');await newQuest('workshop-names-and-roles');await newQuest('workshop-letters-in-shared-records');await newQuest('workshop-parts-of-a-computer');await newQuest('workshop-sum-and-carry-gates');await newQuest('workshop-layers-of-a-tool');await newQuest('workshop-requests-across-a-bridge');await newQuest('workshop-trace-the-ledger-failure');await newQuest('workshop-overlapping-workbench-steps');await newQuest('workshop-more-hands-more-panels');await newQuest('workshop-signals-and-marks');await newQuest('workshop-a-clock-to-keep-bits');await newQuest('workshop-gate-through-one-shift');await newQuest('workshop-one-state-from-many-trails');await newQuest('workshop-machines-keeping-their-place');await newQuest('workshop-count-the-same-panels');await newQuest('workshop-four-orders-at-the-counters');await newQuest('workshop-give-each-job-enough');await newQuest('workshop-make-a-clock-for-jobs');await newQuest('workshop-choose-what-the-queue-should-protect');await newQuest('workshop-which-copy-should-we-read');await newQuest('workshop-measures-that-answer-the-question');await newQuest('workshop-benchmarks-from-guild-orders');await newQuest('workshop-follow-the-cycles');await newQuest('workshop-the-work-that-cannot-be-shared');await newQuest('workshop-how-much-more-work');await newQuest('workshop-track-the-slow-path');await newQuest('workshop-listen-for-the-busy-step');await newQuest('workshop-test-one-ledger-setting');await newQuest('workshop-did-we-actually-time-the-work');await newQuest('workshop-where-the-failure-begins');await newQuest('workshop-which-light-stays-on');await newQuest('workshop-send-the-same-request-once-more');await newQuest('workshop-repair-the-altered-mark');await newQuest('workshop-keep-a-spare-ledger');await newQuest('workshop-record-before-moving-the-shelf');await newQuest('workshop-choose-which-check-to-pay-for');await newQuest('workshop-three-ways-a-service-can-fail');await newQuest('workshop-seal-the-message-and-check-its-source');await newQuest('workshop-different-locks-for-different-doors');await newQuest('workshop-which-guard-notices-what');await newQuest('workshop-design-the-shared-depot');await newQuest('workshop-three-systems-three-jobs');await newQuest('workshop-whose-work-may-we-share');await newQuest('workshop-share-with-the-right-terms');await newQuest('workshop-read-the-incident-before-naming-it');await newQuest('workshop-an-operating-system-between-tools');await newQuest('workshop-the-same-system-in-different-places');await newQuest('workshop-choose-a-plan-for-each-machine');await newQuest('workshop-keep-an-old-tool-working-in-a-new-shop');await newQuest('workshop-before-the-gate-starts-working');await newQuest('workshop-protect-the-layer-under-the-system');await newQuest('workshop-work-from-the-command-line');await newQuest('workshop-fit-the-pieces-of-an-operating-system');await newQuest('workshop-refer-to-a-shared-resource');await newQuest('workshop-ask-the-system-through-its-interface');await newQuest('workshop-a-clock-that-returns-the-bench');await newQuest('workshop-guard-the-tools-and-their-maps');await newQuest('workshop-let-the-bell-return-the-work');await newQuest('workshop-return-the-ledger-through-the-gate');await newQuest('workshop-measure-the-cost-of-crossing-the-gate');await newQuest('workshop-check-who-may-change-the-ledger');await newQuest('workshop-share-the-bench-or-send-a-note');await newQuest('workshop-keep-both-ledger-increments');await newQuest('workshop-give-the-next-worker-a-turn');await newQuest('workshop-keep-two-forges-working-safely');await newQuest('workshop-wait-for-the-apprentice-to-finish');await newQuest('workshop-lend-the-tools-in-a-safe-order');await newQuest('workshop-share-the-workbench-slots');await newQuest('workshop-reserve-the-last-item-once');await newQuest('workshop-choose-how-to-guard-shared-drawers');await newQuest('workshop-keep-the-access-paths-safe');await newQuest('workshop-restore-after-a-maintenance-notice');await newQuest('workshop-read-the-credential-and-check-the-permission');await newQuest('workshop-who-guards-each-room-of-the-machine');await newQuest('workshop-find-where-each-page-is-kept');await newQuest('workshop-keep-only-authorized-pages');await newQuest('workshop-fit-the-busy-ledgers-in-fast-memory');await newQuest('workshop-finish-the-table-with-fewer-page-loads');await newQuest('workshop-copy-a-page-only-when-it-changes');await newQuest('workshop-keep-the-deliveries-moving');await newQuest('workshop-choose-the-shelf-behind-the-storage');await newQuest('workshop-send-one-request-to-different-machines');await newQuest('workshop-recover-a-delivery-without-duplicating-it');await newQuest('workshop-read-the-ledger-with-the-right-mode');await newQuest('workshop-find-the-file-behind-the-shared-path');await newQuest('workshop-choose-how-to-place-the-ledger-pages');await newQuest('workshop-make-room-for-the-next-ledger');await newQuest('workshop-follow-a-name-to-the-right-ledger');await newQuest('workshop-open-different-shelves-through-one-place');await newQuest('workshop-save-an-older-version-in-a-separate-place');await newQuest('workshop-use-the-right-view-of-a-file');await newQuest('workshop-recover-the-last-committed-ledger');await newQuest('workshop-read-the-new-ledger-from-across-the-valley');await newQuest('workshop-keep-the-spare-ledger-encrypted');await newQuest('workshop-restore-the-archive-from-a-checked-copy');await newQuest('workshop-give-each-workroom-the-power-it-needs');await newQuest('workshop-align-two-maps-before-opening-a-box');await newQuest('workshop-make-a-workroom-inside-a-workroom');await newQuest('workshop-run-the-same-plan-with-different-tools');await newQuest('workshop-measure-what-the-virtual-workroom-adds');await newQuest('workshop-keep-the-host-and-each-guest-protected');await newQuest('workshop-choose-who-runs-the-virtual-machine');await newQuest('workshop-keep-the-harbor-lights-available');await newQuest('workshop-rebuild-one-missing-shelf');await newQuest('workshop-send-the-same-order-without-doubling-it');await newQuest('workshop-check-the-memory-before-the-next-error');await newQuest('workshop-check-the-catalog-before-reopening');await newQuest('workshop-restore-the-record-and-resume-safely');await newQuest('workshop-restart-only-the-stalled-work');await newQuest('workshop-check-the-public-repair-notice');await newQuest('workshop-maintain-the-host-and-each-guest');await newQuest('workshop-decide-what-maintenance-to-pay-for');await newQuest('workshop-move-before-the-old-support-ends');await newQuest('workshop-build-a-circuit-that-follows-the-inputs');await newQuest('workshop-build-a-clocked-calculation-bench');await newQuest('workshop-check-the-circuit-after-wiring');await newQuest('workshop-prepare-two-transfers-for-one-clock');await newQuest('workshop-wait-until-the-signal-can-arrive');await newQuest('workshop-share-the-load-without-wasting-power');await newQuest('workshop-follow-the-machines-through-the-ages');await newQuest('workshop-let-different-machines-share-the-work');await newQuest('workshop-read-the-same-tiles-as-number-or-command');await newQuest('workshop-match-the-bits-to-the-word-width');await newQuest('workshop-find-the-right-scale-for-the-gauge');await newQuest('workshop-keep-small-and-large-readings');await newQuest('workshop-move-a-value-without-changing-it');await newQuest('workshop-keep-a-message-picture-and-chime');await newQuest('workshop-pack-records-so-another-shop-can-read-them');await newQuest('workshop-connect-the-hearth-controller');await newQuest('workshop-follow-an-instruction-through-the-bench');await newQuest('workshop-sort-the-orders-by-how-they-run');await newQuest('workshop-keep-the-shared-count-correct');await newQuest('workshop-find-three-reasons-the-line-must-wait');await newQuest('workshop-find-where-each-instruction-begins');await newQuest('workshop-read-the-fields-on-an-instruction-plate');await newQuest('workshop-turn-a-rule-into-orders-for-the-shutter');await newQuest('workshop-use-the-right-starting-point-for-an-address');await newQuest('workshop-build-a-loop-for-tiles-and-letters');await newQuest('workshop-keep-the-way-back-from-two-calls');await newQuest('workshop-answer-the-bell-and-resume-the-work');await newQuest('workshop-choose-where-each-workpiece-lives');await newQuest('workshop-pass-each-parcel-once-through-the-hatch');await newQuest('workshop-read-the-status-before-taking-the-parcel');await newQuest('workshop-choose-which-bell-to-answer-first');await newQuest('workshop-match-the-devices-to-what-they-sense-and-do');await newQuest('workshop-choose-how-to-keep-the-outside-archives');await newQuest('workshop-choose-the-right-road-for-each-device');await newQuest('workshop-give-every-cart-a-turn-at-the-crossing');await newQuest('workshop-let-the-carrier-move-the-crates');await newQuest('workshop-compare-one-long-step-with-two-short-ones');await newQuest('workshop-wire-the-signals-for-each-command');await newQuest('workshop-read-a-control-card-at-each-step');await newQuest('workshop-choose-how-deep-the-calculation-line-goes');await newQuest('workshop-run-the-independent-orders-first');await newQuest('workshop-connect-the-control-and-data-path');await newQuest('workshop-count-the-clocks-that-each-order-needs');await newQuest('workshop-compare-speed-with-energy-and-space');await newQuest('workshop-keep-the-right-result-after-a-guess');await newQuest('workshop-measure-how-the-many-tiles-move');await newQuest('workshop-add-each-pair-without-touching-extra-slots');await newQuest('workshop-keep-the-ledger-while-just-one-worker-holds-it');await newQuest('workshop-show-the-flag-after-the-parcel-is-ready');await newQuest('workshop-wait-for-everyone-before-opening-the-gate');await newQuest('workshop-find-how-many-benches-to-open');await newQuest('workshop-choose-a-bench-for-each-kind-of-order');await newQuest('workshop-turn-the-clock-to-match-the-work');await newQuest('workshop-light-only-the-cores-the-forge-can-feed');await newQuest('workshop-compare-wide-and-narrow-number-slips');await newQuest('workshop-follow-the-orders-to-each-bench');await newQuest('workshop-leave-intermediate-work-near-the-bench');await newQuest('workshop-keep-the-record-after-the-lamps-go-out');await newQuest('workshop-trade-an-old-copy-for-the-current-one');await newQuest('workshop-send-each-number-through-the-multiply-grid');await newQuest('workshop-collect-the-reports-at-the-relay');await newQuest('workshop-let-the-little-lamp-decide-by-the-water');await newQuest('workshop-pass-a-signal-when-the-two-pulses-meet');await newQuest('workshop-fit-small-calculating-plates-together');await newQuest('workshop-learn-which-orders-suit-each-design');await newQuest('workshop-send-only-the-total-from-the-store-room');await newQuest('workshop-guard-the-assets-that-keep-it-running');await newQuest('workshop-seal-the-records-at-the-right-workbench');await newQuest('workshop-give-each-workroom-a-separate-map');await newQuest('workshop-recognize-each-seal-without-confusing-their-marks');await newQuest('workshop-check-the-source-of-each-unpredictable-mark');await newQuest('workshop-measure-the-whole-record-before-moving-it');await newQuest('workshop-keep-the-quiet-work-on-a-separate-bench');await newQuest('workshop-check-the-room-before-sending-the-key');await newQuest('workshop-open-only-the-right-parcel-at-the-guarded-bench');await newQuest('workshop-add-the-records-without-opening-their-seals');await newQuest('workshop-send-one-light-mark-through-two-paths');await newQuest('workshop-read-the-pattern-behind-two-narrow-slits');await newQuest('workshop-turn-the-glass-to-measure-a-qubit');await newQuest('workshop-compare-the-paired-marks-from-two-towers');await newQuest('workshop-decide-when-to-read-the-light');await newQuest('workshop-turn-three-gates-to-guide-the-light');await newQuest('workshop-follow-the-control-between-two-light-rails');await newQuest('workshop-send-two-marks-to-restore-the-light');await newQuest('workshop-read-the-rule-hidden-in-the-paired-tiles');await newQuest('workshop-send-two-phases-to-the-right-exit');await newQuest('workshop-find-the-rhythm-in-the-fourier-mirrors');await newQuest('workshop-build-a-period-trial-for-the-boxes');await newQuest('workshop-make-the-marked-shelves-easier-to-find');await newQuest('workshop-match-the-qubit-to-the-signal-it-leaves');await newQuest('workshop-read-the-two-checks-before-correcting-the-light');await newQuest('workshop-choose-the-new-seal-for-each-message');await newQuest('workshop-join-the-light-pairs-between-three-towers');await newQuest('workshop-change-the-valley-slowly-to-find-the-lowest-place');await newQuest('workshop-mend-or-replace-the-guilds-machine');await newQuest('workshop-weigh-the-parts-the-guild-takes-back');await newQuest('workshop-count-all-the-power-used-by-the-computing-hall');await newQuest('workshop-verify-the-machine-in-each-power-mode');await newQuest('workshop-load-the-cart-before-everyone-has-finished');await newQuest('workshop-find-which-worker-and-address-to-use');await newQuest('workshop-share-four-jobs-between-two-benches');await newQuest('workshop-send-the-count-to-another-workshop');await newQuest('workshop-prepare-the-benches-before-calling-more-workers');await newQuest('workshop-start-the-right-work-when-a-request-arrives');await newQuest('workshop-keep-both-ledgers-correct-when-a-room-closes');await newQuest('workshop-count-many-signals-with-fewer-shared-updates');await newQuest('workshop-let-many-calculators-filter-and-sum-the-tags');await newQuest('workshop-give-each-tally-keeper-a-mailbox');await newQuest('workshop-compare-the-workshops-two-new-computing-models');await newQuest('workshop-choose-how-the-workshops-pass-a-value');await newQuest('workshop-choose-an-interface-for-a-distant-calculation');await newQuest('workshop-read-the-chute-until-all-its-writers-have-left');await newQuest('workshop-put-each-kind-of-tag-near-the-work-that-uses-it');await newQuest('workshop-check-when-the-other-bench-can-see-the-writing');await newQuest('workshop-keep-each-workshops-place-in-a-shared-record');await newQuest('workshop-send-separate-tag-piles-and-sum-the-replies');await newQuest('workshop-collect-two-depots-reports-without-waiting-in-line');await newQuest('workshop-let-only-the-authorized-guide-read-the-record');await newQuest('workshop-pack-the-record-so-the-receiver-can-check-it');await newQuest('workshop-make-room-for-the-letters-the-clerk-cannot-read-yet');await newQuest('workshop-watch-two-delivery-slots-with-one-dispatcher');await newQuest('workshop-find-where-two-blocking-messengers-stop');await newQuest('workshop-estimate-how-many-letters-a-small-counter-can-keep');await newQuest('workshop-take-both-drawer-keys-in-the-same-order');await newQuest('workshop-keep-the-scroll-while-someone-is-still-reading-it');await newQuest('workshop-place-a-record-in-the-other-workshops-allowed-tray');await newQuest('workshop-read-the-latest-entries-and-keep-their-causes');await newQuest('workshop-agree-on-the-entry-after-one-council-room-goes-quiet');await newQuest('workshop-choose-what-to-tell-each-village-when-the-bridge-is-cut');await newQuest('workshop-compare-confirmations-when-replies-may-disagree');await newQuest('workshop-decide-when-to-wait-and-when-to-retry-an-update');await newQuest('workshop-keep-the-warehouse-map-after-the-leader-stops');await newQuest('workshop-close-only-after-the-last-bench-has-finished');await newQuest('workshop-keep-the-incoming-work-within-two-open-slots');await newQuest('workshop-check-the-kiln-without-keeping-the-attendant-busy');await newQuest('workshop-let-checked-tags-start-the-next-work');await newQuest('workshop-raise-the-shared-tally-only-if-the-old-value-matches');await newQuest('workshop-give-independent-shelves-separate-keys');await newQuest('workshop-return-the-key-before-asking-for-outside-help');await newQuest('workshop-agree-how-to-take-both-keys-before-starting');await newQuest('workshop-publish-a-new-record-without-changing-the-copy-being-read');await newQuest('workshop-see-who-can-finish-while-the-shared-work-progresses');await newQuest('workshop-pass-the-instrument-to-one-responsible-workbench');await newQuest('workshop-choose-who-may-read-and-who-must-wait-to-write');await newQuest('workshop-choose-how-to-reserve-or-check-a-ledger-update');await newQuest('workshop-check-that-a-borrowed-key-still-belongs-to-its-holder');await newQuest('workshop-start-the-next-job-with-its-own-results-and-order');await newQuest('workshop-agree-on-a-clock-reading-and-check-the-delays');await newQuest('workshop-stop-the-other-searches-after-finding-the-right-part');await newQuest('workshop-move-four-lanterns-through-three-workbenches');await newQuest('workshop-end-the-other-calculations-after-a-number-error');await newQuest('workshop-test-whether-every-waiting-visitor-can-enter');await newQuest('workshop-test-the-counter-when-two-workers-write-together');await newQuest('workshop-measure-waiting-and-throughput-at-a-busy-counter');await newQuest('workshop-compare-the-time-and-energy-of-many-calculating-benches');await newQuest('workshop-keep-the-original-order-while-work-finishes-out-of-order');await newQuest('workshop-check-what-must-stay-true-before-publishing-the-total');await newQuest('workshop-read-the-checkers-evidence-for-the-guild-gate');await newQuest('workshop-keep-the-guild-counter-open-for-valid-requests');await newQuest('workshop-estimate-workbench-space-before-running-the-jobs');await newQuest('workshop-generate-orders-that-might-overfill-the-waiting-shelf');await newQuest('workshop-send-the-same-jobs-in-smaller-or-larger-bundles');await newQuest('workshop-reuse-a-workbench-instead-of-setting-it-up-for-each-order');await newQuest('workshop-find-why-the-guild-ledger-stops-answering');await newQuest('workshop-judge-the-fastest-open-route-before-advising-travelers');await newQuest('workshop-start-a-calculation-when-a-message-reaches-the-workshop');await newQuest('workshop-finish-the-running-total-one-round-at-a-time');await newQuest('workshop-choose-where-to-run-each-kind-of-guild-work');await newQuest('workshop-check-the-matrix-totals-on-more-than-one-calculator');await newQuest('workshop-merge-sorted-piles-and-check-when-helpers-pay-off');await newQuest('workshop-mark-the-next-trail-frontier-without-counting-a-place-twice');await newQuest('workshop-share-the-edge-temperatures-before-the-next-tick');await newQuest('workshop-split-the-guilds-logic-puzzle-into-two-cases');await newQuest('workshop-trace-four-rays-against-the-glass-sphere');await newQuest('workshop-move-waiting-jobs-to-the-first-free-workbench');await newQuest('workshop-accept-each-warehouse-order-only-once');await newQuest('workshop-average-deliveries-of-small-and-very-large-values');await newQuest('workshop-compare-the-two-guild-calculators-under-the-same-test');await newQuest('workshop-find-a-record-without-knowing-which-shelf-holds-it');await newQuest('workshop-read-the-right-value-from-a-row-column-or-string');await newQuest('workshop-unhook-a-card-without-breaking-its-neighbors');await newQuest('workshop-keep-finding-keys-after-two-records-choose-the-same-slot');await newQuest('workshop-read-the-same-routes-from-a-list-and-a-grid');await newQuest('workshop-choose-the-branch-and-replace-a-tree-root');await newQuest('workshop-choose-what-a-balanced-tree-must-keep-true');await newQuest('workshop-keep-one-entry-for-each-kind-of-flower');await newQuest('workshop-follow-a-tree-path-or-check-every-branch');await newQuest('workshop-choose-a-structure-and-follow-what-its-operations-change');await newQuest('workshop-show-how-the-archive-solves-search-sort-and-route-tasks');await newQuest('workshop-pick-an-archive-design-the-next-keeper-can-maintain');await newQuest('workshop-review-seven-specialized-ways-to-solve-archive-tasks');await newQuest('workshop-follow-the-archive-mark-through-a-hash-block');await newQuest('workshop-compare-two-ways-the-council-accepts-a-ledger');await newQuest('workshop-choose-the-quantum-method-that-matches-the-puzzle');await newQuest('workshop-combine-the-two-small-patterns-into-one-spectrum');await newQuest('workshop-improve-the-valley-plan-by-combining-differences');await newQuest('workshop-check-every-cargo-combination-that-fits-the-cart');await newQuest('workshop-leave-one-fewer-tag-or-half-the-shelf-after-each-step');await newQuest('workshop-shorten-the-next-measuring-question-by-using-the-remainder');await newQuest('workshop-sort-two-small-piles-before-joining-the-whole-row');await newQuest('workshop-check-whether-the-first-best-choice-stays-best');await newQuest('workshop-rearrange-the-list-before-looking-for-matches');await newQuest('workshop-use-a-known-solution-to-answer-a-different-question');await newQuest('workshop-keep-running-totals-only-when-the-frequent-questions-pay-for-them');await newQuest('workshop-stop-exploring-a-branch-that-cannot-improve-the-answer');await newQuest('workshop-find-the-same-product-by-repeating-or-calling-smaller-steps');await newQuest('workshop-cover-every-trail-using-disjoint-pairs-as-a-bound');await newQuest('workshop-reroute-earlier-flow-to-let-more-water-through');await newQuest('workshop-count-which-trails-cross-a-random-two-color-split');await newQuest('workshop-review-why-each-method-fits-its-problem');await newQuest('workshop-count-the-search-when-some-orders-are-missing');await newQuest('workshop-time-the-same-archive-queries-at-two-scales');await newQuest('workshop-save-two-rows-or-keep-the-whole-ribbon-grid');await newQuest('workshop-put-a-ceiling-and-a-floor-on-work');await newQuest('workshop-read-one-shelf-half-the-shelves-or-all-of-them');await newQuest('workshop-count-powers-subsets-and-parade-orders');await newQuest('workshop-shorten-a-lookup-through-the-orchard');await newQuest('workshop-plan-an-answer-before-the-gates-open');await newQuest('workshop-verify-a-trail-without-searching-for-one');await newQuest('workshop-turn-clause-tokens-into-a-graph-puzzle');await newQuest('workshop-compare-work-that-outgrows-or-falls-below-a-baseline');await newQuest('workshop-count-work-at-each-level-of-the-packing-tree');await newQuest('workshop-save-effort-for-the-next-larger-packing-crate');await newQuest('workshop-count-transitions-per-path-before-counting-all-paths');await newQuest('workshop-encode-an-accepting-machine-record-as-conditions');await newQuest('workshop-count-work-cells-without-counting-the-read-only-input');await newQuest('workshop-reach-the-far-gate-by-reusing-the-middle-check');await newQuest('workshop-teach-the-apprentices-how-to-estimate-work');await newQuest('workshop-choose-which-reading-device-has-enough-memory');await newQuest('workshop-tell-exactly-which-half-the-pattern-remembers');await newQuest('workshop-compare-the-same-calculation-on-different-models');await newQuest('workshop-put-the-instructions-on-the-reading-bench');await newQuest('workshop-follow-any-accepting-branch-with-the-right-kind-of-memory');await newQuest('workshop-keep-a-claim-true-through-each-step');await newQuest('workshop-rename-the-tied-mark-before-substituting');await newQuest('workshop-step-through-the-counting-stones-until-a-rule-returns');await newQuest('workshop-dispatch-a-supply-cart-using-times-and-open-roads');await newQuest('workshop-check-who-can-receive-supplies-and-challenge-a-decision');await newQuest('workshop-count-the-votes-without-revealing-an-individual-answer');await newQuest('workshop-compare-the-energy-of-two-ways-to-sort-the-same-parcels');await newQuest('workshop-check-when-and-where-the-bridge-report-was-made');await newQuest('workshop-compare-work-and-stake-before-adopting-a-shared-ledger');await newQuest('workshop-match-three-ai-research-examples-to-their-tasks');await newQuest('workshop-check-the-messenger-when-words-and-pictures-disagree');await newQuest('workshop-choose-the-gatekeepers-next-action-and-explain-its-goal');await newQuest('workshop-read-five-separate-features-of-a-moving-market');await newQuest('workshop-share-the-route-decision-and-learn-from-deliveries');await newQuest('workshop-leave-enough-room-for-the-little-cart-to-stop');await newQuest('workshop-decide-how-to-rely-on-an-ai-forecast-at-the-port');await newQuest('workshop-ask-what-it-means-for-the-letter-room-to-understand');await newQuest('workshop-arrange-the-archive-of-ideas-about-intelligent-machines');await newQuest('workshop-discover-the-jug-puzzle-by-generating-its-next-states');await newQuest('workshop-choose-which-unmarked-trail-to-examine-next');await newQuest('workshop-choose-a-distance-estimate-that-will-not-hide-a-cheaper-path');await newQuest('workshop-keep-two-route-candidates-until-the-searches-meet');await newQuest('workshop-walk-past-the-first-valley-to-check-the-rest-of-the-ridge');await newQuest('workshop-search-again-when-the-small-workbench-fills');await newQuest('workshop-prune-the-reply-that-cannot-change-the-game-choice');await newQuest('workshop-fill-the-endgame-tray-before-claiming-a-game-is-solved');await newQuest('workshop-choose-a-plan-after-the-tide-can-change-it');await newQuest('workshop-let-a-warmer-search-cross-the-ridge-before-cooling');await newQuest('workshop-test-a-new-lantern-pattern-from-two-parent-patterns');await newQuest('workshop-use-another-practice-game-before-picking-the-festival-move');await newQuest('workshop-narrow-the-lantern-towers-colors-before-backtracking');await newQuest('workshop-keep-symbolic-seals-and-learned-numbers-for-different-jobs');await newQuest('workshop-update-the-iris-estimate-after-measuring-a-petal');await newQuest('workshop-count-shared-coin-outcomes-only-once');await newQuest('workshop-combine-the-bell-and-dew-using-the-fog-as-a-common-cause');await newQuest('workshop-follow-three-weather-states-through-two-ferry-days');await newQuest('workshop-cover-the-ledgers-when-the-expected-damage-justifies-it');await newQuest('workshop-sum-only-the-hidden-weather-states-that-are-needed');await newQuest('workshop-close-or-open-an-evidence-path-before-reading-the-lamps');await newQuest('workshop-draw-one-lantern-color-at-a-time-from-its-neighbors');await newQuest('workshop-share-one-mountain-weather-record-between-the-travelers');await newQuest('workshop-read-the-second-bell-to-reconsider-the-first-days-fog');await newQuest('workshop-ask-what-five-guaranteed-crates-are-worth');await newQuest('workshop-choose-a-mixed-strategy-at-the-two-color-table');await newQuest('workshop-make-clauses-that-keep-the-gate-rules-equivalent');await newQuest('workshop-arrive-at-the-same-gate-from-facts-or-from-a-question');await newQuest('workshop-give-the-guilds-records-meanings-that-can-be-combined');await newQuest('workshop-join-two-archives-on-a-shared-place-identifier');await newQuest('workshop-revise-the-bridge-judgment-when-a-new-notice-arrives');await newQuest('workshop-track-what-a-door-action-changes-and-when-a-track-is-shared');await newQuest('workshop-ask-for-a-reachable-gate-or-for-a-complete-consistent-plan');await newQuest('workshop-diagnose-the-mill-with-a-rule-a-case-and-a-component-model');await newQuest('workshop-choose-which-kind-of-uncertainty-the-mountain-record-describes');await newQuest('workshop-choose-how-to-plan-the-same-delivery-before-moving');await newQuest('workshop-describe-the-key-door-and-lamp-so-a-planner-can-order-them');await newQuest('workshop-protect-the-cleared-path-without-ordering-every-job');await newQuest('workshop-build-the-planning-layers-before-lighting-both-lamps');await newQuest('workshop-turn-a-delivery-job-into-smaller-conditional-tasks');await newQuest('workshop-let-one-cart-wait-off-the-bridge-while-the-other-crosses');await newQuest('workshop-plan-for-two-ferry-days-with-action-dependent-chances');await newQuest('workshop-replan-from-the-ridge-when-the-next-road-closes');await newQuest('workshop-choose-a-helper-that-can-react-and-remember');await newQuest('workshop-pay-for-a-forecast-only-when-it-can-change-the-right-decision');await newQuest('workshop-learn-from-the-route-you-chose-before-choosing-again');await newQuest('workshop-let-two-scouts-collect-different-facts-for-one-courier');await newQuest('workshop-check-what-a-gesture-and-a-companions-expression-can-tell-you');await newQuest('workshop-assemble-a-soar-style-gate-helper-from-observations-and-rules');await newQuest('workshop-assign-roles-for-shared-cargo-and-compare-a-competing-claim');await newQuest('workshop-update-every-bird-from-the-same-neighbor-snapshot');await newQuest('workshop-learn-to-pick-the-same-lamp-while-the-other-helper-learns-too');await newQuest('workshop-account-for-the-crates-already-due-before-ordering-more');await newQuest('workshop-show-who-is-answering-and-keep-the-choice-with-the-person');await newQuest('workshop-build-a-sentence-one-adjacent-span-at-a-time');await newQuest('workshop-compare-two-ways-to-attach-the-telescope-in-a-sentence');await newQuest('workshop-read-who-did-what-and-what-a-messenger-only-intends');await newQuest('workshop-count-tagged-words-across-language-archives');await newQuest('workshop-reserve-a-chance-for-an-unseen-word-and-follow-hidden-tags');await newQuest('workshop-rank-notices-by-rare-words-and-measure-what-was-missed');await newQuest('workshop-extract-who-carried-what-and-whether-it-arrived');await newQuest('workshop-keep-a-negation-in-translation-even-when-word-overlap-is-high');await newQuest('workshop-fit-word-weights-to-the-training-notices-and-classify-new-ones');await newQuest('workshop-carry-a-fading-record-of-earlier-words');await newQuest('workshop-use-the-right-earlier-words-with-masked-attention');await newQuest('workshop-match-a-description-to-a-picture-without-using-a-fixed-image-label');await newQuest('workshop-choose-how-to-generate-a-notice-and-check-what-it-claims');await newQuest('workshop-choose-the-sensors-and-motion-for-two-real-robot-tasks');await newQuest('workshop-wire-sensors-motors-and-rules-into-a-courier');await newQuest('workshop-choose-a-world-map-and-plan-for-the-whole-body');await newQuest('workshop-move-a-lantern-between-body-and-workshop-coordinate-frames');await newQuest('workshop-tell-measurement-noise-from-a-slip-before-moving');await newQuest('workshop-update-a-map-and-position-together-when-landmarks-are-uncertain');await newQuest('workshop-choose-between-reflex-shortest-route-and-expected-travel-cost');await newQuest('workshop-place-a-two-joint-arm-and-hold-a-fragile-jar');await newQuest('workshop-keep-a-carts-route-and-smooth-its-timing');await newQuest('workshop-adjust-a-joint-for-inertia-and-speed');await newQuest('workshop-center-a-lantern-with-new-images-after-each-move');await newQuest('workshop-share-which-branch-was-seen-before-two-robots-cross');await newQuest('workshop-carry-with-a-person-using-space-and-clear-signals');await newQuest('workshop-ask-before-helping-and-check-when-old-success-does-not-transfer');await newQuest('workshop-read-robot-employment-research-and-choose-rights-for-workers');await newQuest('workshop-keep-human-oversight-and-read-where-responsibility-lies');await newQuest('workshop-read-real-ink-samples-and-find-edges-with-neighbor-differences');await newQuest('workshop-split-pictures-by-brightness-boundaries-and-connected-regions');await newQuest('workshop-join-segments-into-a-shape-and-tell-a-ring-from-a-tile');await newQuest('workshop-track-a-cart-in-two-frames-and-remove-background-motion');await newQuest('workshop-compare-generated-repairs-with-the-details-that-survived');await newQuest('workshop-hear-an-event-read-spoken-words-and-recognize-a-voice-separately');await newQuest('workshop-draw-a-touch-map-and-turn-where-a-light-shines-into-tones');await newQuest('workshop-combine-separate-sense-reports-and-keep-conflicting-evidence');await newQuest('workshop-compare-statistical-digit-classifiers-on-the-same-held-out-tags');await newQuest('workshop-train-and-check-a-convolutional-network-on-written-digits');await newQuest('workshop-define-an-ai-assistance-task-around-need-and-check-its-performance');await newQuest('workshop-clean-support-records-and-keep-track-of-whose-data-is-missing');await newQuest('workshop-check-the-prediction-target-and-measure-whose-need-was-missed');await newQuest('workshop-look-at-who-was-offered-help-and-design-a-way-to-appeal');await newQuest('workshop-trace-a-candidate-score-and-know-what-its-explanation-proves');await newQuest('workshop-use-an-image-generator-for-a-draft-and-check-relationships');await newQuest('workshop-verify-language-drafts-and-explain-where-image-and-text-generation-fail');await newQuest('workshop-use-only-the-records-needed-and-protect-the-training-data');await newQuest('workshop-leave-a-human-able-to-stop-an-ai-decision-and-count-its-energy');await newQuest('workshop-define-what-the-next-hours-power-forecast-must-answer');await newQuest('workshop-keep-power-outages-missing-and-build-an-hourly-record');await newQuest('workshop-test-power-predictions-by-time-and-check-the-cost-of-missed-peaks');await newQuest('workshop-condition-image-generation-on-the-words-that-matter-at-a-location');await newQuest('workshop-follow-local-and-global-attention-while-generating-a-long-notice');await newQuest('workshop-adapt-a-shared-foundation-model-without-assuming-its-training-fits-everyone');await newQuest('workshop-evaluate-a-real-facial-classification-audit-and-question-the-need-to-use-it');await newQuest('workshop-audit-data-access-and-make-human-supervision-able-to-intervene');await newQuest('workshop-compare-inference-energy-emissions-and-the-rest-of-the-lifecycle');await newQuest('workshop-choose-the-learning-style-and-tell-ai-from-deep-learning');await newQuest('workshop-test-competing-hypotheses-and-know-when-a-prediction-cannot-be-guaranteed');await newQuest('workshop-trace-a-readable-model-and-find-what-it-cannot-see');await newQuest('workshop-check-real-handwriting-data-for-bias-at-each-decision-stage');await newQuest('workshop-read-a-convolution-filter-and-reuse-it-across-an-image');await newQuest('workshop-compare-recurrent-memory-causal-attention-and-generative-output');await newQuest('workshop-compare-a-frozen-neural-tangent-with-a-changing-training-path');await newQuest('workshop-compress-two-values-and-see-what-an-autoencoder-cannot-reconstruct');await newQuest('workshop-train-a-shape-generator-and-check-its-variety');await newQuest('workshop-balance-exploration-and-exploitation-and-model-a-gate-state');await newQuest('workshop-update-values-and-improve-a-policy-on-the-same-two-state-map');await newQuest('workshop-use-expected-reward-to-improve-a-policy-and-handle-many-states');await newQuest('workshop-copy-a-demonstration-and-test-two-possible-reward-explanations');await newQuest('workshop-match-learning-methods-to-the-kind-of-evidence-and-task');await newQuest('workshop-choose-evaluation-for-support-allocation-and-cost-forecasting');await newQuest('workshop-compare-educational-knowledge-tracing-with-real-visual-classification');await newQuest('workshop-learn-from-language-tags-and-marked-rover-terrain-with-care');await newQuest('workshop-learn-from-self-play-and-measure-a-retail-association');await newQuest('workshop-read-real-recommender-data-with-privacy-and-coverage-in-mind');await newQuest('workshop-explain-fairness-and-privacy-from-sampling-through-reporting');await newQuest('workshop-check-data-and-model-license-conditions-before-using-or-sharing-them');await newQuest('workshop-compare-shapley-contributions-with-a-local-model-explanation');await newQuest('workshop-choose-parameters-that-make-the-observed-records-most-likely');await newQuest('workshop-use-a-wider-margin-and-separate-cards-with-a-kernel');await newQuest('workshop-predict-nearby-with-uncertainty-and-see-how-dimensions-spread-data');await newQuest('workshop-update-a-naive-bayes-decision-and-generate-two-clues-from-a-class');await newQuest('workshop-infer-a-hidden-cause-and-compare-two-probabilistic-graph-types');await newQuest('workshop-rank-linked-notices-and-spread-partial-labels-without-guessing-isolated-points');await newQuest('workshop-combine-specialists-with-a-gate-and-check-its-routing');await newQuest('workshop-compare-what-models-can-fit-and-what-the-learning-bound-actually-covers');await newQuest('workshop-compare-popularity-and-personalized-recommendations-on-later-movie-ratings');await newQuest('workshop-choose-a-gpu-or-a-tpu-by-comparing-parallel-compute-and-transfer');await newQuest('workshop-show-a-spatial-measurement-and-a-category-count-in-different-views');await newQuest('workshop-pick-a-statistical-view-and-keep-a-peak-when-cutting-chart-points');await newQuest('workshop-compare-word-rates-and-select-formats-that-preserve-the-data');await newQuest('workshop-choose-a-map-projection-and-a-rate-that-matches-the-question');await newQuest('workshop-display-a-scalar-field-and-find-where-it-crosses-one-value');await newQuest('workshop-combine-what-you-see-through-the-front-and-back-of-a-volume');await newQuest('workshop-read-vector-fields-and-identify-visualization-applications');await newQuest('workshop-reduce-many-measurements-and-read-them-with-parallel-axes');await newQuest('workshop-follow-light-through-the-eye-and-compare-color-luminance');await newQuest('workshop-group-a-chart-without-making-color-the-only-way-to-read-it');await newQuest('workshop-check-what-a-graph-shows-and-plan-a-test-with-its-readers');await newQuest('workshop-build-two-dimensional-shapes-from-points-and-curve-controls');await newQuest('workshop-rotate-and-translate-shapes-in-two-and-three-coordinate-dimensions');await newQuest('workshop-pass-parent-motion-to-a-lamp-and-clip-lines-to-the-window');await newQuest('workshop-trace-light-through-emission-reflection-and-scattering');await newQuest('workshop-add-emission-and-two-reflected-light-directions');await newQuest('workshop-assemble-webgl-buffers-and-shaders-and-rotate-a-model');await newQuest('workshop-find-the-first-ray-hit-and-compare-rendering-directions');await newQuest('workshop-sample-a-texture-up-close-and-blend-mipmap-levels-at-a-distance');await newQuest('workshop-skip-enclosed-objects-that-cannot-be-the-first-ray-hit');await newQuest('workshop-find-segment-crossings-and-nearest-points-on-the-workshop-floor');await newQuest('workshop-tessellate-six-faces-and-orient-the-triangles-outwards');await newQuest('workshop-mesh-an-implicit-surface-and-smooth-the-result-without-losing-its-border');await newQuest('workshop-represent-the-same-curve-and-surface-with-parameters-or-an-equation');await newQuest('workshop-store-point-samples-and-voxels-in-a-sparse-spatial-hierarchy');await newQuest('workshop-classify-points-by-signed-distance-and-combine-solid-shapes');await newQuest('workshop-grow-a-finite-fractal-and-restore-branch-positions-in-an-l-system');await newQuest('workshop-choose-mesh-detail-from-screen-error-and-compare-modeling-costs');await newQuest('workshop-build-a-small-surface-from-real-laser-scan-points');await newQuest('workshop-estimate-light-transport-from-sampled-paths-and-check-its-guarantees');await newQuest('workshop-record-photon-hits-and-compare-two-gather-radii');await newQuest('workshop-connect-light-and-camera-subpaths-and-weight-shared-routes');await newQuest('workshop-follow-a-metropolis-chain-of-light-paths-and-count-rejections');await newQuest('workshop-see-what-exposure-focus-and-wavelength-change-in-a-picture');await newQuest('workshop-check-shadow-map-depths-with-a-bias-that-does-not-erase-real-shadow');await newQuest('workshop-skip-only-objects-hidden-by-every-depth-in-a-tile');await newQuest('workshop-follow-reflected-and-refracted-rays-through-a-glass-ornament');await newQuest('workshop-trace-light-inside-wax-and-check-the-edge-of-a-soft-shadow');await newQuest('workshop-synthesize-a-view-and-mark-places-absent-from-both-images');await newQuest('workshop-paint-a-cel-shaded-ball-with-three-bands-and-an-outline');await newQuest('workshop-estimate-the-frame-time-and-memory-traffic-of-a-lantern-shader');await newQuest('workshop-choose-a-still-lantern-display-that-can-be-read-in-light-and-dark');await newQuest('workshop-read-the-bud-spirits-poses-and-stage-a-clear-jump');await newQuest('workshop-choose-how-to-make-a-stage-picture-a-moving-sign-and-a-puppet-film');await newQuest('workshop-synchronize-two-views-and-reconstruct-a-spirit-marker');await newQuest('workshop-choose-a-rotation-for-a-lantern-between-two-key-poses');await newQuest('workshop-place-in-between-frames-along-a-smooth-motion-curve');await newQuest('workshop-position-a-lantern-arm-by-solving-its-two-hinge-angles');await newQuest('workshop-build-bind-and-export-a-small-leaf-spirit-rig');await newQuest('workshop-keep-a-sleeve-round-while-two-joints-twist');await newQuest('workshop-blend-face-shapes-and-correct-an-elbow-by-its-pose');await newQuest('workshop-line-up-two-step-recordings-and-add-a-keyframed-flourish');await newQuest('workshop-plan-a-motion-recording-that-can-include-each-performer');await newQuest('workshop-judge-when-round-cargo-touches-and-predict-its-rebound');await newQuest('workshop-see-whether-a-point-or-two-edges-really-touch-in-three-dimensions');await newQuest('workshop-make-a-flag-move-with-repeatable-and-smooth-gradient-noise');await newQuest('workshop-calculate-a-moving-particle-with-three-update-orders');await newQuest('workshop-balance-spring-forces-and-restore-the-distance-between-cloth-pins');await newQuest('workshop-guide-a-flock-with-three-local-steering-rules');await newQuest('workshop-move-a-rigid-lantern-and-calculate-its-twist');await newQuest('workshop-follow-a-smoke-grid-backward-and-compare-a-falling-water-drop');await newQuest('workshop-move-smoke-through-a-grid-and-correct-the-flow-in-each-cell');await newQuest('workshop-carry-sediment-down-a-heightfield-and-check-what-was-deposited');await newQuest('workshop-advance-a-ripple-and-keep-track-of-water-flowing-between-cells');await newQuest('workshop-grow-branches-and-step-a-cell-garden-using-local-rules');await newQuest('workshop-compare-real-overlaid-and-fully-virtual-views-of-a-museum');await newQuest('workshop-compare-two-exhibits-and-work-out-what-affects-presence');await newQuest('workshop-watch-an-all-around-recording-and-compare-moving-in-a-modeled-room');await newQuest('workshop-draw-a-left-and-right-view-and-check-the-depth-of-two-lights');await newQuest('workshop-choose-which-sensors-track-a-head-body-and-hand');await newQuest('workshop-measure-a-view-update-from-motion-to-light-and-reduce-its-cost');await newQuest('workshop-prepare-both-branches-before-the-museum-film-reaches-a-fork');await newQuest('workshop-agree-on-a-shared-model-when-two-visitors-act-at-once');await newQuest('workshop-select-and-move-a-bridge-support-in-a-virtual-exhibit');await newQuest('workshop-write-display-requirements-for-a-healers-synthetic-training-room');await newQuest('workshop-check-whether-each-visitor-can-complete-the-same-exhibit-task');await newQuest('workshop-keep-an-immersive-exhibit-easy-to-stop-and-clear-of-obstacles');await newQuest('workshop-move-a-game-piece-to-the-flag-with-buttons-or-arrow-keys');await newQuest('workshop-turn-a-map-card-with-a-touch-gesture-without-blocking-page-scroll');await newQuest('workshop-confirm-a-voice-event-when-two-lantern-names-sound-alike');await newQuest('workshop-route-sensor-messages-and-network-results-to-the-right-lantern-actions');await newQuest('workshop-open-a-confirmation-window-and-return-to-the-tool-that-opened-it');await newQuest('workshop-make-a-list-of-commands-easy-to-select-with-different-pointing-devices');await newQuest('workshop-make-an-error-and-its-recovery-visible-without-relying-on-color');await newQuest('workshop-compare-the-same-swipe-on-two-handheld-platforms');await newQuest('workshop-turn-a-hand-pose-into-one-command-and-check-false-triggers');await newQuest('workshop-choose-which-kind-of-touch-feedback-fits-a-workshop-demo');await newQuest('workshop-combine-a-point-and-a-spoken-request-only-when-they-belong-together');await newQuest('workshop-choose-how-to-interpret-and-confirm-a-brain-interface-signal');await newQuest('workshop-keep-gaze-control-and-augmented-reality-labels-clear-when-tracking-changes');await newQuest('workshop-clarify-what-a-visitor-means-and-check-the-whole-dialogue-result');await newQuest('workshop-label-the-patches-of-a-cloth-and-measure-their-shapes');await newQuest('workshop-clean-a-speck-or-fill-a-hole-by-changing-the-order-of-binary-filters');await newQuest('workshop-read-color-histograms-and-stretch-contrast-without-using-outliers');await newQuest('workshop-rotate-the-hue-of-four-pigments-and-keep-the-gray-sample');await newQuest('workshop-flip-a-filter-kernel-and-compare-blur-with-sharpening');await newQuest('workshop-separate-broad-stripes-and-a-fine-checker-pattern-by-frequency');await newQuest('workshop-restore-a-painted-panel-without-magnifying-its-noise');await newQuest('workshop-restore-missing-mosaic-cells-by-solving-a-discrete-poisson-problem');await newQuest('workshop-compress-repeated-image-values-and-count-the-cost-of-the-codebook');await newQuest('workshop-compare-cosine-wavelet-and-fourier-coefficients-for-small-patterns');await newQuest('workshop-prevent-false-stripes-and-test-whether-a-small-authorship-mark-survives');await newQuest('workshop-follow-the-image-operations-of-a-trained-digit-recognition-model');await newQuest('workshop-read-light-with-a-voltage-divider-and-control-the-lantern-brightness');await newQuest('workshop-read-a-turning-dial-and-map-its-voltage-to-a-lamp-setting');await newQuest('workshop-connect-a-virtual-switch-to-a-controller-and-light-an-led');await newQuest('workshop-send-a-sensor-reading-to-a-servo-and-check-when-it-reaches-the-target');await newQuest('workshop-model-a-token-tray-with-a-pocket-and-reopen-it-in-a-cad-package');await newQuest('workshop-rotate-and-place-an-instance-without-copying-its-cad-shape');await newQuest('workshop-plan-a-token-tray-prototype-and-reconcile-its-cost-and-time');await newQuest('workshop-choose-which-shapes-to-build-by-layering-cutting-or-forming');await newQuest('workshop-check-two-simulated-toolpaths-against-a-tabletop-maze');await newQuest('workshop-connect-workshop-objects-by-the-link-that-fits-their-location');await newQuest('workshop-build-a-network-plan-for-a-token-dispenser-and-handle-a-lost-confirmation');await newQuest('workshop-make-one-workshop-exhibit-operable-from-seated-or-standing-positions');await newQuest('workshop-make-the-exhibits-light-and-sound-cues-available-in-other-forms');await newQuest('workshop-share-a-room-plan-without-exposing-private-scans-or-location-tags');await newQuest('workshop-let-visitors-pause-an-immersive-exhibit-and-check-their-surroundings');await newQuest('workshop-decide-whether-face-recognition-is-justified-at-a-museum-door');await newQuest('workshop-show-which-values-were-estimated-and-why-a-fan-can-appear-to-spin-backward');await newQuest('workshop-offer-a-quiet-mode-without-demanding-private-health-records');await newQuest('workshop-check-the-source-of-a-suspicious-image-before-accepting-its-claim');await newQuest('workshop-compare-missed-face-matches-across-test-conditions-without-assuming-a-cause');await newQuest('workshop-separate-permissions-for-training-images-from-publication-of-generated-images');await newQuest('workshop-match-three-graphics-contributions-to-the-original-work-that-records-them');await newQuest('workshop-learn-what-travelers-need-before-replacing-their-route-notices');await newQuest('workshop-observe-an-early-prototype-and-repeat-the-design-after-a-change');await newQuest('workshop-choose-interviews-observation-or-surveys-for-three-different-questions');await newQuest('workshop-write-a-neutral-survey-and-interpret-who-did-not-answer');await newQuest('workshop-observe-a-usable-route-finding-task-and-check-your-explanation-of-the-problem');await newQuest('workshop-separate-who-uses-a-notice-from-who-is-affected');await newQuest('workshop-turn-two-needs-into-user-stories-and-check-them');await newQuest('workshop-trace-a-travelers-journey-through-a-route-closure');await newQuest('workshop-include-distant-and-present-members-in-a-gate-decision');await newQuest('workshop-compare-reach-and-target-size-at-a-trail-control');await newQuest('workshop-design-for-resumption-and-review-a-default-choice');await newQuest('workshop-redesign-a-map-for-two-different-travel-conditions');await newQuest('workshop-set-a-festival-time-and-format-it-for-each-reader');await newQuest('workshop-check-what-a-route-symbol-means-to-each-traveler');await newQuest('workshop-review-a-small-sample-and-design-route-information-for-more-people');await newQuest('workshop-combine-live-and-recorded-notices-with-a-paper-copy');await newQuest('workshop-find-a-relay-gap-and-coordinate-edits-from-two-villages');await newQuest('workshop-coordinate-a-shared-gathering-with-text-and-avatar-gestures');await newQuest('workshop-test-a-conflicting-edit-in-a-shared-route-ledger');await newQuest('workshop-include-repair-and-disposal-when-choosing-a-guide-lantern');await newQuest('workshop-check-who-can-use-the-guilds-new-trail-map');await newQuest('workshop-keep-a-library-token-useful-without-publishing-reader-records');await newQuest('workshop-audit-a-route-ranking-model-with-two-groups-of-travelers');await newQuest('workshop-assign-owners-and-protect-a-delivery-record-through-retirement');await newQuest('workshop-look-past-faster-replies-when-designing-night-alerts');await newQuest('workshop-map-direct-and-indirect-stakeholders-around-a-garden-route');await newQuest('workshop-compare-a-rest-reminder-with-a-choice-that-is-hard-to-refuse');await newQuest('workshop-agree-on-a-reasonable-accommodation-at-the-festival-desk');await newQuest('workshop-design-one-route-notice-that-works-in-several-conditions');await newQuest('workshop-match-wayfinding-barriers-to-assistive-tools-and-clear-controls');await newQuest('workshop-provide-visual-audio-and-touch-ways-to-check-a-gate-warning');await newQuest('workshop-inspect-a-keyboard-operated-gate-control-against-web-standards');await newQuest('workshop-question-assumptions-about-who-needs-an-accessible-gate');await newQuest('workshop-compare-rights-settings-and-participation-across-villages');await newQuest('workshop-plan-user-research-and-co-design-a-gate-grip');await newQuest('workshop-trace-historical-exclusion-to-choices-in-data-and-media-design');await newQuest('workshop-calculate-the-cost-and-benefits-of-more-accessible-directions');await newQuest('workshop-check-the-rules-before-recruiting-travelers-for-a-study');await newQuest('workshop-inspect-a-notice-prototype-with-three-usability-heuristics');await newQuest('workshop-measure-energy-and-materials-across-two-repair-lifetimes');await newQuest('workshop-check-whom-a-signup-design-excludes-and-what-people-consented-to');await newQuest('workshop-test-who-can-view-shared-kiosk-information-after-a-visit');await newQuest('workshop-compare-broad-side-effects-before-choosing-a-route-notice-system');await newQuest('workshop-verify-paired-route-times-with-a-real-statistics-package');await newQuest('workshop-explore-an-outlying-route-time-with-a-dot-plot-and-effect-sizes');await newQuest('workshop-choose-tests-for-paired-independent-and-small-count-research');await newQuest('workshop-keep-research-records-and-share-only-an-appropriate-summary');await newQuest('workshop-try-two-paper-notices-before-building-a-routing-tool');await newQuest('workshop-choose-what-to-build-and-discard-after-a-notice-prototype');await newQuest('workshop-repeat-a-route-sign-design-after-observing-its-use');await newQuest('workshop-make-a-notice-usable-with-one-action-and-clear-feedback');await newQuest('workshop-compare-a-route-guide-on-a-small-device-and-a-shared-terminal');await newQuest('workshop-balance-cost-privacy-and-usability-when-publishing-a-gate-notice');await newQuest('workshop-choose-an-architecture-for-two-views-of-a-lantern-register');await newQuest('workshop-adapt-the-same-map-notice-to-wide-and-narrow-layouts');await newQuest('workshop-keep-a-pending-notice-distinct-from-a-synced-route-update');await newQuest('workshop-let-travelers-co-design-a-notice-and-share-decisions');await newQuest('workshop-widen-and-narrow-the-design-questions-in-a-double-diamond');await newQuest('workshop-compare-voice-and-touch-privacy-at-a-busy-route-counter');await newQuest('workshop-design-a-controller-and-redundant-feedback-for-a-guide-device');await newQuest('workshop-recover-from-a-wrong-route-notice-with-an-explicit-undo');await newQuest('workshop-check-text-contrast-and-group-related-parts-of-a-route-notice');await newQuest('workshop-compare-privacy-when-using-simulated-vr-ar-and-mixed-reality');await newQuest('workshop-render-a-mono-signal-on-two-channels-and-compare-spatial-cues');await newQuest('workshop-choose-a-three-dimensional-printing-or-other-fabrication-plan-for-a-part');await newQuest('workshop-keep-two-tile-pattern-drafts-and-undo-a-change-while-exploring');await newQuest('workshop-clarify-a-spoken-route-request-and-allow-a-text-fallback');await newQuest('workshop-integrate-traveler-feedback-and-testing-into-a-route-project');await newQuest('workshop-design-a-reservation-system-with-visible-ownership-and-community-impact');await newQuest('workshop-co-design-an-accessible-detour-with-people-using-different-tools');await newQuest('workshop-track-who-bears-the-material-social-and-privacy-costs-of-route-information');await newQuest('workshop-pick-what-data-an-immersive-bridge-exhibit-really-needs');await newQuest('workshop-compare-two-recent-documented-cases-of-exclusion-in-design');await newQuest('workshop-send-an-urgent-update-and-keep-a-written-team-decision');await newQuest('workshop-resolve-a-route-design-conflict-without-attacking-colleagues');await newQuest('workshop-switch-driver-and-reviewer-roles-during-pair-or-swarm-work');await newQuest('workshop-review-a-reservation-change-with-an-inventory-boundary-test');await newQuest('workshop-merge-two-gate-reports-and-verify-the-common-base');await newQuest('workshop-assign-roles-and-follow-a-team-plan-through-a-release-review');await newQuest('workshop-run-a-planning-meeting-and-revise-a-dependent-work-schedule');await newQuest('workshop-remove-barriers-so-more-guild-members-can-review-a-change');await newQuest('workshop-choose-how-to-communicate-with-a-sponsor-a-customer-and-users');await newQuest('workshop-prepare-a-recovery-plan-for-on-site-remote-hybrid-and-virtual-teams');await newQuest('workshop-reproduce-a-build-from-a-versioned-recipe-and-declared-inputs');await newQuest('workshop-choose-a-branching-strategy-and-compare-centralized-and-distributed-work');await newQuest('workshop-compare-git-merge-and-rebase-with-the-same-final-tree');await newQuest('workshop-identify-a-tested-release-by-tag-and-keep-a-rollback-version');await newQuest('workshop-compare-a-static-syntax-check-with-a-failed-runtime-test');await newQuest('workshop-match-a-build-and-continuous-integration-report-to-its-revision');await newQuest('workshop-check-a-version-range-and-a-lockfile-before-updating-a-component');await newQuest('workshop-link-a-requirement-a-design-diagram-and-a-test-result');await newQuest('workshop-inspect-a-running-reservation-and-retest-after-an-ide-refactor');await newQuest('workshop-turn-a-ferry-pass-user-story-into-a-verifiable-functional-requirement');await newQuest('workshop-compare-when-to-use-a-user-story-or-a-detailed-use-case');await newQuest('workshop-check-whether-reservation-requirements-are-consistent-and-testable');await newQuest('workshop-collect-ferry-requirements-from-travelers-staff-and-maintainers');await newQuest('workshop-distinguish-a-ferry-reservation-feature-from-its-quality-targets');await newQuest('workshop-schedule-early-tests-for-the-riskiest-route-requirements');await newQuest('workshop-assemble-a-reservation-specification-from-checkable-state-transitions');await newQuest('workshop-assemble-and-use-a-ferry-reservation-mockup-to-confirm-a-requirement');await newQuest('workshop-trace-a-new-boat-reservation-cap-through-tests-and-saved-records');await newQuest('workshop-compare-three-point-effort-estimates-with-a-recorded-work-log');await newQuest('workshop-separate-a-public-reservation-operation-from-its-storage-details');await newQuest('workshop-trace-dependencies-and-keep-related-reservation-work-together');await newQuest('workshop-decompose-a-ferry-request-from-the-top-into-tested-layers');await newQuest('workshop-compare-contiguous-row-and-column-layouts-for-real-typed-arrays');await newQuest('workshop-model-two-lantern-stores-with-independent-state-and-checked-operations');await newQuest('workshop-send-gate-closure-events-to-independent-subscribers');await newQuest('workshop-recognize-six-architecture-styles-from-the-way-components-communicate');await newQuest('workshop-distinguish-correct-behavior-from-design-smells-in-a-growing-system');await newQuest('workshop-compare-an-api-for-consistency-composition-and-extending-it');await newQuest('workshop-compose-two-reservation-operations-with-a-clear-failure-outcome');await newQuest('workshop-write-an-operation-contract-and-check-data-and-time-invariants');await newQuest('workshop-extend-a-reservation-api-without-changing-older-callers');await newQuest('workshop-choose-clear-errors-and-recover-internally-when-the-contract-allows-it');await newQuest('workshop-choose-class-entity-and-sequence-diagrams-for-a-ferry-reservation');await newQuest('workshop-choose-data-structures-and-a-storage-index-for-a-trip-api');await newQuest('workshop-trace-which-ferry-requirements-are-covered-by-a-design-and-tests');await newQuest('workshop-measure-the-speed-and-outage-tradeoffs-of-two-ferry-notice-designs');await newQuest('workshop-restore-service-with-least-access-and-a-recovery-flow-people-can-use');await newQuest('workshop-add-a-failing-empty-manifest-test-before-fixing-a-total');await newQuest('workshop-validate-a-pickup-count-before-making-a-persistent-change');await newQuest('workshop-separate-user-text-from-its-interpreter-and-protect-managed-records');await newQuest('workshop-catch-a-reservation-error-and-release-the-desk-in-every-case');await newQuest('workshop-keep-a-structured-log-that-helps-diagnosis-without-exposing-user-data');await newQuest('workshop-substitute-workshop-components-and-compare-three-integration-orders');await newQuest('workshop-order-dependent-build-work-around-a-useful-milestone-and-risk-check');await newQuest('workshop-use-bounded-storage-and-checked-arithmetic-in-a-collection');await newQuest('workshop-coordinate-two-legitimate-reservation-requests-with-an-atomic-update');await newQuest('workshop-start-a-collection-service-in-a-known-state-with-only-required-privileges');await newQuest('workshop-inspect-generated-documentation-and-apply-a-small-project-style-guide');await newQuest('workshop-trace-and-implement-a-change-with-existing-exports-and-saved-records');await newQuest('workshop-promote-a-tested-build-with-a-versioned-handoff-and-a-recovery-plan');await newQuest('workshop-use-operational-feedback-to-keep-a-route-information-service-resilient');await newQuest('workshop-verify-a-gate-notice-against-its-specification-and-validate-the-need');await newQuest('workshop-keep-regression-checks-readable-while-the-gate-rules-change');await newQuest('workshop-compare-usability-and-reliability-evidence-for-a-ferry-notice');await newQuest('workshop-select-different-tests-for-contracts-speed-and-authorized-access');await newQuest('workshop-choose-unit-integration-system-acceptance-and-regression-testing');await newQuest('workshop-generate-tests-from-a-ferry-reservation-state-model-and-boundaries');await newQuest('workshop-build-a-test-matrix-with-valid-boundary-and-restored-reservation-data');await newQuest('workshop-run-a-test-matrix-and-distinguish-branch-and-browser-coverage');await newQuest('workshop-automatically-repeat-a-test-first-cycle-when-a-manifest-changes');await newQuest('workshop-test-two-implementations-of-a-public-interface-with-injected-collaborators');await newQuest('workshop-compare-opaque-box-and-transparent-box-tests-for-a-ticket-check');await newQuest('workshop-choose-validation-tools-for-branch-evidence-static-checks-and-safe-input-generation');await newQuest('workshop-review-a-route-change-together-using-an-observable-regression');await newQuest('workshop-automate-checks-for-a-small-project-and-report-which-stage-failed');await newQuest('workshop-separate-quick-local-precommit-checks-from-shared-postcommit-tests');await newQuest('workshop-choose-which-tests-to-run-immediately-without-losing-coverage-evidence');await newQuest('workshop-record-a-repeatable-reservation-defect-and-verify-its-fix');await newQuest('workshop-choose-benchmark-and-event-order-tests-for-different-engineering-domains');await newQuest('workshop-check-the-limits-of-tests-for-high-consequence-controls-and-floating-point-results');await newQuest('workshop-compare-static-analysis-coverage-and-dynamic-fault-isolation-tools');await newQuest('workshop-automate-bounded-input-tests-and-log-failures-for-replay');await newQuest('workshop-estimate-remaining-defects-from-density-and-seeded-toy-errors');await newQuest('workshop-repeat-a-bounded-random-test-with-the-same-seed-and-input-range');await newQuest('workshop-measure-throughput-and-individual-latency-under-two-queue-orders');await newQuest('workshop-calculate-fixed-work-and-scaled-work-speedups-and-efficiencies');await newQuest('workshop-measure-and-plot-a-scan-and-an-index-on-the-same-lookup-work');await newQuest('workshop-identify-compute-bandwidth-and-latency-bottlenecks-from-timing-components');await newQuest('workshop-estimate-uncertainty-with-a-paired-confidence-interval-for-a-benchmark');await newQuest('workshop-measure-elapsed-time-with-a-monotonic-clock-and-repeat-small-operations');await newQuest('workshop-plan-tests-for-out-of-order-duplicate-and-missing-route-updates');await newQuest('workshop-verify-a-ferry-guide-against-its-interface-and-validate-it-by-following-it');await newQuest('workshop-find-an-undocumented-ordering-assumption-before-changing-a-list');await newQuest('workshop-judge-compatibility-by-the-contract-and-the-way-each-client-uses-it');await newQuest('workshop-refactor-a-shared-reservation-rule-while-preserving-fees-and-results');await newQuest('workshop-rename-a-bound-symbol-with-editor-support-and-check-static-diagnostics');await newQuest('workshop-decide-when-repeated-change-costs-justify-a-small-refactor');await newQuest('workshop-choose-semantic-versions-and-integrate-small-changes-on-the-trunk');await newQuest('workshop-migrate-an-api-default-in-small-steps-while-old-and-new-entry-points-coexist');await newQuest('workshop-find-possible-unknown-consumers-before-retiring-a-legacy-interface');await newQuest('workshop-calculate-observed-failure-frequency-and-availability-from-a-service-log');await newQuest('workshop-set-reliability-requirements-for-a-souvenir-display-and-route-information');await newQuest('workshop-reduce-defects-through-requirements-review-tests-and-operational-feedback');await newQuest('workshop-distinguish-a-service-failure-budget-from-preventing-critical-errors');await newQuest('workshop-estimate-reliability-with-observed-rates-and-two-probability-models');await newQuest('workshop-design-fault-tolerance-for-two-different-route-services');await newQuest('workshop-combine-reviews-executable-tests-and-model-checking-to-assess-reliability');await newQuest('workshop-find-a-shared-point-of-failure-before-counting-two-paths-as-independent');await newQuest('workshop-monitor-failure-windows-and-alert-only-when-the-sample-and-duration-match');await newQuest('workshop-check-preconditions-and-postconditions-for-booking-and-cancellation');await newQuest('workshop-compare-natural-language-with-a-precise-reservation-model');await newQuest('workshop-reason-about-shared-state-and-progress-in-a-lock-free-design');await newQuest('workshop-check-a-circular-wait-and-a-noncircular-message-protocol-in-tlc');await newQuest('workshop-compare-a-finite-model-check-with-examples-and-safe-generated-tests');await newQuest('workshop-check-reservation-states-with-tlc-and-find-valid-assignments-with-z-three');await newQuest('workshop-protect-a-ferry-manifest-by-tracing-assets-and-trust-boundaries');await newQuest('workshop-keep-the-ferry-desk-available-during-an-overload');await newQuest('workshop-protect-the-archive-with-independent-guards-and-safe-defaults');await newQuest('workshop-choose-a-private-ferry-counter-that-meets-the-wait-time-limit');await newQuest('workshop-combine-an-ai-alert-with-a-second-signal-and-compare-errors');await newQuest('workshop-compare-four-access-models-when-a-ferry-ledger-changes-hands');await newQuest('workshop-review-evidence-before-trusting-an-external-archive');await newQuest('workshop-separate-web-cloud-and-mobile-duties-for-a-harbor-service');await newQuest('workshop-keep-a-model-floodgate-in-a-safe-state-when-sensors-disagree');await newQuest('workshop-restore-a-lost-pass-with-an-accessible-private-help-desk');await newQuest('workshop-audit-a-fog-model-for-provenance-independent-testing-and-unintended-harm');await newQuest('workshop-review-ai-data-rights-and-protect-confirmation-from-false-messages');await newQuest('workshop-separate-hardware-boundaries-from-claims-about-speed-and-safety');await newQuest('workshop-collect-only-the-contact-data-needed-for-a-ferry-cancellation');await newQuest('workshop-count-the-people-affected-by-a-harbor-outage-without-double-counting');await newQuest('workshop-turn-incident-reporting-rules-into-controls-and-check-missing-evidence');await newQuest('workshop-report-a-harbor-archive-weakness-within-the-agreed-scope');await newQuest('workshop-design-a-harbor-timetable-service-with-security-built-in');await newQuest('workshop-read-a-useful-path-counter-without-collecting-travel-histories');await newQuest('workshop-verify-an-urgent-ferry-message-through-a-known-independent-channel');await newQuest('workshop-keep-a-public-lantern-working-locally-with-limited-sensor-data');await newQuest('workshop-classify-three-code-review-findings-by-their-defensive-fix');await newQuest('workshop-retrieve-dock-names-as-parameters-and-keep-the-query-structure-fixed');await newQuest('workshop-display-a-harbor-notice-as-text-and-limit-where-links-can-lead');await newQuest('workshop-validate-a-reservation-number-before-saving-and-normalize-only-the-right-field');await newQuest('workshop-preserve-a-shelf-check-while-choosing-safe-rust-operations');await newQuest('workshop-check-the-size-of-a-bounded-receipt-before-reserving-space');await newQuest('workshop-confirm-the-last-ferry-seat-with-one-atomic-decision');await newQuest('workshop-compare-what-the-public-can-observe-when-private-status-changes');await newQuest('workshop-review-authorized-assessment-records-and-retest-the-fixed-guard');await newQuest('workshop-review-malware-alert-thresholds-using-synthetic-labeled-records');await newQuest('workshop-restore-a-harbor-service-from-separately-protected-clean-copies');await newQuest('workshop-update-a-verified-ferry-component-and-check-all-installed-versions');await newQuest('workshop-classify-reported-malware-behavior-and-rebuild-an-affected-notice-desk');await newQuest('workshop-test-bounded-reservation-inputs-and-state-what-the-tests-guarantee');await newQuest('workshop-compare-a-clang-static-finding-and-three-dynamic-observations');await newQuest('workshop-verify-that-optimized-code-keeps-the-checked-shelf-contract');await newQuest('workshop-choose-a-published-cryptographic-design-and-manage-the-secret-key');await newQuest('workshop-use-modular-arithmetic-and-compare-independent-events-and-matrix-mixing');await newQuest('workshop-compare-small-primes-and-curve-points-used-in-public-key-systems');await newQuest('workshop-choose-which-party-holds-the-key-for-a-private-ferry-message');await newQuest('workshop-verify-a-sealed-message-with-authenticated-encryption-and-distinguish-mac-from-hash');await newQuest('workshop-encipher-and-read-a-village-puzzle-with-shifts-and-transpositions');await newQuest('workshop-match-cryptographic-protection-to-letters-payments-pairing-and-ballots');await newQuest('workshop-replace-a-lost-key-and-keep-the-scope-of-old-record-verification');await newQuest('workshop-compare-symmetric-round-structure-and-choose-a-current-standard');await newQuest('workshop-confirm-key-agreement-and-authenticate-the-other-station');await newQuest('workshop-distinguish-an-integrity-fingerprint-from-a-verified-edwards-curve-signature');await newQuest('workshop-choose-a-fresh-challenge-and-keep-a-proof-from-revealing-the-secret');await newQuest('workshop-choose-private-computation-tools-and-reconstruct-a-toy-secret-from-two-shares');await newQuest('workshop-evaluate-cryptographic-failure-records-and-hold-unverified-results');await newQuest('workshop-compare-quantum-key-distribution-and-a-post-quantum-key-encapsulation');await newQuest('workshop-accept-ledger-transfers-by-checking-signatures-unspent-records-and-history');await newQuest('workshop-compare-encryption-time-and-serialized-size-on-the-same-workbench');await newQuest('workshop-keep-a-critical-ferry-notice-service-dependable-during-different-failures');await newQuest('workshop-trace-a-ferry-contact-record-through-access-correction-and-retention');await newQuest('workshop-build-a-threat-model-from-assets-trust-boundaries-and-verified-observations');await newQuest('workshop-compare-ferry-safeguards-by-time-cost-and-remaining-risk');await newQuest('workshop-trace-security-controls-to-requirements-and-check-rejected-and-allowed-actions');await newQuest('workshop-map-observed-security-failures-to-defensive-controls-across-harbor-boundaries');await newQuest('workshop-verify-what-a-build-attestation-says-before-trusting-a-startup-chain');await newQuest('workshop-choose-safe-guard-conditions-and-test-timing-in-a-model-drawbridge');await newQuest('workshop-predict-how-a-warning-policy-changes-the-data-seen-next-day');await newQuest('workshop-examine-a-protected-copy-and-corroborate-a-harbor-incident');await newQuest('workshop-design-an-independent-audit-log-with-protected-sequence-and-time');await newQuest('workshop-reconstruct-a-harbor-timeline-from-records-in-several-time-zones');await newQuest('workshop-recover-a-permitted-note-from-a-verified-training-disk-image');await newQuest('workshop-record-the-length-and-order-of-owned-loopback-ferry-messages');await newQuest('workshop-plan-a-limited-mobile-evidence-export-without-changing-the-original');await newQuest('workshop-detect-gaps-in-a-harbor-chronicle-by-comparing-independent-records');await newQuest('workshop-respond-to-a-harbor-incident-while-preserving-evidence-and-restoring-service');await newQuest('workshop-check-evidence-authority-scope-and-jurisdiction-before-using-records');await newQuest('workshop-document-evidence-custody-from-collection-through-disposal-and-testimony');await newQuest('workshop-prioritize-critical-harbor-assets-by-dependencies-and-restoration-goals');await newQuest('workshop-distinguish-governance-management-and-controls-at-the-harbor-council');await newQuest('workshop-apply-a-timetable-update-control-and-confirm-its-audit-evidence');await newQuest('workshop-assign-a-harbor-requirement-to-the-right-level-of-security-policy');await newQuest('workshop-reduce-data-exposure-in-program-logs-and-database-exports');await newQuest('workshop-restore-a-harbor-backup-and-check-its-recovery-and-retention-limits');await newQuest('workshop-choose-an-incident-notification-policy-with-separate-authority-and-user-notices');await newQuest('workshop-compare-the-benefits-and-responsibility-of-outsourcing-a-harbor-archive');await newQuest('workshop-assign-document-style-interaction-and-server-processing-to-the-right-web-layer');await newQuest('workshop-select-a-web-framework-and-hosting-boundary-for-two-notice-services');await newQuest('workshop-reuse-a-web-component-with-two-timetable-api-responses');await newQuest('workshop-choose-between-a-shared-software-service-and-an-installed-counter-tool');await newQuest('workshop-choose-a-semantic-document-structure-and-a-native-control-for-a-notice');await newQuest('workshop-review-a-web-notice-for-text-contrast-keyboard-focus-and-control-names');await newQuest('workshop-keep-public-schedules-separate-from-private-web-booking-records');await newQuest('workshop-turn-online-and-offline-traveler-needs-into-testable-web-requirements');await newQuest('workshop-estimate-hosting-capacity-bottlenecks-and-cost-for-a-ferry-rush');await newQuest('workshop-trace-data-residency-access-and-deletion-through-web-service-copies');await newQuest('workshop-compose-independent-timetable-and-booking-services-and-check-failure-isolation');await newQuest('workshop-choose-between-resource-requests-events-and-on-demand-processing-for-harbor-work');await newQuest('workshop-compare-a-relational-join-and-a-keyed-notice-document-for-a-web-service');await newQuest('workshop-match-a-mobile-language-toolchain-and-device-test-to-a-harbor-app');await newQuest('workshop-keep-a-small-mobile-notice-usable-with-minimal-device-permissions');await newQuest('workshop-request-a-bounded-page-of-ferry-times-and-handle-an-interrupted-mobile-connection');await newQuest('workshop-evaluate-native-and-shared-mobile-development-for-ordinary-and-device-specific-work');await newQuest('workshop-separate-screen-state-and-persistent-repository-data-in-a-mobile-notice');await newQuest('workshop-adapt-a-mobile-schedule-to-window-width-text-size-and-changing-device-use');await newQuest('workshop-balance-a-mobile-sensor-upload-budget-against-a-notification-deadline');await newQuest('workshop-choose-a-stop-using-location-permission-accuracy-and-a-ferry-data-api');await newQuest('workshop-collect-permitted-motion-samples-and-log-each-mobile-batch-once');await newQuest('workshop-keep-call-confirmation-and-message-delivery-states-separate-on-a-mobile-device');await newQuest('workshop-keep-a-mobile-ar-route-marker-aligned-and-offer-a-non-camera-guide');await newQuest('workshop-test-a-mobile-slip-after-rotation-permission-changes-and-process-restart');await newQuest('workshop-ignore-a-stale-mobile-callback-and-test-current-failure-and-view-close');await newQuest('workshop-choose-a-robot-platform-by-its-tools-and-where-it-must-move');await newQuest('workshop-connect-sensor-controller-and-indicator-for-a-small-cart-application');await newQuest('workshop-choose-robotics-languages-and-libraries-for-control-simulation-and-observation');await newQuest('workshop-connect-robot-nodes-with-topics-services-and-a-cancellable-movement-action');await newQuest('workshop-choose-a-robot-plan-within-tick-budget-clearance-and-battery-limits');await newQuest('workshop-connect-the-same-cart-planner-to-a-simulator-and-an-instrumented-model');await newQuest('workshop-compute-the-end-of-a-two-link-arm-and-find-two-ways-to-reach-it');await newQuest('workshop-compare-how-the-same-force-accelerates-two-different-model-cart-loads');await newQuest('workshop-plan-a-route-for-a-model-arduino-cart-and-stop-when-the-way-is-blocked');await newQuest('workshop-pick-up-a-light-model-block-and-respond-to-slip-without-squeezing-harder');await newQuest('workshop-make-a-model-cart-stop-and-communicate-its-state-when-people-share-the-path');await newQuest('workshop-distinguish-embedded-tasks-by-purpose-resource-budget-and-deadline');await newQuest('workshop-fit-two-sampling-buffers-and-stack-headroom-into-a-small-controller');await newQuest('workshop-choose-when-offloading-many-independent-operations-to-a-gpu-is-worth-the-copy');await newQuest('workshop-choose-between-an-fpga-pipeline-and-software-and-specify-the-bridge');await newQuest('workshop-assemble-a-small-microcontroller-lantern-program-from-state-clock-and-output');await newQuest('workshop-record-an-interrupt-quickly-and-defer-slower-work-until-the-main-loop');await newQuest('workshop-connect-light-sensor-readings-to-a-model-led-with-a-stable-threshold-band');await newQuest('workshop-reduce-lantern-power-with-sleep-and-coordinate-loosely-timed-readings');await newQuest('workshop-debug-a-light-controller-by-fixing-the-adapter-units-and-missing-value');await newQuest('workshop-design-a-real-time-lantern-response-from-an-end-to-end-latency-budget');await newQuest('workshop-schedule-two-periodic-jobs-and-interpret-deadline-misses-and-jitter');await newQuest('workshop-reserve-real-time-resources-and-limit-blocking-from-a-shared-record');await newQuest('workshop-distinguish-variable-lifetime-and-protect-shared-measurement-memory');await newQuest('workshop-choose-a-memory-allocation-method-with-a-known-capacity-and-pause-budget');await newQuest('workshop-analyze-failure-cases-and-prioritize-protective-actions-for-a-model-lantern');await newQuest('workshop-check-a-formal-lantern-deadline-and-interpret-a-counterexample');await newQuest('workshop-design-a-portable-alarm-from-traveler-needs-clock-state-and-recovery-tests');await newQuest('workshop-compare-early-television-games-portable-devices-and-shared-virtual-spaces');await newQuest('workshop-compare-game-platforms-by-memory-heat-display-and-network-budgets');await newQuest('workshop-adapt-the-same-game-actions-to-keys-touch-controllers-and-tracking');await newQuest('workshop-distribute-a-guild-tournament-stream-with-segments-variants-and-edge-caches');await newQuest('workshop-match-cpu-and-gpu-work-in-a-game-frame-and-read-the-memory-path');await newQuest('workshop-order-physics-update-vertex-processing-rasterization-and-fragment-shading');await newQuest('workshop-keep-game-simulation-consistent-and-reduce-collision-candidates-with-a-grid');await newQuest('workshop-accelerate-a-repeated-small-rotation-and-check-its-numerical-drift');await newQuest('workshop-select-media-representations-and-check-a-games-uncompressed-memory-needs');await newQuest('workshop-inspect-a-game-loop-with-a-cpu-sampling-profiler-and-distinct-memory-measures');await newQuest('workshop-replace-a-smooth-game-fragment-shader-with-a-two-band-shader');await newQuest('workshop-draw-an-original-indexed-model-and-review-how-a-graphics-api-uses-it');await newQuest('workshop-select-an-engine-and-development-tools-for-a-story-or-three-dimensional-game');await newQuest('workshop-implement-and-test-an-original-three-turn-lantern-game-in-the-browser');await newQuest('workshop-connect-game-rules-emerging-play-and-the-experience-players-report');await newQuest('workshop-iterate-a-game-interface-with-different-players-and-accessible-controls');await newQuest('workshop-classify-game-genres-by-their-dominant-actions-and-player-goals');await newQuest('workshop-port-a-small-game-and-check-input-save-rendering-and-localization-on-each-platform');await newQuest('workshop-combine-a-new-platform-affordance-with-accessible-cooperative-learning-rules');await newQuest('workshop-sort-a-notebook-cell-and-reproduce-its-result-after-restarting-the-kernel');await newQuest('workshop-combine-large-query-partitions-by-count-and-sum-in-a-repeatable-interactive-analysis');await newQuest('workshop-promote-an-interactive-data-check-to-an-automated-versioned-pipeline');await newQuest('workshop-switch-between-delay-counts-and-rates-to-explore-a-harbor-dataset');await newQuest('workshop-build-a-data-backed-harbor-story-from-observations-sources-and-uncertainty');await newQuest('workshop-keep-an-interactive-drawing-tool-responsive-by-batching-updates-without-losing-strokes');await newQuest('workshop-build-a-quiet-accompaniment-aligned-to-an-original-bell-phrase');await newQuest('workshop-check-a-structured-reply-from-a-mock-guild-notice-assistant');await newQuest('workshop-compare-two-counter-programs-on-duplicate-and-missing-ticket-cases');await newQuest('workshop-design-a-screenless-ferry-guide-with-repeat-and-cancel');await newQuest('workshop-combine-hadamard-and-controlled-not-in-a-small-quantum-simulation');await newQuest('workshop-follow-a-quantum-experiment-job-and-check-the-measurement-report');await newQuest('workshop-separate-known-tones-from-a-sampled-signal-with-fourier-analysis');await newQuest('workshop-design-a-mobile-location-data-lifecycle-with-a-manual-route');await newQuest('workshop-design-a-pocket-route-view-for-larger-text-touch-and-screen-reading');await newQuest('workshop-protect-a-mobile-ferry-booking-with-server-side-authorization');await newQuest('workshop-balance-pocket-messages-with-rest-and-an-offline-notice-route');await newQuest('workshop-compare-pocket-route-recommendations-and-give-travelers-a-correction-route');await newQuest('workshop-keep-public-route-notices-readable-without-personal-tracking');await newQuest('workshop-make-a-daily-web-ferry-task-completable-with-different-inputs');await newQuest('workshop-separate-emergency-notices-from-routine-work-on-pocket-devices');await newQuest('workshop-evaluate-mobile-appointment-reminders-with-a-human-help-route');await newQuest('workshop-reduce-repeat-notice-transfers-and-check-a-sustainability-goal');await newQuest('workshop-respond-privately-to-a-harassment-report-and-improve-community-practices');await newQuest('workshop-separate-paid-offers-from-route-controls-and-make-rewards-optional');await newQuest('workshop-check-the-rights-and-provenance-of-original-game-stage-assets');await newQuest('workshop-compare-permission-and-distribution-obligations-for-game-art-and-libraries');await newQuest('workshop-find-and-retest-usability-problems-in-an-original-lantern-game');await newQuest('workshop-give-a-lantern-game-visual-auditory-and-input-alternatives');await newQuest('workshop-review-hand-and-shoulder-strain-in-a-local-lantern-tournament');await newQuest('workshop-review-fire-and-electrical-risks-before-a-local-network-game-event');await newQuest('workshop-compare-healthy-play-options-without-diagnosing-a-player-from-time-alone');await newQuest('workshop-compare-repairable-game-devices-and-check-worker-protection-before-purchase');await newQuest('workshop-review-character-agency-and-community-exclusion-in-a-new-game-story');await newQuest('workshop-offer-an-accessible-paid-game-placement-and-review-how-applicants-progress');await newQuest('workshop-build-a-climate-learning-game-where-observations-and-choices-have-explanations');await newQuest('workshop-measure-crossing-detection-fairness-and-publish-a-useful-explanation');await newQuest('workshop-compare-condition-specific-robot-tests-and-interpret-a-published-bias-audit');await newQuest('workshop-review-clearances-stopping-margins-and-a-safe-pause-for-a-public-service-cart');await newQuest('workshop-inventory-robot-camera-observations-and-delete-data-without-a-defined-purpose');await newQuest('workshop-design-a-voluntary-rehabilitation-robot-session-with-a-reachable-stop-control');await newQuest('workshop-trace-an-assisted-news-draft-to-evidence-and-assign-editorial-accountability');await newQuest('workshop-assign-professional-duties-to-prompt-authors-and-developers-of-a-notice-helper');await newQuest('workshop-show-the-public-what-a-notice-assistant-can-do-and-where-to-challenge-it');
  stage='relay-application-protocols';
  await travel('sky');
  await choose('sky','tower-name-lab','#name-lab');
  await actions('data-name-action',['lookup','address:21','lookup','address:35','lookup','missing','cache','lookup','address:48','dns:a','dns:tld','dns:authority','dns:a','dns:expiry']);
  await click('#name-finish');await click('#name-back');
  await choose('sky','tower-http-request','#http-request');
  await actions('data-http-action',['path:river','method:GET','send','check','path:hill','method:GET','send']);
  await p.reload();await click('#continue');
  if(!(await p.locator('.panel').innerText()).includes('丘の道は通れます'))throw Error('HTTP の返事が再開時に消えました');
  await actions('data-http-action',['check','path:missing','method:GET','send','check']);
  await click('#http-finish');await click('#http-back');
  stage='relay-uri';
  await choose('sky','tower-http-compare','#http-compare');
  for(const path of ['river','hill']){
   await actions('data-http-action',['path:'+path,'method:GET','send','method:HEAD','send','check']);
  }
  await actions('data-http-action',['uri:host','uri:reuse','uri:resolved','uri:target','uri:browser']);
  await click('#http-finish');await click('#http-back');
  stage='relay-distributed-patterns';
  await newQuest('tower-distributed-patterns');
  stage='relay-socket-exchange';
  await newQuest('tower-socket-exchange');
  stage='relay-datagram-rules';
  await newQuest('tower-datagram-rules');
  await newQuest('tower-network-needs');
  stage='relay-network-layers';
  const setLabel=async(kind,value)=>{
   await p.locator('#layers-'+kind).selectOption(value);
   await click('#layers-set-'+kind);
  };
  const layers=steps=>actions('data-layers-action',steps);
  const finishLayers=async()=>{await click('#layers-finish');await click('#layers-back');};
  await choose('sky','tower-layers-wrap','#layers-wrap');
  for(const [inner,outer] of [['river','sky'],['city','harbor']]){
   await setLabel('inner',inner);await setLabel('outer',outer);await layers(['check','next']);
  }
  await finishLayers();
  await choose('sky','tower-layers-relay','#layers-relay');
  for(const outer of ['archive','windmill']){
   await layers(['remove']);await setLabel('outer',outer);await layers(['send','next']);
  }
  await finishLayers();
  await choose('sky','tower-layers-route','#layers-route');
  for(const hops of [['sky','archive','river'],['windmill','sky','city']]){
   for(const outer of hops){await setLabel('outer',outer);await layers(['send']);}
   await layers(['next']);
  }
  await layers(['layer:application','layer:port','layer:ip','layer:frame','layer:physical','layer:ip']);
  await finishLayers();
  stage='relay-switching';
  await choose('sky','tower-queue-lab','#queue-lab');
  await actions('data-queue-action',['send:A','send:B','send:A','send:B','send:A','send:B','send:C','send:A','wait','wait','send:B']);
  for(const answer of ['shared','tradeoff']){
   await actions('data-queue-action',[...Array(4).fill('switch:tick'),'switch:'+answer]);
  }
  await click('#queue-finish');await click('#queue-back');
  stage='relay-internet-networks';
  await newQuest('tower-internet-networks');
  stage='relay-network-devices';
  await newQuest('tower-network-devices');
  stage='relay-direct-link';
  await newQuest('tower-direct-link');
  stage='relay-shared-channel';
  await newQuest('tower-shared-channel');
  stage='relay-wired-wireless';
  await newQuest('tower-wired-wireless');
  stage='relay-campus-lan';
  await newQuest('tower-campus-lan');
  stage='relay-mobile-handoff';
  await newQuest('tower-mobile-handoff');
  stage='relay-intermittent-delivery';
  await newQuest('tower-intermittent-delivery');
  stage='relay-network-basics';
  await newQuest('tower-network-basics');
  stage='relay-ipv4-forwarding';
  for(const [kind,answers] of [['short',['old','new']],['long',['old','old','new']]]){
   await choose('sky','tower-dnsexpiry-'+kind,'#dnsexpiry-'+kind);
   await actions('data-dnsexpiry-action',answers.map(answer=>'answer:'+answer));
   await click('#dnsexpiry-finish');await click('#dnsexpiry-back');
  }
  const prefix=steps=>actions('data-route-prefix-action',steps);
  const finishPrefix=async()=>{await click('#route-prefix-finish');await click('#route-prefix-back');};
  await choose('sky','tower-routeprefix-specific','#routeprefix-specific');
  await prefix(['toggle:default','toggle:one','toggle:two','check','route:B']);await finishPrefix();
  await choose('sky','tower-routeprefix-fallback','#routeprefix-fallback');
  await prefix(['toggle:default','check','route:R']);await finishPrefix();
  await choose('sky','tower-routeprefix-compare','#routeprefix-compare');
  await prefix(['route:B','route:A','route:C','route:R','ipv4:quarter','ipv4:half','ipv4:default','ipv4:no-route','ipv4:expired']);
  await finishPrefix();
  stage='relay-network-scale';
  await newQuest('tower-network-scale');
  stage='relay-routing-choices';
  await newQuest('tower-routing-choices');
  stage='relay-programmable';
  await newQuest('tower-programmable-relay');
  stage='relay-quantum-link';
  await newQuest('tower-quantum-link');
  stage='relay-propagation-paths';
  await newQuest('tower-propagation-paths');
  stage='relay-defensive-review';
  await newQuest('tower-defensive-review');
  stage='relay-secure-paths';
  await newQuest('tower-secure-paths');
  stage='relay-network-watch';
  await newQuest('tower-network-watch');
  stage='forge-scheduler-policies';await travel('forge');await newQuest('forge-scheduler-policies');
  stage='forge-smp-scheduling';await newQuest('forge-smp-scheduling');
  stage='forge-task-contexts';await newQuest('forge-task-contexts');
  stage='forge-memory-layout';await newQuest('forge-memory-layout');
  stage='forge-link-and-load';await newQuest('forge-link-and-load');
  stage='forge-process-communication';await newQuest('forge-process-communication');
  stage='forge-realtime-energy';await newQuest('forge-realtime-energy');
  stage='forge-realtime-recovery';await newQuest('forge-realtime-recovery');
  stage='forge-cooperative-queues';await newQuest('forge-cooperative-queues');
  stage='forge-memory-latencies';await newQuest('forge-memory-latencies');
  stage='forge-memory-workloads';await newQuest('forge-memory-workloads');
  stage='forge-memory-maintenance';await newQuest('forge-memory-maintenance');
  stage='forge-memory-recovery';await newQuest('forge-memory-recovery');
  stage='forge-memory-processing';await newQuest('forge-memory-processing');
  stage='forge-virtual-workbenches';await newQuest('forge-virtual-workbenches');
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('csquest-workshop-journey-story-v2')));
  const entries=['valley-database-pipeline','valley-query-cards','valley-schema-cards','valley-program-query','valley-transaction-rules','valley-lock-orders','valley-ledger-keys','valley-ledger-normalization','valley-er-model','valley-document-model','valley-map-reduce','valley-ledger-pages','valley-ledger-indexes','valley-query-operators','observatory-evaluate','archive-searches','archive-title-work','archive-algorithm-choice','archive-search-policy','archive-sort-work','archive-run-sorting','archive-heap-work','archive-distribution-work','archive-pattern-work','archive-common-work','archive-regex-work','archive-gate-states','archive-nested-work','archive-state-elimination','archive-mirror-rules','archive-bounded-scroll','archive-copy-tape','archive-list-scrolls','archive-models','archive-pumping','archive-halting-review','archive-reductions','archive-style-handoff','archive-calculation-instruments','archive-early-computers','archive-personal-computers','archive-network-history','archive-mobile-cloud','archive-ai-history','archive-history-perspectives','forge-bits','valley-records','valley-ledger-io','valley-recover-reading','valley-prepare-orders','river-signals','mountain-route-evidence','mountain-spanning-work','garden-mosaic','garden-output-works','garden-frame-works','garden-media-choices','garden-sampling-studio','garden-color-perception','garden-viewing-geometry','garden-vision-access','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','garden-bend-path','garden-mirror-directions','garden-delivery-ledger','garden-flower-routes','garden-infinite-patterns','garden-trellis-recurrences','garden-tile-proofs','garden-feast-counts','garden-notice-logic','garden-loan-logic','garden-path-graphs','garden-growth-orders','guide-access','garden-sets','tower-forward','station-sharing','harbor-parallel','harbor-structure-choice','harbor-manifest-tools','harbor-dependencies','harbor-board-tools','harbor-work-span','harbor-scaling-tides','workshop-steps','tailor-testing','gate-access','gate-ledger-policy','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','guide-rights-exhibit','guide-invention-policy','guide-license-choices','guide-open-repair','guide-reading-permissions','guide-source-review','guide-training-sources','guide-cross-border-rights','guide-reading-controls','guide-market-services','guide-message-market','guide-workforce-access','guide-attention-consent','guide-identity-registration','guide-access-workshop','guide-team-review','guide-shared-terminology','guide-learning-routes','guide-structural-routes','guide-computing-contributors','guide-festival-cultures','guide-trusted-reports','guide-service-continuity','guide-incident-evidence','guide-access-law','guide-workplace-safeguards','guide-release-safeguards','guide-cross-border-safeguards','windmill-signals','observatory-devices','observatory-iris-fieldwork','observatory-lamp-regression','observatory-prepare-records','observatory-learning-curves','observatory-penalty-tuning','observatory-model-search','observatory-probability-ranking','observatory-decision-tree','observatory-tree-votes','observatory-feature-basis','observatory-learned-features','observatory-cluster-map','observatory-soft-clusters','observatory-som-grid','observatory-cloud-model','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit','observatory-pattern-summary','observatory-sample-plans','observatory-lamp-test','observatory-light-limits','observatory-pulse-rates','observatory-stream-integrals','observatory-orbit-lights','observatory-taylor-lamps','observatory-beam-gradient','observatory-lens-balance','observatory-wind-simulation','observatory-mirror-arm','tower-name-lab','tower-http-request','tower-network-needs'];
  entries.push('tower-layers-wrap','tower-layers-relay','tower-layers-route','tower-queue-lab','tower-internet-networks','tower-network-devices','tower-direct-link','tower-shared-channel','tower-wired-wireless','tower-campus-lan','tower-mobile-handoff','tower-intermittent-delivery','tower-network-basics','tower-routing-choices');
  entries.push('tower-http-compare','tower-distributed-patterns','tower-socket-exchange','tower-datagram-rules','tower-dnsexpiry-short','tower-dnsexpiry-long','tower-routeprefix-specific','tower-routeprefix-fallback','tower-routeprefix-compare','tower-network-scale','tower-programmable-relay','tower-quantum-link','tower-propagation-paths','tower-defensive-review','tower-secure-paths','tower-network-watch');
  entries.push('workshop-debug-trace','workshop-debug-breakpoint','workshop-debug-repair','workshop-expressions','workshop-flower-trace','workshop-functions','workshop-two-dispensers','workshop-order-contract','workshop-gate-tests','workshop-build-counter','workshop-recursion-choice');
  entries.push('workshop-pure-lists','workshop-function-seals');
  entries.push('forge-scheduler-policies','forge-smp-scheduling','forge-task-contexts','forge-memory-layout','forge-link-and-load','forge-process-communication','forge-realtime-energy','forge-realtime-recovery','forge-cooperative-queues','forge-memory-latencies','forge-memory-workloads','forge-memory-maintenance','forge-memory-recovery','forge-memory-processing','forge-virtual-workbenches');
  entries.push('valley-record-lifecycle');
  entries.push('valley-ledger-benefits');
  entries.push('valley-cloud-ledgers');
  entries.push('valley-stream-ledger');
  entries.push('valley-remote-queries');
  entries.push('valley-agreed-ledgers');
  entries.push('valley-private-counter');
  entries.push('valley-record-protection');
  entries.push('valley-restore-audit');
  entries.push('valley-safe-summary');
  entries.push('valley-custody-agreement');
  entries.push('valley-collection-effects');
  entries.push('valley-harvest-reports');
  entries.push('valley-harvest-exploration');
  entries.push('valley-analysis-methods');
  entries.push('valley-data-acquisition');
  entries.push('valley-analysis-pilot');
  entries.push('valley-archive-storage');
  entries.push('valley-partitioned-storage');
  entries.push('valley-graph-supplies');
  entries.push('valley-spreadsheet-supplies');
  entries.push('valley-object-requests');
  entries.push('valley-timed-prices');
  entries.push('valley-materialized-counts');
  entries.push('valley-spatial-shelves');
  entries.push('valley-further-normal-forms');
  entries.push('valley-equivalent-ledgers');
  entries.push('valley-before-page');
  entries.push('valley-recovery-twice');
  entries.push('valley-transaction-stamps');
  entries.push('valley-example-ledger');
  entries.push('valley-paths-and-links');
  entries.push('valley-procedure-calls');
  entries.push('valley-scroll-meaning');
  entries.push('valley-array-and-lists');
  entries.push('valley-parcel-indexes');
  entries.push('valley-mapped-parcels');
  entries.push('valley-ledger-workloads');
  entries.push('workshop-typed-lanterns');
  entries.push('workshop-typing-time');
  entries.push('workshop-shared-pouch');
  entries.push('workshop-lamp-dispatch');
  entries.push('workshop-matching-tools');
  entries.push('workshop-types-in-use');
  entries.push('workshop-type-rules');
  entries.push('workshop-analysis-limits');
  entries.push('workshop-safe-transform');
  entries.push('workshop-type-equations');
  entries.push('workshop-proofs-as-tools');
  entries.push('workshop-counted-vectors');
  entries.push('workshop-token-rules');
  entries.push('workshop-grammar-trees');
  entries.push('workshop-grammar-routes');
  entries.push('workshop-parser-directions');
  entries.push('workshop-parser-plates');
  entries.push('workshop-grammar-repair');
  entries.push('workshop-broken-scrolls');
  entries.push('workshop-program-tools');
  entries.push('workshop-name-boxes');
  entries.push('workshop-binding-paths');
  entries.push('workshop-shared-lanterns');
  entries.push('workshop-stored-steps');
  entries.push('workshop-lantern-procedures');
  entries.push('workshop-module-boundaries');
  entries.push('workshop-passing-lanterns');
  entries.push('workshop-lantern-meanings');
  entries.push('workshop-attribute-trees');
  entries.push('workshop-nullable-lanterns');
  entries.push('workshop-machine-runes');
  entries.push('workshop-execution-plans');
  entries.push('workshop-cross-targets');
  entries.push('workshop-runtime-holders');
  entries.push('workshop-compiler-checks');
  entries.push('workshop-collection-tradeoffs');
  entries.push('workshop-memory-rooms');
  entries.push('workshop-call-frames');
  entries.push('workshop-machine-shelves');
  entries.push('workshop-named-methods');
  entries.push('workshop-starting-tools');
  entries.push('workshop-recompiling-tools');
  entries.push('workshop-exchanged-tiles');
  entries.push('workshop-guest-machines');
  entries.push('workshop-shared-reductions');
  entries.push('workshop-four-trays');
  entries.push('workshop-three-styles');
  entries.push('workshop-gathered-lanterns');
  entries.push('workshop-shared-mailbox');
  entries.push('workshop-mold-and-mirror');
  entries.push('workshop-waiting-equations');
  entries.push('workshop-inherited-tools');
  entries.push('workshop-shared-promises');
  entries.push('workshop-labeled-lamps');
  entries.push('workshop-swappable-tools');
  entries.push('workshop-spirits-and-properties');
  entries.push('workshop-two-step-clauses');
  entries.push('workshop-copper-route');
  entries.push('workshop-stamped-routes');
  entries.push('workshop-reused-records');
  entries.push('workshop-rules-as-input');
  entries.push('workshop-lantern-facts');
  entries.push('workshop-parcel-lists');
  entries.push('workshop-pipe-status');
  entries.push('workshop-courier-environment');
  entries.push('workshop-archive-streams');
  entries.push('workshop-patterned-notices');
  entries.push('workshop-checked-scripts');
  entries.push('workshop-brief-signals');
  entries.push('workshop-two-news-sources');
  entries.push('workshop-cistern-views');
  entries.push('workshop-signal-subscriptions');
  entries.push('workshop-shared-counter');
  entries.push('workshop-ordered-crafts');
  entries.push('workshop-quiet-relays');
  entries.push('workshop-two-tower-accord');
  entries.push('workshop-waiting-results');
  entries.push('workshop-confirmed-parcels');
  entries.push('workshop-guarded-tray');
  entries.push('workshop-ordered-memory');
  entries.push('workshop-joined-batches');
  entries.push('workshop-archive-api');
  entries.push('workshop-packet-load');
  entries.push('workshop-compute-places');
  entries.push('workshop-reservation-models');
  entries.push('workshop-advice-paths');
  entries.push('workshop-woven-records');
  entries.push('workshop-marked-tools');
  entries.push('workshop-tile-addresses');
  entries.push('workshop-travelling-code');
  entries.push('workshop-machine-trays');
  entries.push('workshop-branching-machine');
  entries.push('workshop-reused-call-frames');
  entries.push('workshop-energy-balance');
  entries.push('workshop-joined-definitions');
  entries.push('workshop-bounded-claims');
  entries.push('workshop-possible-aliases');
  entries.push('workshop-flow-rounds');
  entries.push('workshop-possible-branches');
  entries.push('workshop-two-inspections');
  entries.push('workshop-intervening-calls');
  entries.push('workshop-independent-iterations');
  entries.push('workshop-lock-evidence');
  entries.push('workshop-two-machine-codes');
  entries.push('workshop-agreed-call-slots');
  entries.push('workshop-less-machine-work');
  entries.push('workshop-reviewed-suggestions');
  entries.push('workshop-three-rule-actions');
  entries.push('workshop-restarted-routes');
  entries.push('workshop-two-character-tools');
  entries.push('workshop-modelled-machines');
  entries.push('workshop-writing-as-pattern-or-rule');
  entries.push('workshop-checked-stock-rules');
  entries.push('workshop-task-languages');
  entries.push('workshop-parallel-workrooms');
  entries.push('workshop-changing-language-needs');
  entries.push('workshop-consistent-defaults');
  entries.push('workshop-defined-rounds');
  entries.push('workshop-expression-rules');
  entries.push('workshop-delayed-decisions');
  entries.push('workshop-modular-workbenches');
  entries.push('workshop-system-library-links');
  entries.push('workshop-rules-and-storage');
  entries.push('workshop-four-views-of-rules');
  entries.push('workshop-preserved-receipts');
  entries.push('workshop-possible-path-conditions');
  entries.push('workshop-functions-with-free-names');
  entries.push('workshop-induction-through-trees');
  entries.push('workshop-types-along-a-step');
  entries.push('workshop-proofs-and-sized-rows');
  entries.push('workshop-same-choice-after-mapping');
  entries.push('workshop-one-worker-at-a-time');
  entries.push('workshop-allocation-with-proof');
  entries.push('workshop-witness-in-tests');
  entries.push('workshop-choose-a-verification-method');
  entries.push('workshop-four-design-questions');
  entries.push('workshop-checks-at-the-boundary');
  entries.push('workshop-language-translation-costs');
  entries.push('workshop-design-a-delivery-language');
  entries.push('workshop-one-binary-two-hosts');
  entries.push('workshop-energy-across-a-language-tool');
  entries.push('workshop-languages-and-reading-tools');
  entries.push('workshop-readable-structure-and-formats');
  entries.push('workshop-names-and-roles');
  entries.push('workshop-letters-in-shared-records');
  entries.push('workshop-parts-of-a-computer');
  entries.push('workshop-sum-and-carry-gates');
  entries.push('workshop-layers-of-a-tool');
  entries.push('workshop-requests-across-a-bridge');
  entries.push('workshop-trace-the-ledger-failure');
  entries.push('workshop-overlapping-workbench-steps');
  entries.push('workshop-more-hands-more-panels');
  entries.push('workshop-signals-and-marks');
  entries.push('workshop-a-clock-to-keep-bits');
  entries.push('workshop-gate-through-one-shift');
  entries.push('workshop-one-state-from-many-trails');
  entries.push('workshop-machines-keeping-their-place');
  entries.push('workshop-count-the-same-panels');
  entries.push('workshop-four-orders-at-the-counters');
  entries.push('workshop-give-each-job-enough');
  entries.push('workshop-make-a-clock-for-jobs');
  entries.push('workshop-choose-what-the-queue-should-protect');
  entries.push('workshop-which-copy-should-we-read');
  entries.push('workshop-measures-that-answer-the-question');
  entries.push('workshop-benchmarks-from-guild-orders');
  entries.push('workshop-follow-the-cycles');
  entries.push('workshop-the-work-that-cannot-be-shared');
  entries.push('workshop-how-much-more-work');
  entries.push('workshop-track-the-slow-path');
  entries.push('workshop-listen-for-the-busy-step');
  entries.push('workshop-test-one-ledger-setting');
  entries.push('workshop-did-we-actually-time-the-work');
  entries.push('workshop-where-the-failure-begins');
  entries.push('workshop-which-light-stays-on');
  entries.push('workshop-send-the-same-request-once-more');
  entries.push('workshop-repair-the-altered-mark');
  entries.push('workshop-keep-a-spare-ledger');
  entries.push('workshop-record-before-moving-the-shelf');
  entries.push('workshop-choose-which-check-to-pay-for');
  entries.push('workshop-three-ways-a-service-can-fail');
  entries.push('workshop-seal-the-message-and-check-its-source');
  entries.push('workshop-different-locks-for-different-doors');
  entries.push('workshop-which-guard-notices-what');
  entries.push('workshop-design-the-shared-depot');
  entries.push('workshop-three-systems-three-jobs');
  entries.push('workshop-whose-work-may-we-share');
  entries.push('workshop-share-with-the-right-terms');
  entries.push('workshop-read-the-incident-before-naming-it');
  entries.push('workshop-an-operating-system-between-tools');
  entries.push('workshop-the-same-system-in-different-places');
  entries.push('workshop-choose-a-plan-for-each-machine');
  entries.push('workshop-keep-an-old-tool-working-in-a-new-shop');
  entries.push('workshop-before-the-gate-starts-working');
  entries.push('workshop-protect-the-layer-under-the-system');
  entries.push('workshop-work-from-the-command-line');
  entries.push('workshop-fit-the-pieces-of-an-operating-system');
  entries.push('workshop-refer-to-a-shared-resource');
  entries.push('workshop-ask-the-system-through-its-interface');
  entries.push('workshop-a-clock-that-returns-the-bench');
  entries.push('workshop-guard-the-tools-and-their-maps');
  entries.push('workshop-let-the-bell-return-the-work');
  entries.push('workshop-return-the-ledger-through-the-gate');
  entries.push('workshop-measure-the-cost-of-crossing-the-gate');
  entries.push('workshop-check-who-may-change-the-ledger');
  entries.push('workshop-share-the-bench-or-send-a-note');
  entries.push('workshop-keep-both-ledger-increments');
  entries.push('workshop-give-the-next-worker-a-turn');
  entries.push('workshop-keep-two-forges-working-safely');
  entries.push('workshop-wait-for-the-apprentice-to-finish');
  entries.push('workshop-lend-the-tools-in-a-safe-order');
  entries.push('workshop-share-the-workbench-slots');
  entries.push('workshop-reserve-the-last-item-once');
  entries.push('workshop-choose-how-to-guard-shared-drawers');
  entries.push('workshop-keep-the-access-paths-safe');
  entries.push('workshop-restore-after-a-maintenance-notice');
  entries.push('workshop-read-the-credential-and-check-the-permission');
  entries.push('workshop-who-guards-each-room-of-the-machine');
  entries.push('workshop-find-where-each-page-is-kept');
  entries.push('workshop-keep-only-authorized-pages');
  entries.push('workshop-fit-the-busy-ledgers-in-fast-memory');
  entries.push('workshop-finish-the-table-with-fewer-page-loads');
  entries.push('workshop-copy-a-page-only-when-it-changes');
  entries.push('workshop-keep-the-deliveries-moving');
  entries.push('workshop-choose-the-shelf-behind-the-storage');
  entries.push('workshop-send-one-request-to-different-machines');
  entries.push('workshop-recover-a-delivery-without-duplicating-it');
  entries.push('workshop-read-the-ledger-with-the-right-mode');
  entries.push('workshop-find-the-file-behind-the-shared-path');
  entries.push('workshop-choose-how-to-place-the-ledger-pages');
  entries.push('workshop-make-room-for-the-next-ledger');
  entries.push('workshop-follow-a-name-to-the-right-ledger');
  entries.push('workshop-open-different-shelves-through-one-place');
  entries.push('workshop-save-an-older-version-in-a-separate-place');
  entries.push('workshop-use-the-right-view-of-a-file');
  entries.push('workshop-recover-the-last-committed-ledger');
  entries.push('workshop-read-the-new-ledger-from-across-the-valley');
  entries.push('workshop-keep-the-spare-ledger-encrypted');
  entries.push('workshop-restore-the-archive-from-a-checked-copy');
  entries.push('workshop-give-each-workroom-the-power-it-needs');
  entries.push('workshop-align-two-maps-before-opening-a-box');
  entries.push('workshop-make-a-workroom-inside-a-workroom');
  entries.push('workshop-run-the-same-plan-with-different-tools');
  entries.push('workshop-measure-what-the-virtual-workroom-adds');
  entries.push('workshop-keep-the-host-and-each-guest-protected');
  entries.push('workshop-choose-who-runs-the-virtual-machine');
  entries.push('workshop-keep-the-harbor-lights-available');
  entries.push('workshop-rebuild-one-missing-shelf');
  entries.push('workshop-send-the-same-order-without-doubling-it');
  entries.push('workshop-check-the-memory-before-the-next-error');
  entries.push('workshop-check-the-catalog-before-reopening');
  entries.push('workshop-restore-the-record-and-resume-safely');
  entries.push('workshop-restart-only-the-stalled-work');
  entries.push('workshop-check-the-public-repair-notice');
  entries.push('workshop-maintain-the-host-and-each-guest');
  entries.push('workshop-decide-what-maintenance-to-pay-for');
  entries.push('workshop-move-before-the-old-support-ends');
  entries.push('workshop-build-a-circuit-that-follows-the-inputs');
  entries.push('workshop-build-a-clocked-calculation-bench');
  entries.push('workshop-check-the-circuit-after-wiring');
  entries.push('workshop-prepare-two-transfers-for-one-clock');
  entries.push('workshop-wait-until-the-signal-can-arrive');
  entries.push('workshop-share-the-load-without-wasting-power');
  entries.push('workshop-follow-the-machines-through-the-ages');
  entries.push('workshop-let-different-machines-share-the-work');
  entries.push('workshop-read-the-same-tiles-as-number-or-command');
  entries.push('workshop-match-the-bits-to-the-word-width');
  entries.push('workshop-find-the-right-scale-for-the-gauge');
  entries.push('workshop-keep-small-and-large-readings');
  entries.push('workshop-move-a-value-without-changing-it');
  entries.push('workshop-keep-a-message-picture-and-chime');
  entries.push('workshop-pack-records-so-another-shop-can-read-them');
  entries.push('workshop-connect-the-hearth-controller');
  entries.push('workshop-follow-an-instruction-through-the-bench');
  entries.push('workshop-sort-the-orders-by-how-they-run');
  entries.push('workshop-keep-the-shared-count-correct');
  entries.push('workshop-find-three-reasons-the-line-must-wait');
  entries.push('workshop-find-where-each-instruction-begins');
  entries.push('workshop-read-the-fields-on-an-instruction-plate');
  entries.push('workshop-turn-a-rule-into-orders-for-the-shutter');
  entries.push('workshop-use-the-right-starting-point-for-an-address');
  entries.push('workshop-build-a-loop-for-tiles-and-letters');
  entries.push('workshop-keep-the-way-back-from-two-calls');
  entries.push('workshop-answer-the-bell-and-resume-the-work');
  entries.push('workshop-choose-where-each-workpiece-lives');
  entries.push('workshop-pass-each-parcel-once-through-the-hatch');
  entries.push('workshop-read-the-status-before-taking-the-parcel');
  entries.push('workshop-choose-which-bell-to-answer-first');
  entries.push('workshop-match-the-devices-to-what-they-sense-and-do');
  entries.push('workshop-choose-how-to-keep-the-outside-archives');
  entries.push('workshop-choose-the-right-road-for-each-device');
  entries.push('workshop-give-every-cart-a-turn-at-the-crossing');
  entries.push('workshop-let-the-carrier-move-the-crates');
  entries.push('workshop-compare-one-long-step-with-two-short-ones');
  entries.push('workshop-wire-the-signals-for-each-command');
  entries.push('workshop-read-a-control-card-at-each-step');
  entries.push('workshop-choose-how-deep-the-calculation-line-goes');
  entries.push('workshop-run-the-independent-orders-first');
  entries.push('workshop-connect-the-control-and-data-path');
  entries.push('workshop-count-the-clocks-that-each-order-needs');
  entries.push('workshop-compare-speed-with-energy-and-space');
  entries.push('workshop-keep-the-right-result-after-a-guess');
  entries.push('workshop-measure-how-the-many-tiles-move');
  entries.push('workshop-add-each-pair-without-touching-extra-slots');
  entries.push('workshop-keep-the-ledger-while-just-one-worker-holds-it');
  entries.push('workshop-show-the-flag-after-the-parcel-is-ready');
  entries.push('workshop-wait-for-everyone-before-opening-the-gate');
  entries.push('workshop-find-how-many-benches-to-open');
  entries.push('workshop-choose-a-bench-for-each-kind-of-order');
  entries.push('workshop-turn-the-clock-to-match-the-work');
  entries.push('workshop-light-only-the-cores-the-forge-can-feed');
  entries.push('workshop-compare-wide-and-narrow-number-slips');
  entries.push('workshop-follow-the-orders-to-each-bench');
  entries.push('workshop-leave-intermediate-work-near-the-bench');
  entries.push('workshop-keep-the-record-after-the-lamps-go-out');
  entries.push('workshop-trade-an-old-copy-for-the-current-one');
  entries.push('workshop-send-each-number-through-the-multiply-grid');
  entries.push('workshop-collect-the-reports-at-the-relay');
  entries.push('workshop-let-the-little-lamp-decide-by-the-water');
  entries.push('workshop-pass-a-signal-when-the-two-pulses-meet');
  entries.push('workshop-fit-small-calculating-plates-together');
  entries.push('workshop-learn-which-orders-suit-each-design');
  entries.push('workshop-send-only-the-total-from-the-store-room');
  entries.push('workshop-guard-the-assets-that-keep-it-running');
  entries.push('workshop-seal-the-records-at-the-right-workbench');
  entries.push('workshop-give-each-workroom-a-separate-map');
  entries.push('workshop-recognize-each-seal-without-confusing-their-marks');
  entries.push('workshop-check-the-source-of-each-unpredictable-mark');
  entries.push('workshop-measure-the-whole-record-before-moving-it');
  entries.push('workshop-keep-the-quiet-work-on-a-separate-bench');
  entries.push('workshop-check-the-room-before-sending-the-key');
  entries.push('workshop-open-only-the-right-parcel-at-the-guarded-bench');
  entries.push('workshop-add-the-records-without-opening-their-seals');
  entries.push('workshop-send-one-light-mark-through-two-paths');
  entries.push('workshop-read-the-pattern-behind-two-narrow-slits');
  entries.push('workshop-turn-the-glass-to-measure-a-qubit');
  entries.push('workshop-compare-the-paired-marks-from-two-towers');
  entries.push('workshop-decide-when-to-read-the-light');
  entries.push('workshop-turn-three-gates-to-guide-the-light');
  entries.push('workshop-follow-the-control-between-two-light-rails');
  entries.push('workshop-send-two-marks-to-restore-the-light');
  entries.push('workshop-read-the-rule-hidden-in-the-paired-tiles');
  entries.push('workshop-send-two-phases-to-the-right-exit');
  entries.push('workshop-find-the-rhythm-in-the-fourier-mirrors');
  entries.push('workshop-build-a-period-trial-for-the-boxes');
  entries.push('workshop-make-the-marked-shelves-easier-to-find');
  entries.push('workshop-match-the-qubit-to-the-signal-it-leaves');
  entries.push('workshop-read-the-two-checks-before-correcting-the-light');
  entries.push('workshop-choose-the-new-seal-for-each-message');
  entries.push('workshop-join-the-light-pairs-between-three-towers');
  entries.push('workshop-change-the-valley-slowly-to-find-the-lowest-place');
  entries.push('workshop-mend-or-replace-the-guilds-machine');
  entries.push('workshop-weigh-the-parts-the-guild-takes-back');
  entries.push('workshop-count-all-the-power-used-by-the-computing-hall');
  entries.push('workshop-verify-the-machine-in-each-power-mode');
  entries.push('workshop-load-the-cart-before-everyone-has-finished');
  entries.push('workshop-find-which-worker-and-address-to-use');
  entries.push('workshop-share-four-jobs-between-two-benches');
  entries.push('workshop-send-the-count-to-another-workshop');
  entries.push('workshop-prepare-the-benches-before-calling-more-workers');
  entries.push('workshop-start-the-right-work-when-a-request-arrives');
  entries.push('workshop-keep-both-ledgers-correct-when-a-room-closes');
  entries.push('workshop-count-many-signals-with-fewer-shared-updates');
  entries.push('workshop-let-many-calculators-filter-and-sum-the-tags');
  entries.push('workshop-give-each-tally-keeper-a-mailbox');
  entries.push('workshop-compare-the-workshops-two-new-computing-models');
  entries.push('workshop-choose-how-the-workshops-pass-a-value');
  entries.push('workshop-choose-an-interface-for-a-distant-calculation');
  entries.push('workshop-read-the-chute-until-all-its-writers-have-left');
  entries.push('workshop-put-each-kind-of-tag-near-the-work-that-uses-it');
  entries.push('workshop-check-when-the-other-bench-can-see-the-writing');
  entries.push('workshop-keep-each-workshops-place-in-a-shared-record');
  entries.push('workshop-send-separate-tag-piles-and-sum-the-replies');
  entries.push('workshop-collect-two-depots-reports-without-waiting-in-line');
  entries.push('workshop-let-only-the-authorized-guide-read-the-record');
  entries.push('workshop-pack-the-record-so-the-receiver-can-check-it');
  entries.push('workshop-make-room-for-the-letters-the-clerk-cannot-read-yet');
  entries.push('workshop-watch-two-delivery-slots-with-one-dispatcher');
  entries.push('workshop-find-where-two-blocking-messengers-stop');
  entries.push('workshop-estimate-how-many-letters-a-small-counter-can-keep');
  entries.push('workshop-take-both-drawer-keys-in-the-same-order');
  entries.push('workshop-keep-the-scroll-while-someone-is-still-reading-it');
  entries.push('workshop-place-a-record-in-the-other-workshops-allowed-tray');
  entries.push('workshop-read-the-latest-entries-and-keep-their-causes');
  entries.push('workshop-agree-on-the-entry-after-one-council-room-goes-quiet');
  entries.push('workshop-choose-what-to-tell-each-village-when-the-bridge-is-cut');
  entries.push('workshop-compare-confirmations-when-replies-may-disagree');
  entries.push('workshop-decide-when-to-wait-and-when-to-retry-an-update');
  entries.push('workshop-keep-the-warehouse-map-after-the-leader-stops');
  entries.push('workshop-close-only-after-the-last-bench-has-finished');
  entries.push('workshop-keep-the-incoming-work-within-two-open-slots');
  entries.push('workshop-check-the-kiln-without-keeping-the-attendant-busy');
  entries.push('workshop-let-checked-tags-start-the-next-work');
  entries.push('workshop-raise-the-shared-tally-only-if-the-old-value-matches');
  entries.push('workshop-give-independent-shelves-separate-keys');
  entries.push('workshop-return-the-key-before-asking-for-outside-help');
  entries.push('workshop-agree-how-to-take-both-keys-before-starting');
  entries.push('workshop-publish-a-new-record-without-changing-the-copy-being-read');
  entries.push('workshop-see-who-can-finish-while-the-shared-work-progresses');
  entries.push('workshop-pass-the-instrument-to-one-responsible-workbench');
  entries.push('workshop-choose-who-may-read-and-who-must-wait-to-write');
  entries.push('workshop-choose-how-to-reserve-or-check-a-ledger-update');
  entries.push('workshop-check-that-a-borrowed-key-still-belongs-to-its-holder');
  entries.push('workshop-start-the-next-job-with-its-own-results-and-order');
  entries.push('workshop-agree-on-a-clock-reading-and-check-the-delays');
  entries.push('workshop-stop-the-other-searches-after-finding-the-right-part');
  entries.push('workshop-move-four-lanterns-through-three-workbenches');
  entries.push('workshop-end-the-other-calculations-after-a-number-error');
  entries.push('workshop-test-whether-every-waiting-visitor-can-enter');
  entries.push('workshop-test-the-counter-when-two-workers-write-together');
  entries.push('workshop-measure-waiting-and-throughput-at-a-busy-counter');
  entries.push('workshop-compare-the-time-and-energy-of-many-calculating-benches');
  entries.push('workshop-keep-the-original-order-while-work-finishes-out-of-order');
  entries.push('workshop-check-what-must-stay-true-before-publishing-the-total');
  entries.push('workshop-read-the-checkers-evidence-for-the-guild-gate');
  entries.push('workshop-keep-the-guild-counter-open-for-valid-requests');
  entries.push('workshop-estimate-workbench-space-before-running-the-jobs');
  entries.push('workshop-generate-orders-that-might-overfill-the-waiting-shelf');
  entries.push('workshop-send-the-same-jobs-in-smaller-or-larger-bundles');
  entries.push('workshop-reuse-a-workbench-instead-of-setting-it-up-for-each-order');
  entries.push('workshop-find-why-the-guild-ledger-stops-answering');
  entries.push('workshop-judge-the-fastest-open-route-before-advising-travelers');
  entries.push('workshop-start-a-calculation-when-a-message-reaches-the-workshop');
  entries.push('workshop-finish-the-running-total-one-round-at-a-time');
  entries.push('workshop-choose-where-to-run-each-kind-of-guild-work');
  entries.push('workshop-check-the-matrix-totals-on-more-than-one-calculator');
  entries.push('workshop-merge-sorted-piles-and-check-when-helpers-pay-off');
  entries.push('workshop-mark-the-next-trail-frontier-without-counting-a-place-twice');
  entries.push('workshop-share-the-edge-temperatures-before-the-next-tick');
  entries.push('workshop-split-the-guilds-logic-puzzle-into-two-cases');
  entries.push('workshop-trace-four-rays-against-the-glass-sphere');
  entries.push('workshop-move-waiting-jobs-to-the-first-free-workbench');
  entries.push('workshop-accept-each-warehouse-order-only-once');
  entries.push('workshop-average-deliveries-of-small-and-very-large-values');
  entries.push('workshop-compare-the-two-guild-calculators-under-the-same-test');
  entries.push('workshop-find-a-record-without-knowing-which-shelf-holds-it');
  entries.push('workshop-read-the-right-value-from-a-row-column-or-string');
  entries.push('workshop-unhook-a-card-without-breaking-its-neighbors');
  entries.push('workshop-keep-finding-keys-after-two-records-choose-the-same-slot');
  entries.push('workshop-read-the-same-routes-from-a-list-and-a-grid');
  entries.push('workshop-choose-the-branch-and-replace-a-tree-root');
  entries.push('workshop-choose-what-a-balanced-tree-must-keep-true');
  entries.push('workshop-keep-one-entry-for-each-kind-of-flower');
  entries.push('workshop-follow-a-tree-path-or-check-every-branch');
  entries.push('workshop-choose-a-structure-and-follow-what-its-operations-change');
  entries.push('workshop-show-how-the-archive-solves-search-sort-and-route-tasks');
  entries.push('workshop-pick-an-archive-design-the-next-keeper-can-maintain');
  entries.push('workshop-review-seven-specialized-ways-to-solve-archive-tasks');
  entries.push('workshop-follow-the-archive-mark-through-a-hash-block');
  entries.push('workshop-compare-two-ways-the-council-accepts-a-ledger');
  entries.push('workshop-choose-the-quantum-method-that-matches-the-puzzle');
  entries.push('workshop-combine-the-two-small-patterns-into-one-spectrum');
  entries.push('workshop-improve-the-valley-plan-by-combining-differences');
  entries.push('workshop-check-every-cargo-combination-that-fits-the-cart');
  entries.push('workshop-leave-one-fewer-tag-or-half-the-shelf-after-each-step');
  entries.push('workshop-shorten-the-next-measuring-question-by-using-the-remainder');
  entries.push('workshop-sort-two-small-piles-before-joining-the-whole-row');
  entries.push('workshop-check-whether-the-first-best-choice-stays-best');
  entries.push('workshop-rearrange-the-list-before-looking-for-matches');
  entries.push('workshop-use-a-known-solution-to-answer-a-different-question');
  entries.push('workshop-keep-running-totals-only-when-the-frequent-questions-pay-for-them');
  entries.push('workshop-stop-exploring-a-branch-that-cannot-improve-the-answer');
  entries.push('workshop-find-the-same-product-by-repeating-or-calling-smaller-steps');
  entries.push('workshop-cover-every-trail-using-disjoint-pairs-as-a-bound');
  entries.push('workshop-reroute-earlier-flow-to-let-more-water-through');
  entries.push('workshop-count-which-trails-cross-a-random-two-color-split');
  entries.push('workshop-review-why-each-method-fits-its-problem');
  entries.push('workshop-count-the-search-when-some-orders-are-missing');
  entries.push('workshop-time-the-same-archive-queries-at-two-scales');
  entries.push('workshop-save-two-rows-or-keep-the-whole-ribbon-grid');
  entries.push('workshop-put-a-ceiling-and-a-floor-on-work');
  entries.push('workshop-read-one-shelf-half-the-shelves-or-all-of-them');
  entries.push('workshop-count-powers-subsets-and-parade-orders');
  entries.push('workshop-shorten-a-lookup-through-the-orchard');
  entries.push('workshop-plan-an-answer-before-the-gates-open');
  entries.push('workshop-verify-a-trail-without-searching-for-one');
  entries.push('workshop-turn-clause-tokens-into-a-graph-puzzle');
  entries.push('workshop-compare-work-that-outgrows-or-falls-below-a-baseline');
  entries.push('workshop-count-work-at-each-level-of-the-packing-tree');
  entries.push('workshop-save-effort-for-the-next-larger-packing-crate');
  entries.push('workshop-count-transitions-per-path-before-counting-all-paths');
  entries.push('workshop-encode-an-accepting-machine-record-as-conditions');
  entries.push('workshop-count-work-cells-without-counting-the-read-only-input');
  entries.push('workshop-reach-the-far-gate-by-reusing-the-middle-check');
  entries.push('workshop-teach-the-apprentices-how-to-estimate-work');
  entries.push('workshop-choose-which-reading-device-has-enough-memory');
  entries.push('workshop-tell-exactly-which-half-the-pattern-remembers');
  entries.push('workshop-compare-the-same-calculation-on-different-models');
  entries.push('workshop-put-the-instructions-on-the-reading-bench');
  entries.push('workshop-follow-any-accepting-branch-with-the-right-kind-of-memory');
  entries.push('workshop-keep-a-claim-true-through-each-step');
  entries.push('workshop-rename-the-tied-mark-before-substituting');
  entries.push('workshop-step-through-the-counting-stones-until-a-rule-returns');
  entries.push('workshop-dispatch-a-supply-cart-using-times-and-open-roads');
  entries.push('workshop-check-who-can-receive-supplies-and-challenge-a-decision');
  entries.push('workshop-count-the-votes-without-revealing-an-individual-answer');
  entries.push('workshop-compare-the-energy-of-two-ways-to-sort-the-same-parcels');
  entries.push('workshop-check-when-and-where-the-bridge-report-was-made');
  entries.push('workshop-compare-work-and-stake-before-adopting-a-shared-ledger');
  entries.push('workshop-match-three-ai-research-examples-to-their-tasks');
  entries.push('workshop-check-the-messenger-when-words-and-pictures-disagree');
  entries.push('workshop-choose-the-gatekeepers-next-action-and-explain-its-goal');
  entries.push('workshop-read-five-separate-features-of-a-moving-market');
  entries.push('workshop-share-the-route-decision-and-learn-from-deliveries');
  entries.push('workshop-leave-enough-room-for-the-little-cart-to-stop');
  entries.push('workshop-decide-how-to-rely-on-an-ai-forecast-at-the-port');
  entries.push('workshop-ask-what-it-means-for-the-letter-room-to-understand');
  entries.push('workshop-arrange-the-archive-of-ideas-about-intelligent-machines');
  entries.push('workshop-discover-the-jug-puzzle-by-generating-its-next-states');
  entries.push('workshop-choose-which-unmarked-trail-to-examine-next');
  entries.push('workshop-choose-a-distance-estimate-that-will-not-hide-a-cheaper-path');
  entries.push('workshop-keep-two-route-candidates-until-the-searches-meet');
  entries.push('workshop-walk-past-the-first-valley-to-check-the-rest-of-the-ridge');
  entries.push('workshop-search-again-when-the-small-workbench-fills');
  entries.push('workshop-prune-the-reply-that-cannot-change-the-game-choice');
  entries.push('workshop-fill-the-endgame-tray-before-claiming-a-game-is-solved');
  entries.push('workshop-choose-a-plan-after-the-tide-can-change-it');
  entries.push('workshop-let-a-warmer-search-cross-the-ridge-before-cooling');
  entries.push('workshop-test-a-new-lantern-pattern-from-two-parent-patterns');
  entries.push('workshop-use-another-practice-game-before-picking-the-festival-move');
  entries.push('workshop-narrow-the-lantern-towers-colors-before-backtracking');
  entries.push('workshop-keep-symbolic-seals-and-learned-numbers-for-different-jobs');
  entries.push('workshop-update-the-iris-estimate-after-measuring-a-petal');
  entries.push('workshop-count-shared-coin-outcomes-only-once');
  entries.push('workshop-combine-the-bell-and-dew-using-the-fog-as-a-common-cause');
  entries.push('workshop-follow-three-weather-states-through-two-ferry-days');
  entries.push('workshop-cover-the-ledgers-when-the-expected-damage-justifies-it');
  entries.push('workshop-sum-only-the-hidden-weather-states-that-are-needed');
  entries.push('workshop-close-or-open-an-evidence-path-before-reading-the-lamps');
  entries.push('workshop-draw-one-lantern-color-at-a-time-from-its-neighbors');
  entries.push('workshop-share-one-mountain-weather-record-between-the-travelers');
  entries.push('workshop-read-the-second-bell-to-reconsider-the-first-days-fog');
  entries.push('workshop-ask-what-five-guaranteed-crates-are-worth');
  entries.push('workshop-choose-a-mixed-strategy-at-the-two-color-table');
  entries.push('workshop-make-clauses-that-keep-the-gate-rules-equivalent');
  entries.push('workshop-arrive-at-the-same-gate-from-facts-or-from-a-question');
  entries.push('workshop-give-the-guilds-records-meanings-that-can-be-combined');
  entries.push('workshop-join-two-archives-on-a-shared-place-identifier');
  entries.push('workshop-revise-the-bridge-judgment-when-a-new-notice-arrives');
  entries.push('workshop-track-what-a-door-action-changes-and-when-a-track-is-shared');
  entries.push('workshop-ask-for-a-reachable-gate-or-for-a-complete-consistent-plan');
  entries.push('workshop-diagnose-the-mill-with-a-rule-a-case-and-a-component-model');
  entries.push('workshop-choose-which-kind-of-uncertainty-the-mountain-record-describes');
  entries.push('workshop-choose-how-to-plan-the-same-delivery-before-moving');
  entries.push('workshop-describe-the-key-door-and-lamp-so-a-planner-can-order-them');
  entries.push('workshop-protect-the-cleared-path-without-ordering-every-job');
  entries.push('workshop-build-the-planning-layers-before-lighting-both-lamps');
  entries.push('workshop-turn-a-delivery-job-into-smaller-conditional-tasks');
  entries.push('workshop-let-one-cart-wait-off-the-bridge-while-the-other-crosses');
  entries.push('workshop-plan-for-two-ferry-days-with-action-dependent-chances');
  entries.push('workshop-replan-from-the-ridge-when-the-next-road-closes');
  entries.push('workshop-choose-a-helper-that-can-react-and-remember');
  entries.push('workshop-pay-for-a-forecast-only-when-it-can-change-the-right-decision');
  entries.push('workshop-learn-from-the-route-you-chose-before-choosing-again');
  entries.push('workshop-let-two-scouts-collect-different-facts-for-one-courier');
  entries.push('workshop-check-what-a-gesture-and-a-companions-expression-can-tell-you');
  entries.push('workshop-assemble-a-soar-style-gate-helper-from-observations-and-rules');
  entries.push('workshop-assign-roles-for-shared-cargo-and-compare-a-competing-claim');
  entries.push('workshop-update-every-bird-from-the-same-neighbor-snapshot');
  entries.push('workshop-learn-to-pick-the-same-lamp-while-the-other-helper-learns-too');
  entries.push('workshop-account-for-the-crates-already-due-before-ordering-more');
  entries.push('workshop-show-who-is-answering-and-keep-the-choice-with-the-person');
  entries.push('workshop-build-a-sentence-one-adjacent-span-at-a-time');
  entries.push('workshop-compare-two-ways-to-attach-the-telescope-in-a-sentence');
  entries.push('workshop-read-who-did-what-and-what-a-messenger-only-intends');
  entries.push('workshop-count-tagged-words-across-language-archives');
  entries.push('workshop-reserve-a-chance-for-an-unseen-word-and-follow-hidden-tags');
  entries.push('workshop-rank-notices-by-rare-words-and-measure-what-was-missed');
  entries.push('workshop-extract-who-carried-what-and-whether-it-arrived');
  entries.push('workshop-keep-a-negation-in-translation-even-when-word-overlap-is-high');
  entries.push('workshop-fit-word-weights-to-the-training-notices-and-classify-new-ones');
  entries.push('workshop-carry-a-fading-record-of-earlier-words');
  entries.push('workshop-use-the-right-earlier-words-with-masked-attention');
  entries.push('workshop-match-a-description-to-a-picture-without-using-a-fixed-image-label');
  entries.push('workshop-choose-how-to-generate-a-notice-and-check-what-it-claims');
  entries.push('workshop-choose-the-sensors-and-motion-for-two-real-robot-tasks');
  entries.push('workshop-wire-sensors-motors-and-rules-into-a-courier');
  entries.push('workshop-choose-a-world-map-and-plan-for-the-whole-body');
  entries.push('workshop-move-a-lantern-between-body-and-workshop-coordinate-frames');
  entries.push('workshop-tell-measurement-noise-from-a-slip-before-moving');
  entries.push('workshop-update-a-map-and-position-together-when-landmarks-are-uncertain');
  entries.push('workshop-choose-between-reflex-shortest-route-and-expected-travel-cost');
  entries.push('workshop-place-a-two-joint-arm-and-hold-a-fragile-jar');
  entries.push('workshop-keep-a-carts-route-and-smooth-its-timing');
  entries.push('workshop-adjust-a-joint-for-inertia-and-speed');
  entries.push('workshop-center-a-lantern-with-new-images-after-each-move');
  entries.push('workshop-share-which-branch-was-seen-before-two-robots-cross');
  entries.push('workshop-carry-with-a-person-using-space-and-clear-signals');
  entries.push('workshop-ask-before-helping-and-check-when-old-success-does-not-transfer');
  entries.push('workshop-read-robot-employment-research-and-choose-rights-for-workers');
  entries.push('workshop-keep-human-oversight-and-read-where-responsibility-lies');
  entries.push('workshop-read-real-ink-samples-and-find-edges-with-neighbor-differences');
  entries.push('workshop-split-pictures-by-brightness-boundaries-and-connected-regions');
  entries.push('workshop-join-segments-into-a-shape-and-tell-a-ring-from-a-tile');
  entries.push('workshop-track-a-cart-in-two-frames-and-remove-background-motion');
  entries.push('workshop-compare-generated-repairs-with-the-details-that-survived');
  entries.push('workshop-hear-an-event-read-spoken-words-and-recognize-a-voice-separately');
  entries.push('workshop-draw-a-touch-map-and-turn-where-a-light-shines-into-tones');
  entries.push('workshop-combine-separate-sense-reports-and-keep-conflicting-evidence');
  entries.push('workshop-compare-statistical-digit-classifiers-on-the-same-held-out-tags');
  entries.push('workshop-train-and-check-a-convolutional-network-on-written-digits');
  entries.push('workshop-define-an-ai-assistance-task-around-need-and-check-its-performance');
  entries.push('workshop-clean-support-records-and-keep-track-of-whose-data-is-missing');
  entries.push('workshop-check-the-prediction-target-and-measure-whose-need-was-missed');
  entries.push('workshop-look-at-who-was-offered-help-and-design-a-way-to-appeal');
  entries.push('workshop-trace-a-candidate-score-and-know-what-its-explanation-proves');
  entries.push('workshop-use-an-image-generator-for-a-draft-and-check-relationships');
  entries.push('workshop-verify-language-drafts-and-explain-where-image-and-text-generation-fail');
  entries.push('workshop-use-only-the-records-needed-and-protect-the-training-data');
  entries.push('workshop-leave-a-human-able-to-stop-an-ai-decision-and-count-its-energy');
  entries.push('workshop-define-what-the-next-hours-power-forecast-must-answer');
  entries.push('workshop-keep-power-outages-missing-and-build-an-hourly-record');
  entries.push('workshop-test-power-predictions-by-time-and-check-the-cost-of-missed-peaks');
  entries.push('workshop-condition-image-generation-on-the-words-that-matter-at-a-location');
  entries.push('workshop-follow-local-and-global-attention-while-generating-a-long-notice');
  entries.push('workshop-adapt-a-shared-foundation-model-without-assuming-its-training-fits-everyone');
  entries.push('workshop-evaluate-a-real-facial-classification-audit-and-question-the-need-to-use-it');
  entries.push('workshop-audit-data-access-and-make-human-supervision-able-to-intervene');
  entries.push('workshop-compare-inference-energy-emissions-and-the-rest-of-the-lifecycle');
  entries.push('workshop-choose-the-learning-style-and-tell-ai-from-deep-learning');
  entries.push('workshop-test-competing-hypotheses-and-know-when-a-prediction-cannot-be-guaranteed');
  entries.push('workshop-trace-a-readable-model-and-find-what-it-cannot-see');
  entries.push('workshop-check-real-handwriting-data-for-bias-at-each-decision-stage');
  entries.push('workshop-read-a-convolution-filter-and-reuse-it-across-an-image');
  entries.push('workshop-compare-recurrent-memory-causal-attention-and-generative-output');
  entries.push('workshop-compare-a-frozen-neural-tangent-with-a-changing-training-path');
  entries.push('workshop-compress-two-values-and-see-what-an-autoencoder-cannot-reconstruct');
  entries.push('workshop-train-a-shape-generator-and-check-its-variety');
  entries.push('workshop-balance-exploration-and-exploitation-and-model-a-gate-state');
  entries.push('workshop-update-values-and-improve-a-policy-on-the-same-two-state-map');
  entries.push('workshop-use-expected-reward-to-improve-a-policy-and-handle-many-states');
  entries.push('workshop-copy-a-demonstration-and-test-two-possible-reward-explanations');
  entries.push('workshop-match-learning-methods-to-the-kind-of-evidence-and-task');
  entries.push('workshop-choose-evaluation-for-support-allocation-and-cost-forecasting');
  entries.push('workshop-compare-educational-knowledge-tracing-with-real-visual-classification');
  entries.push('workshop-learn-from-language-tags-and-marked-rover-terrain-with-care');
  entries.push('workshop-learn-from-self-play-and-measure-a-retail-association');
  entries.push('workshop-read-real-recommender-data-with-privacy-and-coverage-in-mind');
  entries.push('workshop-explain-fairness-and-privacy-from-sampling-through-reporting');
  entries.push('workshop-check-data-and-model-license-conditions-before-using-or-sharing-them');
  entries.push('workshop-compare-shapley-contributions-with-a-local-model-explanation');
  entries.push('workshop-choose-parameters-that-make-the-observed-records-most-likely');
  entries.push('workshop-use-a-wider-margin-and-separate-cards-with-a-kernel');
  entries.push('workshop-predict-nearby-with-uncertainty-and-see-how-dimensions-spread-data');
  entries.push('workshop-update-a-naive-bayes-decision-and-generate-two-clues-from-a-class');
  entries.push('workshop-infer-a-hidden-cause-and-compare-two-probabilistic-graph-types');
  entries.push('workshop-rank-linked-notices-and-spread-partial-labels-without-guessing-isolated-points');
  entries.push('workshop-combine-specialists-with-a-gate-and-check-its-routing');
  entries.push('workshop-compare-what-models-can-fit-and-what-the-learning-bound-actually-covers');
  entries.push('workshop-compare-popularity-and-personalized-recommendations-on-later-movie-ratings');
  entries.push('workshop-choose-a-gpu-or-a-tpu-by-comparing-parallel-compute-and-transfer');
  entries.push('workshop-show-a-spatial-measurement-and-a-category-count-in-different-views');
  entries.push('workshop-pick-a-statistical-view-and-keep-a-peak-when-cutting-chart-points');
  entries.push('workshop-compare-word-rates-and-select-formats-that-preserve-the-data');
  entries.push('workshop-choose-a-map-projection-and-a-rate-that-matches-the-question');
  entries.push('workshop-display-a-scalar-field-and-find-where-it-crosses-one-value');
  entries.push('workshop-combine-what-you-see-through-the-front-and-back-of-a-volume');
  entries.push('workshop-read-vector-fields-and-identify-visualization-applications');
  entries.push('workshop-reduce-many-measurements-and-read-them-with-parallel-axes');
  entries.push('workshop-follow-light-through-the-eye-and-compare-color-luminance');
  entries.push('workshop-group-a-chart-without-making-color-the-only-way-to-read-it');
  entries.push('workshop-check-what-a-graph-shows-and-plan-a-test-with-its-readers');
  entries.push('workshop-build-two-dimensional-shapes-from-points-and-curve-controls');
  entries.push('workshop-rotate-and-translate-shapes-in-two-and-three-coordinate-dimensions');
  entries.push('workshop-pass-parent-motion-to-a-lamp-and-clip-lines-to-the-window');
  entries.push('workshop-trace-light-through-emission-reflection-and-scattering');
  entries.push('workshop-add-emission-and-two-reflected-light-directions');
  entries.push('workshop-assemble-webgl-buffers-and-shaders-and-rotate-a-model');
  entries.push('workshop-find-the-first-ray-hit-and-compare-rendering-directions');
  entries.push('workshop-sample-a-texture-up-close-and-blend-mipmap-levels-at-a-distance');
  entries.push('workshop-skip-enclosed-objects-that-cannot-be-the-first-ray-hit');
  entries.push('workshop-find-segment-crossings-and-nearest-points-on-the-workshop-floor');
  entries.push('workshop-tessellate-six-faces-and-orient-the-triangles-outwards');
  entries.push('workshop-mesh-an-implicit-surface-and-smooth-the-result-without-losing-its-border');
  entries.push('workshop-represent-the-same-curve-and-surface-with-parameters-or-an-equation');
  entries.push('workshop-store-point-samples-and-voxels-in-a-sparse-spatial-hierarchy');
  entries.push('workshop-classify-points-by-signed-distance-and-combine-solid-shapes');
  entries.push('workshop-grow-a-finite-fractal-and-restore-branch-positions-in-an-l-system');
  entries.push('workshop-choose-mesh-detail-from-screen-error-and-compare-modeling-costs');
  entries.push('workshop-build-a-small-surface-from-real-laser-scan-points');
  entries.push('workshop-estimate-light-transport-from-sampled-paths-and-check-its-guarantees');
  entries.push('workshop-record-photon-hits-and-compare-two-gather-radii');
  entries.push('workshop-connect-light-and-camera-subpaths-and-weight-shared-routes');
  entries.push('workshop-follow-a-metropolis-chain-of-light-paths-and-count-rejections');
  entries.push('workshop-see-what-exposure-focus-and-wavelength-change-in-a-picture');
  entries.push('workshop-check-shadow-map-depths-with-a-bias-that-does-not-erase-real-shadow');
  entries.push('workshop-skip-only-objects-hidden-by-every-depth-in-a-tile');
  entries.push('workshop-follow-reflected-and-refracted-rays-through-a-glass-ornament');
  entries.push('workshop-trace-light-inside-wax-and-check-the-edge-of-a-soft-shadow');
  entries.push('workshop-synthesize-a-view-and-mark-places-absent-from-both-images');
  entries.push('workshop-paint-a-cel-shaded-ball-with-three-bands-and-an-outline');
  entries.push('workshop-estimate-the-frame-time-and-memory-traffic-of-a-lantern-shader');
  entries.push('workshop-choose-a-still-lantern-display-that-can-be-read-in-light-and-dark');
  entries.push('workshop-read-the-bud-spirits-poses-and-stage-a-clear-jump');
  entries.push('workshop-choose-how-to-make-a-stage-picture-a-moving-sign-and-a-puppet-film');
  entries.push('workshop-synchronize-two-views-and-reconstruct-a-spirit-marker');
  entries.push('workshop-choose-a-rotation-for-a-lantern-between-two-key-poses');
  entries.push('workshop-place-in-between-frames-along-a-smooth-motion-curve');
  entries.push('workshop-position-a-lantern-arm-by-solving-its-two-hinge-angles');
  entries.push('workshop-build-bind-and-export-a-small-leaf-spirit-rig');
  entries.push('workshop-keep-a-sleeve-round-while-two-joints-twist');
  entries.push('workshop-blend-face-shapes-and-correct-an-elbow-by-its-pose');
  entries.push('workshop-line-up-two-step-recordings-and-add-a-keyframed-flourish');
  entries.push('workshop-plan-a-motion-recording-that-can-include-each-performer');
  entries.push('workshop-judge-when-round-cargo-touches-and-predict-its-rebound');
  entries.push('workshop-see-whether-a-point-or-two-edges-really-touch-in-three-dimensions');
  entries.push('workshop-make-a-flag-move-with-repeatable-and-smooth-gradient-noise');
  entries.push('workshop-calculate-a-moving-particle-with-three-update-orders');
  entries.push('workshop-balance-spring-forces-and-restore-the-distance-between-cloth-pins');
  entries.push('workshop-guide-a-flock-with-three-local-steering-rules');
  entries.push('workshop-move-a-rigid-lantern-and-calculate-its-twist');
  entries.push('workshop-follow-a-smoke-grid-backward-and-compare-a-falling-water-drop');
  entries.push('workshop-move-smoke-through-a-grid-and-correct-the-flow-in-each-cell');
  entries.push('workshop-carry-sediment-down-a-heightfield-and-check-what-was-deposited');
  entries.push('workshop-advance-a-ripple-and-keep-track-of-water-flowing-between-cells');
  entries.push('workshop-grow-branches-and-step-a-cell-garden-using-local-rules');
  entries.push('workshop-compare-real-overlaid-and-fully-virtual-views-of-a-museum');
  entries.push('workshop-compare-two-exhibits-and-work-out-what-affects-presence');
  entries.push('workshop-watch-an-all-around-recording-and-compare-moving-in-a-modeled-room');
  entries.push('workshop-draw-a-left-and-right-view-and-check-the-depth-of-two-lights');
  entries.push('workshop-choose-which-sensors-track-a-head-body-and-hand');
  entries.push('workshop-measure-a-view-update-from-motion-to-light-and-reduce-its-cost');
  entries.push('workshop-prepare-both-branches-before-the-museum-film-reaches-a-fork');
  entries.push('workshop-agree-on-a-shared-model-when-two-visitors-act-at-once');
  entries.push('workshop-select-and-move-a-bridge-support-in-a-virtual-exhibit');
  entries.push('workshop-write-display-requirements-for-a-healers-synthetic-training-room');
  entries.push('workshop-check-whether-each-visitor-can-complete-the-same-exhibit-task');
  entries.push('workshop-keep-an-immersive-exhibit-easy-to-stop-and-clear-of-obstacles');
  entries.push('workshop-move-a-game-piece-to-the-flag-with-buttons-or-arrow-keys');
  entries.push('workshop-turn-a-map-card-with-a-touch-gesture-without-blocking-page-scroll');
  entries.push('workshop-confirm-a-voice-event-when-two-lantern-names-sound-alike');
  entries.push('workshop-route-sensor-messages-and-network-results-to-the-right-lantern-actions');
  entries.push('workshop-open-a-confirmation-window-and-return-to-the-tool-that-opened-it');
  entries.push('workshop-make-a-list-of-commands-easy-to-select-with-different-pointing-devices');
  entries.push('workshop-make-an-error-and-its-recovery-visible-without-relying-on-color');
  entries.push('workshop-compare-the-same-swipe-on-two-handheld-platforms');
  entries.push('workshop-turn-a-hand-pose-into-one-command-and-check-false-triggers');
  entries.push('workshop-choose-which-kind-of-touch-feedback-fits-a-workshop-demo');
  entries.push('workshop-combine-a-point-and-a-spoken-request-only-when-they-belong-together');
  entries.push('workshop-choose-how-to-interpret-and-confirm-a-brain-interface-signal');
  entries.push('workshop-keep-gaze-control-and-augmented-reality-labels-clear-when-tracking-changes');
  entries.push('workshop-clarify-what-a-visitor-means-and-check-the-whole-dialogue-result');
  entries.push('workshop-label-the-patches-of-a-cloth-and-measure-their-shapes');
  entries.push('workshop-clean-a-speck-or-fill-a-hole-by-changing-the-order-of-binary-filters');
  entries.push('workshop-read-color-histograms-and-stretch-contrast-without-using-outliers');
  entries.push('workshop-rotate-the-hue-of-four-pigments-and-keep-the-gray-sample');
  entries.push('workshop-flip-a-filter-kernel-and-compare-blur-with-sharpening');
  entries.push('workshop-separate-broad-stripes-and-a-fine-checker-pattern-by-frequency');
  entries.push('workshop-restore-a-painted-panel-without-magnifying-its-noise');
  entries.push('workshop-restore-missing-mosaic-cells-by-solving-a-discrete-poisson-problem');
  entries.push('workshop-compress-repeated-image-values-and-count-the-cost-of-the-codebook');
  entries.push('workshop-compare-cosine-wavelet-and-fourier-coefficients-for-small-patterns');
  entries.push('workshop-prevent-false-stripes-and-test-whether-a-small-authorship-mark-survives');
  entries.push('workshop-follow-the-image-operations-of-a-trained-digit-recognition-model');
  entries.push('workshop-read-light-with-a-voltage-divider-and-control-the-lantern-brightness');
  entries.push('workshop-read-a-turning-dial-and-map-its-voltage-to-a-lamp-setting');
  entries.push('workshop-connect-a-virtual-switch-to-a-controller-and-light-an-led');
  entries.push('workshop-send-a-sensor-reading-to-a-servo-and-check-when-it-reaches-the-target');
  entries.push('workshop-model-a-token-tray-with-a-pocket-and-reopen-it-in-a-cad-package');
  entries.push('workshop-rotate-and-place-an-instance-without-copying-its-cad-shape');
  entries.push('workshop-plan-a-token-tray-prototype-and-reconcile-its-cost-and-time');
  entries.push('workshop-choose-which-shapes-to-build-by-layering-cutting-or-forming');
  entries.push('workshop-check-two-simulated-toolpaths-against-a-tabletop-maze');
  entries.push('workshop-connect-workshop-objects-by-the-link-that-fits-their-location');
  entries.push('workshop-build-a-network-plan-for-a-token-dispenser-and-handle-a-lost-confirmation');
  entries.push('workshop-make-one-workshop-exhibit-operable-from-seated-or-standing-positions');
  entries.push('workshop-make-the-exhibits-light-and-sound-cues-available-in-other-forms');
  entries.push('workshop-share-a-room-plan-without-exposing-private-scans-or-location-tags');
  entries.push('workshop-let-visitors-pause-an-immersive-exhibit-and-check-their-surroundings');
  entries.push('workshop-decide-whether-face-recognition-is-justified-at-a-museum-door');
  entries.push('workshop-show-which-values-were-estimated-and-why-a-fan-can-appear-to-spin-backward');
  entries.push('workshop-offer-a-quiet-mode-without-demanding-private-health-records');
  entries.push('workshop-check-the-source-of-a-suspicious-image-before-accepting-its-claim');
  entries.push('workshop-compare-missed-face-matches-across-test-conditions-without-assuming-a-cause');
  entries.push('workshop-separate-permissions-for-training-images-from-publication-of-generated-images');
  entries.push('workshop-match-three-graphics-contributions-to-the-original-work-that-records-them');
  entries.push('workshop-learn-what-travelers-need-before-replacing-their-route-notices');
  entries.push('workshop-observe-an-early-prototype-and-repeat-the-design-after-a-change');
  entries.push('workshop-choose-interviews-observation-or-surveys-for-three-different-questions');
  entries.push('workshop-write-a-neutral-survey-and-interpret-who-did-not-answer');
  entries.push('workshop-observe-a-usable-route-finding-task-and-check-your-explanation-of-the-problem');
  entries.push('workshop-separate-who-uses-a-notice-from-who-is-affected');
  entries.push('workshop-turn-two-needs-into-user-stories-and-check-them');
  entries.push('workshop-trace-a-travelers-journey-through-a-route-closure');
  entries.push('workshop-include-distant-and-present-members-in-a-gate-decision');
  entries.push('workshop-compare-reach-and-target-size-at-a-trail-control');
  entries.push('workshop-design-for-resumption-and-review-a-default-choice');
  entries.push('workshop-redesign-a-map-for-two-different-travel-conditions');
  entries.push('workshop-set-a-festival-time-and-format-it-for-each-reader');
  entries.push('workshop-check-what-a-route-symbol-means-to-each-traveler');
  entries.push('workshop-review-a-small-sample-and-design-route-information-for-more-people');
  entries.push('workshop-combine-live-and-recorded-notices-with-a-paper-copy');
  entries.push('workshop-find-a-relay-gap-and-coordinate-edits-from-two-villages');
  entries.push('workshop-coordinate-a-shared-gathering-with-text-and-avatar-gestures');
  entries.push('workshop-test-a-conflicting-edit-in-a-shared-route-ledger');
  entries.push('workshop-include-repair-and-disposal-when-choosing-a-guide-lantern');
  entries.push('workshop-check-who-can-use-the-guilds-new-trail-map');
  entries.push('workshop-keep-a-library-token-useful-without-publishing-reader-records');
  entries.push('workshop-audit-a-route-ranking-model-with-two-groups-of-travelers');
  entries.push('workshop-assign-owners-and-protect-a-delivery-record-through-retirement');
  entries.push('workshop-look-past-faster-replies-when-designing-night-alerts');
  entries.push('workshop-map-direct-and-indirect-stakeholders-around-a-garden-route');
  entries.push('workshop-compare-a-rest-reminder-with-a-choice-that-is-hard-to-refuse');
  entries.push('workshop-agree-on-a-reasonable-accommodation-at-the-festival-desk');
  entries.push('workshop-design-one-route-notice-that-works-in-several-conditions');
  entries.push('workshop-match-wayfinding-barriers-to-assistive-tools-and-clear-controls');
  entries.push('workshop-provide-visual-audio-and-touch-ways-to-check-a-gate-warning');
  entries.push('workshop-inspect-a-keyboard-operated-gate-control-against-web-standards');
  entries.push('workshop-question-assumptions-about-who-needs-an-accessible-gate');
  entries.push('workshop-compare-rights-settings-and-participation-across-villages');
  entries.push('workshop-plan-user-research-and-co-design-a-gate-grip');
  entries.push('workshop-trace-historical-exclusion-to-choices-in-data-and-media-design');
  entries.push('workshop-calculate-the-cost-and-benefits-of-more-accessible-directions');
  entries.push('workshop-check-the-rules-before-recruiting-travelers-for-a-study');
  entries.push('workshop-inspect-a-notice-prototype-with-three-usability-heuristics');
  entries.push('workshop-measure-energy-and-materials-across-two-repair-lifetimes');
  entries.push('workshop-check-whom-a-signup-design-excludes-and-what-people-consented-to');
  entries.push('workshop-test-who-can-view-shared-kiosk-information-after-a-visit');
  entries.push('workshop-compare-broad-side-effects-before-choosing-a-route-notice-system');
  entries.push('workshop-verify-paired-route-times-with-a-real-statistics-package');
  entries.push('workshop-explore-an-outlying-route-time-with-a-dot-plot-and-effect-sizes');
  entries.push('workshop-choose-tests-for-paired-independent-and-small-count-research');
  entries.push('workshop-keep-research-records-and-share-only-an-appropriate-summary');
  entries.push('workshop-try-two-paper-notices-before-building-a-routing-tool');
  entries.push('workshop-choose-what-to-build-and-discard-after-a-notice-prototype');
  entries.push('workshop-repeat-a-route-sign-design-after-observing-its-use');
  entries.push('workshop-make-a-notice-usable-with-one-action-and-clear-feedback');
  entries.push('workshop-compare-a-route-guide-on-a-small-device-and-a-shared-terminal');
  entries.push('workshop-balance-cost-privacy-and-usability-when-publishing-a-gate-notice');
  entries.push('workshop-choose-an-architecture-for-two-views-of-a-lantern-register');
  entries.push('workshop-adapt-the-same-map-notice-to-wide-and-narrow-layouts');
  entries.push('workshop-keep-a-pending-notice-distinct-from-a-synced-route-update');
  entries.push('workshop-let-travelers-co-design-a-notice-and-share-decisions');
  entries.push('workshop-widen-and-narrow-the-design-questions-in-a-double-diamond');
  entries.push('workshop-compare-voice-and-touch-privacy-at-a-busy-route-counter');
  entries.push('workshop-design-a-controller-and-redundant-feedback-for-a-guide-device');
  entries.push('workshop-recover-from-a-wrong-route-notice-with-an-explicit-undo');
  entries.push('workshop-check-text-contrast-and-group-related-parts-of-a-route-notice');
  entries.push('workshop-compare-privacy-when-using-simulated-vr-ar-and-mixed-reality');
  entries.push('workshop-render-a-mono-signal-on-two-channels-and-compare-spatial-cues');
  entries.push('workshop-choose-a-three-dimensional-printing-or-other-fabrication-plan-for-a-part');
  entries.push('workshop-keep-two-tile-pattern-drafts-and-undo-a-change-while-exploring');
  entries.push('workshop-clarify-a-spoken-route-request-and-allow-a-text-fallback');
  entries.push('workshop-integrate-traveler-feedback-and-testing-into-a-route-project');
  entries.push('workshop-design-a-reservation-system-with-visible-ownership-and-community-impact');
  entries.push('workshop-co-design-an-accessible-detour-with-people-using-different-tools');
  entries.push('workshop-track-who-bears-the-material-social-and-privacy-costs-of-route-information');
  entries.push('workshop-pick-what-data-an-immersive-bridge-exhibit-really-needs');
  entries.push('workshop-compare-two-recent-documented-cases-of-exclusion-in-design');
  entries.push('workshop-send-an-urgent-update-and-keep-a-written-team-decision');
  entries.push('workshop-resolve-a-route-design-conflict-without-attacking-colleagues');
  entries.push('workshop-switch-driver-and-reviewer-roles-during-pair-or-swarm-work');
  entries.push('workshop-review-a-reservation-change-with-an-inventory-boundary-test');
  entries.push('workshop-merge-two-gate-reports-and-verify-the-common-base');
  entries.push('workshop-assign-roles-and-follow-a-team-plan-through-a-release-review');
  entries.push('workshop-run-a-planning-meeting-and-revise-a-dependent-work-schedule');
  entries.push('workshop-remove-barriers-so-more-guild-members-can-review-a-change');
  entries.push('workshop-choose-how-to-communicate-with-a-sponsor-a-customer-and-users');
  entries.push('workshop-prepare-a-recovery-plan-for-on-site-remote-hybrid-and-virtual-teams');
  entries.push('workshop-reproduce-a-build-from-a-versioned-recipe-and-declared-inputs');
  entries.push('workshop-choose-a-branching-strategy-and-compare-centralized-and-distributed-work');
  entries.push('workshop-compare-git-merge-and-rebase-with-the-same-final-tree');
  entries.push('workshop-identify-a-tested-release-by-tag-and-keep-a-rollback-version');
  entries.push('workshop-compare-a-static-syntax-check-with-a-failed-runtime-test');
  entries.push('workshop-match-a-build-and-continuous-integration-report-to-its-revision');
  entries.push('workshop-check-a-version-range-and-a-lockfile-before-updating-a-component');
  entries.push('workshop-link-a-requirement-a-design-diagram-and-a-test-result');
  entries.push('workshop-inspect-a-running-reservation-and-retest-after-an-ide-refactor');
  entries.push('workshop-turn-a-ferry-pass-user-story-into-a-verifiable-functional-requirement');
  entries.push('workshop-compare-when-to-use-a-user-story-or-a-detailed-use-case');
  entries.push('workshop-check-whether-reservation-requirements-are-consistent-and-testable');
  entries.push('workshop-collect-ferry-requirements-from-travelers-staff-and-maintainers');
  entries.push('workshop-distinguish-a-ferry-reservation-feature-from-its-quality-targets');
  entries.push('workshop-schedule-early-tests-for-the-riskiest-route-requirements');
  entries.push('workshop-assemble-a-reservation-specification-from-checkable-state-transitions');
  entries.push('workshop-assemble-and-use-a-ferry-reservation-mockup-to-confirm-a-requirement');
  entries.push('workshop-trace-a-new-boat-reservation-cap-through-tests-and-saved-records');
  entries.push('workshop-compare-three-point-effort-estimates-with-a-recorded-work-log');
  entries.push('workshop-separate-a-public-reservation-operation-from-its-storage-details');
  entries.push('workshop-trace-dependencies-and-keep-related-reservation-work-together');
  entries.push('workshop-decompose-a-ferry-request-from-the-top-into-tested-layers');
  entries.push('workshop-compare-contiguous-row-and-column-layouts-for-real-typed-arrays');
  entries.push('workshop-model-two-lantern-stores-with-independent-state-and-checked-operations');
  entries.push('workshop-send-gate-closure-events-to-independent-subscribers');
  entries.push('workshop-recognize-six-architecture-styles-from-the-way-components-communicate');
  entries.push('workshop-distinguish-correct-behavior-from-design-smells-in-a-growing-system');
  entries.push('workshop-compare-an-api-for-consistency-composition-and-extending-it');
  entries.push('workshop-compose-two-reservation-operations-with-a-clear-failure-outcome');
  entries.push('workshop-write-an-operation-contract-and-check-data-and-time-invariants');
  entries.push('workshop-extend-a-reservation-api-without-changing-older-callers');
  entries.push('workshop-choose-clear-errors-and-recover-internally-when-the-contract-allows-it');
  entries.push('workshop-choose-class-entity-and-sequence-diagrams-for-a-ferry-reservation');
  entries.push('workshop-choose-data-structures-and-a-storage-index-for-a-trip-api');
  entries.push('workshop-trace-which-ferry-requirements-are-covered-by-a-design-and-tests');
  entries.push('workshop-measure-the-speed-and-outage-tradeoffs-of-two-ferry-notice-designs');
  entries.push('workshop-restore-service-with-least-access-and-a-recovery-flow-people-can-use');
  entries.push('workshop-add-a-failing-empty-manifest-test-before-fixing-a-total');
  entries.push('workshop-validate-a-pickup-count-before-making-a-persistent-change');
  entries.push('workshop-separate-user-text-from-its-interpreter-and-protect-managed-records');
  entries.push('workshop-catch-a-reservation-error-and-release-the-desk-in-every-case');
  entries.push('workshop-keep-a-structured-log-that-helps-diagnosis-without-exposing-user-data');
  entries.push('workshop-substitute-workshop-components-and-compare-three-integration-orders');
  entries.push('workshop-order-dependent-build-work-around-a-useful-milestone-and-risk-check');
  entries.push('workshop-use-bounded-storage-and-checked-arithmetic-in-a-collection');
  entries.push('workshop-coordinate-two-legitimate-reservation-requests-with-an-atomic-update');
  entries.push('workshop-start-a-collection-service-in-a-known-state-with-only-required-privileges');
  entries.push('workshop-inspect-generated-documentation-and-apply-a-small-project-style-guide');
  entries.push('workshop-trace-and-implement-a-change-with-existing-exports-and-saved-records');
  entries.push('workshop-promote-a-tested-build-with-a-versioned-handoff-and-a-recovery-plan');
  entries.push('workshop-use-operational-feedback-to-keep-a-route-information-service-resilient');
  entries.push('workshop-verify-a-gate-notice-against-its-specification-and-validate-the-need');
  entries.push('workshop-keep-regression-checks-readable-while-the-gate-rules-change');
  entries.push('workshop-compare-usability-and-reliability-evidence-for-a-ferry-notice');
  entries.push('workshop-select-different-tests-for-contracts-speed-and-authorized-access');
  entries.push('workshop-choose-unit-integration-system-acceptance-and-regression-testing');
  entries.push('workshop-generate-tests-from-a-ferry-reservation-state-model-and-boundaries');
  entries.push('workshop-build-a-test-matrix-with-valid-boundary-and-restored-reservation-data');
  entries.push('workshop-run-a-test-matrix-and-distinguish-branch-and-browser-coverage');
  entries.push('workshop-automatically-repeat-a-test-first-cycle-when-a-manifest-changes');
  entries.push('workshop-test-two-implementations-of-a-public-interface-with-injected-collaborators');
  entries.push('workshop-compare-opaque-box-and-transparent-box-tests-for-a-ticket-check');
  entries.push('workshop-choose-validation-tools-for-branch-evidence-static-checks-and-safe-input-generation');
  entries.push('workshop-review-a-route-change-together-using-an-observable-regression');
  entries.push('workshop-automate-checks-for-a-small-project-and-report-which-stage-failed');
  entries.push('workshop-separate-quick-local-precommit-checks-from-shared-postcommit-tests');
  entries.push('workshop-choose-which-tests-to-run-immediately-without-losing-coverage-evidence');
  entries.push('workshop-record-a-repeatable-reservation-defect-and-verify-its-fix');
  entries.push('workshop-choose-benchmark-and-event-order-tests-for-different-engineering-domains');
  entries.push('workshop-check-the-limits-of-tests-for-high-consequence-controls-and-floating-point-results');
  entries.push('workshop-compare-static-analysis-coverage-and-dynamic-fault-isolation-tools');
  entries.push('workshop-automate-bounded-input-tests-and-log-failures-for-replay');
  entries.push('workshop-estimate-remaining-defects-from-density-and-seeded-toy-errors');
  entries.push('workshop-repeat-a-bounded-random-test-with-the-same-seed-and-input-range');
  entries.push('workshop-measure-throughput-and-individual-latency-under-two-queue-orders');
  entries.push('workshop-calculate-fixed-work-and-scaled-work-speedups-and-efficiencies');
  entries.push('workshop-measure-and-plot-a-scan-and-an-index-on-the-same-lookup-work');
  entries.push('workshop-identify-compute-bandwidth-and-latency-bottlenecks-from-timing-components');
  entries.push('workshop-estimate-uncertainty-with-a-paired-confidence-interval-for-a-benchmark');
  entries.push('workshop-measure-elapsed-time-with-a-monotonic-clock-and-repeat-small-operations');
  entries.push('workshop-plan-tests-for-out-of-order-duplicate-and-missing-route-updates');
  entries.push('workshop-verify-a-ferry-guide-against-its-interface-and-validate-it-by-following-it');
  entries.push('workshop-find-an-undocumented-ordering-assumption-before-changing-a-list');
  entries.push('workshop-judge-compatibility-by-the-contract-and-the-way-each-client-uses-it');
  entries.push('workshop-refactor-a-shared-reservation-rule-while-preserving-fees-and-results');
  entries.push('workshop-rename-a-bound-symbol-with-editor-support-and-check-static-diagnostics');
  entries.push('workshop-decide-when-repeated-change-costs-justify-a-small-refactor');
  entries.push('workshop-choose-semantic-versions-and-integrate-small-changes-on-the-trunk');
  entries.push('workshop-migrate-an-api-default-in-small-steps-while-old-and-new-entry-points-coexist');
  entries.push('workshop-find-possible-unknown-consumers-before-retiring-a-legacy-interface');
  entries.push('workshop-calculate-observed-failure-frequency-and-availability-from-a-service-log');
  entries.push('workshop-set-reliability-requirements-for-a-souvenir-display-and-route-information');
  entries.push('workshop-reduce-defects-through-requirements-review-tests-and-operational-feedback');
  entries.push('workshop-distinguish-a-service-failure-budget-from-preventing-critical-errors');
  entries.push('workshop-estimate-reliability-with-observed-rates-and-two-probability-models');
  entries.push('workshop-design-fault-tolerance-for-two-different-route-services');
  entries.push('workshop-combine-reviews-executable-tests-and-model-checking-to-assess-reliability');
  entries.push('workshop-find-a-shared-point-of-failure-before-counting-two-paths-as-independent');
  entries.push('workshop-monitor-failure-windows-and-alert-only-when-the-sample-and-duration-match');
  entries.push('workshop-check-preconditions-and-postconditions-for-booking-and-cancellation');
  entries.push('workshop-compare-natural-language-with-a-precise-reservation-model');
  entries.push('workshop-reason-about-shared-state-and-progress-in-a-lock-free-design');
  entries.push('workshop-check-a-circular-wait-and-a-noncircular-message-protocol-in-tlc');
  entries.push('workshop-compare-a-finite-model-check-with-examples-and-safe-generated-tests');
  entries.push('workshop-check-reservation-states-with-tlc-and-find-valid-assignments-with-z-three');
  entries.push('workshop-protect-a-ferry-manifest-by-tracing-assets-and-trust-boundaries');
  entries.push('workshop-keep-the-ferry-desk-available-during-an-overload');
  entries.push('workshop-protect-the-archive-with-independent-guards-and-safe-defaults');
  entries.push('workshop-choose-a-private-ferry-counter-that-meets-the-wait-time-limit');
  entries.push('workshop-combine-an-ai-alert-with-a-second-signal-and-compare-errors');
  entries.push('workshop-compare-four-access-models-when-a-ferry-ledger-changes-hands');
  entries.push('workshop-review-evidence-before-trusting-an-external-archive');
  entries.push('workshop-separate-web-cloud-and-mobile-duties-for-a-harbor-service');
  entries.push('workshop-keep-a-model-floodgate-in-a-safe-state-when-sensors-disagree');
  entries.push('workshop-restore-a-lost-pass-with-an-accessible-private-help-desk');
  entries.push('workshop-audit-a-fog-model-for-provenance-independent-testing-and-unintended-harm');
  entries.push('workshop-review-ai-data-rights-and-protect-confirmation-from-false-messages');
  entries.push('workshop-separate-hardware-boundaries-from-claims-about-speed-and-safety');
  entries.push('workshop-collect-only-the-contact-data-needed-for-a-ferry-cancellation');
  entries.push('workshop-count-the-people-affected-by-a-harbor-outage-without-double-counting');
  entries.push('workshop-turn-incident-reporting-rules-into-controls-and-check-missing-evidence');
  entries.push('workshop-report-a-harbor-archive-weakness-within-the-agreed-scope');
  entries.push('workshop-design-a-harbor-timetable-service-with-security-built-in');
  entries.push('workshop-read-a-useful-path-counter-without-collecting-travel-histories');
  entries.push('workshop-verify-an-urgent-ferry-message-through-a-known-independent-channel');
  entries.push('workshop-keep-a-public-lantern-working-locally-with-limited-sensor-data');
  entries.push('workshop-classify-three-code-review-findings-by-their-defensive-fix');
  entries.push('workshop-retrieve-dock-names-as-parameters-and-keep-the-query-structure-fixed');
  entries.push('workshop-display-a-harbor-notice-as-text-and-limit-where-links-can-lead');
  entries.push('workshop-validate-a-reservation-number-before-saving-and-normalize-only-the-right-field');
  entries.push('workshop-preserve-a-shelf-check-while-choosing-safe-rust-operations');
  entries.push('workshop-check-the-size-of-a-bounded-receipt-before-reserving-space');
  entries.push('workshop-confirm-the-last-ferry-seat-with-one-atomic-decision');
  entries.push('workshop-compare-what-the-public-can-observe-when-private-status-changes');
  entries.push('workshop-review-authorized-assessment-records-and-retest-the-fixed-guard');
  entries.push('workshop-review-malware-alert-thresholds-using-synthetic-labeled-records');
  entries.push('workshop-restore-a-harbor-service-from-separately-protected-clean-copies');
  entries.push('workshop-update-a-verified-ferry-component-and-check-all-installed-versions');
  entries.push('workshop-classify-reported-malware-behavior-and-rebuild-an-affected-notice-desk');
  entries.push('workshop-test-bounded-reservation-inputs-and-state-what-the-tests-guarantee');
  entries.push('workshop-compare-a-clang-static-finding-and-three-dynamic-observations');
  entries.push('workshop-verify-that-optimized-code-keeps-the-checked-shelf-contract');
  entries.push('workshop-choose-a-published-cryptographic-design-and-manage-the-secret-key');
  entries.push('workshop-use-modular-arithmetic-and-compare-independent-events-and-matrix-mixing');
  entries.push('workshop-compare-small-primes-and-curve-points-used-in-public-key-systems');
  entries.push('workshop-choose-which-party-holds-the-key-for-a-private-ferry-message');
  entries.push('workshop-verify-a-sealed-message-with-authenticated-encryption-and-distinguish-mac-from-hash');
  entries.push('workshop-encipher-and-read-a-village-puzzle-with-shifts-and-transpositions');
  entries.push('workshop-match-cryptographic-protection-to-letters-payments-pairing-and-ballots');
  entries.push('workshop-replace-a-lost-key-and-keep-the-scope-of-old-record-verification');
  entries.push('workshop-compare-symmetric-round-structure-and-choose-a-current-standard');
  entries.push('workshop-confirm-key-agreement-and-authenticate-the-other-station');
  entries.push('workshop-distinguish-an-integrity-fingerprint-from-a-verified-edwards-curve-signature');
  entries.push('workshop-choose-a-fresh-challenge-and-keep-a-proof-from-revealing-the-secret');
  entries.push('workshop-choose-private-computation-tools-and-reconstruct-a-toy-secret-from-two-shares');
  entries.push('workshop-evaluate-cryptographic-failure-records-and-hold-unverified-results');
  entries.push('workshop-compare-quantum-key-distribution-and-a-post-quantum-key-encapsulation');
  entries.push('workshop-accept-ledger-transfers-by-checking-signatures-unspent-records-and-history');
  entries.push('workshop-compare-encryption-time-and-serialized-size-on-the-same-workbench');
  entries.push('workshop-keep-a-critical-ferry-notice-service-dependable-during-different-failures');
  entries.push('workshop-trace-a-ferry-contact-record-through-access-correction-and-retention');
  entries.push('workshop-build-a-threat-model-from-assets-trust-boundaries-and-verified-observations');
  entries.push('workshop-compare-ferry-safeguards-by-time-cost-and-remaining-risk');
  entries.push('workshop-trace-security-controls-to-requirements-and-check-rejected-and-allowed-actions');
  entries.push('workshop-map-observed-security-failures-to-defensive-controls-across-harbor-boundaries');
  entries.push('workshop-verify-what-a-build-attestation-says-before-trusting-a-startup-chain');
  entries.push('workshop-choose-safe-guard-conditions-and-test-timing-in-a-model-drawbridge');
  entries.push('workshop-predict-how-a-warning-policy-changes-the-data-seen-next-day');
  entries.push('workshop-examine-a-protected-copy-and-corroborate-a-harbor-incident');
  entries.push('workshop-design-an-independent-audit-log-with-protected-sequence-and-time');
  entries.push('workshop-reconstruct-a-harbor-timeline-from-records-in-several-time-zones');
  entries.push('workshop-recover-a-permitted-note-from-a-verified-training-disk-image');
  entries.push('workshop-record-the-length-and-order-of-owned-loopback-ferry-messages');
  entries.push('workshop-plan-a-limited-mobile-evidence-export-without-changing-the-original');
  entries.push('workshop-detect-gaps-in-a-harbor-chronicle-by-comparing-independent-records');
  entries.push('workshop-respond-to-a-harbor-incident-while-preserving-evidence-and-restoring-service');
  entries.push('workshop-check-evidence-authority-scope-and-jurisdiction-before-using-records');
  entries.push('workshop-document-evidence-custody-from-collection-through-disposal-and-testimony');
  entries.push('workshop-prioritize-critical-harbor-assets-by-dependencies-and-restoration-goals');
  entries.push('workshop-distinguish-governance-management-and-controls-at-the-harbor-council');
  entries.push('workshop-apply-a-timetable-update-control-and-confirm-its-audit-evidence');
  entries.push('workshop-assign-a-harbor-requirement-to-the-right-level-of-security-policy');
  entries.push('workshop-reduce-data-exposure-in-program-logs-and-database-exports');
  entries.push('workshop-restore-a-harbor-backup-and-check-its-recovery-and-retention-limits');
  entries.push('workshop-choose-an-incident-notification-policy-with-separate-authority-and-user-notices');
  entries.push('workshop-compare-the-benefits-and-responsibility-of-outsourcing-a-harbor-archive');
  entries.push('workshop-assign-document-style-interaction-and-server-processing-to-the-right-web-layer');
  entries.push('workshop-select-a-web-framework-and-hosting-boundary-for-two-notice-services');
  entries.push('workshop-reuse-a-web-component-with-two-timetable-api-responses');
  entries.push('workshop-choose-between-a-shared-software-service-and-an-installed-counter-tool');
  entries.push('workshop-choose-a-semantic-document-structure-and-a-native-control-for-a-notice');
  entries.push('workshop-review-a-web-notice-for-text-contrast-keyboard-focus-and-control-names');
  entries.push('workshop-keep-public-schedules-separate-from-private-web-booking-records');
  entries.push('workshop-turn-online-and-offline-traveler-needs-into-testable-web-requirements');
  entries.push('workshop-estimate-hosting-capacity-bottlenecks-and-cost-for-a-ferry-rush');
  entries.push('workshop-trace-data-residency-access-and-deletion-through-web-service-copies');
  entries.push('workshop-compose-independent-timetable-and-booking-services-and-check-failure-isolation');
  entries.push('workshop-choose-between-resource-requests-events-and-on-demand-processing-for-harbor-work');
  entries.push('workshop-compare-a-relational-join-and-a-keyed-notice-document-for-a-web-service');
  entries.push('workshop-match-a-mobile-language-toolchain-and-device-test-to-a-harbor-app');
  entries.push('workshop-keep-a-small-mobile-notice-usable-with-minimal-device-permissions');
  entries.push('workshop-request-a-bounded-page-of-ferry-times-and-handle-an-interrupted-mobile-connection');
  entries.push('workshop-evaluate-native-and-shared-mobile-development-for-ordinary-and-device-specific-work');
  entries.push('workshop-separate-screen-state-and-persistent-repository-data-in-a-mobile-notice');
  entries.push('workshop-adapt-a-mobile-schedule-to-window-width-text-size-and-changing-device-use');
  entries.push('workshop-balance-a-mobile-sensor-upload-budget-against-a-notification-deadline');
  entries.push('workshop-choose-a-stop-using-location-permission-accuracy-and-a-ferry-data-api');
  entries.push('workshop-collect-permitted-motion-samples-and-log-each-mobile-batch-once');
  entries.push('workshop-keep-call-confirmation-and-message-delivery-states-separate-on-a-mobile-device');
  entries.push('workshop-keep-a-mobile-ar-route-marker-aligned-and-offer-a-non-camera-guide');
  entries.push('workshop-test-a-mobile-slip-after-rotation-permission-changes-and-process-restart');
  entries.push('workshop-ignore-a-stale-mobile-callback-and-test-current-failure-and-view-close');
  entries.push('workshop-choose-a-robot-platform-by-its-tools-and-where-it-must-move');
  entries.push('workshop-connect-sensor-controller-and-indicator-for-a-small-cart-application');
  entries.push('workshop-choose-robotics-languages-and-libraries-for-control-simulation-and-observation');
  entries.push('workshop-connect-robot-nodes-with-topics-services-and-a-cancellable-movement-action');
  entries.push('workshop-choose-a-robot-plan-within-tick-budget-clearance-and-battery-limits');
  entries.push('workshop-connect-the-same-cart-planner-to-a-simulator-and-an-instrumented-model');
  entries.push('workshop-compute-the-end-of-a-two-link-arm-and-find-two-ways-to-reach-it');
  entries.push('workshop-compare-how-the-same-force-accelerates-two-different-model-cart-loads');
  entries.push('workshop-plan-a-route-for-a-model-arduino-cart-and-stop-when-the-way-is-blocked');
  entries.push('workshop-pick-up-a-light-model-block-and-respond-to-slip-without-squeezing-harder');
  entries.push('workshop-make-a-model-cart-stop-and-communicate-its-state-when-people-share-the-path');
  entries.push('workshop-distinguish-embedded-tasks-by-purpose-resource-budget-and-deadline');
  entries.push('workshop-fit-two-sampling-buffers-and-stack-headroom-into-a-small-controller');
  entries.push('workshop-choose-when-offloading-many-independent-operations-to-a-gpu-is-worth-the-copy');
  entries.push('workshop-choose-between-an-fpga-pipeline-and-software-and-specify-the-bridge');
  entries.push('workshop-assemble-a-small-microcontroller-lantern-program-from-state-clock-and-output');
  entries.push('workshop-record-an-interrupt-quickly-and-defer-slower-work-until-the-main-loop');
  entries.push('workshop-connect-light-sensor-readings-to-a-model-led-with-a-stable-threshold-band');
  entries.push('workshop-reduce-lantern-power-with-sleep-and-coordinate-loosely-timed-readings');
  entries.push('workshop-debug-a-light-controller-by-fixing-the-adapter-units-and-missing-value');
  entries.push('workshop-design-a-real-time-lantern-response-from-an-end-to-end-latency-budget');
  entries.push('workshop-schedule-two-periodic-jobs-and-interpret-deadline-misses-and-jitter');
  entries.push('workshop-reserve-real-time-resources-and-limit-blocking-from-a-shared-record');
  entries.push('workshop-distinguish-variable-lifetime-and-protect-shared-measurement-memory');
  entries.push('workshop-choose-a-memory-allocation-method-with-a-known-capacity-and-pause-budget');
  entries.push('workshop-analyze-failure-cases-and-prioritize-protective-actions-for-a-model-lantern');
  entries.push('workshop-check-a-formal-lantern-deadline-and-interpret-a-counterexample');
  entries.push('workshop-design-a-portable-alarm-from-traveler-needs-clock-state-and-recovery-tests');
  entries.push('workshop-compare-early-television-games-portable-devices-and-shared-virtual-spaces');
  entries.push('workshop-compare-game-platforms-by-memory-heat-display-and-network-budgets');
  entries.push('workshop-adapt-the-same-game-actions-to-keys-touch-controllers-and-tracking');
  entries.push('workshop-distribute-a-guild-tournament-stream-with-segments-variants-and-edge-caches');
  entries.push('workshop-match-cpu-and-gpu-work-in-a-game-frame-and-read-the-memory-path');
  entries.push('workshop-order-physics-update-vertex-processing-rasterization-and-fragment-shading');
  entries.push('workshop-keep-game-simulation-consistent-and-reduce-collision-candidates-with-a-grid');
  entries.push('workshop-accelerate-a-repeated-small-rotation-and-check-its-numerical-drift');
  entries.push('workshop-select-media-representations-and-check-a-games-uncompressed-memory-needs');
  entries.push('workshop-inspect-a-game-loop-with-a-cpu-sampling-profiler-and-distinct-memory-measures');
  entries.push('workshop-replace-a-smooth-game-fragment-shader-with-a-two-band-shader');
  entries.push('workshop-draw-an-original-indexed-model-and-review-how-a-graphics-api-uses-it');
  entries.push('workshop-select-an-engine-and-development-tools-for-a-story-or-three-dimensional-game');
  entries.push('workshop-implement-and-test-an-original-three-turn-lantern-game-in-the-browser');
  entries.push('workshop-connect-game-rules-emerging-play-and-the-experience-players-report');
  entries.push('workshop-iterate-a-game-interface-with-different-players-and-accessible-controls');
  entries.push('workshop-classify-game-genres-by-their-dominant-actions-and-player-goals');
  entries.push('workshop-port-a-small-game-and-check-input-save-rendering-and-localization-on-each-platform');
  entries.push('workshop-combine-a-new-platform-affordance-with-accessible-cooperative-learning-rules');
  entries.push('workshop-sort-a-notebook-cell-and-reproduce-its-result-after-restarting-the-kernel');
  entries.push('workshop-combine-large-query-partitions-by-count-and-sum-in-a-repeatable-interactive-analysis');
  entries.push('workshop-promote-an-interactive-data-check-to-an-automated-versioned-pipeline');
  entries.push('workshop-switch-between-delay-counts-and-rates-to-explore-a-harbor-dataset');
  entries.push('workshop-build-a-data-backed-harbor-story-from-observations-sources-and-uncertainty');
  entries.push('workshop-keep-an-interactive-drawing-tool-responsive-by-batching-updates-without-losing-strokes');
  entries.push('workshop-build-a-quiet-accompaniment-aligned-to-an-original-bell-phrase');
  entries.push('workshop-check-a-structured-reply-from-a-mock-guild-notice-assistant');
  entries.push('workshop-compare-two-counter-programs-on-duplicate-and-missing-ticket-cases');
  entries.push('workshop-design-a-screenless-ferry-guide-with-repeat-and-cancel');
  entries.push('workshop-combine-hadamard-and-controlled-not-in-a-small-quantum-simulation');
  entries.push('workshop-follow-a-quantum-experiment-job-and-check-the-measurement-report');
  entries.push('workshop-separate-known-tones-from-a-sampled-signal-with-fourier-analysis');
  entries.push('workshop-design-a-mobile-location-data-lifecycle-with-a-manual-route');
  entries.push('workshop-design-a-pocket-route-view-for-larger-text-touch-and-screen-reading');
  entries.push('workshop-protect-a-mobile-ferry-booking-with-server-side-authorization');
  entries.push('workshop-balance-pocket-messages-with-rest-and-an-offline-notice-route');
  entries.push('workshop-compare-pocket-route-recommendations-and-give-travelers-a-correction-route');
  entries.push('workshop-keep-public-route-notices-readable-without-personal-tracking');
  entries.push('workshop-make-a-daily-web-ferry-task-completable-with-different-inputs');
  entries.push('workshop-separate-emergency-notices-from-routine-work-on-pocket-devices');
  entries.push('workshop-evaluate-mobile-appointment-reminders-with-a-human-help-route');
  entries.push('workshop-reduce-repeat-notice-transfers-and-check-a-sustainability-goal');
  entries.push('workshop-respond-privately-to-a-harassment-report-and-improve-community-practices');
  entries.push('workshop-separate-paid-offers-from-route-controls-and-make-rewards-optional');
  entries.push('workshop-check-the-rights-and-provenance-of-original-game-stage-assets');
  entries.push('workshop-compare-permission-and-distribution-obligations-for-game-art-and-libraries');
  entries.push('workshop-find-and-retest-usability-problems-in-an-original-lantern-game');
  entries.push('workshop-give-a-lantern-game-visual-auditory-and-input-alternatives');
  entries.push('workshop-review-hand-and-shoulder-strain-in-a-local-lantern-tournament');
  entries.push('workshop-review-fire-and-electrical-risks-before-a-local-network-game-event');
  entries.push('workshop-compare-healthy-play-options-without-diagnosing-a-player-from-time-alone');
  entries.push('workshop-compare-repairable-game-devices-and-check-worker-protection-before-purchase');
  entries.push('workshop-review-character-agency-and-community-exclusion-in-a-new-game-story');
  entries.push('workshop-offer-an-accessible-paid-game-placement-and-review-how-applicants-progress');
  entries.push('workshop-build-a-climate-learning-game-where-observations-and-choices-have-explanations');
  entries.push('workshop-measure-crossing-detection-fairness-and-publish-a-useful-explanation');
  entries.push('workshop-compare-condition-specific-robot-tests-and-interpret-a-published-bias-audit');
  entries.push('workshop-review-clearances-stopping-margins-and-a-safe-pause-for-a-public-service-cart');
  entries.push('workshop-inventory-robot-camera-observations-and-delete-data-without-a-defined-purpose');
  entries.push('workshop-design-a-voluntary-rehabilitation-robot-session-with-a-reachable-stop-control');
  entries.push('workshop-trace-an-assisted-news-draft-to-evidence-and-assign-editorial-accountability');
  entries.push('workshop-assign-professional-duties-to-prompt-authors-and-developers-of-a-notice-helper');
  entries.push('workshop-show-the-public-what-a-notice-assistant-can-do-and-where-to-challenge-it');
  const missing=entries.filter(id=>!saved.completed.includes(id));const expectedStories=['workshop','river','city','harbor','archive','windmill','mountain','valley','sky','mist','forge','station'];const missingStories=expectedStories.filter(id=>!(skipKaede&&id==='workshop')&&!saved.storyHeard?.includes(id));
  return {ok:saved.storyClimaxComplete&&saved.storyReflectionSeen&&saved.storyGatheringSeen&&!missingStories.length&&saved.completed.includes('garden-shelter')&&regions.every(r=>r.quests.every(q=>saved.completed.includes(q.id)))&&!errors.length&&!missing.length,stage,reverse,completed:saved.completed.length,missing,missingStories,errors};
 }catch(e){return {ok:false,stage,error:String(e),heading:await p.locator('h1').allTextContents(),body:(await p.locator('body').innerText()).slice(0,1500),errors};}
 finally{await c.close();}
}
