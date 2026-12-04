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
     place:'harbor',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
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
    const next=p.locator('#new-next');
    if(!await next.isVisible())return;
    if(!(await p.locator('#new-reason').innerText()).startsWith('正解'))throw Error('missing correct answer explanation');
    await next.click();
   };
   const trial=()=>click('#harbor-manifest-trial');
   const report=p.locator('#harbor-manifest-trial-results');
   const quest=p.getByRole('button',{name:/荷札と巡回の記録を組み立てる/});
   const open=async()=>{
    await click('#harbor-open-quests');
    const group=p.getByRole('button',{name:/知らせと荷物を運ぶ/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('harbor group missing');
     await next.click();
    }
    await group.click();
   };
   await resume();await open();await quest.click();
   await choose([0,3]);await p.locator('#harbor-manifest-trial').focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('棚2：番号 B'))throw Error('wrong shelf position not exposed');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('report heading not focused');
   await choose([2]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('3つの棚で試す'))throw Error('unexecuted array plan accepted');
   await trial();await check();await choose([2]);await check();
   await choose([1,0,2]);await trial();
   if(!(await report.innerText()).includes('先頭からたどれず'))throw Error('lost linked nodes not exposed');
   await choose([1,0,2,0,1]);await resume();
   if(!(await choice(1).innerText()).startsWith('2番'))throw Error('partial link changes not restored');
   await choose([2]);await trial();
   if(!(await report.innerText()).includes('A → X → C'))throw Error('updated route missing');
   await check();
   await choose([0,1,2,4]);await trial();
   if(!(await report.innerText()).includes('発送済みは なし'))throw Error('FIFO-like undo not exposed');
   await choose([4,3]);await trial();
   if(!(await report.innerText()).includes('発送済みは A。記録は残り1枚'))throw Error('stack undo missing');
   await check();await choose([0]);await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('スタック'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-harbor-manifest-tools.webp"]');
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
