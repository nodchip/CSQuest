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
     place:'mist',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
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
   const trial=()=>click('#gate-policy-trial');
   const report=p.locator('#gate-policy-trial-results');
   const quest=p.getByRole('button',{name:/帳面を使える条件を決める/});
   const open=async()=>{
    await click('#mist-open-quests');
    const link=p.locator('[data-board-quest="gate-ledger-policy"]');
    const group=p.getByRole('button',{name:/送り主と記録を確かめる/});
    while(!await link.count()&&!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('quest group missing: '+await p.locator('main').innerText());
     await next.click();
    }
    if(!await link.count())await group.click();
    if(!await link.isVisible())await click('.quest-nav-practice > summary');
   };
   await resume();await open();await quest.click();
   await choose([0]);await check();await choose([1]);await check();
   await choose([1,2,4,6]);await p.locator('#gate-policy-trial').focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('確認済みの伝令が書く」場合、門番は操作を通しました。この操作は通さないでください'))throw Error('overbroad role judgment not exposed');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('report heading not focused');
   await resume();
   for(const index of [1,2,4,6]){
    if(!await choice(index).isChecked())throw Error('partial policy not restored');
   }
   await choose([0]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('6つの操作で試す'))throw Error('unexecuted policy accepted');
   await trial();
   const outcome=await report.innerText();
   if(!outcome.includes('記録係が書く」場合、門番は操作を通しました')||!outcome.includes('本人確認ができない')||!outcome.includes('操作が規則にない'))throw Error('normal and refused requests not reported');
   await check();
   for(const index of [2,0,1]){await choose([index]);await check();}
   if(!(await p.locator('#success-dialog').innerText()).includes('最小権限'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-gate-ledger-policy.webp"]');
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
