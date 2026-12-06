async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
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
     place:'mid-archive',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"], [data-group-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices){
    const option=choice(index);
    await option.waitFor({timeout:8000});
    if(await option.getAttribute('type')==='radio')await option.check();
    else await option.click();
   }};
   const check=async()=>{
    await click('#new-check');
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=p.locator('#archive-common-trial');
   const report=p.locator('#archive-common-trial-results');
   const quest=p.getByRole('button',{name:/二つの巻物から同じ順に印を拾う/});
   const open=async()=>{
    await click('#archive-open-quests');
    const link=p.locator('[data-board-quest="archive-common-work"]');
    const group=p.getByRole('button',{name:/文庫と橋を手入れする/});
    while(!await link.count()&&!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('quest group missing');
     await next.click();
    }
    if(!await link.count())await group.click();
    if(!await link.isVisible())await click('.quest-nav-practice > summary');
   };
   await resume();await open();await quest.click();
   await choose([0,1,3]);await trial.focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('ABCD は二番目の巻物から順に拾えません'))throw Error('invalid sequence evidence missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await choose([3,2]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('両方の巻物で試す'))throw Error('accepted without trial');
   await trial.click();await check();
   await choose([0,3]);await trial.click();await resume();
   if(!await choice(3).isChecked())throw Error('cell rules not restored');
   await choose([1,2]);await trial.click();
   if(!(await report.innerText()).includes('B は両方にあるので、最も長い並びは1文字'))throw Error('cell dependencies missing');
   await check();
   await choose([0,1]);await trial.click();
   const paths=await report.innerText();
   if(!paths.includes('拾った順を逆に読み、AB')||!paths.includes('拾った順を逆に読み、AC'))throw Error('tied traceback answers missing');
   await check();
   await choose([0,1,2]);await trial.click();
   const memory=await report.innerText();
   if(!memory.includes('139 回、答えを記録すると 33 回')||!memory.includes('2行 14 マス'))throw Error('memoization or rolling rows evidence missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('動的計画法'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-common-work.webp"]');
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
