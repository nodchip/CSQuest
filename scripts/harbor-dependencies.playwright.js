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
   const trial=()=>click('#harbor-dependencies-trial');
   const report=p.locator('#harbor-dependencies-trial-results');
   const quest=p.getByRole('button',{name:/港の道と出航の順番を調べる/});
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
   await choose([2]);await p.locator('#harbor-dependencies-trial').focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('経由地 B で加わる組は A→D'))throw Error('staged closure missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await choose([2,0]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('経由できる場所を増やす'))throw Error('accepted without trial');
   await trial();await check();
   await choose([0,1,2]);await trial();
   const roundTrips=await report.innerText();
   if(!roundTrips.includes('D→D は届く')||!roundTrips.includes('F→F は届かない'))throw Error('cycle and isolated place results missing');
   await check();
   await choose([0,2,3]);await trial();
   if(!(await report.innerText()).includes('D はまだ選べません。今できる作業は B'))throw Error('unfinished prerequisites missing');
   await choose([3,1]);await resume();
   if(!(await choice(2).innerText()).startsWith('2番'))throw Error('alternate order not restored');
   await choose([3,4]);await trial();await check();await resume();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 4'))throw Error('alternate completed order not restored');
   await choose([0,2]);await trial();
   if(!(await report.innerText()).includes('循環の中の作業 B・D。循環の後ろで待つ作業 E'))throw Error('cycle and downstream distinction missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('推移閉包'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-harbor-dependencies.webp"]');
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
