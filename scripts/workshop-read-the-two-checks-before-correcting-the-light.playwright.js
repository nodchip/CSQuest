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
     'workshop-debug-repair','workshop-program-tools','workshop-grammar-trees','workshop-passing-lanterns','workshop-lantern-meanings','workshop-memory-rooms','workshop-call-frames','workshop-machine-shelves','workshop-named-methods','workshop-starting-tools','workshop-recompiling-tools','workshop-exchanged-tiles','workshop-guest-machines','workshop-shared-reductions','workshop-four-trays','workshop-three-styles','workshop-gathered-lanterns','workshop-shared-mailbox','workshop-shared-counter','workshop-ordered-crafts','workshop-quiet-relays','workshop-two-tower-accord','workshop-waiting-results','workshop-guarded-tray','workshop-ordered-memory','workshop-joined-batches','workshop-archive-api','workshop-packet-load','workshop-compute-places','workshop-tile-addresses','workshop-travelling-code','workshop-machine-trays','workshop-branching-machine','workshop-compiler-checks','workshop-joined-definitions','workshop-bounded-claims','workshop-possible-aliases','workshop-flow-rounds','workshop-possible-branches','workshop-two-inspections','workshop-intervening-calls','workshop-independent-iterations','workshop-lock-evidence','workshop-two-machine-codes','workshop-agreed-call-slots','workshop-less-machine-work','workshop-reviewed-suggestions','workshop-copper-route','workshop-three-rule-actions','workshop-restarted-routes','workshop-two-character-tools','workshop-modelled-machines','workshop-writing-as-pattern-or-rule','workshop-checked-stock-rules','workshop-task-languages','workshop-parallel-workrooms','workshop-changing-language-needs','workshop-consistent-defaults','workshop-defined-rounds',"workshop-match-the-qubit-to-the-signal-it-leaves","workshop-parts-of-a-computer","workshop-sum-and-carry-gates","workshop-layers-of-a-tool","workshop-requests-across-a-bridge","workshop-trace-the-ledger-failure","workshop-overlapping-workbench-steps","workshop-more-hands-more-panels","workshop-signals-and-marks","workshop-a-clock-to-keep-bits","workshop-gate-through-one-shift","workshop-one-state-from-many-trails","workshop-machines-keeping-their-place","workshop-count-the-same-panels","workshop-four-orders-at-the-counters","workshop-give-each-job-enough","workshop-make-a-clock-for-jobs","workshop-choose-what-the-queue-should-protect","workshop-which-copy-should-we-read","workshop-measures-that-answer-the-question","workshop-benchmarks-from-guild-orders","workshop-follow-the-cycles","workshop-the-work-that-cannot-be-shared","workshop-how-much-more-work","workshop-track-the-slow-path","workshop-listen-for-the-busy-step","workshop-test-one-ledger-setting","workshop-did-we-actually-time-the-work","workshop-where-the-failure-begins","workshop-which-light-stays-on","workshop-send-the-same-request-once-more","workshop-repair-the-altered-mark","workshop-keep-a-spare-ledger","workshop-record-before-moving-the-shelf","workshop-choose-which-check-to-pay-for","workshop-three-ways-a-service-can-fail","workshop-seal-the-message-and-check-its-source","workshop-different-locks-for-different-doors","workshop-which-guard-notices-what","workshop-design-the-shared-depot","workshop-three-systems-three-jobs","workshop-whose-work-may-we-share","workshop-share-with-the-right-terms","workshop-read-the-incident-before-naming-it","workshop-an-operating-system-between-tools","workshop-the-same-system-in-different-places","workshop-choose-a-plan-for-each-machine","workshop-keep-an-old-tool-working-in-a-new-shop","workshop-before-the-gate-starts-working","workshop-protect-the-layer-under-the-system","workshop-work-from-the-command-line","workshop-fit-the-pieces-of-an-operating-system","workshop-refer-to-a-shared-resource","workshop-ask-the-system-through-its-interface","workshop-a-clock-that-returns-the-bench","workshop-guard-the-tools-and-their-maps","workshop-let-the-bell-return-the-work","workshop-return-the-ledger-through-the-gate","workshop-measure-the-cost-of-crossing-the-gate","workshop-check-who-may-change-the-ledger","workshop-share-the-bench-or-send-a-note","workshop-keep-both-ledger-increments","workshop-give-the-next-worker-a-turn","workshop-keep-two-forges-working-safely","workshop-wait-for-the-apprentice-to-finish","workshop-lend-the-tools-in-a-safe-order","workshop-share-the-workbench-slots","workshop-reserve-the-last-item-once","workshop-choose-how-to-guard-shared-drawers","workshop-keep-the-access-paths-safe","workshop-restore-after-a-maintenance-notice","workshop-read-the-credential-and-check-the-permission","workshop-who-guards-each-room-of-the-machine","workshop-find-where-each-page-is-kept","workshop-keep-only-authorized-pages","workshop-fit-the-busy-ledgers-in-fast-memory","workshop-finish-the-table-with-fewer-page-loads","workshop-copy-a-page-only-when-it-changes","workshop-keep-the-deliveries-moving","workshop-choose-the-shelf-behind-the-storage","workshop-send-one-request-to-different-machines","workshop-recover-a-delivery-without-duplicating-it","workshop-read-the-ledger-with-the-right-mode","workshop-find-the-file-behind-the-shared-path","workshop-choose-how-to-place-the-ledger-pages","workshop-make-room-for-the-next-ledger","workshop-follow-a-name-to-the-right-ledger","workshop-open-different-shelves-through-one-place","workshop-save-an-older-version-in-a-separate-place","workshop-use-the-right-view-of-a-file","workshop-recover-the-last-committed-ledger","workshop-read-the-new-ledger-from-across-the-valley","workshop-keep-the-spare-ledger-encrypted","workshop-restore-the-archive-from-a-checked-copy","workshop-give-each-workroom-the-power-it-needs","workshop-align-two-maps-before-opening-a-box","workshop-make-a-workroom-inside-a-workroom","workshop-run-the-same-plan-with-different-tools","workshop-measure-what-the-virtual-workroom-adds","workshop-keep-the-host-and-each-guest-protected","workshop-choose-who-runs-the-virtual-machine","workshop-keep-the-harbor-lights-available","workshop-rebuild-one-missing-shelf","workshop-send-the-same-order-without-doubling-it","workshop-check-the-memory-before-the-next-error","workshop-check-the-catalog-before-reopening","workshop-restore-the-record-and-resume-safely","workshop-restart-only-the-stalled-work","workshop-check-the-public-repair-notice","workshop-maintain-the-host-and-each-guest","workshop-decide-what-maintenance-to-pay-for","workshop-move-before-the-old-support-ends","workshop-build-a-circuit-that-follows-the-inputs","workshop-build-a-clocked-calculation-bench","workshop-check-the-circuit-after-wiring","workshop-prepare-two-transfers-for-one-clock","workshop-wait-until-the-signal-can-arrive","workshop-share-the-load-without-wasting-power","workshop-follow-the-machines-through-the-ages","workshop-let-different-machines-share-the-work","workshop-read-the-same-tiles-as-number-or-command","workshop-match-the-bits-to-the-word-width","workshop-find-the-right-scale-for-the-gauge","workshop-keep-small-and-large-readings","workshop-move-a-value-without-changing-it","workshop-keep-a-message-picture-and-chime","workshop-pack-records-so-another-shop-can-read-them","workshop-connect-the-hearth-controller","workshop-follow-an-instruction-through-the-bench","workshop-sort-the-orders-by-how-they-run","workshop-keep-the-shared-count-correct","workshop-find-three-reasons-the-line-must-wait","workshop-find-where-each-instruction-begins","workshop-read-the-fields-on-an-instruction-plate","workshop-turn-a-rule-into-orders-for-the-shutter","workshop-use-the-right-starting-point-for-an-address","workshop-build-a-loop-for-tiles-and-letters","workshop-keep-the-way-back-from-two-calls","workshop-answer-the-bell-and-resume-the-work","workshop-choose-where-each-workpiece-lives","workshop-pass-each-parcel-once-through-the-hatch","workshop-read-the-status-before-taking-the-parcel","workshop-choose-which-bell-to-answer-first","workshop-match-the-devices-to-what-they-sense-and-do","workshop-choose-how-to-keep-the-outside-archives","workshop-choose-the-right-road-for-each-device","workshop-give-every-cart-a-turn-at-the-crossing","workshop-let-the-carrier-move-the-crates","workshop-compare-one-long-step-with-two-short-ones","workshop-wire-the-signals-for-each-command","workshop-read-a-control-card-at-each-step","workshop-choose-how-deep-the-calculation-line-goes","workshop-run-the-independent-orders-first","workshop-connect-the-control-and-data-path","workshop-count-the-clocks-that-each-order-needs","workshop-compare-speed-with-energy-and-space","workshop-keep-the-right-result-after-a-guess","workshop-measure-how-the-many-tiles-move","workshop-add-each-pair-without-touching-extra-slots","workshop-keep-the-ledger-while-just-one-worker-holds-it","workshop-show-the-flag-after-the-parcel-is-ready","workshop-wait-for-everyone-before-opening-the-gate","workshop-find-how-many-benches-to-open","workshop-choose-a-bench-for-each-kind-of-order","workshop-turn-the-clock-to-match-the-work","workshop-light-only-the-cores-the-forge-can-feed","workshop-compare-wide-and-narrow-number-slips","workshop-follow-the-orders-to-each-bench","workshop-leave-intermediate-work-near-the-bench","workshop-keep-the-record-after-the-lamps-go-out","workshop-trade-an-old-copy-for-the-current-one","workshop-send-each-number-through-the-multiply-grid","workshop-collect-the-reports-at-the-relay","workshop-let-the-little-lamp-decide-by-the-water","workshop-pass-a-signal-when-the-two-pulses-meet","workshop-fit-small-calculating-plates-together","workshop-learn-which-orders-suit-each-design","workshop-send-only-the-total-from-the-store-room","workshop-guard-the-assets-that-keep-it-running","workshop-seal-the-records-at-the-right-workbench","workshop-give-each-workroom-a-separate-map","workshop-recognize-each-seal-without-confusing-their-marks","workshop-check-the-source-of-each-unpredictable-mark","workshop-measure-the-whole-record-before-moving-it","workshop-keep-the-quiet-work-on-a-separate-bench","workshop-check-the-room-before-sending-the-key","workshop-open-only-the-right-parcel-at-the-guarded-bench","workshop-add-the-records-without-opening-their-seals","workshop-send-one-light-mark-through-two-paths","workshop-read-the-pattern-behind-two-narrow-slits","workshop-turn-the-glass-to-measure-a-qubit","workshop-compare-the-paired-marks-from-two-towers","workshop-decide-when-to-read-the-light","workshop-turn-three-gates-to-guide-the-light","workshop-follow-the-control-between-two-light-rails","workshop-send-two-marks-to-restore-the-light","workshop-read-the-rule-hidden-in-the-paired-tiles","workshop-send-two-phases-to-the-right-exit","workshop-find-the-rhythm-in-the-fourier-mirrors","workshop-build-a-period-trial-for-the-boxes","workshop-make-the-marked-shelves-easier-to-find"];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/光と量子の計算をたどる/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const quest=p.locator('[data-board-quest="workshop-read-the-two-checks-before-correcting-the-light"]');
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#workshop-read-the-two-checks-before-correcting-the-light-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ledger benefits table overflow');
   };
   const report=p.locator('#workshop-read-the-two-checks-before-correcting-the-light-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage="select QPU feedback and distinguish mitigation from correction";
   await answer([0]);await mustShow("測定と判断も期限に含めます。");await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 4'))throw Error('incorrect action advanced');
   await choice(0).click();
   await answer([1]);await mustShow("古典の判断を量子の操作につなぎ、期限内で補正できました。");await check();
   await choice(0).focus();await p.keyboard.press('Space');await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('selection was not saved');
   await trial();await mustShow("観測結果の統計を補正する方法を確認しました。");await check();
   await answer([2]);await mustShow("訂正できる誤りの範囲を見分けられました。");
   await check();
   await answer([0]);await mustShow("雑音のある装置と、長く使うための誤り訂正を分けて考えられました。");
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes("条件を満たす誤りを計算途中で直します"))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-read-the-two-checks-before-correcting-the-light.webp"]');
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
