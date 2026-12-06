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
   const trial=p.locator('#archive-heap-work-trial');
   const report=p.locator('#archive-heap-work-trial-results');
   const quest=p.getByRole('button',{name:/宝石の最大値を末尾から確定する/});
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
   await choose([1]);await trial.focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('上に大きい値を置く約束が守られていません'))throw Error('root-only counterexample missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await choose([1,0]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('山を組み立てる'))throw Error('accepted without trial');
   await trial.click();
   if(!(await report.innerText()).includes('根の 7 が全体の最大'))throw Error('heap state missing');
   await check();
   await choose([1,0]);await trial.click();
   if(!(await report.innerText()).includes('最後の位置に移して確定した札'))throw Error('out-of-order guidance missing');
   await choose([1,0,0,1]);await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true'||!((await choice(1).innerText()).startsWith('2番')))throw Error('extraction sequence not restored');
   await choose([2]);await trial.click();
   if(!(await report.innerText()).includes('最大の 7 を確定'))throw Error('first extraction missing');
   await check();
   await choose([0]);await trial.click();
   if(!(await report.innerText()).includes('1・2B・2A'))throw Error('unstable result missing');
   await choose([0,1]);await trial.click();await check();
   await choose([0,1,2]);await trial.click();
   const measurements=await report.innerText();
   if(!measurements.includes('63 枚。構築で 114 回、取り出し後の整え直しで 467 回比較'))throw Error('phase comparison measurements missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('Θ(n log n)'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-heap-work.webp"]');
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
