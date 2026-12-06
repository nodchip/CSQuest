async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const {workshopHelpingIds}=await import('./src/workshop-journey-data.js');
    const completed=[...workshopHelpingIds.slice(0,2),...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','forge-scheduler-policies','forge-task-contexts','forge-memory-layout','forge-memory-latencies','forge-memory-workloads'];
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
   const trial=()=>click('#forge-memory-maintenance-trial');
   const report=p.locator('#forge-memory-maintenance-trial-results');
   const quest=p.getByRole('button',{name:/記憶の行を開き、次に読む記録を用意する/});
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
   await choose([0,1,2,3]);await p.locator('#forge-memory-maintenance-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('実行できません','列 1 から 5');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('reading a closed row accepted');
   await choose([0,1,2,3]);await choose([1,0,2,3]);await trial();await claim('列 0 から 3','列 1 から 5');await check();
   await choose([3,0,2,1]);await trial();await claim('列 0 に 42','行 1、列 1 から 9');await check();
   await choose([1,2,3,0]);await trial();await claim('実行できません');await check();
   if(!(await p.locator('#new-step').innerText()).includes('3 / 6'))throw Error('refresh while the row is open accepted');
   await choose([1,2,3,0]);await choose([2,1,3,0]);await resume();
   if(!(await choice(1).innerText()).startsWith('2番'))throw Error('refresh command order not restored');
   await trial();await claim('5 刻目。閉じた状態でリフレッシュ','8 刻目。行 1、列 1 から 9');await check();
   await choose([0]);await trial();await claim('選んだ札では先読みを行いません','棚にないため');await check();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 6'))throw Error('unrelated prefetch accepted');
   await choose([0,1]);await trial();await claim('棚にあるのは 0・1','棚から読めて命中');await check();
   await choose([2]);await trial();await claim('要求ミス 1 回・転送 2 回','要求ミス 6 回・転送 12 回','後から使う 0 が棚から出ます');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('operation report overflow');
   await check();await choose([1]);await trial();await claim('届かなければ待ち時間','転送回数');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('行バッファ'))throw Error('lesson missing');
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-forge-memory-maintenance.webp"]');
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
