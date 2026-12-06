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
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'valley',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=()=>click('#valley-ledger-trial');
   const report=p.locator('#valley-ledger-trial-results');
   const quest=p.getByRole('button',{name:/薬草の記録を保存し、窓口から確かめる/});
   const open=async()=>{
    await click('#valley-open-quests');
    const group=p.getByRole('button',{name:/荷物と届け先を確かめる/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('delivery group missing');
     await next.click();
    }
    await group.click();
   };
   await resume();await open();await quest.click();
   await choose([4,2,0,1]);
   await p.locator('#valley-ledger-trial').focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('作業中：1、ファイル：1'))throw Error('the unsaved update survived unexpectedly');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trace heading not focused');
   await choose([0,1,3]);await resume();
   if(!(await choice(3).innerText()).startsWith('3番'))throw Error('partial sequence not restored');
   await choose([0,1]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('この順で試す'))throw Error('sequence accepted without simulation');
   await trial();
   if(!(await report.innerText()).includes('作業中：2、ファイル：2'))throw Error('saved update not restored');
   await check();
   await choose([1]);await check();
   await choose([0]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('在庫0と断定できません'))throw Error('missing evidence for the wrong storage assumption');
   if(!(await p.locator('#new-step').innerText()).includes('3 / 8'))throw Error('an absent record was accepted as zero');
   await choose([0,2]);await check();
   await choose([4,3,2]);await trial();
   if(!(await report.innerText()).includes('赤を読む → 200。 数：2個'))throw Error('incorrect target was not reported');
   if((await report.innerText()).includes('目的の値を確認できました'))throw Error('incorrect target accepted');
   await choose([3,2,1,2]);await trial();await check();
   for(const index of [0,1,2,0]){await choose([index]);await check();}
   if(!(await p.locator('#success-dialog').innerText()).includes('別の記録所の値'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-valley-ledger-io.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
