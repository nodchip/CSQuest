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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/懸念を伝え、安全に働く/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('safety dissent group missing');
   };
   const quest=p.getByRole('button',{name:/安全への懸念を調べる人に届ける/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#guide-safety-dissent-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('safety dissent overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-safety-dissent-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='evidence routes and urgent response';
   await answer([1]);await mustShow('意図を推測で報告せず');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('intent treated as evidence');
   await choice(1).click();await answer([0]);await check();
   await choice(1).focus();await p.keyboard.press('Space');await choice(2).click();await resume();
   if(!(await choice(1).innerText()).startsWith('1番')||!(await choice(2).innerText()).startsWith('2番'))throw Error('report routes not saved');
   await answer([0]);await mustShow('外部への相談');
   const channels=report.getByRole('table',{name:'町の相談と調査の役割'});
   if(await channels.getByRole('rowheader').count()!==3)throw Error('report roles missing');
   await check();
   await answer([2]);await mustShow('当面の表示を止め');await check();
   stage='protection and follow-up';
   await answer([0]);await mustShow('手続きには条件');await check();
   await choice(0).click();await answer([1]);await mustShow('内部・外部');await check();
   await answer([0]);await mustShow('公平に調べる');await check();
   await answer([1]);await mustShow('倫理的な異議');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('報告する人への不利益'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-safety-dissent.webp"]');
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
