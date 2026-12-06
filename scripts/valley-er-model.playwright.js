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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','data-filter','data-join','valley-database-pipeline','valley-query-cards','valley-schema-cards'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'valley',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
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
   const trial=()=>click('#valley-er-model-trial');
   const report=p.locator('#valley-er-model-trial-results');
   const quest=p.getByRole('button',{name:/登録所の関係を図にして台帳を作る/});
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
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   await resume();await open();await quest.click();
   await choose([0,1,2]);await p.locator('#valley-er-model-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('組ごとに記録します');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('wrong choice of attributes accepted');
   await choice(1).click();await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('partial selection not restored');
   await choose([3]);await trial();await check();
   await choose([0]);await trial();
   const graph=report.locator('figure.quest-er');
   if(await graph.locator('.quest-er-row').count()!==3)throw Error('ER diagram missing relation');
   if(await graph.locator('.quest-er-row').first().evaluate(row=>getComputedStyle(row).display)!=='grid')throw Error('ER diagram styles missing');
   await claim('冒険者 0〜1件','村 1〜多件');
   await choose([0,1]);await trial();await claim('実体と関係（選んだ参加件数）','冒険者 1件','村 0〜多件');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('diagram overflow');
   await check();
   await choose([0,2,3,4]);await trial();await claim('関係は組の集合');await check();
   await choose([1]);await trial();await claim('A・東 → 登録','B・東 → 登録','C・未記入 → 拒否');await check();
   await choose([2]);await trial();await claim('B・月章 → 拒否','B・星章 → 登録');await check();
   await choose([0]);await trial();await claim('A・地図・10:00 → 登録','A・薬草・12:00 → 拒否');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('外部キー'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-valley-er-model.webp"]');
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
