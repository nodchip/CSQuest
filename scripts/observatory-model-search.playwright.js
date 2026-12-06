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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing',
     'guide-needs','guide-signs','observatory-devices','observatory-iris-fieldwork','observatory-lamp-regression',
     'observatory-prepare-records','observatory-learning-curves','observatory-penalty-tuning'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const trial=p.locator('#observatory-model-search-trial');
   const report=p.locator('#observatory-model-search-trial-results');
   const quest=p.getByRole('button',{name:/記録を入れ替えて鑑定法を選ぶ/});
   const open=async()=>{
    await click('#observatory-open-quests');
    const group=p.getByRole('button',{name:/鑑定の方法を比べる/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('observatory quest group missing');
     await next.click();
    }
    await group.click();
   };
   const claim=async(...expected)=>{
    const text=await report.innerText();
    for(const phrase of expected)if(!text.includes(phrase))throw Error('missing report text: '+phrase);
   };
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   await resume();await open();await quest.click();
   await choose([0,1,3]);await trial.focus();await p.keyboard.press('Enter');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('検証は第4組 20件','残りの 60件で学習');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('wrong setup accepted');
   await choose([3,2]);await trial.click();await check();
   await choose([0,1,3]);await trial.click();
   await claim('合計 77/80 件','10 × 4 で40回学習');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('grid report overflow');
   await check();
   await choose([0]);await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('partially selected cards not restored');
   await choose([2,3]);await trial.click();
   await claim('初期値 3','初期値 29','この回の最良は 元の目盛・5近傍','16回学習');
   await check();
   await choose([1,2]);await trial.click();
   await claim('取り置いたテストの正解は 19 / 20 件','選ぶための成績 77 / 80 件');
   await check();
   await choose([0,1,3]);await trial.click();await claim('合計 8 / 8 件','合計 0 / 8 件');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('交差検証'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-observatory-model-search.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1200)throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ending overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
