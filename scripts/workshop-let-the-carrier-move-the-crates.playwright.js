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
     'workshop-debug-repair','workshop-program-tools','workshop-grammar-trees','workshop-passing-lanterns','workshop-lantern-meanings','workshop-memory-rooms','workshop-call-frames','workshop-machine-shelves','workshop-named-methods','workshop-starting-tools','workshop-recompiling-tools','workshop-exchanged-tiles','workshop-guest-machines','workshop-shared-reductions','workshop-four-trays','workshop-three-styles','workshop-gathered-lanterns','workshop-shared-mailbox','workshop-shared-counter','workshop-ordered-crafts','workshop-quiet-relays','workshop-two-tower-accord','workshop-waiting-results','workshop-guarded-tray','workshop-ordered-memory','workshop-joined-batches','workshop-archive-api','workshop-packet-load','workshop-compute-places','workshop-tile-addresses','workshop-travelling-code','workshop-machine-trays','workshop-branching-machine','workshop-compiler-checks','workshop-joined-definitions','workshop-bounded-claims','workshop-possible-aliases','workshop-flow-rounds','workshop-possible-branches','workshop-two-inspections','workshop-intervening-calls','workshop-independent-iterations','workshop-lock-evidence','workshop-two-machine-codes','workshop-agreed-call-slots','workshop-less-machine-work','workshop-reviewed-suggestions','workshop-copper-route','workshop-three-rule-actions','workshop-restarted-routes','workshop-two-character-tools','workshop-modelled-machines','workshop-writing-as-pattern-or-rule','workshop-checked-stock-rules','workshop-task-languages','workshop-parallel-workrooms','workshop-changing-language-needs','workshop-consistent-defaults','workshop-defined-rounds',"workshop-give-every-cart-a-turn-at-the-crossing","workshop-parts-of-a-computer","workshop-sum-and-carry-gates","workshop-layers-of-a-tool","workshop-requests-across-a-bridge","workshop-trace-the-ledger-failure","workshop-overlapping-workbench-steps","workshop-more-hands-more-panels","workshop-signals-and-marks","workshop-a-clock-to-keep-bits","workshop-gate-through-one-shift","workshop-one-state-from-many-trails","workshop-machines-keeping-their-place","workshop-count-the-same-panels","workshop-four-orders-at-the-counters","workshop-give-each-job-enough","workshop-make-a-clock-for-jobs","workshop-choose-what-the-queue-should-protect","workshop-which-copy-should-we-read","workshop-measures-that-answer-the-question","workshop-benchmarks-from-guild-orders","workshop-follow-the-cycles","workshop-the-work-that-cannot-be-shared","workshop-how-much-more-work","workshop-track-the-slow-path","workshop-listen-for-the-busy-step","workshop-test-one-ledger-setting","workshop-did-we-actually-time-the-work","workshop-where-the-failure-begins","workshop-which-light-stays-on","workshop-send-the-same-request-once-more","workshop-repair-the-altered-mark","workshop-keep-a-spare-ledger","workshop-record-before-moving-the-shelf","workshop-choose-which-check-to-pay-for","workshop-three-ways-a-service-can-fail","workshop-seal-the-message-and-check-its-source","workshop-different-locks-for-different-doors","workshop-which-guard-notices-what","workshop-design-the-shared-depot","workshop-three-systems-three-jobs","workshop-whose-work-may-we-share","workshop-share-with-the-right-terms","workshop-read-the-incident-before-naming-it","workshop-an-operating-system-between-tools","workshop-the-same-system-in-different-places","workshop-choose-a-plan-for-each-machine","workshop-keep-an-old-tool-working-in-a-new-shop","workshop-before-the-gate-starts-working","workshop-protect-the-layer-under-the-system","workshop-work-from-the-command-line","workshop-fit-the-pieces-of-an-operating-system","workshop-refer-to-a-shared-resource","workshop-ask-the-system-through-its-interface","workshop-a-clock-that-returns-the-bench","workshop-guard-the-tools-and-their-maps","workshop-let-the-bell-return-the-work","workshop-return-the-ledger-through-the-gate","workshop-measure-the-cost-of-crossing-the-gate","workshop-check-who-may-change-the-ledger","workshop-share-the-bench-or-send-a-note","workshop-keep-both-ledger-increments","workshop-give-the-next-worker-a-turn","workshop-keep-two-forges-working-safely","workshop-wait-for-the-apprentice-to-finish","workshop-lend-the-tools-in-a-safe-order","workshop-share-the-workbench-slots","workshop-reserve-the-last-item-once","workshop-choose-how-to-guard-shared-drawers","workshop-keep-the-access-paths-safe","workshop-restore-after-a-maintenance-notice","workshop-read-the-credential-and-check-the-permission","workshop-who-guards-each-room-of-the-machine","workshop-find-where-each-page-is-kept","workshop-keep-only-authorized-pages","workshop-fit-the-busy-ledgers-in-fast-memory","workshop-finish-the-table-with-fewer-page-loads","workshop-copy-a-page-only-when-it-changes","workshop-keep-the-deliveries-moving","workshop-choose-the-shelf-behind-the-storage","workshop-send-one-request-to-different-machines","workshop-recover-a-delivery-without-duplicating-it","workshop-read-the-ledger-with-the-right-mode","workshop-find-the-file-behind-the-shared-path","workshop-choose-how-to-place-the-ledger-pages","workshop-make-room-for-the-next-ledger","workshop-follow-a-name-to-the-right-ledger","workshop-open-different-shelves-through-one-place","workshop-save-an-older-version-in-a-separate-place","workshop-use-the-right-view-of-a-file","workshop-recover-the-last-committed-ledger","workshop-read-the-new-ledger-from-across-the-valley","workshop-keep-the-spare-ledger-encrypted","workshop-restore-the-archive-from-a-checked-copy","workshop-give-each-workroom-the-power-it-needs","workshop-align-two-maps-before-opening-a-box","workshop-make-a-workroom-inside-a-workroom","workshop-run-the-same-plan-with-different-tools","workshop-measure-what-the-virtual-workroom-adds","workshop-keep-the-host-and-each-guest-protected","workshop-choose-who-runs-the-virtual-machine","workshop-keep-the-harbor-lights-available","workshop-rebuild-one-missing-shelf","workshop-send-the-same-order-without-doubling-it","workshop-check-the-memory-before-the-next-error","workshop-check-the-catalog-before-reopening","workshop-restore-the-record-and-resume-safely","workshop-restart-only-the-stalled-work","workshop-check-the-public-repair-notice","workshop-maintain-the-host-and-each-guest","workshop-decide-what-maintenance-to-pay-for","workshop-move-before-the-old-support-ends","workshop-build-a-circuit-that-follows-the-inputs","workshop-build-a-clocked-calculation-bench","workshop-check-the-circuit-after-wiring","workshop-prepare-two-transfers-for-one-clock","workshop-wait-until-the-signal-can-arrive","workshop-share-the-load-without-wasting-power","workshop-follow-the-machines-through-the-ages","workshop-let-different-machines-share-the-work","workshop-read-the-same-tiles-as-number-or-command","workshop-match-the-bits-to-the-word-width","workshop-find-the-right-scale-for-the-gauge","workshop-keep-small-and-large-readings","workshop-move-a-value-without-changing-it","workshop-keep-a-message-picture-and-chime","workshop-pack-records-so-another-shop-can-read-them","workshop-connect-the-hearth-controller","workshop-follow-an-instruction-through-the-bench","workshop-sort-the-orders-by-how-they-run","workshop-keep-the-shared-count-correct","workshop-find-three-reasons-the-line-must-wait","workshop-find-where-each-instruction-begins","workshop-read-the-fields-on-an-instruction-plate","workshop-turn-a-rule-into-orders-for-the-shutter","workshop-use-the-right-starting-point-for-an-address","workshop-build-a-loop-for-tiles-and-letters","workshop-keep-the-way-back-from-two-calls","workshop-answer-the-bell-and-resume-the-work","workshop-choose-where-each-workpiece-lives","workshop-pass-each-parcel-once-through-the-hatch","workshop-read-the-status-before-taking-the-parcel","workshop-choose-which-bell-to-answer-first","workshop-match-the-devices-to-what-they-sense-and-do","workshop-choose-how-to-keep-the-outside-archives","workshop-choose-the-right-road-for-each-device"];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'sky',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#sky-open-quests').click();
    const group=p.getByRole('button',{name:"途切れても知らせが届く道をつなぐ"});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const id="workshop-let-the-carrier-move-the-crates",lesson="DMAはCPUが転送元、先、長さ、方向を設定し、転送機構が許可された領域内でデータを移します",trials=[[[["run"],"送り先の棚 ABCD"],[["length:5","run"],"送り先の棚 ・・・・"],[["length:4","direction:wrong","run"],"この向きと枚数では受け付けられない"]],[[["order","read","run"],"終わりの知らせ まだ確認していない"],[["other","run"],"いま棚にある札 AB・・"],[["block","run"],"運んでいる刻 3、いま棚にある札 AB・・"],[["other","read","run"],"いま棚にある札 ABCD"]],[[["run"],"送り先の棚 ABCD"],[["permit:some","run"],"送り先の棚 ABCX"],[["permit:more","run"],"送り先の棚 ・・・X"],[["permit:back","run"],"決めた向きと範囲を守るため運ばなかった"]],[[["run"],"係が五刻までに終えた別の仕事 まだ手を付けていない"],[["who:carrier","run"],"札の数え直し、別の荷の控え"]]];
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
   const explanations=["窓口から4枚なら、行き先と棚の空きがそろうので運べます","2刻目にはAとBしかなく、3刻目は道がふさがるため、その時点で札を使うとCとDが抜けます","4枚を頼むとXまでDに替わり、3枚なら最後の枠に触れないのでXが残ります","受付の係が運ぶと、手が空かず、5刻目までに別の仕事に着手できません"];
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
   const art=p.locator('img[src$="result-workshop-let-the-carrier-move-the-crates.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("向きと枠を決めたから、別の札を上書きせずに済んだね。終わりの知らせが来るまでは、届いた分だけでそろったと思い込まなくてよかったよ。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
