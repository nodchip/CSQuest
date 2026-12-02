// Exercise the new story from a fresh, isolated save. Run through Playwright MCP.
async page=>{
 const c=await page.context().browser().newContext({viewport:{width:1200,height:900}}),p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(String(e)));let stage='start';
 try{
  await p.goto(new URL('./',page.url()).href);
  const dismiss=async()=>{for(let i=0;i<8;i++){if(await p.locator('#story-conversation-next').count())await p.locator('#story-conversation-next').click();else if(await p.locator('#unlock-continue').count())await p.locator('#unlock-continue').click();else break;}};
  const waitForLesson=()=>p.locator('#lesson-load-status').waitFor({state:'detached',timeout:15000});
  const click=async s=>{await dismiss();await p.locator(s).click({timeout:10000});await waitForLesson();};
  const actions=async (attr,values)=>{for(const x of values)await click(`[${attr}="${x}"]`);};
  const choose=async(region,id,selector)=>{
   await dismiss();
   const title=({river:'水辺の道を照らす','city-sort':'市場の品札を並べる','city-queue':'ギルドの荷物を届ける'})[id]??(await p.locator(selector).textContent()).replace('（達成済み）','').trim();
   const group=await p.evaluate(async({region,id})=>{
    const done=JSON.parse(localStorage.getItem('csquest-workshop-journey-story-v2')).completed;
    let groups;
    if(['garden','observatory','tailor','guide'].includes(region))groups=(await import('./src/late-region-quest-groups.js')).lateRegionQuestGroups(region,done,true);
    else if(['forge','station'].includes(region))groups=(await import('./src/forge-station-quest-groups.js')).forgeStationQuestGroups(region,done,true);
    else if(['sky','mist'].includes(region))groups=(await import('./src/tower-gate-quest-groups.js')).towerGateQuestGroups(region,done,true);
    else {const module=await import(`./src/${region==='valley'?'valley':region}-quest-groups.js`),fn=module[`${region}QuestGroups`];groups=region==='workshop'?fn(done,true,true):fn(done,true);}
    return groups.find(g=>g.quests.includes(id))?.title;
   },{region,id});
   if(!group)throw Error(`分類がありません: ${region} ${id}`);
   await click(`#${region}-open-quests`);
   const visitedPages=new Set();
   const pagination=p.getByRole('navigation',{name:'依頼の種類のページ'});
   for(;;){
    const choice=p.getByRole('button',{name:new RegExp(group)});
    if(await choice.count()){await choice.click();await p.locator('.windmill-quest-menu strong').getByText(title,{exact:true}).click();await waitForLesson();return;}
    const next=pagination.getByRole('button',{name:'次の種類 →'});
    if(!await next.count())throw Error(`分類が表示されません: ${region} ${group}`);
    const currentPage=await pagination.locator('span').innerText();
    if(visitedPages.has(currentPage))throw Error(`分類のページが進みません: ${region} ${currentPage}`);
    visitedPages.add(currentPage);
    await next.click();
   }
  };
  const travel=async id=>{await dismiss();await click(await p.locator('#travel').count()?'#travel':'#back');await click(`[data-travel-place="${id}"]`);await click('#travel-depart');};
  const journey=async moves=>{await click('#accept');await actions('data-command',moves);await click('#execute');await click('#return');await click('#back');};
  const completeNewStage=async({operationTrial})=>{
   const step=p.locator('#new-step'),before=await step.innerText();
   if(operationTrial){
    const button=p.locator('#new-check').locator('..').locator('button[aria-controls]');
    const reportId=await button.getAttribute('aria-controls');
    const heading=p.locator('#'+reportId+' h4');
    if(!await heading.count())await button.click();
    const result=await heading.innerText();
    if(!result || result==='操作の選び方と結果を確認しましょう'){
     throw Error('操作の試験に失敗しました '+operationTrial);
    }
   }
   await click('#new-check');
   if(await step.innerText()===before)throw Error('場面が進みません '+before);
  };
  const newQuest=async id=>{const q=await p.evaluate(async id=>(await import('./src/new-entrances.js')).newEntrances[id],id);await choose(q.region,id,`[data-new-quest="${id}"]`);const experiment={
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
  "workshop-restore-missing-mosaic-cells-by-solving-a-discrete-poisson-problem":[["passes:0", "run", "passes:1", "run", "passes:8", "run", "passes:32", "run"], ["mode:smooth", "run", "mode:guide", "run"], ["passes:8", "reference:known", "run", "passes:32", "run", "reference:missing", "run"]],"workshop-label-the-patches-of-a-cloth-and-measure-their-shapes":[["mode:four","run","mode:eight","run"],["mode:four","run","mode:eight","run"]],"workshop-clean-a-speck-or-fill-a-hole-by-changing-the-order-of-binary-filters":[["pattern:noise","order:open","run","order:close","run","pattern:hole","order:open","run","order:close","run"],["shape:cross","action:dilate","run","shape:square","run","shape:cross","action:erode","run","shape:square","run"]],"workshop-flip-a-filter-kernel-and-compare-blur-with-sharpening":[["window:skew","direction:straight","run","direction:flipped","run","window:balanced","direction:straight","run","direction:flipped","run"],["mode:box","run","mode:gaussian","run","mode:passes","run"],["pattern:dot","apply:off","run","apply:on","run","pattern:edge","apply:off","run","apply:on","run"]],"workshop-store-point-samples-and-voxels-in-a-sparse-spatial-hierarchy":[["model:points","probe:0.5","run","model:cubes","run","model:interpolated","run","probe:1.5","run"],["box:low","run","box:high","run","box:empty","run"],["pattern:clustered","mode:full","run","mode:sparse","run","pattern:scattered","mode:full","run","mode:sparse","run"]],"workshop-grow-a-finite-fractal-and-restore-branch-positions-in-an-l-system":[["level:0","run","level:1","run","level:2","run"],["remember:no","run","remember:yes","run"],["level:1","run","level:2","run"]],"workshop-classify-points-by-signed-distance-and-combine-solid-shapes":[["point:1","run","point:2","run","point:3","run"],["method:union","run","method:intersect","run","method:subtract","run"],["rule:sum","run","rule:minimum","run"]],"workshop-represent-the-same-curve-and-surface-with-parameters-or-an-equation":[["step:0.25","probe:curve","run","step:0.5","run","probe:other","run"],["u:0.5","v:0.25","run","u:1","v:1","run","v:2","run"],["interval:early","run","interval:late","run"]],"workshop-mesh-an-implicit-surface-and-smooth-the-result-without-losing-its-border":[["edge:first","run","edge:second","run"],["marks:1","run","marks:3","run","marks:15","run"],["join:apart","run","join:same","run"],["amount:0","hold:yes","run","amount:0.5","run","hold:no","run"]],"workshop-find-segment-crossings-and-nearest-points-on-the-workshop-floor":[["rod:2","extend:no","run","rod:5","run","extend:yes","run"],["card:2","run","card:5","run"],["start:2","run","start:4","run","start:5","run"]],"workshop-tessellate-six-faces-and-orient-the-triangles-outwards":[["cut:meet","run","cut:cross","run","cut:single","run"],["join:apart","run","join:share","run"],["order:outer","run","order:inner","run"]],"workshop-choose-mesh-detail-from-screen-error-and-compare-modeling-costs":[["distance:near","detail:coarse","run","detail:fine","run","distance:far","detail:coarse","run"],["size:16","run","size:32","run"],["method:surface","detail:fine","run","method:volume","run","method:rule","run","detail:coarse","run"]],"workshop-build-two-dimensional-shapes-from-points-and-curve-controls":[["height:0","run","height:2","run","height:4","run"],["brush:points","run","brush:edges","run","brush:fill","run"],["segments:2","run","segments:4","run","segments:8","run"]],"workshop-rotate-and-translate-shapes-in-two-and-three-coordinate-dimensions":[["order:turn","run","order:carry","run"],["axis:x","run","axis:y","run"],["mark:point","carry:still","run","carry:move","run","mark:arrow","carry:still","run","carry:move","run"]],"workshop-build-a-small-surface-from-real-laser-scan-points":[["scan:front","run","scan:raw","run","scan:aligned","run"],["mesh:points","run","mesh:flat","run","mesh:depth","run"],["layer:flat","run","layer:depth","run"]],"workshop-trace-light-through-emission-reflection-and-scattering":[["room:clear","shutter:open","run","room:mirror","run","room:mist","run","room:mirror","shutter:closed","run"],["tilt:flat","run","tilt:slant","run"],["area:1","spread:0.5","run","area:3","run","spread:1","run"]],"workshop-assemble-webgl-buffers-and-shaders-and-rotate-a-model":[["angle:0","run","angle:45","run"],["part:points","run","part:faces","run","part:rules","run","part:all","run"],["angle:0","depth:on","run","depth:off","run","angle:45","depth:on","run"]],"workshop-draw-an-original-indexed-model-and-review-how-a-graphics-api-uses-it":[["shape:face","angle:0","run","shape:solid","run","angle:45","run"],["tool:gpu","angle:45","run","tool:paint","run","tool:empty","run"]],"workshop-implement-and-test-an-original-three-turn-lantern-game-in-the-browser":[["east","east","west","restart","wait","east","east"],["east","save","restart","restore","west"]],"workshop-connect-game-rules-emerging-play-and-the-experience-players-report":[["visitor:planned","run","visitor:explore","run"],["visitor:planned","limit:3","run","visitor:explore","run","limit:4","run","visitor:planned","run"]],"workshop-port-a-small-game-and-check-input-save-rendering-and-localization-on-each-platform":[["device:desk","run","device:pocket","mapping:old","run","mapping:fixed","record:old","reader:current","run","reader:both","run"],["device:desk","language:long","layout:single","run","device:pocket","language:short","run","language:long","run","layout:wrap","run"]],"workshop-adapt-the-same-game-actions-to-keys-touch-controllers-and-tracking":[["control:gesture","tracking:pause","run","tracking:fallback","run","control:keys","run","control:touch","run","control:pad","run"],["device:pulse","feedback:vibration","run","device:still","run","feedback:both","run"]],"workshop-select-an-engine-and-development-tools-for-a-story-or-three-dimensional-game":[["work:story","kit:book","run","kit:model","run","work:model","kit:flat","run","kit:model","run"],["art:borrowed","trial:target","run","art:cleared","trial:bench","run","trial:target","run"]],"workshop-iterate-a-game-interface-with-different-players-and-accessible-controls":[["design:first","run","design:labels","run","design:full","run"],["visitors:wide","design:full","run","visitors:next","run","design:follow","run","visitors:wide","run"]],"workshop-select-media-representations-and-check-a-games-uncompressed-memory-needs":[["size:256","sound:2","packageSize:36000","run","packageSize:18000","run","sound:1","run","size:128","sound:2","run"],["notice:none","mute:off","run","notice:early","run","notice:onTime","run"]],"workshop-replace-a-smooth-game-fragment-shader-with-a-two-band-shader":[["palette:smooth","run","palette:bands","run"],["edge:0.25","run","edge:0.5","run","edge:0.75","run"]],"workshop-inspect-a-game-loop-with-a-cpu-sampling-profiler-and-distinct-memory-measures":[["interval:4","start:0","run","start:3","run","interval:1","start:0","run"],["points:2048","extras:none","run","points:4096","run","extras:preloaded","run"]],"workshop-match-cpu-and-gpu-work-in-a-game-frame-and-read-the-memory-path":[["rules:near","paint:near","run","paint:team","run","rules:team","run"],["color:many","store:repeated","run","color:few","run","store:near","run"]],"workshop-order-physics-update-vertex-processing-rasterization-and-fragment-shading":[["first:move","second:cover","third:shape","fourth:paint","run","first:shape","second:move","third:cover","run","first:move","second:shape","run"],["draw:direct","run","draw:tile","run"]],"workshop-keep-game-simulation-consistent-and-reduce-collision-candidates-with-a-grid":[["pace:4","clock:frame","run","pace:8","run","pace:4","clock:fixed","run","pace:8","run"],["arrangement:inside","filter:all","run","filter:left","run","arrangement:edge","filter:all","run","filter:left","run","filter:cover","run"],["response:keep","visible:both","run","visible:one","run","response:separate","run"]],"workshop-estimate-the-frame-time-and-memory-traffic-of-a-lantern-shader":[["screen:full","pace:60","run","screen:half","run","screen:full","pace:30","run"],["screen:full","pace:60","run","pace:30","run"],["layout:close","marks:same","run","layout:spread","run","layout:close","marks:mix","run"]],"workshop-skip-enclosed-objects-that-cannot-be-the-first-ray-hit":[["beam:0","run","beam:2","run"],["policy:keep","run","policy:prune","run"],["method:old","run","method:direct","run","method:fresh","run"]],"workshop-compare-game-platforms-by-memory-heat-display-and-network-budgets":[["device:small","art:rich","run","art:simple","run","device:hall","art:rich","run"],["place:hall","signal:near","run","signal:crowded","run","place:local","run"]],"workshop-follow-a-metropolis-chain-of-light-paths-and-count-rejections":[["route:bright","draw:0.75","run","route:dim","draw:0.25","run","draw:0.75","run"],["record:all","run","record:moves","run"],["length:12","links:all","run","length:120","run","links:blocked","run"]],"workshop-see-what-exposure-focus-and-wavelength-change-in-a-picture":[["shutter:1","run","shutter:4","run"],["subject:150","board:75","opening:12","run","subject:300","run","opening:4","run","board:60","opening:12","run"],["source:white","run","source:blue","run"]],"workshop-synthesize-a-view-and-mark-places-absent-from-both-images":[["step:0","run","step:1","run","step:2","run"],["views:first","run","views:both","run"]],"workshop-pass-parent-motion-to-a-lamp-and-clip-lines-to-the-window":[["arm:flat","base:3","run","arm:up","run","base:4","run"],["line:across","run","line:above","run","line:diagonal","run"],["method:move","run","method:cut","run"]],"workshop-find-the-first-ray-hit-and-compare-rendering-directions":[["setup:both","run","setup:far","run"],["origin:light","run","origin:window","run"],["way:raster","run","way:ray","run","way:paths","hops:2","run","hops:8","run"]],"workshop-follow-reflected-and-refracted-rays-through-a-glass-ornament":[["power:wide","run","power:narrow","run"],["finish:smooth","run","finish:rough","run"],["direction:enter","angle:steep","run","direction:leave","run","angle:gentle","run"]],"workshop-add-emission-and-two-reflected-light-directions":[["beam:upright","run","beam:slant","run","beam:both","run"],["shield:open","lamp:on","run","shield:shut","run","lamp:off","run"],["wall:bright","run","wall:covered","run"]],"workshop-connect-light-and-camera-subpaths-and-weight-shared-routes":[["shield:open","run","shield:shut","run"],["rule:double","run","rule:balance","run"],["plan:look","run","plan:both","run"]],"workshop-trace-light-inside-wax-and-check-the-edge-of-a-soft-shadow":[["flower:wax","run","flower:solid","run"],["source:point","run","source:wide","run"]],"workshop-estimate-light-transport-from-sampled-paths-and-check-its-guarantees":[["rays:center","run","rays:all","run"],["correction:no","seed:47","run","correction:yes","run","seed:81","run"],["ways:all","throws:8","run","throws:64","run","ways:omit","throws:8","run","throws:64","run"]],"workshop-record-photon-hits-and-compare-two-gather-radii":[["way:short","run","way:all","run"],["radius:1","run","radius:2","run"],["radius:1","pattern:sparse","run","radius:2","run","radius:1","pattern:dense","run","radius:2","run"]],"workshop-read-color-histograms-and-stretch-contrast-without-using-outliers":[["sample:first","count:separate","run","sample:second","run","sample:first","count:together","run","sample:second","run"],["scale:full","run","scale:trim","run"]],"workshop-sample-a-texture-up-close-and-blend-mipmap-levels-at-a-distance":[["method:nearest","spot:corner","run","method:blend","run","method:nearest","spot:other","run","method:blend","run"],["method:nearest","shift:0","run","shift:1","run","method:blend","run","shift:0","run"],["method:jump","distance:1","run","distance:3","run","method:fade","distance:1","run","distance:3","run"]],"workshop-skip-only-objects-hidden-by-every-depth-in-a-tile":[["object:box","run","object:plaque","run"],["scope:parent","opening:yes","run","opening:no","run","scope:child","opening:yes","run"]],"workshop-draw-a-left-and-right-view-and-check-the-depth-of-two-lights":[["gap:6","run","gap:0","run"],["show:normal","run","show:reverse","run","show:mixed","run"]],"workshop-rotate-the-hue-of-four-pigments-and-keep-the-gray-sample":[["angle:0","run","angle:120","run","angle:-120","run"],["angle:0","run","angle:240","run"]],"workshop-paint-a-cel-shaded-ball-with-three-bands-and-an-outline":[["style:smooth","run","style:bands","run"],["width:0","run","width:2","run","width:4","run"],["method:draw","side:left","run","method:copy","run","method:draw","side:right","run","method:copy","run"]],"workshop-check-shadow-map-depths-with-a-bias-that-does-not-erase-real-shadow":[["view:light","run","view:viewer","run"],["margin:0","run","margin:10","run","margin:500","run"],["detail:fine","margin:10","run","detail:coarse","run","detail:fine","margin:500","run"]],"workshop-connect-light-sensor-readings-to-a-model-led-with-a-stable-threshold-band":[["rule:single","sky:cloud","run","rule:band","run","sky:dusk","run"],["sensor:dark","lamp:works","run","lamp:broken","run","sensor:bad","run"]],"workshop-reserve-real-time-resources-and-limit-blocking-from-a-shared-record":[["day:calm","plan:small","run","day:busy","run","plan:room","run"],["rule:usual","hold:2","run","rule:boost","run","hold:1","run"]],"workshop-record-an-interrupt-quickly-and-defer-slower-work-until-the-main-loop":[["work:report","run","work:note","run"],["cause:bell","save:keep","run","cause:ask","run","cause:damaged","run","cause:bell","save:lose","run"]],"workshop-schedule-two-periodic-jobs-and-interpret-deadline-misses-and-jitter":[["order:short","run","order:long","run"],["load:normal","run","load:busy","run"]],"workshop-compare-a-relational-join-and-a-keyed-notice-document-for-a-web-service":[["store:lookup","run","store:copy","run"],["request:named","way:number","run","way:scan","run","request:late","way:number","run","way:scan","run"]],"workshop-combine-large-query-partitions-by-count-and-sum-in-a-repeatable-interactive-analysis":[["place:all","item:all","run","place:east","run","place:west","run","place:east","item:herbs","run"],["method:means","run","method:totals","run"]],"workshop-clean-support-records-and-keep-track-of-whose-data-is-missing":[["unit:keep","blank:unknown","duplicate:fold","run","unit:convert","blank:zero","duplicate:keep","run","blank:unknown","duplicate:fold","run"],["source:early","run","source:late","run"],["source:desk","run","source:extra","run"]],"workshop-which-copy-should-we-read":[["update:wait","run","update:write","run"],["read:note","run","read:ledger","run"],["read:same","run","read:again","run"],["write","readPrimary","readReplica","deliver","heal","deliver","readReplica"]],"workshop-read-the-new-ledger-from-across-the-valley":[["route:open","read:archive","run","route:closed","run","read:copy","run"],["read","write","read","close","read","reopen","read"],["changed:stay","read:copy","run","changed:update","run","read:archive","run"],["plan:blind","access:editor","run","plan:compare","run","access:reader","run"]],"workshop-record-before-moving-the-shelf":[["stop:0","run","stop:1","run","stop:2","run"],["reserve","record","probe","seal","probe","reserve","attach","clear"],["mode:together","stop:first","run","mode:separate","run","mode:together","stop:both","run"],["source:halt","backup:none","run","source:lost","run","backup:copy","run"]],"workshop-recover-the-last-committed-ledger":[["mode:plain","stop:1","run","mode:journal","run","stop:2","run","stop:3","run"],["stop:1","run","stop:2","run","stop:3","run"],["mode:journal","clear:keep","run","clear:remove","run","mode:append","clear:keep","run","clear:remove","run"],["source:halt","backup:none","run","source:lost","run","backup:copy","run"]],"workshop-recover-a-delivery-without-duplicating-it":[["retry","inspect","collect","case:stuck","inspect","quiesce","reset","retry","collect"],["mode:always","delivery:received","run","mode:number","run","delivery:lost","run"],["order:ahead","run","order:after","run"],["inspect","quiesce","reset","retry","inspect","report","case:removed","inspect","report"]],"workshop-fit-the-busy-ledgers-in-fast-memory":[["place:desk","run","place:shelf","run","place:store","run"],["size:small","distance:near","run","size:middle","run","size:large","run","distance:far","run","size:middle","run"],["speed:normal","space:small","run","speed:fast","run","speed:normal","space:large","run"],["mode:rows","run","mode:columns","run"]],"workshop-finish-the-table-with-fewer-page-loads":[["frames:2","run","frames:3","run"],["frames:3","rule:fifo","run","frames:4","run","rule:lru","run","rule:optimal","run"],["plan:first","run","plan:second","run","plan:pause","run"],["mode:rows","run","mode:columns","run","mode:tiles","run"]],"workshop-make-room-for-the-next-ledger":[["size:2","run","size:4","run","size:6","run"],["move:none","run","move:join","run"],["take","give","give","take"],["job:cards","size:2","run","size:4","run","job:ledger","run","size:2","run"]],"workshop-four-orders-at-the-counters":[["workers:1","run","workers:2","run"],["workers:1","layout:first","run","layout:spread","run","workers:2","run"],["accept:wait","run","accept:soon","run"],["layout:single","work:3","run","layout:stages","run","work:5","run"]],"workshop-give-each-job-enough":[["job:tally","run","job:store","run","job:send","run"],["plan:none","run","plan:short","run","plan:shelf","run"],["send:whole","run","send:split","run"],["stage:working","run","stage:saved","run","stage:cleared","run"]],"workshop-make-a-clock-for-jobs":[["order:fcfs","run","order:rr","run"],["C","A","B","C","A","B","A"],["order:fixed","run","order:aging","run"],["choice:finish","cost:1","run","choice:interrupt","run","cost:2","run","cost:3","run"]],"workshop-choose-what-the-queue-should-protect":[["order:fcfs","run","order:rr","run"],["choice:finish","cost:1","run","choice:interrupt","run","cost:2","run","cost:3","run"],["order:fixed","run","order:aging","run"],["goal:urgent","choice:finish","run","choice:interrupt","run","goal:all","run","choice:finish","run"]],"workshop-show-how-the-archive-solves-search-sort-and-route-tasks":[["shelf:mixed","method:edge","run","method:middle","run","shelf:sorted","run","shelf:tree","method:near","run","method:deep","run"],["method:insert","tie:left","run","method:merge","run","tie:right","run"],["well:skip","square:skip","direct:use","run","well:use","square:use","direct:skip","run","well:skip","direct:use","run"]],"workshop-sort-two-small-piles-before-joining-the-whole-row":[["side:left","run","side:right","run","side:both","run"],["left","right","left","left","right","left","right","left","right"],["task:find","size:4","run","size:8","run","task:sort","run","size:4","run"]],"workshop-count-the-search-when-some-orders-are-missing":[["book:12","run","book:49","run","book:50","run"],["orders:front","run","orders:every","run"],["missing:0","run","missing:8","run","missing:16","run"]],"workshop-passing-lanterns":[["mode:copy","run","mode:direct","run","mode:forward","run","mode:reverse","run"],["where:desk","run","where:shelf","run"],["when:before","uses:2","run","when:each","run","when:first","run","uses:0","run","when:before","run"],["mode:direct","stop:early","run","mode:forward","run","stop:finish","run"],["place:guest","task:double","run","task:note","run","place:local","run"]],"workshop-lantern-procedures":[["room:inside","amount:1","run","room:outside","amount:2","run","room:limit","run"],["place:east","task:oil","run","place:west","run","task:record","run"],["method:count","line:second","run","method:ready","run","line:first","run"],["draw:2","run","draw:4","run"]],"workshop-cistern-views":[["pour"],["pour","pour","pour"],["pour","latch","pour","latch"],["release"]],"workshop-adjust-a-joint-for-inertia-and-speed":[["push:4","run","load:4","run"],["gap:1","speed:0","run","speed:1","run","gap:0","run"],["load:4","target:1","run","target:3","run"]],"workshop-choose-a-rotation-for-a-lantern-between-two-key-poses":[["order:xy","mark:beam","run","order:yx","run"],["route:raw","part:0.5","run","route:short","run"]],"workshop-accelerate-a-repeated-small-rotation-and-check-its-numerical-drift":[["method:direct","steps:64","run","method:repeat","run"],["method:repeat","steps:1024","run","method:correct","run"]],"workshop-place-a-two-joint-arm-and-hold-a-fragile-jar":[["shoulder:0","elbow:0","run","elbow:90","run","shoulder:90","elbow:-90","run"],["shoulder:0","elbow:90","target:near","run","shoulder:90","elbow:-90","run","shoulder:0","elbow:0","target:far","run"],["force:5","run","force:7","run","force:9","run"]],"workshop-judge-when-round-cargo-touches-and-predict-its-rebound":[["mark:outside","run","mark:inside","run"],["radius:1","run","radius:2","run","radius:3","run"],["bounce:0","speed:2","run","bounce:0.5","run","bounce:1","run"]],"workshop-track-a-cart-in-two-frames-and-remove-background-motion":[["position:left","run","position:middle","run","position:right","run"],["frame:border","run","frame:fence","run"],["time:before","run","time:hidden","run","time:after","run"]],"workshop-build-a-circuit-that-follows-the-inputs":[["input:001","run","input:011","run","input:111","run"],["device:select","input:00","run","input:01","run","device:decode","input:10","run"],["input:01","enable:0","run","enable:1","run","input:11","run"],["gate:AND","run","gate:OR","run"]],"workshop-build-a-clocked-calculation-bench":[["bells:0","run","bells:1","run","bells:2","run"],["work:add","right:5","run","work:both","run"],["initial:13","steps:2","run","steps:3","run","steps:4","run","initial:11","run"],["steps:0","run","steps:1","run","steps:2","run","steps:3","run","steps:4","run"]],"workshop-check-the-circuit-after-wiring":[["stage:logic","have:design","run","stage:shape","run","stage:wiring","run","have:parts","run","stage:machine","have:report","run"],["phase:placed","speed:380","run","phase:wired","run","speed:25","run"],["mapping:right","bell:first","run","bell:hold","run","mapping:other","run"],["space:12","pins:assigned","run","space:20","pins:automatic","run","pins:assigned","run"]],"workshop-prepare-two-transfers-for-one-clock":[["mode:same","clocks:1","run","mode:serial","run","mode:same","clocks:2","run"],["mode:direct","bell:0","run","mode:memory","run","bell:1","run"],["count:one","arrange:together","run","arrange:serial","run","count:two","arrange:together","run"],["count:one","arrange:serial","limit:2","run","count:two","arrange:together","run"]],"workshop-wait-until-the-signal-can-arrive":[["path:whole","clock:3.2","run","path:split","run","path:whole","clock:4.5","run"],["medium:fast","run","medium:slow","run"],["mode:unsafe","run","mode:stall","run","mode:forward","run"],["path:whole","jobs:1","run","path:split","run","path:whole","jobs:3","run","path:split","run"]],"workshop-ordered-crafts":[["cool","run","heat","cool","hook","run"],["hook","heat","cool","run","heat","cool","hook","run"],["addTwo","addThree","run","addThree","addTwo","run","setFour","double","run","double","setFour","run"],["run","second","run","pass","run"]],"workshop-shared-counter":[["A:read","B:read","A:write","B:write"],["A:add","B:add"],["A:lock","A:read","B:lock","A:write","A:unlock","B:lock","B:read","B:write","B:unlock"],["A:read","B:read","A:write","B:write","clear","A:add","B:add"]]}[id];if(experiment){for(const sequence of experiment){await actions("data-experiment-action",sequence);await click("#new-check");}await click("#finish");await click("#new-back");return;}for(const s of q.scenarios){for(const n of s.answer)await click(`[data-new-choice="${n}"]`);if(await p.locator('#datagram-trial').count()){await click('#datagram-trial');if(!(await p.locator('#new-status').innerText()).includes('4件中4件成功'))throw Error('stop-and-wait trial failed');}if(await p.locator('#workshop-function-trial').count()){await click('#workshop-function-trial');if(!await p.getByRole('heading',{name:'3件中3件成功'}).count())throw Error('workshop function trial failed');}if(await p.locator('#workshop-dispenser-trial').count()){await click('#workshop-dispenser-trial');if(!await p.getByRole('heading',{name:'２台を別々に使えました'}).count())throw Error('dispenser trial failed');}if(await p.locator('#workshop-contract-trial').count()){await click('#workshop-contract-trial');if(!await p.getByRole('heading',{name:'説明と道具の動きが一致しました'}).count())throw Error('order contract trial failed');}if(await p.locator('#workshop-gate-trial').count()){await click('#workshop-gate-trial');if(!await p.getByRole('heading',{name:'選んだ試験で不具合を見つけました'}).count())throw Error('gate test design failed');}if(await p.locator('#workshop-build-trial').count()){await click('#workshop-build-trial');const title={'counter-build':'ビルドと実行の結果を比べました','counter-debug':'最初に数がずれる場所を見つけました','counter-repair':'修正版の二つの結果を確認できました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('build workbench trial failed');}if(await p.locator('#valley-ledger-trial').count()){await click('#valley-ledger-trial');if(!await p.getByRole('heading',{name:'目的の値を確認できました'}).count())throw Error('ledger I/O trial failed');}if(await p.locator('#valley-recovery-trial').count()){await click('#valley-recovery-trial');if(!await p.getByRole('heading',{name:'成功と失敗の両方で鍵を返せました'}).count())throw Error('ledger recovery trial failed');}if(await p.locator('#gate-policy-trial').count()){await click('#gate-policy-trial');if(!await p.getByRole('heading',{name:'許可・拒否と記録を確かめました'}).count())throw Error('gate policy trial failed');}if(await p.locator('#valley-order-trial').count()){await click('#valley-order-trial');const title=s.operationTrial==='order-io'?'注文と処理結果を受け渡せました':'３つの注文列を正しく処理できました';if(!await p.getByRole('heading',{name:title}).count())throw Error('order program trial failed');}if(await p.locator('#harbor-structure-trial').count()){await click('#harbor-structure-trial');if(!await p.getByRole('heading',{name:'到着順で重複を除けました'}).count())throw Error('cargo structure trial failed');}if(await p.locator('#harbor-manifest-trial').count()){await click('#harbor-manifest-trial');const title={'manifest-shelf':'棚の位置と荷札が合いました','manifest-route':'巡回先を正しくつなげました','manifest-undo':'直前の変更だけを戻せました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('harbor manifest trial failed');}if(await p.locator('#harbor-board-trial').count()){await click('#harbor-board-trial');const title=s.operationTrial==='harbor-format'?'船向けの数の表記になりました':'到着と出発を正しい欄に掲示できました';if(!await p.getByRole('heading',{name:title}).count())throw Error('harbor board trial failed');}if(await p.locator('#guide-release-trial').count()){await click('#guide-release-trial');const title=s.operationTrial==='guide-notices'?'利用条件と出典を確認できました':'二つの窓口で案内を訂正できました';if(!await p.getByRole('heading',{name:title}).count())throw Error('guide release trial failed');}if(await p.locator('#archive-text-trial').count()){await click('#archive-text-trial');if(!await p.getByRole('heading',{name:'目的の結果になりました'}).count())throw Error('archive text trial failed');}if(await p.locator('#archive-style-trial').count()){await click('#archive-style-trial');if(!await p.getByRole('heading',{name:'読みやすい説明と動作がそろいました'}).count())throw Error('archive style trial failed');}if(await p.locator('#archive-algorithm-trial').count()){await click('#archive-algorithm-trial');if(!await p.getByRole('heading',{name:'二つの方法を比べました'}).count())throw Error('archive algorithm trial failed');}if(await p.locator('#archive-search-policy-trial').count()){await click('#archive-search-policy-trial');const title={'search-linear-policy':'順不同の棚で最初の本を探せました','search-binary-policy':'番号順の棚で境目を見つけました','search-cost-policy':'本の冊数と比較回数を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive search policy trial failed');}if(await p.locator('#archive-sort-work-trial').count()){await click('#archive-sort-work-trial');const title={'sort-insertion-work':'同じ値の札の順序を守れました','sort-selection-work':'同じ値の順序が変わる列を見つけました','sort-cost-work':'二つの手順の比較回数を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive sorting work trial failed');}if(await p.locator('#archive-run-sorting-trial').count()){await click('#archive-run-sorting-trial');const title={'detect-natural-runs':'到着順を保つ並びを作れました','merge-run-ties':'同じ番号の到着順を保てました','measure-merge-order':'書き戻す枚数を減らせました','measure-merge-growth':'整列方法ごとの手間を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive run sorting trial failed');}if(await p.locator('#archive-heap-work-trial').count()){await click('#archive-heap-work-trial');const title={'build-heap-work':'最大ヒープを作れました','extract-heap-work':'同じ箱で位置を確定できました','ties-heap-work':'同じ値の順序を確かめました','measure-heap-work':'構築と整え直しの手間を比べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive heap work trial failed');}if(await p.locator('#archive-distribution-trial').count()){await click('#archive-distribution-trial');const title={'count-distribution':'到着順を保って置けました','radix-distribution':'２桁の札を番号順に並べました','bucket-distribution':'箱の中も番号順に整えました','cost-distribution':'仕分けの手間を決める条件が分かりました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive distribution trial failed');}if(await p.locator('#harbor-dependencies-trial').count()){await click('#harbor-dependencies-trial');const title={'harbor-closure':'二つの道をつないで届きました','harbor-round-trip':'出発地へ戻れる道を確かめました','harbor-task-order':'出航準備を順番に進められました','harbor-stopped-work':'循環する作業と待つ作業を見分けました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('harbor dependencies trial failed');}if(await p.locator('#mountain-route-evidence-trial').count()){await click('#mountain-route-evidence-trial');const title={'mountain-fix-distance':'山の村への最短時間を確定しました','mountain-replay-route':'通る順番を復元できました','mountain-all-distances':'返礼のある地図で費用を確かめました','mountain-negative-route':'道がない場合と費用が下がり続ける場合を見分けました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('mountain route evidence trial failed');}if(await p.locator('#mountain-spanning-trial').count()){await click('#mountain-spanning-trial');const title={'grow-mountain-tree':'プリム法で集落をつなげました','join-mountain-trees':'クラスカル法で集落をつなげました','compare-mountain-trees':'二つの目的に合う道を選べました','mountain-tree-forest':'分断された地図で最小全域森を作れました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('mountain spanning work trial failed');}if(await p.locator('#archive-pattern-trial').count()){await click('#archive-pattern-trial');const title={'archive-pattern-prefix':'重なる合図を見つけました','archive-pattern-suffix':'一致した末尾から送り幅を決めました','archive-pattern-letter':'合図にない文字を飛び越せました','archive-pattern-costs':'照合ごとの比較回数を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive pattern work trial failed');}if(await p.locator('#archive-common-trial').count()){await click('#archive-common-trial');const title={'archive-common-candidates':'共通する最も長い並びを見つけました','archive-common-cells':'小さい問いから長さの表を作れました','archive-common-trace':'同じ長さの別の答えを見つけました','archive-common-memory':'同じ問いの答えを使い回せました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive common work trial failed');}if(await p.locator('#archive-regex-trial').count()){await click('#archive-regex-trial');const title={'regex-build-union':'選択と繰り返しを組み立てました','regex-build-optional':'省略と一文字以上の条件を作れました','regex-keep-branches':'次に読める印をすべて見つけました','regex-match-scope':'全体と途中の一致を区別できました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive regex trial failed');}if(await p.locator('#archive-gate-states-trial').count()){await click('#archive-gate-states-trial');const title={'gate-states-start':'最初の候補をすべて見つけました','gate-states-steps':'候補の集合で行き先を決めました','gate-states-accept':'入力を読み終えた状態で判定できました','gate-states-compare':'二つの表の違いを見分けました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive gate state trial failed');}if(await p.locator('#forge-realtime-energy-trial').count()){await click('#forge-realtime-energy-trial');const title={'os-rt-kind':'三つの仕事に必要な約束を分けられました','os-rt-records':'平均と期限を別々に確かめられました','os-rt-policy':'12刻までの期限をすべて守れました','os-rt-admit':'引き受ける量を見直せました','os-rt-drift':'基準の時刻に合わせて合図できました','os-rt-bound':'割込みを含む応答時間を見積もれました','os-rt-lock':'鍵を待つ仕事の遅れを減らせました','os-rt-energy-tight':'期限を守りながら消費を抑えられました','os-rt-energy-high':'早く待機に移る方法を選べました','os-rt-energy-low':'時間の余裕を使って消費を抑えられました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('realtime energy trial failed');}if(await p.locator('#forge-process-communication-trial').count()){await click('#forge-process-communication-trial');const title={'os-ipc-pipe':'届いた印を順番どおり受け取りました','os-ipc-eof':'書き口が閉じたことを確かめて読み終えました','os-ipc-shared':'一つの場所から同じ記録を読めました','os-ipc-order':'二つの値を揃えて渡せました','os-ipc-signal':'通知から二件の記録を確認できました','os-ipc-environment':'起動したときの設定がそれぞれに渡りました','os-ipc-media':'伝言・変数・分館で読み方の違いを確かめました','os-ipc-program':'子を指定どおり起動し、結果を最後まで読めました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('process communication trial failed');}if(await p.locator('#forge-link-and-load-trial').count()){await click('#forge-link-and-load-trial');const title={'os-link-pipeline':'巻物を実行まで順に用意できました','os-link-opt':'短い命令で同じ結果を得られました','os-link-symbol':'呼出し先を一つに決められました','os-link-relative':'置く位置を変えても呼出し先に届きました','os-link-load':'実行に必要な領域と開始位置を用意できました','os-link-shared':'必要な名前がある共有巻物で動かせました','os-link-lazy':'関数を初めて呼ぶときに名前を結べました','os-link-private':'命令を共有して回数は別々に記録できました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('linker trial failed');}if(await p.locator('#forge-memory-layout-trial').count()){await click('#forge-memory-layout-trial');const title={'os-layout-image':'命令と変更する記録を別々に置けました','os-layout-zero':'初めに０になる領域を用意できました','os-layout-lifetime':'呼出しの後も使える箱を残せました','os-layout-fit':'続いた６枠を後の仕事に残せました','os-layout-frames':'連続する二つの仮想頁を割り当てられました','os-layout-buddy':'５枠が入る最小の箱を渡せました','os-layout-merge':'空いた片割れを合わせて８枠に戻せました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('memory layout trial failed');}if(await p.locator('#forge-task-contexts-trial').count()){await click('#forge-task-contexts-trial');const title={'os-task-wait':'材料を待つ間に別の仕事を進められました','os-task-slice':'終わっていない仕事を待ち列に戻せました','os-task-wake':'材料の届いた仕事が実行待ちに戻りました','os-task-context':'止めた仕事の続きから動かせました','os-task-memory':'番地が同じでも別の枠を読めました','os-task-threads':'二つの作業が一つの記録を使えました','os-task-processes':'検査が終わっても窓口は値を使えました','os-task-roles':'受付から装置まで判断を分けられました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('task contexts trial failed');}if(await p.locator('#forge-smp-scheduling-trial').count()){await click('#forge-smp-scheduling-trial');const title={'os-smp-affinity':'控えの取り直しを含めて早く終えられました','os-smp-balance':'空いた炉にも待っていた仕事を回せました','os-smp-small':'１件の仕事を早く始められました','os-smp-failure':'残った炉で次の仕事を受け付けられました','os-smp-read':'更新した炉から最新の値を受け取れました','os-smp-write':'古い写しを無効にして更新できました','os-smp-evict':'写しを外しても最新の値を読めました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('two forges trial failed');}if(await p.locator('#forge-scheduler-policies-trial').count()){await click('#forge-scheduler-policies-trial');const title={'os-policy-response':'新しい仕事を早く始められました','os-policy-short':'完了までの合計時間を短くできました','os-policy-feedback':'待つ前に使った時間も数えられました','os-policy-aging':'修理にも炉を使う順番が来ました','os-policy-shares':'重み１対３で時間を分けられました','os-policy-timer':'１つの時計ですべての予定を知らせました','os-policy-deadline':'どちらの期限にも間に合いました','os-policy-interactive':'旅人に１刻で返事を届けられました','os-policy-late-deadline':'途中で交代して両方の期限を守れました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('forge scheduling trial failed');}if(await p.locator('#valley-parallel-queries-trial').count()){await click('#valley-parallel-queries-trial');const title={'dm-parallel-scan':'６頁を１回ずつ読めました','dm-parallel-average':'すべての荷物の平均を求められました','dm-parallel-join':'すべての一致を１回ずつ集めました','dm-parallel-skew':'組を漏らさず二人に分担できました','dm-parallel-arch':'棚だけを共有する構成を選べました','dm-parallel-time':'二人で早く終えられる場合を選べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('parallel query trial failed');}if(await p.locator('#valley-index-tuning-trial').count()){await click('#valley-index-tuning-trial');const title={'dm-tune-covering':'必要な品名まで索引に載せられました','dm-tune-visibility':'必要な頁の可視性を確かめられました','dm-tune-reads':'検索の多い日に合う索引を選べました','dm-tune-mixed':'よく使う検索用の索引を残せました','dm-tune-writes':'入荷日に必要な書込みを減らせました','dm-tune-copy':'村名の写しを使う費用を比べられました','dm-tune-rename':'村台帳と両方の写しを更新できました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('index tuning trial failed');}if(await p.locator('#valley-query-plans-trial').count()){await click('#valley-query-plans-trial');const title={'dm-plan-access-narrow':'少ない頁で条件に合う荷物を見つけました','dm-plan-access-wide':'索引の１頁を余分に読まずに済みました','dm-plan-range':'区間の中で条件に合う割合を求められました','dm-plan-conjunction':'独立と仮定した見積もりを求められました','dm-plan-join-count':'見積もった組数と実際の組数を比べられました','dm-plan-pipeline':'札を絞って最初の結果から次へ渡せました','dm-plan-outer':'準備済みの依頼がない人も名前を残せました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('query plan trial failed');}if(await p.locator('#valley-query-operators-trial').count()){await click('#valley-query-operators-trial');const title={'dm-op-sort':'出力の枠を残して整列できました','dm-op-sort-cost':'整列に必要な読み書きを求められました','dm-op-project':'村番号を重複なく並べられました','dm-op-projection-cost':'射影の読み書きを見積もれました','dm-op-nested':'全ての候補から一致する組を見つけました','dm-op-merge':'並んだ行を順にたどれました','dm-op-match':'同じ番号から４組を取り出せました','dm-op-hash':'同じ桶から一致する組を見つけました','dm-op-io':'結合にかかる読み書きを比べられました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('query operator trial failed');}if(await p.locator('#valley-ledger-indexes-trial').count()){await click('#valley-ledger-indexes-trial');const title={'dm-index-tree-split':'葉を分けて根から案内できました','dm-index-tree-range':'必要な範囲の鍵がそろいました','dm-index-tree-delete':'残った鍵への案内を保てました','dm-index-static':'桶の追加頁から行を取れました','dm-index-dynamic':'必要な桶だけを分けられました','dm-index-sql-local':'村と束数の両方で候補を絞れました','dm-index-sql-wide':'束数で候補を絞れました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('ledger index trial failed');}if(await p.locator('#valley-ledger-pages-trial').count()){await click('#valley-ledger-pages-trial');const title={'dm-page-parts':'頁の三つの部分が分かりました','dm-page-compact':'札の参照先を保ったまま空きを使えました','dm-page-heap':'空きを再利用して札を見つけました','dm-page-buffer':'変更を失わず次の頁を読み込めました','dm-page-policy':'外せる中で最も古い頁を交換できました','dm-page-design':'追加・一致・範囲の仕事に合う方法を選べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('ledger page trial failed');}if(await p.locator('#valley-map-reduce-trial').count()){await click('#valley-map-reduce-trial');const title={'dm-map-stages':'分担した集計を薬草ごとにまとめられました','dm-map-combine':'件数の違いを含めて平均を出せました','dm-map-second':'薬草別と村全体の束数をそれぞれ出せました','dm-map-increment':'同じ札を二度数えずに追加できました','dm-map-scale':'時間と処理できる量の違いが分かりました','dm-map-fit':'検索と集計に合う方法をそれぞれ選べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('MapReduce trial failed');}if(await p.locator('#valley-document-model-trial').count()){await click('#valley-document-model-trial');const title={'dm-doc-kinds':'表・入れ子・報告文の違いが分かりました','dm-doc-store':'東の村の配達を一つの文書で読めました','dm-doc-key':'番号に対応する控えを取得できました','dm-doc-schema':'配達の控えに合う規則がそろいました','dm-doc-fit':'読む範囲に合わせて保存方法を選べました','dm-doc-crud':'控えの作成・変更・削除を確認できました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('document model trial failed');}if(await p.locator('#valley-er-model-trial').count()){await click('#valley-er-model-trial');const title={'dm-er-concepts':'実体・関係・受付時刻を区別できました','dm-er-diagram':'三つの関係の参加件数を表せました','dm-er-relational':'表の行・列・値域・制約を説明できました','dm-er-village':'複数の冒険者を同じ村に登録できました','dm-er-badge':'一人に一つの紋章を貸し出せました','dm-er-quest':'冒険者と依頼の組を登録できました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('ER model trial failed');}if(await p.locator('#valley-ledger-normalization-trial').count()){await click('#valley-ledger-normalization-trial');const title={'dm-normal-anomalies':'一枚の台帳で起きる３つの困りごとが分かりました','dm-normal-atomic':'各欄に値を一つずつ記録できました','dm-normal-first':'候補キーの一部で決まる村名を見つけました','dm-normal-second':'村番号を通って決まる村名を見つけました','dm-normal-decompose':'元の行と規則を保てました','dm-normal-third':'第３正規形を満たす理由が分かりました','dm-normal-bcnf':'元の行を保ったまま BCNF に分けられました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('ledger normalization trial failed');}if(await p.locator('#valley-ledger-keys-trial').count()){await click('#valley-ledger-keys-trial');const title={'dm-fd-counterexample':'村名の規則に違反する札を見つけました','dm-fd-closure':'村番号から決まる列を見つけました','dm-fd-keys':'省ける列がない二つのキーを見つけました','dm-fd-reference':'村番号が参照する先を確かめました','dm-fd-cover':'同じ意味の短い規則がそろいました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('ledger key trial failed');}if(await p.locator('#valley-lock-orders-trial').count()){await click('#valley-lock-orders-trial');const title={'tx-serial-order':'競合を保った直列順ができました','tx-cycle-order':'競合の矢印の循環を見つけました','tx-view-order':'最後に書いた係が一致しました','tx-growth-order':'二相ロックの順を守れました','tx-strict-order':'取り消す前の値を他の係に見せずに済みました','tx-deadlock-victim':'少ないやり直しで待ちの輪を解けました','tx-deadlock-order':'二人が順に鍵を使えるようになりました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('lock order trial failed');}if(await p.locator('#valley-transaction-rules-trial').count()){await click('#valley-transaction-rules-trial');const title={'tx-acid':'台帳を守る４つの対策がそろいました','tx-dirty':'未確定の束数が見える水準を見つけました','tx-read-committed':'後から確定した束数を読み取れました','tx-snapshot':'同じ時点の台帳から札を読めました','tx-staff':'窓口に担当者が残りました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('transaction rule trial failed');}if(await p.locator('#valley-program-query-trial').count()){await click('#valley-program-query-trial');const title={'sql-host-bind':'村番号と束数をそれぞれ渡せました','sql-host-loop':'返った行の束数を合計できました','sql-host-flow':'処理を終えたカーソルを閉じられました','sql-host-embedded':'埋め込み SQL に二つの値を渡せました','sql-host-correlated':'外側の村を参照する文を見つけました','sql-host-uncorrelated':'内側だけで村番号の集まりを作れました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('host SQL trial failed');}if(await p.locator('#valley-schema-cards-trial').count()){await click('#valley-schema-cards-trial');const title={'sql-stock-schema':'表の５つの決まりが働きました','sql-stock-insert':'新しい在庫の札を保存できました','sql-stock-update':'１枚だけ束数を変更できました','sql-stock-condition':'束数の条件を守って変更できました','sql-stock-update-trigger':'束数が変わったときだけ記録できました','sql-stock-delete-trigger':'取り下げた札を保管できました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('SQL schema trial failed');}if(await p.locator('#valley-query-cards-trial').count()){await click('#valley-query-cards-trial');const title={'sql-join-cards':'村名と束数を取り出せました','sql-projection-cards':'村名を一度ずつ取り出せました','sql-union-cards':'どちらかに届いた村がそろいました','sql-intersect-cards':'両方で届いた村を見つけました','sql-except-cards':'朝だけ届いた村を見つけました','sql-division-cards':'必要な薬草がそろった村を見つけました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('SQL card trial failed');}if(await p.locator('#valley-database-pipeline-trial').count()){await click('#valley-database-pipeline-trial');const title={'db-components':'台帳の担当と役割を確かめました','db-order':'問い合わせを受けて結果を返しました','db-plan':'読むページと返す札を比べました','db-buffer':'残っていたページを使って調べました','db-journal':'在庫と注文の結果がそろいました','db-independence':'台帳を変えても同じ答えが返りました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('valley database pipeline trial failed');}if(await p.locator('#observatory-som-grid-trial').count()){await click('#observatory-som-grid-trial');const title={'som-grid-winner':'入力に最も近いマスを見つけました','som-grid-move':'地図の位置に応じた動きを確かめました','som-grid-schedule':'学習で変わったマスの並び方を確かめました','som-grid-quality':'二つの測り方で地図を比べました','som-grid-read':'新しい花と種名を地図で照らし合わせました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory som grid trial failed');}if(await p.locator('#observatory-soft-clusters-trial').count()){await click('#observatory-soft-clusters-trial');const title={'mixture-model':'二つの分布を重ねる仕組みを確かめました','mixture-expectation':'どちらの源かを割合で見積もりました','mixture-maximization':'見込みの割合を使って源の特徴を更新しました','mixture-repeat':'初め方で変わる結果を比べました','mixture-compare':'一つの組と二つの見込みを比べました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory soft clusters trial failed');}if(await p.locator('#observatory-cluster-map-trial').count()){await click('#observatory-cluster-map-trial');const title={'cluster-map-rounds':'近さと平均で組を作りました','cluster-map-starts':'出発点によって変わる組を比べました','cluster-map-scale':'目盛によって近さが変わりました','cluster-map-number':'三つのまとまり方を比べました','cluster-map-species':'名前と測定値のまとまりを比べました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory cluster map trial failed');}if(await p.locator('#observatory-learned-features-trial').count()){await click('#observatory-learned-features-trial');const title={'learned-forward':'二段の映り方と予測を確かめました','learned-update':'損失から各段の係数を更新しました','learned-curve':'調整とともに損失が変わりました','learned-space':'途中の段で覚えた特徴を調べました','learned-transfer':'特徴を使い回せる範囲を確かめました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory learned features trial failed');}if(await p.locator('#observatory-feature-basis-trial').count()){await click('#observatory-feature-basis-trial');const title={'basis-shapes':'模様を見分ける手がかりを選びました','basis-square':'二乗で両側の水晶を拾いました','basis-curve':'曲がった変化を予測できました','basis-product':'風に応じて温度の効き方が変わりました','basis-assumptions':'同じ手本から違う予測が出る理由を確かめました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory feature basis trial failed');}if(await p.locator('#observatory-tree-votes-trial').count()){await click('#observatory-tree-votes-trial');const title={'tree-votes':'票の重みで判定が変わりました','tree-bagging':'異なる手本から木の判定を合わせました','tree-forest':'くじで選ぶ特徴の違いを確認しました','tree-oob':'訓練に使わなかった札で判定しました','tree-boosting':'誤りを次の木の学習に生かしました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory tree votes trial failed');}if(await p.locator('#observatory-decision-tree-trial').count()){await click('#observatory-decision-tree-trial');const title={'decision-splits':'花の記録を分ける質問を選びました','decision-route':'答えに合わせて葉まで進みました','decision-grow':'木の深さと正解数を比べました','decision-prune':'検証の結果で枝を減らしました','decision-regression':'葉の平均から明るさを予測しました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory decision tree trial failed');}if(await p.locator('#observatory-probability-ranking-trial').count()){await click('#observatory-probability-ranking-trial');const title={'ranking-odds':'予測の点から確率を求めました','ranking-train':'正解に近づくように係数を更新しました','ranking-fit':'検証の損失で候補を選びました','ranking-thresholds':'誤判定と見逃しを比べました','ranking-roc':'しきい値の移り変わりを曲線にしました','ranking-calibration':'順位と確率の違いを確かめました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory ranking trial failed');}if(await p.locator('#observatory-model-search-trial').count()){await click('#observatory-model-search-trial');const title={'search-folds':'訓練と検証の組を入れ替えました','search-grid':'全候補の検証結果から鑑定法を選びました','search-random':'引いた候補を使って鑑定法を選びました','search-refit':'鑑定法を固定して最終テストを行いました','search-groups':'同じ水晶の記録を一緒の組にしました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory search trial failed');}if(await p.locator('#observatory-penalty-tuning-trial').count()){await click('#observatory-penalty-tuning-trial');const title={'penalty-objective':'誤差と罰則を分けて計算しました','penalty-coefficients':'罰則に応じて係数を調整しました','penalty-scale':'目盛や特徴の関係で係数が変わりました','penalty-validation':'別の観測を使って予測を選びました'}[s.operationTrial];if(!title||!await p.getByRole('heading',{name:title}).count())throw Error('observatory penalty trial failed');}if(await p.locator('#observatory-learning-curves-trial').count()){await click('#observatory-learning-curves-trial');const title={'curve-fit':'手本に合いすぎた予測を見つけました','curve-bias':'平均のずれとばらつきを区別しました','curve-samples':'手本の数と二つの成績を比べました','curve-manage':'検証に合わせて手を考えました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('observatory learning curves trial failed');}if(await p.locator('#observatory-prepare-records-trial').count()){await click('#observatory-prepare-records-trial');const title={'prep-observe-scale':'訓練から決めた尺度で比べられました','prep-observe-missing':'欠けた位置を残せました','prep-observe-color':'未登録の色と空欄を区別できました','prep-observe-flow':'訓練とテストの使い方を確かめました','prep-observe-results':'同じ記録で二つの方式を比較しました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('observatory record preparation trial failed');}if(await p.locator('#observatory-lamp-regression-trial').count()){await click('#observatory-lamp-regression-trial');const title={'lamp-regression-task':'回帰で予測する値を決めました','lamp-regression-fit':'誤差に合わせて直線が変わりました','lamp-regression-gradient':'誤差を減らす向きと歩幅を確かめました','lamp-regression-neighbor':'近い手本の平均で予測しました','lamp-regression-error':'数え方で評価が変わりました','lamp-regression-holdout':'訓練になかった明るさを調べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('lamp regression trial failed');}if(await p.locator('#observatory-iris-fieldwork-trial').count()){await click('#observatory-iris-fieldwork-trial');const title={'iris-fieldwork-features':'測定値と予測する種類を決めました','iris-fieldwork-split':'訓練・検証・テストの記録を分けられました','iris-fieldwork-model':'検証で当たった方法を選べました','iris-fieldwork-neighbors':'検証から見る件数を選びました','iris-fieldwork-metrics':'取り置いた記録で誤りを集計しました','iris-fieldwork-leak':'テストの情報が混ざる影響を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('observatory iris fieldwork trial failed');}if(await p.locator('#archive-reductions-trial').count()){await click('#archive-reductions-trial');const title={'reduction-build':'停止に合わせて受理する門を作れました','reduction-direction':'帰着の向きと答えの関係を確かめました','reduction-equivalence':'受理集合の比較で空かを調べました','reduction-problems':'機械によって判定できる範囲が違うと分かりました','reduction-rice':'Rice の定理が当てはまる性質を確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive reductions trial failed');}if(await p.locator('#archive-halting-review-trial').count()){await click('#archive-halting-review-trial');const title={'halt-code':'番号から手順を読み戻せました','halt-build':'鏡と反対に動く手順ができました','halt-diagonal':'両方の答えで矛盾することが分かりました','halt-evidence':'試行の打ち切りと個別の根拠を区別しました','halt-brief':'文庫長に鏡の限界を伝えました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive halting review trial failed');}if(await p.locator('#archive-pumping-trial').count()){await click('#archive-pumping-trial');const title={'pump-order':'門と自分が選ぶ順番を確かめました','pump-regular':'有限状態では二色の個数を保てませんでした','pump-context':'山札の補題でも三色の個数を保てませんでした','pump-contrast':'伸縮できる分け方を見つけました','pump-converse':'補題に合っても正規とは限らないことを確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive pumping trial failed');}if(await p.locator('#archive-models-trial').count()){await click('#archive-models-trial');const title={'models-memory':'門が覚えられることを比べました','models-regular':'状態と文法の両方で確かめました','models-tapes':'山札と帯の動きで違いを確かめました','models-halting':'停止と試行の打ち切りを区別しました','models-inclusion':'四つの言語の範囲を比べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive formal models trial failed');}if(await p.locator('#archive-list-scrolls-trial').count()){await click('#archive-list-scrolls-trial');const title={'listing-recognize':'受理と停止の違いを確かめました','listing-schedule':'止まらない巻物があっても調べられました','listing-search':'見つかったときに受理できました','listing-grammar':'受理した巻物の印だけが残りました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive listing scrolls trial failed');}if(await p.locator('#archive-copy-tape-trial').count()){await click('#archive-copy-tape-trial');const title={'tape-copy-mark':'複写した印に目印を付けました','tape-copy-carry':'区切りの先に印を写せました','tape-copy-restore':'複写を残して元の印を戻しました','tape-copy-extend':'入力の外に書くときの動きを確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive copy tape trial failed');}if(await p.locator('#archive-bounded-scroll-trial').count()){await click('#archive-bounded-scroll-trial');const title={'bounded-mark-three':'帯の中で三色を照合しました','bounded-derive-three':'書き換えの札で aabbcc を作れました','bounded-compare-three':'空の列の扱いを見分けました','bounded-search-three':'どこまで調べればよいか確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive bounded scroll trial failed');}if(await p.locator('#archive-mirror-rules-trial').count()){await click('#archive-mirror-rules-trial');const title={'mirror-select-start':'文法の開始変数を決めました','mirror-pair-moves':'札を積む動きと取る動きを組にしました','mirror-join-paths':'同じ状態を境目に道をつなぎました','mirror-compare-grammar':'門と文法が通す並びを比べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive mirror rules trial failed');}if(await p.locator('#archive-state-elimination-trial').count()){await click('#archive-state-elimination-trial');const title={'bridge-add-ends':'入口と出口を分けられました','bridge-eliminate-b':'B を経由する道をまとめました','bridge-eliminate-a':'門の表を一枚の式にできました','bridge-compare-order':'二つの式が通す並びを比べました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive state elimination trial failed');}if(await p.locator('#archive-nested-trial').count()){await click('#archive-nested-trial');const title={'nested-do-stack':'正しい入れ子だけを通せました','nested-do-grammar':'入れ子の文法を組み立てました','nested-grammar-stack':'文法の規則を山札で確かめました','nested-stack-bound':'積める深さによる違いを確かめました'}[s.operationTrial];if(!await p.getByRole('heading',{name:title}).count())throw Error('archive nested trial failed');}await completeNewStage(s);}await click('#finish');await click('#new-back');};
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
  stage='climax';await dismiss();await p.getByRole('button',{name:'これまでの出来事を見る'}).click();await p.getByRole('button',{name:/各地をつなぐ集い/}).click();const steps=await p.evaluate(async()=>(await import('./src/story-climax.js')).climaxSteps);for(let i=0;i<steps.length;i++){await click(`[data-climax-action="${steps[i].answer}"]`);if(i===steps.length-1||steps[i+1].quest!==steps[i].quest)await click('#climax-continue');}if(!(await p.locator('.scene').innerText()).includes('各地のお手伝いを二つずつ終えると、祭りの知らせが届きます。'))throw Error('新しい旅先を選ぶ前に祭りの準備の説明が表示されません');await click('#climax-finish');
  stage='four-regions';if(await p.locator('#unlock-map').count())await p.locator('#unlock-map').click();if(!(await p.locator('.travel-scene').innerText()).includes('今いる場所：風待ちの駅'))throw Error('集いの後に旅の出発地点が変わりました');const regions=await p.evaluate(async()=>{const m=await import('./src/four-regions.js'),needed={garden:'garden-sets',observatory:'observatory-evaluate',tailor:'tailor-testing',guide:'guide-access'};return m.fourRegionIds.map(region=>{const entries=Object.entries(m.fourRegions[region].quests),chosen=entries.slice(0,2),required=entries.find(([id])=>id===needed[region]);if(required&&!chosen.some(([id])=>id===required[0]))chosen.push(required);return {region,quests:chosen.map(([id,q])=>({id,answers:q.scenarios.map(s=>s.answer)}))};});});
  for(const [index,r] of regions.entries()){if(index)await click('#travel');await click(`[data-travel-place="${r.region}"]`);await click('#travel-depart');for(const q of r.quests){await choose(r.region,q.id,`[data-four-quest="${q.id}"]`);for(const answer of q.answers){for(const i of answer)await click(`[data-four-choice="${i}"]`);await click('#four-check');}await click('#finish');await click('#four-back');}const extra={garden:'garden-mosaic',observatory:'observatory-devices',guide:'guide-privacy'}[r.region];if(extra)await newQuest(extra);if(r.region==='garden'){await newQuest('garden-output-works');await newQuest('garden-frame-works');await newQuest('garden-media-choices');await newQuest('garden-sampling-studio');await newQuest('garden-color-perception');await newQuest('garden-viewing-geometry');await newQuest('garden-vision-access');await newQuest('garden-exhibit-sources');await newQuest('garden-display-controls');await newQuest('garden-subspace-paths');await newQuest('garden-nullspace-lights');await newQuest('garden-projected-light');await newQuest('garden-compress-patterns');await newQuest('garden-bend-path');await newQuest('garden-mirror-directions');await newQuest('garden-delivery-ledger');await newQuest('garden-flower-routes');await newQuest('garden-infinite-patterns');await newQuest('garden-trellis-recurrences');await newQuest('garden-tile-proofs');await newQuest('garden-feast-counts');await newQuest('garden-notice-logic');await newQuest('garden-loan-logic');await newQuest('garden-path-graphs');await newQuest('garden-growth-orders');}if(r.region==='guide'){await newQuest('guide-release-duty');await newQuest('guide-platform-budgets');await newQuest('guide-platform-io');await newQuest('guide-platform-workbench');await newQuest('guide-web-counter');await newQuest('guide-sign-study');await newQuest('guide-study-findings');await newQuest('guide-study-plan');await newQuest('guide-notice-arguments');await newQuest('guide-community-notices');await newQuest('guide-ethical-lenses');await newQuest('guide-notice-review');await newQuest('guide-bridge-briefing');await newQuest('guide-relay-team');await newQuest('guide-technical-manual');await newQuest('guide-travel-data');await newQuest('guide-private-reports');await newQuest('guide-privacy-context');await newQuest('guide-research-privacy');await newQuest('guide-public-notices');await newQuest('guide-release-quality');await newQuest('guide-safety-dissent');await newQuest('guide-work-conditions');await newQuest('guide-mentored-work');await newQuest('guide-credentials-codes');await newQuest('guide-technology-values');await newQuest('guide-ewaste-policy');await newQuest('guide-lantern-lifecycle');await newQuest('guide-system-footprint');await newQuest('guide-river-observations');await newQuest('guide-context-directions');await newQuest('guide-notice-exposure');await newQuest('guide-accessible-services');await newQuest('guide-civic-review');await newQuest('guide-network-access');await newQuest('guide-rights-exhibit');await newQuest('guide-invention-policy');await newQuest('guide-license-choices');await newQuest('guide-open-repair');await newQuest('guide-reading-permissions');await newQuest('guide-source-review');await newQuest('guide-training-sources');await newQuest('guide-cross-border-rights');await newQuest('guide-reading-controls');await newQuest('guide-market-services');await newQuest('guide-message-market');await newQuest('guide-workforce-access');await newQuest('guide-attention-consent');await newQuest('guide-identity-registration');await newQuest('guide-access-workshop');await newQuest('guide-team-review');await newQuest('guide-shared-terminology');await newQuest('guide-learning-routes');await newQuest('guide-structural-routes');await newQuest('guide-computing-contributors');await newQuest('guide-festival-cultures');await newQuest('guide-trusted-reports');await newQuest('guide-service-continuity');await newQuest('guide-incident-evidence');await newQuest('guide-access-law');await newQuest('guide-workplace-safeguards');await newQuest('guide-release-safeguards');await newQuest('guide-cross-border-safeguards');}if(r.region==='observatory'){await newQuest('observatory-iris-fieldwork');await newQuest('observatory-lamp-regression');await newQuest('observatory-prepare-records');await newQuest('observatory-learning-curves');await newQuest('observatory-penalty-tuning');await newQuest('observatory-model-search');await newQuest('observatory-probability-ranking');await newQuest('observatory-decision-tree');await newQuest('observatory-tree-votes');await newQuest('observatory-feature-basis');await newQuest('observatory-learned-features');await newQuest('observatory-cluster-map');await newQuest('observatory-soft-clusters');await newQuest('observatory-som-grid');await newQuest('observatory-cloud-model');await newQuest('observatory-lamp-counts');await newQuest('observatory-clock-waits');await newQuest('observatory-bell-conditions');await newQuest('observatory-lamp-averages');await newQuest('observatory-forecast-tools');await newQuest('observatory-wind-records');await newQuest('observatory-brightness-inference');await newQuest('observatory-curve-fit');await newQuest('observatory-pattern-summary');await newQuest('observatory-sample-plans');await newQuest('observatory-lamp-test');await newQuest('observatory-light-limits');await newQuest('observatory-pulse-rates');await newQuest('observatory-stream-integrals');await newQuest('observatory-orbit-lights');await newQuest('observatory-taylor-lamps');await newQuest('observatory-beam-gradient');await newQuest('observatory-lens-balance');await newQuest('observatory-wind-simulation');await newQuest('observatory-mirror-arm');}}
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
  stage='endgame';await choose('garden','garden-shelter','[data-four-quest="garden-shelter"]');for(const answer of [[1,2,3],[2],[1]]){for(const i of answer)await click(`[data-four-choice="${i}"]`);await click('#four-check');}await click('#finish');await click('#four-back');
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
