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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/集まりの記録と調査を見直す/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('research privacy group missing');
   };
   const quest=p.getByRole('button',{name:/調査に使う記録と参加の条件を確かめる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#guide-research-privacy-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('research privacy overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-research-privacy-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='law scope and rights';
   await answer([2,1,0]);await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('wrong jurisdiction order accepted');
   for(const index of [2,1,0])await choice(index).click();
   await choice(2).focus();await p.keyboard.press('Space');await choice(0).click();await resume();
   if(!(await choice(2).innerText()).startsWith('1番')||!(await choice(0).innerText()).startsWith('2番'))throw Error('jurisdiction order not saved');
   await answer([1]);await mustShow('複数の規則');
   const laws=report.getByRole('table',{name:'例に使う三つの制度'});
   if((await laws.getByRole('rowheader').allTextContents()).join(',')!=='EU GDPR,米国 HIPAA プライバシー規則,EU AI Act')throw Error('law comparison missing');
   await check();
   await answer([2]);await mustShow('仮名化された個人データ');await check();
   await choice(2).click();await answer([1]);await check();
   await answer([1]);await mustShow('例外があります');await check();
   await choice(1).click();await answer([2]);await check();
   await answer([0]);await mustShow('一定の業務委託先');await check();
   await answer([0]);await mustShow('医療・安全');await check();
   await choice(0).click();await answer([1]);await mustShow('仕事の速さ');await check();
   stage='research principles and review';
   await answer([1,0,2]);await mustShow('人格の尊重、善行、正義');await check();
   await answer([2]);await mustShow('必要な許可や審査');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('危険と利益'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-research-privacy.webp"]');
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
