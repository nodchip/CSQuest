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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','data-filter','data-join'];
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
   const trial=()=>click('#valley-database-pipeline-trial');
   const report=p.locator('#valley-database-pipeline-trial-results');
   const quest=p.getByRole('button',{name:/薬草の台帳が答えを返すまでを調べる/});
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
   await choose([0,1,2]);await p.locator('#valley-database-pipeline-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('バッファ管理','取引管理');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('invalid component assignment accepted');
   await choose([2,3]);await trial();await check();
   await choose([1,3]);await resume();
   if(!(await choice(3).innerText()).startsWith('2番'))throw Error('partial sequence not restored');
   await choose([2,4,0]);await trial();await claim('窓口に存在しない列','札 4、北の村、11 束');await check();
   await choose([0,2,3]);await trial();await claim('読むページ 4 枚、返す札 1・4・6','読むページ 6 枚、返す札 1・3・4・6・8・10・12');await check();
   await choose([0,2,3]);await trial();await claim('1回目の保存先からの読み込みは 4 枚、2回目は 0 枚');await check();
   await choose([1,2,3]);await trial();await claim('取引を取り消し、公開する在庫 12 束','取引を確定、公開する在庫 8 束');await check();
   await choose([0,1,3]);await trial();await claim('前の結果は 札 1','新しい結果は 札 1');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('バッファ'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-valley-database-pipeline.webp"]');
   await art.evaluate(img=>img.decode());
   if(!await art.evaluate(img=>img.naturalWidth>0&&img.naturalWidth===Number(img.getAttribute('width'))&&img.naturalHeight===Number(img.getAttribute('height'))))throw Error('ending art missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('horizontal overflow');
   await click('#new-back');await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
