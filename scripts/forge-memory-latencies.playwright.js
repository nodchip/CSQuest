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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','forge-scheduler-policies','forge-task-contexts','forge-memory-layout'];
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
   const id="forge-memory-latencies",lesson="メモリアドレス",trials=[
    [
     [["run"],"10回ほど"],
     [["timer:2","run"],"20回ほど"],
    ],
    [
     [["run"],"3.5 刻"],
     [["queue:wait","run"],"7.5 刻"],
    ],
    [
     [["run"],"印を線に乗せる刻み 0.2 刻"],
     [["link:2","run"],"印を線に乗せる刻み 0.1 刻"],
    ],
    [
     [["run"],"いちばん近い控え、"],
     [["place:middle","run"],"次に近い広い控え"],
     [["place:whole","run"],"作業場の大棚"],
     [["place:store","run"],"しまっておく保管庫"],
    ],
    [
     [["run"],"銅貨 64"],
     [["large:dram","run"],"倉の四刻後の印 残っているか分からない"],
     [["care:refresh","run"],"銅貨 28"],
     [["fast:dram","run"],"手元を読む時間 4 刻"],
    ],
    [
     [["run"],"書庫まで取りに行った回数 4"],
     [["size:2","run"],"書庫まで取りに行った回数 2"],
     [["pattern:stride","run"],"書庫まで取りに行った回数 8"],
     [["size:1","run"],"書庫まで取りに行った回数 4"],
    ],
    [
     [["run"],"平均で掛かる刻み 10.4"],
     [["shelf:mid","run"],"平均で掛かる刻み 6.4"],
     [["shelf:big","run"],"平均で掛かる刻み 8.48"],
    ],
    [
     [["run"],"大棚まで行く回数 2、毎回の平均でかかる刻み 3"],
     [["further:30","run"],"大棚まで行く回数 6、毎回の平均でかかる刻み 5"],
     [["near:40","run"],"大棚まで行く回数 12、毎回の平均でかかる刻み 9"],
    ],
   ];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   const reasons=["約20回","7.50 ms","0.10 ms","主記憶の順","費用は4×4","隣の頁もすぐ使う","6.40 ns","平均は毎回"];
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
   const art=p.locator('img[src$="result-forge-memory-latencies.webp"]');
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
