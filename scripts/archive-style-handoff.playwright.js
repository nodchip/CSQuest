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
     place:'mid-archive',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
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
   const choice=index=>p.locator(`[data-new-choice="${index}"], [data-group-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices){
    const option=choice(index);
    await option.waitFor();
    if(await option.getAttribute('type')==='radio')await option.check();
    else await option.click();
   }};
   const check=()=>click('#new-check');
   const trial=p.locator('#archive-style-trial');
   const report=p.locator('#archive-style-trial-results');
   const quest=p.getByRole('button',{name:/石の重さを量る指示書を整える/});
   const open=async()=>{
    await click('#archive-open-quests');
    const link=p.locator('[data-board-quest="archive-style-handoff"]');
    const group=p.getByRole('button',{name:/文庫と橋を手入れする/});
    while(!await link.count()&&!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('quest group missing: '+await p.locator('main').innerText());
     await next.click();
    }
    if(!await link.count())await group.click();
    if(!await link.isVisible())await click('.quest-nav-practice > summary');
   };
   await resume();await open();await quest.click();
   await choose([1]);await check();
   await choose([0,1,2]);
   await trial.focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('「5 kg」と答えました。手順書の説明を読むと、違う答えになります'))throw Error('rename and comment should preserve behavior');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('comparison heading not focused');
   await choose([3,4,5]);await trial.click();
   if(!(await report.innerText()).includes('「2 kg」と答えました。このときの合計は5 kg')||!(await report.innerText()).includes('重さを答えませんでした'))throw Error('indentation fault not exposed');
   await resume();
   if(!await choice(3).isChecked()||!await choice(4).isChecked()||!await choice(5).isChecked())throw Error('partially edited instructions not restored');
   await choose([1]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('指示書を試す'))throw Error('edit accepted without running trials');
   await trial.click();
   if(!(await report.innerText()).includes('「0 kg」と答えました'))throw Error('empty input fix missing');
   await check();
   for(const indices of [[2],[0],[1],[2,3,0],[0]]){await choose(indices);await check();}
   if(!(await p.locator('#success-dialog').innerText()).includes('PEP 8'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-style-handoff.webp"]');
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
