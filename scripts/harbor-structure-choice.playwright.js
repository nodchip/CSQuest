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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'harbor',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=async selector=>{
    await p.locator(selector).click({timeout:8000});
    if(selector!=='#new-check')return;
    const next=p.locator('#new-next');
    if(!await next.isVisible())return;
    if(!(await p.locator('#new-reason').innerText()).trim())throw Error('missing correct answer explanation');
    await next.click();
   };
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=()=>click('#new-check');
   const trial=p.locator('#harbor-structure-trial');
   const report=p.locator('#harbor-structure-trial-results');
   const quest=p.getByRole('button',{name:/港の受付に合う札入れを選ぶ/});
   const open=async()=>{
    await click('#harbor-open-quests');
    await p.getByRole('button',{name:/知らせと荷物を運ぶ/}).click();
   };
   await resume();await open();await quest.click();
   for(const index of [0,1,2,0,1,2]){await choose([index]);await check();}
   await choose([0,1,3]);
   await trial.focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('受付順：C → A → B'))throw Error('stack processing order missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trace heading not focused');
   await choose([0,1,3,4,1]);await resume();
   if(!(await choice(1).innerText()).startsWith('2番'))throw Error('partial structure selection not restored');
   await choose([3]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('この順で試す'))throw Error('structure accepted without simulation');
   await trial.click();
   if(!(await report.innerText()).includes('受付順：A → B → C。荷物を探す操作：3回'))throw Error('expected cargo trace missing');
   await check();
   for(const index of [0,1]){await choose([index]);await check();}
   if(!(await p.locator('#success-dialog').innerText()).includes('何を1回と数えるか'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-harbor-structure-choice.webp"]');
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
