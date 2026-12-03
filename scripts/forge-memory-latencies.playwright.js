async page=>{
 const results=[];
 for(const width of [213,390,1200,1280]){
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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','forge-scheduler-policies','forge-task-contexts','forge-memory-layout'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'forge',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true,
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=()=>click('#new-check');
   const trial=()=>click('#forge-memory-latencies-trial');
   const report=p.locator('#forge-memory-latencies-trial-results');
   const quest=p.getByRole('button',{name:/記録が届くまでの時間を調べる/});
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
   await choose([0]);await p.locator('#forge-memory-latencies-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('10.01 ns','20.01 周期');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 8'))throw Error('clock frequency mistaken for signal speed');
   await choose([0,1]);await trial();await claim('10.01 周期','真空中の光');await check();
   await choose([2]);await trial();await claim('3.50 ms','7.50 ms','50 ns');await check();
   await choose([2]);await trial();await claim('塔が読む速さはこの条件では変えていません','片道 1.50 ms');await check();
   await choose([2,0]);await trial();await claim('片道 1.50 ms','0.10 ms','3.30 ms');await check();
   await choose([1,0,4,3,2]);await trial();await claim('レジスター → 計算役の中にある広めの控え L2');await check();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 8'))throw Error('hierarchy in wrong order accepted');
   await choose([1,0,4,3,2]);await choose([1,4,0,3,2]);await resume();
   if(!(await choice(4).innerText()).startsWith('2番'))throw Error('chosen hierarchy order not restored');
   await trial();await claim('レジスター → 計算役の中で最も近い控え L1','主記憶（DRAM） → SSD');await check();
   await choose([1]);await trial();await claim('費用は 28','リフレッシュ','保証できません');await check();
   await choose([2]);await trial();
   await claim('ミス 2 回・18 刻','ミス 8 回・48 刻','0 ミス → 1 命中 → 2 ミス → 3 命中');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trace report overflow');
   await check();await choose([1]);await trial();await claim('10.40 ns','6.40 ns','8.48 ns');await check();
   await choose([2]);await trial();await claim('６%');await check();
   if(!(await p.locator('#new-step').innerText()).includes('8 / 8'))throw Error('unconditional L2 miss rate accepted');
   await choose([2,1]);await trial();await claim('＝ 5 ns','そのうちの30%');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('キャッシュ'))throw Error('lesson missing');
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
