async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
  const p=await context.newPage(),errors=[];
  p.setDefaultTimeout(8000);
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
   const choice=index=>p.locator(`[data-new-choice="${index}"], [data-group-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices){
    const option=choice(index);
    await option.waitFor();
    if(await option.getAttribute('type')==='radio')await option.check();
    else await option.click();
   }};
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=()=>click('#valley-order-trial');
   const report=p.locator('#valley-order-trial-results');
   const quest=p.getByRole('button',{name:/薬草の注文を順番に受け付ける/});
   const open=async()=>{
    await click('#valley-open-quests');
    const link=p.locator('[data-board-quest="valley-prepare-orders"]');
    const group=p.getByRole('button',{name:/荷物と届け先を確かめる/});
    while(!await link.count()&&!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('quest group missing: '+await p.locator('main').innerText());
     await next.click();
    }
    if(!await link.count())await group.click();
    if(!await link.isVisible())await click('.quest-nav-practice > summary');
   };
   await resume();await open();await quest.click();
   await choose([0,2]);await p.locator('#valley-order-trial').focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('読み込んだ注文は 太陽草。'))throw Error('truncated input not exposed');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('report heading not focused');
   await choose([1]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('注文を入れて試す'))throw Error('unexecuted input plan accepted');
   await trial();await check();await choose([0]);await check();
   await choose([0,3,5,6]);await trial();
   if(!(await report.innerText()).includes('在庫0 → -1'))throw Error('negative stock not exposed');
   await choose([2,7]);await trial();
   if(!(await report.innerText()).includes('同じ注文から先に進めないため、途中で止めました'))throw Error('nonprogress not exposed');
   await resume();
   for(const index of [0,2,5,7]){
    if(!await choice(index).isChecked())throw Error('partial order rules not restored');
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
