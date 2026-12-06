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
     'mountain-time','garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'mountain',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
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
   const trial=()=>click('#mountain-spanning-trial');
   const report=p.locator('#mountain-spanning-trial-results');
   const quest=p.getByRole('button',{name:/集落をつなぐ工事の費用を抑える/});
   const open=async()=>{
    await click('#mountain-open-quests');
    const group=p.getByRole('button',{name:/道の調べ方を比べる/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('mountain group missing');
     await next.click();
    }
    await group.click();
   };
   await resume();await open();await quest.click();
   await p.locator('.task-conditions li').first().waitFor({timeout:8000});
   if(await p.locator('.task-conditions li').count()<4)throw Error('the route or record conditions are not individually listed');
   await choose([2]);await p.locator('#mountain-spanning-trial').focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('候補は AB・AC'))throw Error('cut candidate guidance missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await choose([2,1,2,4]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('この順で木を伸ばす'))throw Error('accepted without trial');
   await trial();
   if(!(await report.innerText()).includes('総建設費 7'))throw Error('minimum spanning cost missing');
   await check();
   await choose([2,0,1]);await trial();
   if(!(await report.innerText()).includes('輪を作ります'))throw Error('cycle rejection missing');
   await choose([1,0,1]);await resume();
   if(!(await choice(1).innerText()).startsWith('2番'))throw Error('tied edge order not restored');
   await choose([4]);await trial();await check();await resume();
   if(!(await p.locator('#new-step').innerText()).includes('3 / 4'))throw Error('finished alternate tree not restored');
   await choose([0,1]);await trial();
   if(!(await report.innerText()).includes('A→B→D で費用 6。全候補なら A→D で費用 5'))throw Error('minimum tree vs shortest path result missing');
   await check();
   await choose([0,1]);await trial();
   if(!(await report.innerText()).includes('A・B・C と D・E の二つの木'))throw Error('forest result missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('クラスカル法'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-mountain-spanning-work.webp"]');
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
