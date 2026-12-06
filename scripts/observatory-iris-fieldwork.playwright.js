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
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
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
   const trial=p.locator('#observatory-iris-fieldwork-trial');
   const report=p.locator('#observatory-iris-fieldwork-trial-results');
   const quest=p.getByRole('button',{name:/花弁の測定値から種類を見分ける/});
   const open=async()=>{
    await click('#observatory-open-quests');
    const group=p.getByRole('button',{name:/観測道具と花の記録を調べる/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('observatory quest group missing');
     await next.click();
    }
    await group.click();
   };
   await resume();await open();await quest.click();
   await choose([0,1,2]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('花の手本を確かめる'))throw Error('accepted without trying examples');
   await trial.focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   if(!(await report.innerText()).includes('ヴァージニカ'))throw Error('real classification example missing');
   await check();
   await choose([0,1,2]);await trial.click();
   if(!(await report.innerText()).includes('訓練は 60 件'))throw Error('held-out split size missing');
   await check();
   await choose([2]);await trial.click();
   const validation=await report.innerText();
   if(!validation.includes('20 / 20 件正解。')||validation.includes('適合率'))throw Error('validation model comparison missing or test exposed');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('3 / 6'))throw Error('incorrect model accepted');
   await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('selected model not restored');
   await choose([2,3]);await trial.click();await check();
   await choose([0]);await trial.click();
   if(!(await report.innerText()).includes('59 近傍は 18 / 20'))throw Error('candidate hyperparameters not evaluated');
   await check();
   await choose([0,1,2]);await trial.click();
   const metrics=await report.innerText();
   if(!metrics.includes('正解率 19 / 20、誤り率 1 / 20、適合率 10 / 11、再現率 10 / 10')||!metrics.includes('60 / 60 件正解'))throw Error('held-out metrics missing');
   await check();
   await choose([0,1,3]);await trial.click();
   const tested=await report.innerText();
   if(!tested.includes('48.93 → 48.93')||!tested.includes('49.31 → 49.98'))throw Error('leakage comparison missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('教師あり分類'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-observatory-iris-fieldwork.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1200)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ending horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
