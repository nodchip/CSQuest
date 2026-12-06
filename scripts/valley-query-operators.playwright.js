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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','data-filter','data-join','valley-database-pipeline','valley-ledger-pages','valley-ledger-indexes'];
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
   const trial=()=>click('#valley-query-operators-trial');
   const report=p.locator('#valley-query-operators-trial-results');
   const quest=p.getByRole('button',{name:/少ない机で表を並べ替えて照らし合わせる/});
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
   await choose([1]);await p.locator('#valley-query-operators-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('出力を置く枠がありません');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 9'))throw Error('full input and no output buffer accepted');
   await choose([1,0]);await trial();await claim('併合 2 回、読み書き 48 頁','併合 1 回、読み書き 32 頁');await check();
   await choose([0]);await trial();await claim('3 列','合計 48 頁');await check();
   await choose([2]);await trial();await claim('選んだ結果　E・W・E・C・E・W');
   await choose([2,1]);await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('projection selection not restored');
   await trial();await claim('選んだ結果　C・E・W');await check();
   await choose([0]);await trial();await claim('合計は 40 頁','手元の振り分け表に収まり');await check();
   await choose([0]);await trial();await claim('番号の比較は 20 回','A・甲','B・乙');await check();
   await choose([1]);await trial();await claim('4 段階','4 組を作りました');await check();
   await choose([1]);await trial();await claim('A・甲 ／ A・乙 ／ B・甲 ／ B・乙');await check();
   await choose([2]);await trial();await claim('11 回比べました');await check();
   await choose([1]);await trial();await claim('124 頁','120 頁','40 頁','256 頁');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('結合'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-valley-query-operators.webp"]');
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
