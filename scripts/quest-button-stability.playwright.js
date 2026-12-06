async (page, capture = async () => {}) => {
 const url = new URL('./', page.url()).href;
 const cases = {
  forest: ['[data-command]', '[data-command]', '#execute'],
  branch: ['[data-command]', '[data-command]', '#execute'],
  'city-queue': ['#queue-put', '#queue-put', '#queue-put', '[data-take="A"]'],
  'archive-search': ['[data-mid-action="pick:0"]'],
  'archive-search-lab': ['[data-shelf="0"]', '[data-shelf="1"]'],
  'archive-filter': ['[data-mid-action="book"]', '[data-mid-action="test"]'],
  'windmill-lamp': ['[data-mid-action="OR"]', '[data-mid-action="test"]'],
  'windmill-order': ['[data-mid-action]:enabled'],
  'data-filter': ['[data-expansion-action^="pick:"]', '[data-expansion-action="check"]'],
  'data-join': ['[data-expansion-action="A:10"]'],
  'tower-forward': ['[data-tg-action$=":east"]', '[data-tg-action$=":west"]'],
  'harbor-message': ['[data-point="fog"]'],
  'world-finale': ['[data-climax-action]'],
  'garden-logic': ['#garden-gate-test', '#garden-gate-red', '#garden-gate-test'],
  'harbor-work-span': ['[data-group-choice]', '.task-submit button:not(#new-check)'],
  'workshop-expressions': ['[data-experiment-action]:not([data-experiment-action="run"])', '[data-experiment-action="run"]'],
  'valley-transaction-rules': ['[data-group-choice], [data-new-choice], [data-experiment-action]', '#new-check:enabled, [data-experiment-action="run"]'],
  'tower-programmable-relay': ['[data-experiment-action]:not([data-experiment-action="run"])', '[data-experiment-action="run"]'],
  'workshop-flower-lab': ['[data-flower-add]', '[data-flower-add]', '[data-flower-add]', '#flower-start'],
  'workshop-refactor-structure': ['[data-refactor-action]:enabled'],
  'tower-queue-lab': ['[data-queue-action]:enabled'],
  'archive-strings-split': ['[data-strings-op]:enabled'],
  'archive-expression-precedence': ['[data-expression-action="merge:1:*"]'],
  'harbor-rendezvous-free': ['[data-rendezvous-action="step:A"]', '[data-rendezvous-action="step:B"]'],
  'harbor-lock': ['[data-coop="A"]', '[data-coop="A"]'],
  'mountain-primroads-forest': ['[data-primroads-action="edge:AC"]', '[data-primroads-action="edge:BC"]'],
  'garden-depth-painter': ['[data-depth-action^="draw:"]', '[data-depth-action^="draw:"]:enabled'],
  'gate-injection-concat': ['[data-injection-action]:enabled'],
  'city-depflow-line': ['[data-depflow-action^="task:"]:enabled'],
  'valley-shardjourney-parity': ['[data-shardjourney-action="place:K1:left"]'],
  'forge-pages-lab': ['[data-page="unmapped"]', '[data-page="frame:2"]'],
  'station-schedule-lab': ['[data-scheduling="run:B"]', '[data-scheduling="run:A"]'],
  'observatory-forecast-lab': ['[data-forecast="sun"]'],
  'observatory-errors-lab': ['[data-forecast="miss"]'],
  'guide-accessibility-lab': ['[data-guide-choice="button"]', '#guide-preview'],
  'gate-availability-single': ['[data-availability-action="tick:none"]', '[data-availability-action="tick:none"]'],
  'tower-name-lab': ['[data-name-action="cache"]'],
  'mountain-connect': ['[data-mountain-next]:enabled'],
  'tailor-validation': ['[data-validation="try:1"]', '[data-validation="try:2"]'],
  'valley-integrity-lab': ['[data-integrity="parcel:A:20"]'],
  'gate-paths-lab': ['[data-path^="test:"]', '[data-path="guard:back"]'],
  'archive-stack-stack': ['[data-stack-action="peek"]', '[data-stack-action="pop"]'],
  'observatory-lightintegral-compare': ['[data-lightintegral-action="add:left"]', '[data-lightintegral-action="add:right"]'],
  'observatory-reward-safe': ['[data-reward-route-action="act:safe"]'],
  'observatory-agent-rule': ['[data-agent-action="set:sun:shelter"]', '[data-agent-action="test:sun"]'],
  'archive-avlbranches-ll': ['[data-avlbranches-action="insert"]', '[data-avlbranches-action="insert"]'],
  'mountain-astar-astar': ['[data-astar-guide-action="visit:B"]'],
  'tower-events-toggle': ['[data-events-action="rule:on"]', '[data-events-action="press"]'],
  'forge-lampneg-and': ['[data-lampneg-action="row:0:yes"]'],
  'archive-bayesscrolls-training': ['[data-bayesscrolls-action="doc:0"]', '[data-bayesscrolls-action="doc:1"]'],
  'archive-scrollretrieval-narrow': ['[data-scrollretrieval-action="toggle:a"]', '[data-scrollretrieval-action="toggle:a"]'],
  'valley-query-lab': ['[data-record="select:A"]', '[data-record="select:B"]'],
  'valley-tables-lab': ['[data-table="choose:10"]', '[data-table="choose:20"]'],
  'tower-clockjourney-even': ['[data-clockjourney-action="observe:send"]', '[data-clockjourney-action="observe:server"]'],
  'observatory-foldchoice-test': ['[data-foldchoice-action="fold:A:1"]', '[data-foldchoice-action="fold:B:1"]'],
  'forge-forktales-private': ['[data-forktales-action="do:fork"]'],
  'forge-cacheways-compare': ['[data-cacheways-action="direct:set:0"]', '[data-cacheways-action="direct:miss"]'],
  'garden-image-resample': ['[data-resample="cell:0"]'],
  'guide-requirements-agreement': ['[data-requirements-action="question:records"]'],
  'tower-datagram-rules': ['[data-new-choice]'],
 };
 const fixedButtons = {
  'city-queue': ['queue-put', 'data-take=A', 'data-take=B', 'data-take=C', 'data-take=D'],
  'archive-expression-precedence': ['data-expression-action=merge:1:*'],
  'harbor-rendezvous-free': ['data-rendezvous-action=step:A', 'data-rendezvous-action=step:B'],
  'city-depflow-line': ['data-depflow-action=task:A', 'data-depflow-action=task:B', 'data-depflow-action=task:C'],
  'garden-depth-painter': ['data-depth-action=check'],
  'valley-shardjourney-parity': ['data-shardjourney-action=place:K1:left', 'data-shardjourney-action=place:K1:right'],
 };
 const results = [];
 for (const viewport of [{width:1280,height:800}, {width:390,height:844}]) {
  const context = await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
  const p = await context.newPage(), errors = [];
  p.setDefaultTimeout(3000);
  p.on('pageerror', error => errors.push(error.message));
  p.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  p.on('response', response => { if (response.status() === 404) errors.push(response.url()); });
  try {
   await p.goto(url);
   const saves = await p.evaluate(async ids => {
    const [{questDefinitions,gatheringQuest},{climaxSteps},{travelIds}] = await Promise.all([
     import('./src/quest-registry.js'), import('./src/story-climax.js'), import('./src/travel-map.js'),
    ]);
    const completed = [...questDefinitions.keys()].filter(id => id !== 'workshop-opening');
    return Object.fromEntries(ids.map(id => {
     const {view,activeField} = questDefinitions.get(id) ?? gatheringQuest;
     const climax = id === gatheringQuest.id;
     if(id==='city-queue')return [id,{place:'city-guild',program:['forward','forward'],executed:true,
      completed:['forest','branch','loop'],mapVisited:['workshop','city']}];
     return [id,{program:['forward','forward'],executed:true,mapVisited:travelIds,place:view,
      completed:completed.filter(item => item !== id),storyClimaxComplete:!climax,
      storyClimaxHistory:climax?[]:climaxSteps.map(step => step.answer),fourFestivalSeen:!climax,
      ...(activeField?{[activeField]:id}:{}),...(id==='branch'?{activeQuest:id}:{})}];
    }));
   },Object.keys(cases));
   const measure = () => p.evaluate(() => {
    const buttons = {};
    for (const button of document.querySelectorAll('#app button, #app input[type="checkbox"], #app input[type="radio"]')) {
     if (!button.getClientRects().length || button.closest('dialog') || getComputedStyle(button).visibility==='hidden') continue;
     const data = [...button.attributes].find(attribute =>
      attribute.name.startsWith('data-') && attribute.name !== 'data-lab-key');
     const key = button.id || (data && `${data.name}=${data.value}`);
     if (!key || button.matches('[data-remove]')) continue;
     const {x,y} = button.getBoundingClientRect();
     buttons[key] = [x+scrollX,y+scrollY];
    }
    const visual = document.querySelector('.lab-context');
    return {buttons,overflow:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth),
     clipped:visual?visual.scrollHeight-visual.clientHeight:0};
   });
   for (const [id,actions] of Object.entries(cases)) {
    const differences = [], initialErrors = errors.length;
    let maxX = 0, maxY = 0;
    try {
     await p.evaluate(save => localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify(save)),saves[id]);
     await p.reload();
     await p.locator('#continue').click();
     if(id==='city-queue')await p.locator('[data-city-quest="city-queue"]').click();
     await p.locator('#app h1').waitFor();
     for (const selector of actions) {
      const action = p.locator(selector).first();
      await action.scrollIntoViewIfNeeded();
      const before = await measure();
      await action.click();
      if (selector === '#execute') await p.locator('.step-feedback').waitFor();
      const after = await measure();
      if (after.overflow || after.clipped>1) differences.push({selector,overflow:after.overflow,clipped:after.clipped});
      for (const key of fixedButtons[id]??[]) {
       if (!before.buttons[key] || !after.buttons[key]) differences.push({selector,missing:key});
      }
      for (const [key,[x,y]] of Object.entries(before.buttons)) {
       const next = after.buttons[key];
       if (!next) continue;
       const dx=next[0]-x, dy=next[1]-y;
       maxX=Math.max(maxX,Math.abs(dx));
       maxY=Math.max(maxY,Math.abs(dy));
       if (Math.abs(dx)>2 || Math.abs(dy)>2) differences.push({selector,key,dx,dy});
      }
     }
     await capture(p,id,viewport);
    } catch (error) {
     differences.push({error:String(error),heading:await p.locator('#app h1').textContent().catch(()=>null),
      buttons:Object.keys((await measure()).buttons)});
    }
    results.push({width:viewport.width,id,maxX,maxY,differences,errors:errors.slice(initialErrors)});
   }
  } finally { await context.close(); }
 }
 return {ok:results.every(({differences,errors}) => !differences.length && !errors.length),results};
}
