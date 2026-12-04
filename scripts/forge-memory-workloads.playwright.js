async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const {workshopHelpingIds}=await import('./src/workshop-journey-data.js');
    const completed=[...workshopHelpingIds.slice(0,2),...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','forge-scheduler-policies','forge-task-contexts','forge-memory-layout','forge-memory-latencies'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'forge',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true,
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const open=async()=>{
    await click('#forge-open-quests');
    const group=p.getByRole('button',{name:/計算道具を動かす/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('latency group missing');
     await next.click();
    }
    await group.click();
   };
   const id="forge-memory-workloads",lesson="キャッシュ",trials=[
    [
     [["run"],"読むまでの刻み 1、灯りを消した後の記録 残らない"],
     [["device:dram","run"],"読むまでの刻み 4"],
     [["device:stone","run"],"灯りを消した後の記録 残る"],
    ],
    [
     [["run"],"棚の区画 1、組の中の位置 2、区画の札に書く印 1"],
     [["address:54","run"],"棚の区画 1、組の中の位置 2、区画の札に書く印 3"],
     [["address:55","run"],"棚の区画 1、組の中の位置 3、区画の札に書く印 3"],
    ],
    [
     [["run"],"手元で見つからなかった回数 4、全体を読む刻み 56"],
     [["size:8","run"],"手元で見つからなかった回数 2、全体を読む刻み 40"],
    ],
    [
     [["run"],"一回あたりの刻み 21"],
     [["shelf:own","run"],"一回あたりの刻み 6"],
    ],
    [
     [["run"],"一回あたりの刻み 8.5"],
     [["shelf:own","run"],"一回あたりの刻み 18.5"],
    ],
    [
     [["run"],"八件がそろう時刻 32 刻"],
     [["banks:4","run"],"八件がそろう時刻 11 刻"],
     [["pattern:stride","run"],"八件がそろう時刻 32 刻"],
     [["pattern:dependent","run"],"使った塔の数 4、最初に届く時刻 4 刻、八件がそろう時刻 32 刻"],
    ],
   ];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   const reasons=["控えはSSD","まとまり13","2×16","最初の2回だけ","計7回ミス","4飛ばし"];
   await resume();await open();await quest.click();
   stage='compare conditions';
   await act('run').waitFor();
   if(await advance.count())throw Error('untried scene can advance');
   await next.locator('summary').focus();await p.keyboard.press('Space');
   if(await next.getAttribute('open')===null)throw Error('keyboard did not open the hint');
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
      const remaining=await next.locator('li').allTextContents();
      await resume();await act('run').waitFor();
      if(!(await status.innerText()).includes(expected))throw Error('lost the saved trial');
      if(JSON.stringify(await next.locator('li').allTextContents())!==JSON.stringify(remaining))throw Error('lost the saved list of remaining trials');
     }
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
    if(await next.count())throw Error('completed trials still listed');
    await advance.click();
    const reason=await p.locator('#new-reason').innerText();
    if(!reason.includes(reasons[i]))throw Error('missing explanation '+reasons[i]+': '+reason);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes(lesson))throw Error('lesson missing');
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-forge-memory-workloads.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   if(await p.locator('#new-back').innerText()!=='星鉄の鍛冶街へ戻る')throw Error('incorrect region return');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
