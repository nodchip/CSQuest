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
     'workshop-debug-repair','workshop-program-tools','workshop-grammar-trees','workshop-passing-lanterns','workshop-lantern-meanings','workshop-memory-rooms','workshop-call-frames','workshop-machine-shelves','workshop-named-methods','workshop-starting-tools','workshop-recompiling-tools','workshop-exchanged-tiles','workshop-guest-machines','workshop-shared-reductions','workshop-four-trays','workshop-three-styles','workshop-gathered-lanterns','workshop-shared-mailbox','workshop-shared-counter','workshop-ordered-crafts','workshop-quiet-relays','workshop-two-tower-accord','workshop-waiting-results','workshop-guarded-tray','workshop-ordered-memory','workshop-joined-batches','workshop-archive-api','workshop-packet-load','workshop-compute-places','workshop-tile-addresses','workshop-travelling-code','workshop-machine-trays','workshop-branching-machine','workshop-compiler-checks','workshop-joined-definitions','workshop-bounded-claims','workshop-possible-aliases','workshop-flow-rounds','workshop-possible-branches','workshop-two-inspections','workshop-intervening-calls','workshop-independent-iterations','workshop-lock-evidence','workshop-two-machine-codes','workshop-agreed-call-slots','workshop-less-machine-work','workshop-reviewed-suggestions','workshop-copper-route','workshop-three-rule-actions','workshop-restarted-routes','workshop-two-character-tools','workshop-modelled-machines','workshop-writing-as-pattern-or-rule','workshop-checked-stock-rules','workshop-task-languages','workshop-parallel-workrooms','workshop-changing-language-needs','workshop-consistent-defaults','workshop-defined-rounds',"workshop-move-a-value-without-changing-it","workshop-parts-of-a-computer","workshop-sum-and-carry-gates","workshop-layers-of-a-tool","workshop-requests-across-a-bridge","workshop-trace-the-ledger-failure","workshop-overlapping-workbench-steps","workshop-more-hands-more-panels","workshop-signals-and-marks","workshop-a-clock-to-keep-bits","workshop-gate-through-one-shift","workshop-one-state-from-many-trails","workshop-machines-keeping-their-place","workshop-count-the-same-panels","workshop-four-orders-at-the-counters","workshop-give-each-job-enough","workshop-make-a-clock-for-jobs","workshop-choose-what-the-queue-should-protect","workshop-which-copy-should-we-read","workshop-measures-that-answer-the-question","workshop-benchmarks-from-guild-orders","workshop-follow-the-cycles","workshop-the-work-that-cannot-be-shared","workshop-how-much-more-work","workshop-track-the-slow-path","workshop-listen-for-the-busy-step","workshop-test-one-ledger-setting","workshop-did-we-actually-time-the-work","workshop-where-the-failure-begins","workshop-which-light-stays-on","workshop-send-the-same-request-once-more","workshop-repair-the-altered-mark","workshop-keep-a-spare-ledger","workshop-record-before-moving-the-shelf","workshop-choose-which-check-to-pay-for","workshop-three-ways-a-service-can-fail","workshop-seal-the-message-and-check-its-source","workshop-different-locks-for-different-doors","workshop-which-guard-notices-what","workshop-design-the-shared-depot","workshop-three-systems-three-jobs","workshop-whose-work-may-we-share","workshop-share-with-the-right-terms","workshop-read-the-incident-before-naming-it","workshop-an-operating-system-between-tools","workshop-the-same-system-in-different-places","workshop-choose-a-plan-for-each-machine","workshop-keep-an-old-tool-working-in-a-new-shop","workshop-before-the-gate-starts-working","workshop-protect-the-layer-under-the-system","workshop-work-from-the-command-line","workshop-fit-the-pieces-of-an-operating-system","workshop-refer-to-a-shared-resource","workshop-ask-the-system-through-its-interface","workshop-a-clock-that-returns-the-bench","workshop-guard-the-tools-and-their-maps","workshop-let-the-bell-return-the-work","workshop-return-the-ledger-through-the-gate","workshop-measure-the-cost-of-crossing-the-gate","workshop-check-who-may-change-the-ledger","workshop-share-the-bench-or-send-a-note","workshop-keep-both-ledger-increments","workshop-give-the-next-worker-a-turn","workshop-keep-two-forges-working-safely","workshop-wait-for-the-apprentice-to-finish","workshop-lend-the-tools-in-a-safe-order","workshop-share-the-workbench-slots","workshop-reserve-the-last-item-once","workshop-choose-how-to-guard-shared-drawers","workshop-keep-the-access-paths-safe","workshop-restore-after-a-maintenance-notice","workshop-read-the-credential-and-check-the-permission","workshop-who-guards-each-room-of-the-machine","workshop-find-where-each-page-is-kept","workshop-keep-only-authorized-pages","workshop-fit-the-busy-ledgers-in-fast-memory","workshop-finish-the-table-with-fewer-page-loads","workshop-copy-a-page-only-when-it-changes","workshop-keep-the-deliveries-moving","workshop-choose-the-shelf-behind-the-storage","workshop-send-one-request-to-different-machines","workshop-recover-a-delivery-without-duplicating-it","workshop-read-the-ledger-with-the-right-mode","workshop-find-the-file-behind-the-shared-path","workshop-choose-how-to-place-the-ledger-pages","workshop-make-room-for-the-next-ledger","workshop-follow-a-name-to-the-right-ledger","workshop-open-different-shelves-through-one-place","workshop-save-an-older-version-in-a-separate-place","workshop-use-the-right-view-of-a-file","workshop-recover-the-last-committed-ledger","workshop-read-the-new-ledger-from-across-the-valley","workshop-keep-the-spare-ledger-encrypted","workshop-restore-the-archive-from-a-checked-copy","workshop-give-each-workroom-the-power-it-needs","workshop-align-two-maps-before-opening-a-box","workshop-make-a-workroom-inside-a-workroom","workshop-run-the-same-plan-with-different-tools","workshop-measure-what-the-virtual-workroom-adds","workshop-keep-the-host-and-each-guest-protected","workshop-choose-who-runs-the-virtual-machine","workshop-keep-the-harbor-lights-available","workshop-rebuild-one-missing-shelf","workshop-send-the-same-order-without-doubling-it","workshop-check-the-memory-before-the-next-error","workshop-check-the-catalog-before-reopening","workshop-restore-the-record-and-resume-safely","workshop-restart-only-the-stalled-work","workshop-check-the-public-repair-notice","workshop-maintain-the-host-and-each-guest","workshop-decide-what-maintenance-to-pay-for","workshop-move-before-the-old-support-ends","workshop-build-a-circuit-that-follows-the-inputs","workshop-build-a-clocked-calculation-bench","workshop-check-the-circuit-after-wiring","workshop-prepare-two-transfers-for-one-clock","workshop-wait-until-the-signal-can-arrive","workshop-share-the-load-without-wasting-power","workshop-follow-the-machines-through-the-ages","workshop-let-different-machines-share-the-work","workshop-read-the-same-tiles-as-number-or-command","workshop-match-the-bits-to-the-word-width","workshop-find-the-right-scale-for-the-gauge","workshop-keep-small-and-large-readings"];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/計算台の記憶を読み解く/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const id="workshop-keep-a-message-picture-and-chime",lesson="UTF-8では文字によって使うバイト数が異なり、A灯は2コードポイントで4バイトです",trials=[[[["run"],"使った小さな印 1"],[["letter:lamp","run"],"使った小さな印 3"],[["letter:both","run"],"使った小さな印 4"]],[[["run"],"四つの場所で読んだ色 赤、緑、青、白"],[["method:flip","run"],"四つの場所で読んだ色 青、緑、赤、白"]],[[["run"],"枠に入りきらず大きさが変わった"],[["width:wide","run"],"箱に入れた印 00 00 00 04 00 FC 00 00"],[["tempo:fast","run"],"四回分を再生する長さ 0.25目盛り"]],[[["run"],"A灯と読めた"],[["rule:marked","run"],"A灯と読めた"],[["box:art","run"],"赤、緑、青、白の四つを読めた"],[["rule:all","run"],"箱の中の印が知らせの決まりで読めなかった"],[["box:bell","run"],"箱の中の印が知らせの決まりで読めなかった"],[["rule:marked","run"],"4個の大きさと再生の速さを読めた"]]];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   await resume();await open();await quest.click();
   stage='compare conditions';
   await act('run').waitFor();
   if(await advance.count())throw Error('untried scene can advance');
   await next.locator('summary').focus();await p.keyboard.press('Space');
   if(await next.getAttribute('open')===null)throw Error('keyboard did not open the hint');
   const initialChecks=await next.locator('li').count();
   const explanations=["Aには印を1つ、灯には3つ使います","最初を青だと思って読むと、赤と青に渡す強さが入れ替わります","二枠なら1回分を2つの印で表すので、4回で8つ使います","知らせとして正しく読めるのは、文字の決まりで印に写した箱です"];
   for(const [i,comparisons] of trials.entries()){
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(action==='run'){
       await act(action).focus();
       await p.keyboard.press('Space');
      }else await act(action).click();
     }
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected);
     if(j===0&&await advance.count())throw Error('scene advanced after one trial');
     if(i===0&&j===0){
      if(await next.getAttribute('open')===null)throw Error('the hint closed during a trial');
      await resume();await act('run').waitFor();
      if(!(await status.innerText()).includes(expected))throw Error('lost the saved trial');
      if(await next.locator('li').count()!==initialChecks-1)throw Error('lost the saved list of remaining trials');
     }
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
    if(await next.count())throw Error('completed trials still listed');
    await advance.click();
    const reason=p.locator('#new-reason');
    await reason.waitFor();
    if(!(await reason.innerText()).includes(explanations[i]))throw Error('missing explanation: '+explanations[i]);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes(lesson))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-keep-a-message-picture-and-chime.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("絵を開く道具で赤と青の順を替えたら、同じ印なのに色が入れ替わったね。箱の札に読む順や速さを書いてよかったよ。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
