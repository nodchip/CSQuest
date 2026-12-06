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
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'mid-archive',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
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
   const trial=p.locator('#archive-pattern-trial');
   const report=p.locator('#archive-pattern-trial-results');
   const quest=p.getByRole('button',{name:/巻物の重なる合図を見つける/});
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
   await choose([0,3]);await trial.focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('1・3文字目'))throw Error('overlapping match evidence missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await choose([2]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('重なりの表で試す'))throw Error('accepted without trial');
   await trial.click();await check();
   await choose([2]);await trial.click();
   if(!(await report.innerText()).includes('一致した位置は なし'))throw Error('overshift consequence missing');
   await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('suffix choice not restored');
   await choose([2,1]);await trial.click();
   if(!(await report.innerText()).includes('一致した位置は 3文字目'))throw Error('good suffix match missing');
   await check();
   await choose([1]);await trial.click();
   if(!(await report.innerText()).includes('調べた開始位置は 1・6文字目'))throw Error('bad character shift missing');
   await check();
   await choose([0,1,2]);await trial.click();
   if(!(await report.innerText()).includes('15 回、KMP は 7 回、Boyer–Moore は 15 回'))throw Error('comparison measurement missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('Boyer–Moore'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-pattern-work.webp"]');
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
