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
     'workshop-debug-repair','workshop-program-tools','workshop-grammar-trees','workshop-passing-lanterns','workshop-lantern-meanings','workshop-memory-rooms','workshop-call-frames','workshop-machine-shelves','workshop-named-methods','workshop-starting-tools','workshop-recompiling-tools','workshop-exchanged-tiles','workshop-guest-machines','workshop-shared-reductions','workshop-four-trays','workshop-three-styles','workshop-gathered-lanterns','workshop-shared-mailbox','workshop-shared-counter','workshop-ordered-crafts','workshop-quiet-relays','workshop-two-tower-accord','workshop-waiting-results','workshop-guarded-tray','workshop-ordered-memory','workshop-joined-batches','workshop-archive-api','workshop-packet-load','workshop-compute-places','workshop-tile-addresses','workshop-travelling-code','workshop-machine-trays','workshop-branching-machine','workshop-compiler-checks','workshop-joined-definitions','workshop-bounded-claims','workshop-possible-aliases','workshop-flow-rounds','workshop-possible-branches','workshop-two-inspections','workshop-intervening-calls','workshop-independent-iterations','workshop-lock-evidence','workshop-two-machine-codes','workshop-agreed-call-slots','workshop-less-machine-work','workshop-reviewed-suggestions','workshop-copper-route','workshop-three-rule-actions','workshop-restarted-routes','workshop-two-character-tools','workshop-modelled-machines','workshop-writing-as-pattern-or-rule','workshop-checked-stock-rules','workshop-task-languages','workshop-parallel-workrooms','workshop-changing-language-needs','workshop-consistent-defaults','workshop-defined-rounds',"workshop-choose-what-the-queue-should-protect","workshop-parts-of-a-computer","workshop-sum-and-carry-gates","workshop-layers-of-a-tool","workshop-requests-across-a-bridge","workshop-trace-the-ledger-failure","workshop-overlapping-workbench-steps","workshop-more-hands-more-panels","workshop-signals-and-marks","workshop-a-clock-to-keep-bits","workshop-gate-through-one-shift","workshop-one-state-from-many-trails","workshop-machines-keeping-their-place","workshop-count-the-same-panels","workshop-four-orders-at-the-counters","workshop-give-each-job-enough","workshop-make-a-clock-for-jobs"];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'valley',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#valley-open-quests').click();
    const group=p.getByRole('button',{name:"谷に預けた写しを取り出す"});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const quest=p.locator('[data-board-quest="workshop-which-copy-should-we-read"]');
   const act=action=>p.locator('[data-experiment-action="'+action+'"]').click();
   const status=p.locator('#experiment-status');
   await resume();await open();await quest.click();
   const run=p.locator('[data-experiment-action="run"]');
   await p.locator('[data-experiment-action]').first().waitFor();
   stage='operate and read conflicting ledgers';
   if(await p.locator('#new-check').count())throw Error('the untried scene can advance');
   const trials=[
    [[["update:wait","run"],"東の台が読み直した数字 6"],[["update:write","run"],"東の台にあった控え 使えなくなった、東の台が読み直した数字 7"]],
    [[["read:note","run"],"台帳の数字 7、ノノが読んだ数字 6"],[["read:ledger","run"],"台帳の数字 7、ノノが読んだ数字 7"]],
    [[["read:same","run"],"正本の数字 7、開いて読む数字 6"],[["read:again","run"],"正本の数字 7、開いて読む数字 7"]],
    [[["write","readPrimary"],"本館から 3"],[["readReplica"],"分館から 4"],[["deliver"],"更新は届きません"],[["heal","deliver","readReplica"],"分館から 3"]]
   ];
   const next=p.locator('#experiment-next');
   const summary=next.locator('summary');
   if(await next.locator('li').count()!==trials[0].length)throw Error('incorrect initial remaining trials');
   await summary.focus();
   await p.keyboard.press('Space');
   if(await next.getAttribute('open')===null)throw Error('keyboard could not open the hint');
   const explanations=["西が書き換えなければ、東は控えた6をそのまま読みます","リラが変えたのは台帳の同じ行だけなので、ノノの手元の札は6のままです","今の写しを読み続けると、開いた時点の6を保ちます","道が通れない間、本館では3、分館では古い4が読めます"];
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
      if(await next.getAttribute('open')===null)throw Error('the hint closed while working');
      if(await next.locator('li').count()!==comparisons.length-1)throw Error('a measured condition did not clear');
      await resume();
      await p.locator('[data-experiment-action]').first().waitFor();
      if(!(await status.innerText()).includes(expected))throw Error('the saved observation was lost');
      if(await next.locator('li').count()!==comparisons.length-1)throw Error('the remaining conditions did not survive reload');
     }
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
    if(await next.count())throw Error('the hint still lists conditions after completion');
    await p.locator('#new-check').click();
    const reason=p.locator('#new-reason');
    await reason.waitFor();
    if(!(await reason.innerText()).includes(explanations[i]))throw Error('missing explanation: '+explanations[i]);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes("一貫性"))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-which-copy-should-we-read.webp"]');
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
