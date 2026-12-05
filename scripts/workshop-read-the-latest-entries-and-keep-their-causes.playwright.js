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
     'workshop-debug-repair','workshop-program-tools','workshop-grammar-trees','workshop-passing-lanterns','workshop-lantern-meanings','workshop-memory-rooms','workshop-call-frames','workshop-machine-shelves','workshop-named-methods','workshop-starting-tools','workshop-recompiling-tools','workshop-exchanged-tiles','workshop-guest-machines','workshop-shared-reductions','workshop-four-trays','workshop-three-styles','workshop-gathered-lanterns','workshop-shared-mailbox','workshop-shared-counter','workshop-ordered-crafts','workshop-quiet-relays','workshop-two-tower-accord','workshop-waiting-results','workshop-guarded-tray','workshop-ordered-memory','workshop-joined-batches','workshop-archive-api','workshop-packet-load','workshop-compute-places','workshop-tile-addresses','workshop-travelling-code','workshop-machine-trays','workshop-branching-machine','workshop-compiler-checks','workshop-joined-definitions','workshop-bounded-claims','workshop-possible-aliases','workshop-flow-rounds','workshop-possible-branches','workshop-two-inspections','workshop-intervening-calls','workshop-independent-iterations','workshop-lock-evidence','workshop-two-machine-codes','workshop-agreed-call-slots','workshop-less-machine-work','workshop-reviewed-suggestions','workshop-copper-route','workshop-three-rule-actions','workshop-restarted-routes','workshop-two-character-tools','workshop-modelled-machines','workshop-writing-as-pattern-or-rule','workshop-checked-stock-rules','workshop-task-languages','workshop-parallel-workrooms','workshop-changing-language-needs','workshop-consistent-defaults','workshop-defined-rounds',"workshop-place-a-record-in-the-other-workshops-allowed-tray","workshop-parts-of-a-computer","workshop-sum-and-carry-gates","workshop-layers-of-a-tool","workshop-requests-across-a-bridge","workshop-trace-the-ledger-failure","workshop-overlapping-workbench-steps","workshop-more-hands-more-panels","workshop-signals-and-marks","workshop-a-clock-to-keep-bits","workshop-gate-through-one-shift","workshop-one-state-from-many-trails","workshop-machines-keeping-their-place","workshop-count-the-same-panels","workshop-four-orders-at-the-counters","workshop-give-each-job-enough","workshop-make-a-clock-for-jobs","workshop-choose-what-the-queue-should-protect","workshop-which-copy-should-we-read","workshop-measures-that-answer-the-question","workshop-benchmarks-from-guild-orders","workshop-follow-the-cycles","workshop-the-work-that-cannot-be-shared","workshop-how-much-more-work","workshop-track-the-slow-path","workshop-listen-for-the-busy-step","workshop-test-one-ledger-setting","workshop-did-we-actually-time-the-work","workshop-where-the-failure-begins","workshop-which-light-stays-on","workshop-send-the-same-request-once-more","workshop-repair-the-altered-mark","workshop-keep-a-spare-ledger","workshop-record-before-moving-the-shelf","workshop-choose-which-check-to-pay-for","workshop-three-ways-a-service-can-fail","workshop-seal-the-message-and-check-its-source","workshop-different-locks-for-different-doors","workshop-which-guard-notices-what","workshop-design-the-shared-depot","workshop-three-systems-three-jobs","workshop-whose-work-may-we-share","workshop-share-with-the-right-terms","workshop-read-the-incident-before-naming-it","workshop-an-operating-system-between-tools","workshop-the-same-system-in-different-places","workshop-choose-a-plan-for-each-machine","workshop-keep-an-old-tool-working-in-a-new-shop","workshop-before-the-gate-starts-working","workshop-protect-the-layer-under-the-system","workshop-work-from-the-command-line","workshop-fit-the-pieces-of-an-operating-system","workshop-refer-to-a-shared-resource","workshop-ask-the-system-through-its-interface","workshop-a-clock-that-returns-the-bench","workshop-guard-the-tools-and-their-maps","workshop-let-the-bell-return-the-work","workshop-return-the-ledger-through-the-gate","workshop-measure-the-cost-of-crossing-the-gate","workshop-check-who-may-change-the-ledger","workshop-share-the-bench-or-send-a-note","workshop-keep-both-ledger-increments","workshop-give-the-next-worker-a-turn","workshop-keep-two-forges-working-safely","workshop-wait-for-the-apprentice-to-finish","workshop-lend-the-tools-in-a-safe-order","workshop-share-the-workbench-slots","workshop-reserve-the-last-item-once","workshop-choose-how-to-guard-shared-drawers","workshop-keep-the-access-paths-safe","workshop-restore-after-a-maintenance-notice","workshop-read-the-credential-and-check-the-permission","workshop-who-guards-each-room-of-the-machine","workshop-find-where-each-page-is-kept","workshop-keep-only-authorized-pages","workshop-fit-the-busy-ledgers-in-fast-memory","workshop-finish-the-table-with-fewer-page-loads","workshop-copy-a-page-only-when-it-changes","workshop-keep-the-deliveries-moving","workshop-choose-the-shelf-behind-the-storage","workshop-send-one-request-to-different-machines","workshop-recover-a-delivery-without-duplicating-it","workshop-read-the-ledger-with-the-right-mode","workshop-find-the-file-behind-the-shared-path","workshop-choose-how-to-place-the-ledger-pages","workshop-make-room-for-the-next-ledger","workshop-follow-a-name-to-the-right-ledger","workshop-open-different-shelves-through-one-place","workshop-save-an-older-version-in-a-separate-place","workshop-use-the-right-view-of-a-file","workshop-recover-the-last-committed-ledger","workshop-read-the-new-ledger-from-across-the-valley","workshop-keep-the-spare-ledger-encrypted","workshop-restore-the-archive-from-a-checked-copy","workshop-give-each-workroom-the-power-it-needs","workshop-align-two-maps-before-opening-a-box","workshop-make-a-workroom-inside-a-workroom","workshop-run-the-same-plan-with-different-tools","workshop-measure-what-the-virtual-workroom-adds","workshop-keep-the-host-and-each-guest-protected","workshop-choose-who-runs-the-virtual-machine","workshop-keep-the-harbor-lights-available","workshop-rebuild-one-missing-shelf","workshop-send-the-same-order-without-doubling-it","workshop-check-the-memory-before-the-next-error","workshop-check-the-catalog-before-reopening","workshop-restore-the-record-and-resume-safely","workshop-restart-only-the-stalled-work","workshop-check-the-public-repair-notice","workshop-maintain-the-host-and-each-guest","workshop-decide-what-maintenance-to-pay-for","workshop-move-before-the-old-support-ends","workshop-build-a-circuit-that-follows-the-inputs","workshop-build-a-clocked-calculation-bench","workshop-check-the-circuit-after-wiring","workshop-prepare-two-transfers-for-one-clock","workshop-wait-until-the-signal-can-arrive","workshop-share-the-load-without-wasting-power","workshop-follow-the-machines-through-the-ages","workshop-let-different-machines-share-the-work","workshop-read-the-same-tiles-as-number-or-command","workshop-match-the-bits-to-the-word-width","workshop-find-the-right-scale-for-the-gauge","workshop-keep-small-and-large-readings","workshop-move-a-value-without-changing-it","workshop-keep-a-message-picture-and-chime","workshop-pack-records-so-another-shop-can-read-them","workshop-connect-the-hearth-controller","workshop-follow-an-instruction-through-the-bench","workshop-sort-the-orders-by-how-they-run","workshop-keep-the-shared-count-correct","workshop-find-three-reasons-the-line-must-wait","workshop-find-where-each-instruction-begins","workshop-read-the-fields-on-an-instruction-plate","workshop-turn-a-rule-into-orders-for-the-shutter","workshop-use-the-right-starting-point-for-an-address","workshop-build-a-loop-for-tiles-and-letters","workshop-keep-the-way-back-from-two-calls","workshop-answer-the-bell-and-resume-the-work","workshop-choose-where-each-workpiece-lives","workshop-pass-each-parcel-once-through-the-hatch","workshop-read-the-status-before-taking-the-parcel","workshop-choose-which-bell-to-answer-first","workshop-match-the-devices-to-what-they-sense-and-do","workshop-choose-how-to-keep-the-outside-archives","workshop-choose-the-right-road-for-each-device","workshop-give-every-cart-a-turn-at-the-crossing","workshop-let-the-carrier-move-the-crates","workshop-compare-one-long-step-with-two-short-ones","workshop-wire-the-signals-for-each-command","workshop-read-a-control-card-at-each-step","workshop-choose-how-deep-the-calculation-line-goes","workshop-run-the-independent-orders-first","workshop-connect-the-control-and-data-path","workshop-count-the-clocks-that-each-order-needs","workshop-compare-speed-with-energy-and-space","workshop-keep-the-right-result-after-a-guess","workshop-measure-how-the-many-tiles-move","workshop-add-each-pair-without-touching-extra-slots","workshop-keep-the-ledger-while-just-one-worker-holds-it","workshop-show-the-flag-after-the-parcel-is-ready","workshop-wait-for-everyone-before-opening-the-gate","workshop-find-how-many-benches-to-open","workshop-choose-a-bench-for-each-kind-of-order","workshop-turn-the-clock-to-match-the-work","workshop-light-only-the-cores-the-forge-can-feed","workshop-compare-wide-and-narrow-number-slips","workshop-follow-the-orders-to-each-bench","workshop-leave-intermediate-work-near-the-bench","workshop-keep-the-record-after-the-lamps-go-out","workshop-trade-an-old-copy-for-the-current-one","workshop-send-each-number-through-the-multiply-grid","workshop-collect-the-reports-at-the-relay","workshop-let-the-little-lamp-decide-by-the-water","workshop-pass-a-signal-when-the-two-pulses-meet","workshop-fit-small-calculating-plates-together","workshop-learn-which-orders-suit-each-design","workshop-send-only-the-total-from-the-store-room","workshop-guard-the-assets-that-keep-it-running","workshop-seal-the-records-at-the-right-workbench","workshop-give-each-workroom-a-separate-map","workshop-recognize-each-seal-without-confusing-their-marks","workshop-check-the-source-of-each-unpredictable-mark","workshop-measure-the-whole-record-before-moving-it","workshop-keep-the-quiet-work-on-a-separate-bench","workshop-check-the-room-before-sending-the-key","workshop-open-only-the-right-parcel-at-the-guarded-bench","workshop-add-the-records-without-opening-their-seals","workshop-send-one-light-mark-through-two-paths","workshop-read-the-pattern-behind-two-narrow-slits","workshop-turn-the-glass-to-measure-a-qubit","workshop-compare-the-paired-marks-from-two-towers","workshop-decide-when-to-read-the-light","workshop-turn-three-gates-to-guide-the-light","workshop-follow-the-control-between-two-light-rails","workshop-send-two-marks-to-restore-the-light","workshop-read-the-rule-hidden-in-the-paired-tiles","workshop-send-two-phases-to-the-right-exit","workshop-find-the-rhythm-in-the-fourier-mirrors","workshop-build-a-period-trial-for-the-boxes","workshop-make-the-marked-shelves-easier-to-find","workshop-match-the-qubit-to-the-signal-it-leaves","workshop-read-the-two-checks-before-correcting-the-light","workshop-choose-the-new-seal-for-each-message","workshop-join-the-light-pairs-between-three-towers","workshop-change-the-valley-slowly-to-find-the-lowest-place","workshop-mend-or-replace-the-guilds-machine","workshop-weigh-the-parts-the-guild-takes-back","workshop-count-all-the-power-used-by-the-computing-hall","workshop-verify-the-machine-in-each-power-mode","workshop-load-the-cart-before-everyone-has-finished","workshop-find-which-worker-and-address-to-use","workshop-share-four-jobs-between-two-benches","workshop-send-the-count-to-another-workshop","workshop-prepare-the-benches-before-calling-more-workers","workshop-start-the-right-work-when-a-request-arrives","workshop-keep-both-ledgers-correct-when-a-room-closes","workshop-count-many-signals-with-fewer-shared-updates","workshop-let-many-calculators-filter-and-sum-the-tags","workshop-give-each-tally-keeper-a-mailbox","workshop-compare-the-workshops-two-new-computing-models","workshop-choose-how-the-workshops-pass-a-value","workshop-choose-an-interface-for-a-distant-calculation","workshop-read-the-chute-until-all-its-writers-have-left","workshop-put-each-kind-of-tag-near-the-work-that-uses-it","workshop-check-when-the-other-bench-can-see-the-writing","workshop-keep-each-workshops-place-in-a-shared-record","workshop-send-separate-tag-piles-and-sum-the-replies","workshop-collect-two-depots-reports-without-waiting-in-line","workshop-let-only-the-authorized-guide-read-the-record","workshop-pack-the-record-so-the-receiver-can-check-it","workshop-make-room-for-the-letters-the-clerk-cannot-read-yet","workshop-watch-two-delivery-slots-with-one-dispatcher","workshop-find-where-two-blocking-messengers-stop","workshop-estimate-how-many-letters-a-small-counter-can-keep","workshop-take-both-drawer-keys-in-the-same-order","workshop-keep-the-scroll-while-someone-is-still-reading-it"];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/工房どうしで記録を受け渡す/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const id="workshop-read-the-latest-entries-and-keep-their-causes",lesson="線形化可能な単一キーの読み取りでは、完了済みの更新が後から始まった操作より先になる実時間順を保ちます",trials=[[[["update","read","run"],"書き替えは済んだが、別館では1が読めた"],[["deliver","read","run"],"別館でも新しい2が読めた"]],[[["independent","reply","run"],"返事は届いたが、橋の知らせを待つ"],[["origin","run"],"橋の知らせが先に読めるようになった"]],[[["read","run"],"本館は5、別館は8"],[["toEast","toWest","read","run"],"両方の書庫で8を読めた"]]];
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
   const explanations=["別館で写しを読む限り、本館で更新を終えても送られるまでは1が返ります","泉の知らせはすぐ出せます","写しを交換するまでは、本館の5と別館の8がそれぞれ読めます"];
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
   const art=p.locator('img[src$="result-workshop-read-the-latest-entries-and-keep-their-causes.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("「最後に同じ札になることと、いつ見ても新しい札が読めることは、別々に確かめるのね」とリラが帳面を閉じました。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
