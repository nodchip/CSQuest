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
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const check=async()=>{
    await click('#new-check');
    const reason=p.locator('#new-reason');
    if(await reason.isVisible()){
     if((await reason.innerText()).length<15)throw Error('explanation missing');
     await p.keyboard.press('Enter');
    }
   };
   const trial=p.locator('#archive-text-trial');
   const report=p.locator('#archive-text-trial-results');
   const quest=p.getByRole('button',{name:/題名の表記を整えて本を探す/});
   const open=async()=>{
    await click('#archive-open-quests');
    const group=p.getByRole('button',{name:/文庫と橋を手入れする/});
    while(!await group.count()){
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())throw Error('archive quest group missing');
     await next.click();
    }
    await group.click();
   };
   await resume();await open();await quest.click();
   await choose([0]);await check();
   await choose([0,2,1]);
   await trial.focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('先に題名を分けてください'))throw Error('wrong value type missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trace heading not focused');
   await choose([0,2,1,2,0]);await resume();
   if(!(await choice(0).innerText()).startsWith('2番'))throw Error('partial formatter not restored');
   await choose([1]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('この順で試す'))throw Error('format accepted without trial');
   await trial.click();
   if(!(await report.innerText()).includes('題名をつなぐと「森・港」'))throw Error('format result missing');
   await check();
   for(const index of [1,2]){await choose([index]);await check();}
   await choose([3]);await trial.click();
   if(!(await report.innerText()).includes('「cafe」は見つかりました'))throw Error('accent stripping effect missing');
   await choose([3,1]);await trial.click();
   if(!(await report.innerText()).includes('「café」は見つかりました。')||!(await report.innerText()).includes('「cafe」は見つかりませんでした。'))throw Error('NFC result missing');
   await check();
   for(const index of [0,1]){await choose([index]);await check();}
   if(!(await p.locator('#success-dialog').innerText()).includes('符号位置'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-title-work.webp"]');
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
