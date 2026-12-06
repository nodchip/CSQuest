async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const {workshopHelpingIds}=await import('./src/workshop-journey-data.js');
    const completed=[...workshopHelpingIds.slice(0,2),...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','forge-scheduler-policies','forge-task-contexts','forge-memory-layout','forge-memory-latencies','forge-memory-workloads','forge-memory-maintenance','forge-memory-recovery','forge-memory-processing'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'forge',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true,
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"], [data-group-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices){
    const option=choice(index);
    await option.waitFor({timeout:8000});
    if(await option.getAttribute('type')==='radio')await option.check();
    else await option.click();
   }};
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=()=>click('#forge-virtual-workbenches-trial');
   const report=p.locator('#forge-virtual-workbenches-trial-results');
   const quest=p.getByRole('button',{name:/一つの炉で二つの作業場を分ける/});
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
   await choose([2]);await p.locator('#forge-virtual-workbenches-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('番地は414','番地は1438','番地は1950');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('guest and host physical addresses treated as equal');
   await choose([2,1]);await trial();await claim('先頭から158バイト','手元の案内表');await check();
   await choose([2]);await trial();await claim('書込みは許可されません','OS が内容を用意');await check();
   await choose([1,3,0,2,4]);await trial();await claim('準備が済んでいない');await check();
   if(!(await p.locator('#new-step').innerText()).includes('3 / 6'))throw Error('instruction resumed before the page table changed');
   await choose([1,3,0,2,4]);await choose([1,3,0,4,2]);await resume();
   if(!(await choice(4).innerText()).startsWith('4番'))throw Error('page fault recovery order not restored');
   await trial();await claim('古い変換が残っていれば無効','物理枠8から値15');await check();
   await choose([0,1,2]);await trial();await claim('頁の割当て');await check();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 6'))throw Error('missing frame management accepted');
   await choose([3]);await trial();await check();
   await choose([0]);await trial();await claim('土台1が必要な道具は この土台では動きません');await check();
   if(!(await p.locator('#new-step').innerText()).includes('5 / 6'))throw Error('single incompatible kernel accepted');
   await choose([0,1]);await trial();await claim('土台1が必要な道具は 動きます','土台2が必要な道具は 動きます');await check();
   await choose([0]);await trial();await claim('Aは 1 個、Bは 3 個','Aは 2 個、Bは 0 個、使わなかった枠は 2 個','Aは 2 個、Bは 2 個','棚の空き');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('operation report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('二段階の変換'))throw Error('lesson missing');
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-forge-virtual-workbenches.webp"]');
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
