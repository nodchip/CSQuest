async page=>{
 const results=[];
 for(const width of [213,390,1280]){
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
     place:'mid-archive',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const click=selector=>p.locator(selector).click({timeout:8000});
   const resume=async()=>{await p.reload();await click('#continue');};
   const choice=index=>p.locator(`[data-new-choice="${index}"]`);
   const choose=async indices=>{for(const index of indices)await choice(index).click();};
   const reasons=["Mに着いた時点","同じ文字でしか","区切りを過ぎた場所でc","先にb、次にa"];
   let reviewed=0;
   const check=async()=>{
    await p.locator('#new-check').click();
    const reason=p.locator('#new-reason');
    if(!await reason.isVisible())return;
    const text=await reason.innerText();
    if(!text.includes(reasons[reviewed]))throw Error('missing explanation '+reasons[reviewed]+': '+text);
    reviewed++;
    await p.keyboard.press('Enter');
   };
   const trial=p.locator('#archive-mirror-rules-trial');
   const report=p.locator('#archive-mirror-rules-trial-results');
   const quest=p.getByRole('button',{name:/鏡合わせの門の決まりを札に書き直す/});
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
   await choose([2]);await trial.focus();await p.keyboard.press('Space');
   if(!(await report.innerText()).includes('選んだ札が P/P のとき、空の列は門を通る。'))throw Error('wrong start empty-word witness missing');
   if(!(await report.innerText()).includes("区切りを読んでPからMを通りR"))throw Error('choice-specific explanation missing');
   if(!await report.locator('h4').evaluate(heading=>heading===document.activeElement))throw Error('trial heading not focused');
   await choose([2,0]);await check();
   if(!(await p.locator('#new-status').innerText()).includes('門の始まりと終わりを試す'))throw Error('accepted without trial');
   await trial.click();await check();
   await choose([0,2,3]);await trial.click();
   if(!(await report.innerText()).includes('a#b は選んだ規則で通る。'))throw Error('mismatched stack-symbol witness missing');
   await resume();
   if(await choice(3).getAttribute('aria-pressed')!=='true')throw Error('pair selection not restored');
   await choose([3,1]);await trial.click();await check();
   await choose([2]);await trial.click();
   if(!(await report.innerText()).includes('#c は選んだ規則で通らない。'))throw Error('incorrect join witness missing');
   await choose([2,0]);await trial.click();
   if(!(await report.innerText()).includes('a#ca は選んだ規則で通る。'))throw Error('matching join missing');
   await check();
   await choose([0,1,2]);await trial.click();
   const tested=await report.innerText();
   if(!tested.includes('印を読まず → R（XY）')||!tested.includes('ab#ab は門で通らない。文法で通らない。'))throw Error('PDA and grammar evidence missing');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trial horizontal overflow');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('文脈自由文法'))throw Error('lesson missing');
   await p.keyboard.press('Escape');
   await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await click('#open-result');await click('#finish');await resume();
   const art=p.locator('img[src$="result-archive-mirror-rules.webp"]');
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
