async page=>{
 const results=[];
 for(const width of [213,390,1200]){
  const context=await page.context().browser().newContext({viewport:{width,height:900}});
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
     'workshop-debug-repair','workshop-program-tools','workshop-grammar-trees','workshop-passing-lanterns','workshop-lantern-meanings','workshop-memory-rooms','workshop-call-frames','workshop-machine-shelves','workshop-named-methods','workshop-starting-tools','workshop-recompiling-tools','workshop-exchanged-tiles','workshop-guest-machines','workshop-shared-reductions','workshop-four-trays','workshop-three-styles','workshop-gathered-lanterns','workshop-shared-mailbox','workshop-shared-counter','workshop-ordered-crafts','workshop-quiet-relays','workshop-two-tower-accord','workshop-waiting-results','workshop-guarded-tray','workshop-ordered-memory','workshop-joined-batches','workshop-archive-api','workshop-packet-load','workshop-compute-places','workshop-tile-addresses','workshop-travelling-code','workshop-machine-trays','workshop-branching-machine','workshop-compiler-checks','workshop-joined-definitions','workshop-bounded-claims','workshop-possible-aliases','workshop-flow-rounds','workshop-possible-branches','workshop-two-inspections','workshop-intervening-calls','workshop-independent-iterations','workshop-lock-evidence','workshop-two-machine-codes','workshop-agreed-call-slots','workshop-less-machine-work','workshop-reviewed-suggestions','workshop-copper-route','workshop-three-rule-actions','workshop-restarted-routes','workshop-two-character-tools','workshop-modelled-machines','workshop-writing-as-pattern-or-rule','workshop-checked-stock-rules','workshop-task-languages','workshop-parallel-workrooms','workshop-changing-language-needs','workshop-consistent-defaults','workshop-defined-rounds',"workshop-find-how-many-benches-to-open","workshop-parts-of-a-computer","workshop-sum-and-carry-gates","workshop-layers-of-a-tool","workshop-requests-across-a-bridge","workshop-trace-the-ledger-failure","workshop-overlapping-workbench-steps","workshop-more-hands-more-panels","workshop-signals-and-marks","workshop-a-clock-to-keep-bits","workshop-gate-through-one-shift","workshop-one-state-from-many-trails","workshop-machines-keeping-their-place","workshop-count-the-same-panels","workshop-four-orders-at-the-counters","workshop-give-each-job-enough","workshop-make-a-clock-for-jobs","workshop-choose-what-the-queue-should-protect","workshop-which-copy-should-we-read","workshop-measures-that-answer-the-question","workshop-benchmarks-from-guild-orders","workshop-follow-the-cycles","workshop-the-work-that-cannot-be-shared","workshop-how-much-more-work","workshop-track-the-slow-path","workshop-listen-for-the-busy-step","workshop-test-one-ledger-setting","workshop-did-we-actually-time-the-work","workshop-where-the-failure-begins","workshop-which-light-stays-on","workshop-send-the-same-request-once-more","workshop-repair-the-altered-mark","workshop-keep-a-spare-ledger","workshop-record-before-moving-the-shelf","workshop-choose-which-check-to-pay-for","workshop-three-ways-a-service-can-fail","workshop-seal-the-message-and-check-its-source","workshop-different-locks-for-different-doors","workshop-which-guard-notices-what","workshop-design-the-shared-depot","workshop-three-systems-three-jobs","workshop-whose-work-may-we-share","workshop-share-with-the-right-terms","workshop-read-the-incident-before-naming-it","workshop-an-operating-system-between-tools","workshop-the-same-system-in-different-places","workshop-choose-a-plan-for-each-machine","workshop-keep-an-old-tool-working-in-a-new-shop","workshop-before-the-gate-starts-working","workshop-protect-the-layer-under-the-system","workshop-work-from-the-command-line","workshop-fit-the-pieces-of-an-operating-system","workshop-refer-to-a-shared-resource","workshop-ask-the-system-through-its-interface","workshop-a-clock-that-returns-the-bench","workshop-guard-the-tools-and-their-maps","workshop-let-the-bell-return-the-work","workshop-return-the-ledger-through-the-gate","workshop-measure-the-cost-of-crossing-the-gate","workshop-check-who-may-change-the-ledger","workshop-share-the-bench-or-send-a-note","workshop-keep-both-ledger-increments","workshop-give-the-next-worker-a-turn","workshop-keep-two-forges-working-safely","workshop-wait-for-the-apprentice-to-finish","workshop-lend-the-tools-in-a-safe-order","workshop-share-the-workbench-slots","workshop-reserve-the-last-item-once","workshop-choose-how-to-guard-shared-drawers","workshop-keep-the-access-paths-safe","workshop-restore-after-a-maintenance-notice","workshop-read-the-credential-and-check-the-permission","workshop-who-guards-each-room-of-the-machine","workshop-find-where-each-page-is-kept","workshop-keep-only-authorized-pages","workshop-fit-the-busy-ledgers-in-fast-memory","workshop-finish-the-table-with-fewer-page-loads","workshop-copy-a-page-only-when-it-changes","workshop-keep-the-deliveries-moving","workshop-choose-the-shelf-behind-the-storage","workshop-send-one-request-to-different-machines","workshop-recover-a-delivery-without-duplicating-it","workshop-read-the-ledger-with-the-right-mode","workshop-find-the-file-behind-the-shared-path","workshop-choose-how-to-place-the-ledger-pages","workshop-make-room-for-the-next-ledger","workshop-follow-a-name-to-the-right-ledger","workshop-open-different-shelves-through-one-place","workshop-save-an-older-version-in-a-separate-place","workshop-use-the-right-view-of-a-file","workshop-recover-the-last-committed-ledger","workshop-read-the-new-ledger-from-across-the-valley","workshop-keep-the-spare-ledger-encrypted","workshop-restore-the-archive-from-a-checked-copy","workshop-give-each-workroom-the-power-it-needs","workshop-align-two-maps-before-opening-a-box","workshop-make-a-workroom-inside-a-workroom","workshop-run-the-same-plan-with-different-tools","workshop-measure-what-the-virtual-workroom-adds","workshop-keep-the-host-and-each-guest-protected","workshop-choose-who-runs-the-virtual-machine","workshop-keep-the-harbor-lights-available","workshop-rebuild-one-missing-shelf","workshop-send-the-same-order-without-doubling-it","workshop-check-the-memory-before-the-next-error","workshop-check-the-catalog-before-reopening","workshop-restore-the-record-and-resume-safely","workshop-restart-only-the-stalled-work","workshop-check-the-public-repair-notice","workshop-maintain-the-host-and-each-guest","workshop-decide-what-maintenance-to-pay-for","workshop-move-before-the-old-support-ends","workshop-build-a-circuit-that-follows-the-inputs","workshop-build-a-clocked-calculation-bench","workshop-check-the-circuit-after-wiring","workshop-prepare-two-transfers-for-one-clock","workshop-wait-until-the-signal-can-arrive","workshop-share-the-load-without-wasting-power","workshop-follow-the-machines-through-the-ages","workshop-let-different-machines-share-the-work","workshop-read-the-same-tiles-as-number-or-command","workshop-match-the-bits-to-the-word-width","workshop-find-the-right-scale-for-the-gauge","workshop-keep-small-and-large-readings","workshop-move-a-value-without-changing-it","workshop-keep-a-message-picture-and-chime","workshop-pack-records-so-another-shop-can-read-them","workshop-connect-the-hearth-controller","workshop-follow-an-instruction-through-the-bench","workshop-sort-the-orders-by-how-they-run","workshop-keep-the-shared-count-correct","workshop-find-three-reasons-the-line-must-wait","workshop-find-where-each-instruction-begins","workshop-read-the-fields-on-an-instruction-plate","workshop-turn-a-rule-into-orders-for-the-shutter","workshop-use-the-right-starting-point-for-an-address","workshop-build-a-loop-for-tiles-and-letters","workshop-keep-the-way-back-from-two-calls","workshop-answer-the-bell-and-resume-the-work","workshop-choose-where-each-workpiece-lives","workshop-pass-each-parcel-once-through-the-hatch","workshop-read-the-status-before-taking-the-parcel","workshop-choose-which-bell-to-answer-first","workshop-match-the-devices-to-what-they-sense-and-do","workshop-choose-how-to-keep-the-outside-archives","workshop-choose-the-right-road-for-each-device","workshop-give-every-cart-a-turn-at-the-crossing","workshop-let-the-carrier-move-the-crates","workshop-compare-one-long-step-with-two-short-ones","workshop-wire-the-signals-for-each-command","workshop-read-a-control-card-at-each-step","workshop-choose-how-deep-the-calculation-line-goes","workshop-run-the-independent-orders-first","workshop-connect-the-control-and-data-path","workshop-count-the-clocks-that-each-order-needs","workshop-compare-speed-with-energy-and-space","workshop-keep-the-right-result-after-a-guess","workshop-measure-how-the-many-tiles-move","workshop-add-each-pair-without-touching-extra-slots","workshop-keep-the-ledger-while-just-one-worker-holds-it","workshop-show-the-flag-after-the-parcel-is-ready","workshop-wait-for-everyone-before-opening-the-gate"];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/時間と電力の条件に合う計算機を選ぶ/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const quest=p.locator('[data-board-quest="workshop-choose-a-bench-for-each-kind-of-order"]');
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#workshop-choose-a-bench-for-each-kind-of-order-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ledger benefits table overflow');
   };
   const report=p.locator('#workshop-choose-a-bench-for-each-kind-of-order-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   const title='注文に合う計算台を選ぶ';
   await resume();
   await p.getByRole('button',{name:'学びの掲示板',exact:true}).click();
   const board=p.getByRole('dialog',{name:'学びの掲示板'});
   await board.getByLabel('名前や地域').fill(title);
   await board.getByRole('button',{name:'依頼を探す'}).click();
   await board.getByText(title,{exact:true}).waitFor();
   await board.getByRole('button',{name:'掲示板を閉じる'}).click();
   await open();
   if(await quest.locator('strong').innerText()!==title)throw Error('regional quest title differs');
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   if(await p.locator('h1').innerText()!==title)throw Error('activity title differs');
   stage="choose static instruction bundles and suitable accelerators";
   await answer([0]);await mustShow("XORが読む値は、前の加算で作られます。");await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 4'))throw Error('incorrect action advanced');
   await choice(0).click();
   await answer([1]);await mustShow("最初の二つの加算を同じ束にまとめ、結果が必要な命令を次に置きました。");await check();
   await choice(2).focus();await p.keyboard.press('Space');await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('selection was not saved');
   await trial();await mustShow("何を先に決め、何を実行中に判断するかを比べられました。");await check();
   await answer([0]);await mustShow("計算だけでなく荷の準備と転送も含めて、仕事に合う道具を選べました。");
   await check();
   await answer([1]);await mustShow("どんな仕事にどんな計算台を選んだか、理由を示せました。");
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes("データの転送にかかる時間も含めて比べます"))throw Error('lesson missing');
   if(await p.locator('#new-success .success-detail').innerText()!==title)throw Error('completion identifies a different quest');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   if(await p.locator('h1').innerText()!=='注文の種類に合う台が揃いました')throw Error('ending does not describe the outcome');
   const art=p.locator('img[src$="result-workshop-choose-a-bench-for-each-kind-of-order.webp"]');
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
