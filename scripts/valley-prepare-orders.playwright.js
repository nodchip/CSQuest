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
     place:'valley',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=()=>click('#new-check');
   const trial=()=>click('#valley-order-trial');
   const report=p.locator('#valley-order-trial-results');
   const quest=p.getByRole('button',{name:/薬草の注文を順番に受け付ける/});
   const open=async()=>{
    await click('#valley-open-quests');
    const group=p.getByRole('button',{name:/荷物と届け先を確かめる/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('delivery group missing');
     await next.click();
    }
    await group.click();
   };
   await resume();await open();await quest.click();
   await choose([0,2]);await p.locator('#valley-order-trial').focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('読み込んだ注文は 太陽草。'))throw Error('truncated input not exposed');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('report heading not focused');
   await choose([0,1]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('注文を入れて試す'))throw Error('unexecuted input plan accepted');
   await trial();await check();await choose([0]);await check();
   await choose([0,3,5,6]);await trial();
   if(!(await report.innerText()).includes('在庫0 → -1'))throw Error('negative stock not exposed');
   await choose([3,2,6,7]);await trial();
   if(!(await report.innerText()).includes('８回で打ち切りました'))throw Error('nonprogress not exposed');
   await choose([7]);await resume();
   for(const index of [0,2,5]){
    if(await choice(index).getAttribute('aria-pressed')!=='true')throw Error('partial order rules not restored');
   }
   await choose([6]);await trial();
   const outcome=await report.innerText();
   if(!outcome.includes('月草は在庫切れ')||!outcome.includes('星草は未登録')||!outcome.includes('処理なし'))throw Error('edge case results missing');
   await check();
   for(const index of [2,1,0]){await choose([index]);await check();}
   if(!(await p.locator('#success-dialog').innerText()).includes('条件分岐'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-valley-prepare-orders.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1200)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
