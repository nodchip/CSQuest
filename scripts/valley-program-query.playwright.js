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
   const check=()=>click('#new-check');
   const trial=()=>click('#valley-program-query-trial');
   const report=p.locator('#valley-program-query-trial-results');
   const quest=p.getByRole('button',{name:/配達係の道具から台帳を調べる/});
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
   await choose([0]);await p.locator('#valley-program-query-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('値 (2, A) → 行なし');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('wrong bound arguments accepted');
   await choose([0,1]);await trial();await claim('値 (A, 2) → S1・5 ／ S2・2');await check();
   await choose([0]);await trial();await claim('計算した合計 5','残りの行はまだ読んでいません');
   await choose([0,1]);await trial();await claim('計算した合計 7','行なし。計算した合計 0');await check();
   await choose([0,1]);await resume();
   if(!(await choice(1).innerText()).startsWith('2番'))throw Error('partial sequence not restored');
   await choose([2,3]);await trial();await claim('エラーが起きた処理','finally に進んでカーソルを閉じます');await check();
   await choose([1]);await trial();await claim('EXEC SQL','A 村・4 束以上の依頼 → S1・5');await check();
   await choose([2]);await trial();await claim('４束以上がある台帳　A');await check();
   if(!(await p.locator('#new-step').innerText()).includes('5 / 6'))throw Error('uncorrelated query accepted as correlated');
   await choose([2,1]);await trial();await claim('４束以上がある台帳　A');await check();
   await choose([2]);await trial();await claim('空の台帳　行なし');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('相関する問い合わせ'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-valley-program-query.webp"]');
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
