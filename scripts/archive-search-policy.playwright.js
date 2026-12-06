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
   const trial=p.locator('#archive-search-policy-trial');
   const report=p.locator('#archive-search-policy-trial-results');
   const quest=p.getByRole('button',{name:/番号棚で最初の一冊を探す/});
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
   await choose([0,1,2,3]);await trial.focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('棚にはあるのに'))throw Error('unsorted search counterexample missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await choose([3]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('3つの棚で試す'))throw Error('accepted without running trial');
   await trial.click();await check();
   await choose([0,1,2,3]);await trial.click();
   if(!(await report.innerText()).includes('同じ番号が手前にもあります'))throw Error('duplicate search counterexample missing');
   await choose([3,4]);await trial.click();
   if(!(await report.innerText()).includes('その場所には目的の本がありません'))throw Error('missing final equality check');
   await resume();
   if(await choice(4).getAttribute('aria-pressed')!=='true'||await choice(3).getAttribute('aria-pressed')!=='false')throw Error('partial search selection not restored');
   await choose([4]);await trial.click();
   const rows=await report.locator('li').allTextContents();
   if(!rows[0].includes('左から2冊目')||!rows.slice(1).every(row=>row.endsWith('不在。')))throw Error('first match or absence validation failed');
   await check();
   await choose([0,1,2,3]);await trial.click();
   if(!(await report.innerText()).includes('64冊。端から一冊ずつ 64回、真ん中で範囲を絞ると 7回。'))throw Error('comparison measurements missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('最初の一致'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-search-policy.webp"]');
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
