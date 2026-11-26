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
     place:'mid-archive',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=()=>click('#new-check');
   const trial=p.locator('#archive-nested-trial');
   const report=p.locator('#archive-nested-trial-results');
   const quest=p.getByRole('button',{name:/二種類の入れ子を山札で確かめる/});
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
   if(!(await report.innerText()).includes('([)] は通る。'))throw Error('crossing counterexample missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await choose([3,1]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('山札に積んで試す'))throw Error('accepted without trial');
   await trial.click();
   if(!(await report.innerText()).includes('([)] は通らない。'))throw Error('stack mismatch missing');
   await check();
   await choose([0,2,3]);await trial.click();
   if(!(await report.innerText()).includes('([)] は通る。'))throw Error('grammar counterexample missing');
   await resume();
   if(await choice(3).getAttribute('aria-pressed')!=='true')throw Error('grammar selection not restored');
   await choose([3,1]);await trial.click();await check();
   await choose([0,1,2]);await trial.click();
   if(!(await report.innerText()).includes('置き換えの順'))throw Error('grammar trace missing');
   await check();
   await choose([0,1]);await trial.click();
   const tested=await report.innerText();
   if(!tested.includes('２枚までの門では通らない')||!tested.includes('3 文字目'))throw Error('bounded stack difference missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('プッシュダウンオートマトン'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-nested-work.webp"]');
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
