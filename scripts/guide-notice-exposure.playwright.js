async page=>{
 const results=[];
 for(const width of [213,390,1200]){
  const context=await page.context().browser().newContext({viewport:{width,height:900}});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',error=>errors.push(String(error)));
  p.setDefaultTimeout(7500);
  let stage='open';
  try{
   await p.goto(new URL('./',page.url()).href);
   await p.evaluate(async()=>{
    const world=await import('./src/world-progress.js');
    const story=await import('./src/story-climax.js');
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/知らせが人に届く条件を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-notice-exposure group missing');
   };
   const quest=p.getByRole('button',{name:/町の掲示でどんな知らせが届くか調べる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#guide-notice-exposure-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('guide-notice-exposure overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-notice-exposure-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage='social participation and representation';
   await answer([1]);await mustShow('誰といつつながれる');await check();
   await answer([0]);await mustShow('地域の言葉');await check();
   await answer([2]);await mustShow('出典と訂正');await check();
   stage='actual experiment and risks';
   await answer([2]);await mustShow('正確に同じだと示したものではありません');await check();
   if(!(await p.locator('#new-step').innerText()).includes('4 / 7'))throw Error('absence of evidence treated as equivalence');
   await choice(2).click();await choice(0).focus();await p.keyboard.press('Space');await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('experiment choice not saved');
   await trial();await mustShow('0.11標準偏差');
   if(await report.getByRole('table',{name:'X の研究で比べた二つの群'}).getByRole('rowheader').count()!==2)throw Error('comparison groups missing');
   await check();
   await answer([1]);await mustShow('目的に合う指標');await check();
   await answer([2]);await mustShow('身体、気持ち、経済面');await check();
   await answer([0]);await mustShow('目的に合う評価');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('地域ごとの経験'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-notice-exposure.webp"]');
   await art.evaluate(img=>img.decode());
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
