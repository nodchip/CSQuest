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
     'workshop-debug-repair','workshop-program-tools','workshop-grammar-trees','workshop-passing-lanterns','workshop-lantern-meanings','workshop-memory-rooms','workshop-call-frames','workshop-machine-shelves','workshop-named-methods','workshop-starting-tools','workshop-recompiling-tools','workshop-exchanged-tiles','workshop-guest-machines','workshop-shared-reductions','workshop-four-trays','workshop-three-styles','workshop-gathered-lanterns','workshop-shared-mailbox','workshop-shared-counter','workshop-ordered-crafts','workshop-quiet-relays','workshop-two-tower-accord','workshop-waiting-results','workshop-guarded-tray','workshop-ordered-memory','workshop-joined-batches','workshop-archive-api','workshop-packet-load','workshop-compute-places','workshop-tile-addresses','workshop-travelling-code','workshop-machine-trays','workshop-branching-machine','workshop-compiler-checks','workshop-joined-definitions','workshop-bounded-claims','workshop-possible-aliases','workshop-flow-rounds','workshop-possible-branches','workshop-two-inspections','workshop-intervening-calls','workshop-independent-iterations','workshop-lock-evidence','workshop-two-machine-codes','workshop-agreed-call-slots','workshop-less-machine-work','workshop-reviewed-suggestions','workshop-copper-route','workshop-three-rule-actions','workshop-restarted-routes','workshop-two-character-tools','workshop-modelled-machines','workshop-writing-as-pattern-or-rule','workshop-checked-stock-rules','workshop-task-languages','workshop-parallel-workrooms','workshop-changing-language-needs','workshop-consistent-defaults','workshop-defined-rounds',"workshop-make-a-clock-for-jobs","workshop-parts-of-a-computer","workshop-sum-and-carry-gates","workshop-layers-of-a-tool","workshop-requests-across-a-bridge","workshop-trace-the-ledger-failure","workshop-overlapping-workbench-steps","workshop-more-hands-more-panels","workshop-signals-and-marks","workshop-a-clock-to-keep-bits","workshop-gate-through-one-shift","workshop-one-state-from-many-trails","workshop-machines-keeping-their-place","workshop-count-the-same-panels","workshop-four-orders-at-the-counters","workshop-give-each-job-enough"];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/限られた道具と時間を分ける/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const quest=p.getByRole('button',{name:/急ぎの仕事と、待ち続ける仕事の順を考える/});
   const act=action=>p.locator('[data-experiment-action="'+action+'"]').click();
   const status=p.locator('#experiment-status');
   await resume();await open();await quest.click();
   const run=p.locator('[data-experiment-action="run"]');
   await run.waitFor();
   stage='operate and compare workshop schedules';
   if(await p.locator('#new-check').count())throw Error('the untried scene can advance');
   const trials=[
    [[["order:fcfs","run"],"最初に順が来るまでの最長 5拍"],[["order:rr","run"],"最初に順が来るまでの最長 2拍"]],
    [[["choice:finish","cost:1","run"],"急ぎが終わる時刻 4、全体が終わる時刻 4"],[["choice:interrupt","run"],"急ぎが終わる時刻 3、全体が終わる時刻 6"],[["cost:2","run"],"急ぎが終わる時刻 4、全体が終わる時刻 8"],[["cost:3","run"],"急ぎが終わる時刻 5、全体が終わる時刻 10"]],
    [[["order:fixed","run"],"後回しの修理 まだ待っている"],[["order:aging","run"],"後回しの修理 完了、待っている急ぎ 1件"]],
    [[["goal:urgent","choice:finish","run"],"今日の締切 間に合わなかった"],[["choice:interrupt","run"],"今日の締切 間に合った"],[["goal:all","run"],"今日の締切 間に合わなかった"],[["choice:finish","run"],"今日の締切 間に合った"]]
   ];
   const explanations=["先着順ならランプは3拍目で終わり、鈴が炉を使えるのは6拍目です","交換1拍なら急ぎは3拍で、長い仕事を続けたときの4拍より早く終わります","急ぎだけ進め続けると、修理の番が来ません","中断すれば急ぎは3拍目で間に合いますが、仕事全体は6拍です"];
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
      await run.waitFor();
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
   if(!(await p.locator('#success-dialog').innerText()).includes("スケジューリング方式"))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-choose-what-the-queue-should-protect.webp"]');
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
