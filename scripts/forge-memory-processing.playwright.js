async page=>{
 const results=[];
 for(const width of [213,390,1200]){
  const context=await page.context().browser().newContext({viewport:{width,height:900}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const {workshopHelpingIds}=await import('./src/workshop-journey-data.js');
    const completed=[...workshopHelpingIds.slice(0,2),...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','forge-scheduler-policies','forge-task-contexts','forge-memory-layout','forge-memory-latencies','forge-memory-workloads','forge-memory-maintenance','forge-memory-recovery'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'forge',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true,
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=()=>click('#forge-memory-processing-trial');
   const report=p.locator('#forge-memory-processing-trial-results');
   const quest=p.getByRole('button',{name:/記録を運ばず、記憶の中で比べる/});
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
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   await resume();await open();await quest.click();
   await choose([1,3,2,0,4]);await p.locator('#forge-memory-processing-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('多数決は 1110','求める値は 1000');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('OR constant accepted for AND');
   await choose([1,3,2,0,4]);await choose([1,3,5,0,4]);await trial();await claim('多数決は 1000');await check();
   await choose([4,1,2,5,3]);await trial();await claim('多数決は 1110','3行がすべて結果');await check();
   await choose([1]);await trial();await claim('合計3行、記憶の中では0行','処理開始の指示');await check();
   await choose([1]);await trial();await claim('全体で 68 ns','全体で 158 ns');await check();
   await choose([1]);await trial();await claim('読み取った件数や計算が違う');await check();
   if(!(await p.locator('#new-step').innerText()).includes('5 / 6'))throw Error('different numbers of reads accepted');
   await choose([1,0]);await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('benchmark design not saved');
   await trial();
   await claim('131072 個','8589869056','4組の平均');
   const readings=(await report.innerText()).match(/\d+\.\d{3} ms/g)??[];
   if(readings.length!==10)throw Error('expected four paired measurements and one paired mean');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('operation report overflow');
   await check();await choose([2]);await trial();await claim('主記憶1回の遅延までは分かりません');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('多数決'))throw Error('lesson missing');
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-forge-memory-processing.webp"]');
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
