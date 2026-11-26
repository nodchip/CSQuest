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
   const trial=()=>click('#valley-transaction-rules-trial');
   const report=p.locator('#valley-transaction-rules-trial-results');
   const quest=p.getByRole('button',{name:/二つの窓口で薬草台帳を守る/});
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
   await choose([0,2,3,4]);await p.locator('#valley-transaction-rules-trial').focus();await p.keyboard.press('Space');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await claim('選んだ対策では 再起動後4');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('wrong durability decision accepted');
   await choice(4).click();await resume();
   if(await choice(3).getAttribute('aria-pressed')!=='true')throw Error('partial selection not restored');
   await choose([5]);await trial();await claim('選んだ対策では 再起動後7');await check();
   await choose([0]);await trial();await claim('未確定中 1 束、取り消した後 5 束');await check();
   await choose([1]);await trial();await claim('１回目 5 束、２回目 4 束','１回目 S1、２回目 S1・S4');await check();
   await choose([2]);await trial();await claim('１回目 5 束、２回目 5 束','１回目 S1、２回目 S1');await check();
   await choose([2]);await trial();await claim('確定後の窓口　誰もいない');
   await choose([2,3]);await trial();await claim('確定後の窓口　南の担当者','南が取引を最初からやり直す');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('query report overflow');
   await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('原子性'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-valley-transaction-rules.webp"]');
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
