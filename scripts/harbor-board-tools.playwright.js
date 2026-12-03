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
     place:'harbor',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=()=>click('#new-check');
   const trial=()=>click('#harbor-board-trial');
   const report=p.locator('#harbor-board-trial-results');
   const quest=p.getByRole('button',{name:/船の到着と出発を掲示する/});
   const open=async()=>{
    await click('#harbor-open-quests');
    const group=p.getByRole('button',{name:/知らせと荷物を運ぶ/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('harbor group missing');
     await next.click();
    }
    await group.click();
   };
   await resume();await open();await quest.click();
   await choose([0]);await check();
   await choose([1,2,4]);
   await p.locator('#harbor-board-trial').focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('期待は「1.234,50」、掲示は「1,234.50」'))throw Error('locale mismatch not reported');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('report heading not focused');
   await choose([1]);await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true'||await choice(4).getAttribute('aria-pressed')!=='true')throw Error('partial formatter plan not restored');
   await choose([0]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('この数で試す'))throw Error('format plan accepted without trial');
   await trial();
   if(!(await report.innerText()).includes('期待は「0,00」、掲示は「0,00」'))throw Error('zero formatting missing');
   await check();await choose([1]);await check();
   await choose([0]);await trial();
   if(!(await report.innerText()).includes('出発の通知 → 掲示なし'))throw Error('missing callback not reported');
   await resume();await choose([2]);await trial();
   if(!(await report.innerText()).includes('出発の通知 → 出発欄を書いた。到着の通知 → 到着欄を書いた。'))throw Error('reverse event order not tested');
   await check();
   for(const index of [2,0]){await choose([index]);await check();}
   if(!(await p.locator('#success-dialog').innerText()).includes('コールバック'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-harbor-board-tools.webp"]');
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
