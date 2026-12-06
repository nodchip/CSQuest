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
   const trial=()=>click('#mountain-route-evidence-trial');
   const report=p.locator('#mountain-route-evidence-trial-results');
   const quest=p.getByRole('button',{name:/山の村への最短路を記録する/});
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
   await choose([0,1]);await p.locator('#mountain-route-evidence-trial').focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('A より小さい時間の地点が残っています'))throw Error('premature settlement missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await choose([1,2,1,3]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('この順で地点を確定する'))throw Error('accepted without trial');
   await trial();
   if(!(await report.innerText()).includes('最短時間は 5 分'))throw Error('minimum time missing');
   await check();
   await choose([0,1]);await resume();
   if(!(await choice(1).innerText()).startsWith('2番'))throw Error('predecessor order not restored');
   await choose([2,3]);await trial();
   if(!(await report.innerText()).includes('S→B→A→G'))throw Error('restored path missing');
   await check();
   await choose([1,2,3]);await trial();
   if(!(await report.innerText()).includes('費用 4 で早く確定'))throw Error('negative edge counterexample missing');
   await choose([1,0]);await trial();await check();
   await choose([0,1,2]);await trial();
   const outputs=await report.innerText();
   if(!outputs.includes('S→G は費用を下げ続けられます')||!outputs.includes('Z→G は最小費用 6')||!outputs.includes('S→Z は到着できません'))throw Error('negative cycle results missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('ダイクストラ法'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-mountain-route-evidence.webp"]');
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
