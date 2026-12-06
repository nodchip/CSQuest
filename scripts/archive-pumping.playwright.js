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
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=p.locator('#archive-pumping-trial');
   const report=p.locator('#archive-pumping-trial-results');
   const quest=p.getByRole('button',{name:/巻物を縮めて門の限界を調べる/});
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
   await choose([1,0,2,3]);await trial.focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   if(!(await report.innerText()).includes('こちらがその p に合わせて巻物を選びます'))throw Error('quantifier order missing');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('wrong order advanced');
   await resume();
   await trial.click();await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('wrong order was not persisted');
   await choose([1,0,2,3,0,1,2,3]);await trial.click();await check();
   await choose([0,2,3]);await trial.click();
   if(!(await report.innerText()).includes('p が3の場合は 6 通り'))throw Error('regular cuts missing');
   await check();
   await choose([0,1,2]);await trial.click();
   if(!(await report.innerText()).includes('0 通りで三色が同数のまま'))throw Error('context-free cuts missing');
   await check();
   await choose([1,2]);await trial.click();
   const contrast=await report.innerText();
   if(!contrast.includes('abb。条件から外れる')||!contrast.includes('ab。条件に合う'))throw Error('contrast with good decomposition missing');
   await check();
   await choose([1,2]);await trial.click();
   const tested=await report.innerText();
   if(!tested.includes('ababbcc')||!tested.includes('順を崩すので条件から外れます'))throw Error('ordered language regression missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('ポンピング補題'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-pumping.webp"]');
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
