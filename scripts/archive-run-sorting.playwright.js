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
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'mid-archive',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const reasons=["7・5Aだけを反転","元の列でも早い","合計24枚","何段も調べる"];
   let reviewed=0;
   const check=async()=>{
    await p.locator('#new-check').click();
    const reason=p.locator('#new-reason');
    if(!await reason.isVisible())return;
    const text=await reason.innerText();
    if(!text.includes(reasons[reviewed]))throw Error('missing explanation '+reasons[reviewed]+': '+text);
    reviewed++;
    await p.keyboard.press('Enter');
   };
   const trial=p.locator('#archive-run-sorting-trial');
   const report=p.locator('#archive-run-sorting-trial-results');
   const quest=p.getByRole('button',{name:/整っている巻物の列を生かす/});
   const open=async()=>{
    await click('#archive-open-quests');
    const group=p.getByRole('button',{name:/文庫と橋を手入れする/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('archive quest group missing');
     await next.click();
    }
    await group.click();
   };
   await resume();await open();await quest.click();
   await choose([0,2,3]);await trial.focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('2・5B・5A・7'))throw Error('reverse-equal counterexample missing');
   if(!(await report.innerText()).includes("5B・5A・7になり"))throw Error('choice-specific explanation missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await choose([3,1]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('並びを探して試す'))throw Error('accepted without trial');
   await trial.click();
   if(!(await report.innerText()).includes('2・5A・5B・7'))throw Error('stable insertion missing');
   await check();
   await choose([1]);await trial.click();
   if(!(await report.innerText()).includes('1・2B・2A・4・9'))throw Error('merge tie counterexample missing');
   await choose([1,0]);await trial.click();await check();
   await choose([0]);await trial.click();
   if(!(await report.innerText()).includes('合計 28 枚'))throw Error('less balanced cost missing');
   await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('merge schedule selection not restored');
   await choose([0,1]);await trial.click();
   if(!(await report.innerText()).includes('合計 24 枚'))throw Error('more balanced cost missing');
   await check();
   await choose([0,1,2,3]);await trial.click();
   const measurements=await report.innerText();
   if(!measurements.includes('合計 160 枚')||!measurements.includes('先頭を基準にすると 21 回、中央の札なら 10 回'))throw Error('growth measurements missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('TimSort'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-run-sorting.webp"]');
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
