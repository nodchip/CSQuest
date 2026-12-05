async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  p.setDefaultTimeout(7500);
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs',
     'workshop-debug-repair','workshop-program-tools','workshop-grammar-trees','workshop-passing-lanterns','workshop-lantern-meanings','workshop-memory-rooms','workshop-call-frames','workshop-machine-shelves','workshop-named-methods','workshop-starting-tools','workshop-recompiling-tools','workshop-exchanged-tiles','workshop-guest-machines','workshop-shared-reductions','workshop-four-trays','workshop-three-styles','workshop-gathered-lanterns','workshop-shared-mailbox','workshop-shared-counter','workshop-ordered-crafts','workshop-quiet-relays','workshop-two-tower-accord','workshop-waiting-results','workshop-guarded-tray','workshop-ordered-memory','workshop-joined-batches','workshop-archive-api','workshop-packet-load','workshop-compute-places','workshop-tile-addresses','workshop-travelling-code','workshop-machine-trays','workshop-branching-machine','workshop-compiler-checks','workshop-joined-definitions','workshop-bounded-claims','workshop-possible-aliases','workshop-flow-rounds','workshop-possible-branches','workshop-two-inspections','workshop-intervening-calls','workshop-independent-iterations','workshop-lock-evidence','workshop-two-machine-codes','workshop-agreed-call-slots','workshop-less-machine-work','workshop-reviewed-suggestions','workshop-copper-route','workshop-three-rule-actions','workshop-restarted-routes','workshop-two-character-tools','workshop-modelled-machines','workshop-writing-as-pattern-or-rule','workshop-checked-stock-rules','workshop-task-languages','workshop-parallel-workrooms','workshop-changing-language-needs','workshop-consistent-defaults','workshop-defined-rounds',"workshop-send-one-request-to-different-machines","workshop-parts-of-a-computer","workshop-sum-and-carry-gates","workshop-layers-of-a-tool","workshop-requests-across-a-bridge","workshop-trace-the-ledger-failure","workshop-overlapping-workbench-steps","workshop-more-hands-more-panels","workshop-signals-and-marks","workshop-a-clock-to-keep-bits","workshop-gate-through-one-shift","workshop-one-state-from-many-trails","workshop-machines-keeping-their-place","workshop-count-the-same-panels","workshop-four-orders-at-the-counters","workshop-give-each-job-enough","workshop-make-a-clock-for-jobs","workshop-choose-what-the-queue-should-protect","workshop-which-copy-should-we-read","workshop-measures-that-answer-the-question","workshop-benchmarks-from-guild-orders","workshop-follow-the-cycles","workshop-the-work-that-cannot-be-shared","workshop-how-much-more-work","workshop-track-the-slow-path","workshop-listen-for-the-busy-step","workshop-test-one-ledger-setting","workshop-did-we-actually-time-the-work","workshop-where-the-failure-begins","workshop-which-light-stays-on","workshop-send-the-same-request-once-more","workshop-repair-the-altered-mark","workshop-keep-a-spare-ledger","workshop-record-before-moving-the-shelf","workshop-choose-which-check-to-pay-for","workshop-three-ways-a-service-can-fail","workshop-seal-the-message-and-check-its-source","workshop-different-locks-for-different-doors","workshop-which-guard-notices-what","workshop-design-the-shared-depot","workshop-three-systems-three-jobs","workshop-whose-work-may-we-share","workshop-share-with-the-right-terms","workshop-read-the-incident-before-naming-it","workshop-an-operating-system-between-tools","workshop-the-same-system-in-different-places","workshop-choose-a-plan-for-each-machine","workshop-keep-an-old-tool-working-in-a-new-shop","workshop-before-the-gate-starts-working","workshop-protect-the-layer-under-the-system","workshop-work-from-the-command-line","workshop-fit-the-pieces-of-an-operating-system","workshop-refer-to-a-shared-resource","workshop-ask-the-system-through-its-interface","workshop-a-clock-that-returns-the-bench","workshop-guard-the-tools-and-their-maps","workshop-let-the-bell-return-the-work","workshop-return-the-ledger-through-the-gate","workshop-measure-the-cost-of-crossing-the-gate","workshop-check-who-may-change-the-ledger","workshop-share-the-bench-or-send-a-note","workshop-keep-both-ledger-increments","workshop-give-the-next-worker-a-turn","workshop-keep-two-forges-working-safely","workshop-wait-for-the-apprentice-to-finish","workshop-lend-the-tools-in-a-safe-order","workshop-share-the-workbench-slots","workshop-reserve-the-last-item-once","workshop-choose-how-to-guard-shared-drawers","workshop-keep-the-access-paths-safe","workshop-restore-after-a-maintenance-notice","workshop-read-the-credential-and-check-the-permission","workshop-who-guards-each-room-of-the-machine","workshop-find-where-each-page-is-kept","workshop-keep-only-authorized-pages","workshop-fit-the-busy-ledgers-in-fast-memory","workshop-finish-the-table-with-fewer-page-loads","workshop-copy-a-page-only-when-it-changes","workshop-keep-the-deliveries-moving","workshop-choose-the-shelf-behind-the-storage"];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/仕事を装置へつなぐ/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const quest=p.getByRole('button',{name:/返事のない装置を確認して、品を二度送らずに戻す/});
   const act=action=>p.locator('[data-experiment-action="'+action+'"]').click();
   const status=p.locator('#experiment-status');
   await resume();await open();await quest.click();
   const run=p.locator('[data-experiment-action="run"]');
   await p.locator('[data-experiment-action]').first().waitFor();
   stage='operate and recover ledgers and deliveries';
   if(await p.locator('#new-check').count())throw Error('the untried scene can advance');
   const trials=[
    [[["retry"],"状態を確かめましょう"],[["inspect","collect"],"答えを受け取りました"],[["case:stuck","inspect","quiesce","reset","retry","collect"],"答えを受け取りました"]],
    [[["mode:always","delivery:received","run"],"品を出した回数 2"],[["mode:number","run"],"品を出した回数 1"],[["delivery:lost","run"],"届いた札 1枚、品を出した回数 1"]],
    [[["order:ahead","run"],"古い返事が届いた先 次の仕事"],[["order:after","run"],"古い返事が届いた先 前の仕事"]],
    [[["inspect","quiesce","reset","retry"],"返事が来ません"],[["inspect","report"],"状態を受付に知らせました"],[["case:removed","inspect","report"],"状態を受付に知らせました"]]
   ];
   const explanations=["西の運搬台は読取りを終えていたので、用意された答えを受け取れます","札のたびに品を出すと、最初の7番が済んでいた場合に同じ品を二度出します","古い返事が届く前に箱を次へ渡すと、次の仕事がその返事を受け取ります","東の台は準備し直しても応答がなく、南の台は作業台から外れています"];
   for(const [i,comparisons] of trials.entries()){
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(action==='run'){
       await run.focus();
       await p.keyboard.press('Space');
      }else await act(action);
     }
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected+' in '+await status.innerText());
     if(j===0&&await p.locator('#new-check').count())throw Error('scene advanced after one observation');
     if(i===0&&j===0){
      await resume();
      await p.locator('[data-experiment-action]').first().waitFor();
      if(!(await status.innerText()).includes(expected))throw Error('the saved observation was lost');
     }
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
    await p.locator('#new-check').click();
    const reason=p.locator('#new-reason');
    await reason.waitFor();
    if(!(await reason.innerText()).includes(explanations[i]))throw Error('missing explanation: '+explanations[i]);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes("再試行する回数を決めます"))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-recover-a-delivery-without-duplicating-it.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
