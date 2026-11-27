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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','archive-personal-computers','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','archive-calculation-instruments','archive-early-computers'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'mid-archive',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#archive-open-quests').click();
    const group=p.getByRole('button',{name:/一人の机から書庫をつなぐ/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('archive-personal-computers group missing');
   };
   const quest=p.getByRole('button',{name:/一人の机で計算する道具を展示する/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#archive-personal-computers-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('archive-personal-computers overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#archive-personal-computers-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='building a desktop environment';
   await answer([0]);await mustShow('入力や出力');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('CPU treated as complete working system');
   await choice(0).click();await choice(2).focus();await p.keyboard.press('Space');await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('PC components not saved');
   await trial();await mustShow('IBM PC');
   if(await report.getByRole('table',{name:'職場や家で手に取れるようになった計算'}).getByRole('rowheader').count()!==4)throw Error('environment evidence missing');
   await check();
   await answer([0]);await mustShow('自分の机');await check();
   await answer([1]);await mustShow('実験と製品');await check();
   stage='growth and legacy format';
   await answer([2]);await mustShow('Smalltalk');await check();
   await answer([0]);await mustShow('1975年');await check();
   await answer([1]);await mustShow('Y2K');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('部品の数が増える'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-archive-personal-computers.webp"]');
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
