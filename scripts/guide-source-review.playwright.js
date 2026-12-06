async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===390?844:800}});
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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','guide-rights-exhibit','guide-invention-policy','guide-license-choices','guide-open-repair','guide-reading-permissions'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/引用と出典を確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-source-review group missing');
   };
   const quest=p.getByRole('button',{name:/報告の出典と名前を確かめる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["取り違えないため","見落としは言い換えだけ","条件別に問題ない印","本人と共著者がどう書いたか","預け先と削除時期","写しを配る許可"];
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
   const trial=async()=>{
    await p.locator('#guide-source-review-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('guide-source-review overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-source-review-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage='authorship and similarity checks';
   await choice(1).focus();await p.keyboard.press('Space');await choice(3).click();await resume();
   if(!(await choice(1).innerText()).startsWith('1番')||!(await choice(3).innerText()).startsWith('2番'))throw Error('attribution order not saved');
   await answer([0,2]);await mustShow('作者の偽り');await check();
   await answer([1]);await mustShow('題文');await check();
   await mustShow("題文も5語一致");
   if(!(await p.locator('#new-step').innerText()).includes('2 / 6'))throw Error('high threshold treated as perfect');
   await choice(1).click();await answer([0]);await mustShow('見落としは増えます');
   if(await p.locator('.task-columns').getByRole('table',{name:'四枚の資料を調べた架空の仕組み'}).getByRole('rowheader').count()!==2)throw Error('threshold results missing');
   await check();
   await answer([1]);await mustShow('手法によって');await check();
   stage='review, records and credits';
   await answer([2]);await mustShow('判断を見直して');await check();
   await answer([0]);await mustShow('保存の期間');await check();
   await answer([1]);await mustShow('貢献と出典');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('人が確認'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-source-review.webp"]');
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
