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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/仕事の学びと資格を確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-credentials-codes group missing');
   };
   const quest=p.getByRole('button',{name:/仕事を任せるための証明と規範を調べる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#guide-credentials-codes-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('guide-credentials-codes overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-credentials-codes-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage='identify and judge different credentials';
   await answer([0,1]);await mustShow('対象の仕事');await check();
   await choice(0).click();await choice(1).click();
   await choice(3).focus();await p.keyboard.press('Space');await choice(1).click();await resume();
   if(!(await choice(3).innerText()).startsWith('1番')||!(await choice(1).innerText()).startsWith('2番'))throw Error('credential order not saved');
   await answer([0,2,4]);await mustShow('証明の対象');
   if(await report.getByRole('table',{name:'仕事のために確かめる証明'}).getByRole('rowheader').count()!==5)throw Error('credential types missing');
   await check();
   await answer([0]);await mustShow('認定');await check();
   await choice(0).click();await answer([1]);await mustShow('管轄');await check();
   await answer([0]);await mustShow('手がかり');await check();
   stage='compare code scopes and limits';
   await answer([1,2,0]);await mustShow('AAAI');
   if(await report.getByRole('table',{name:'使う仕事と専門職の規範'}).getByRole('rowheader').count()!==3)throw Error('professional codes missing');
   await check();
   await answer([2]);await mustShow('責任が衝突');await check();
   await answer([1]);await mustShow('実際の影響や安全');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('証明の範囲'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-credentials-codes.webp"]');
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
