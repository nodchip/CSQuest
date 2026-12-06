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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','guide-rights-exhibit','guide-invention-policy','guide-license-choices','guide-open-repair','guide-reading-permissions','guide-source-review','guide-training-sources','guide-cross-border-rights','guide-reading-controls','guide-market-services','guide-message-market','guide-workforce-access','guide-attention-consent','guide-identity-registration','guide-access-workshop','guide-team-review','guide-shared-terminology','guide-learning-routes','guide-structural-routes','guide-computing-contributors','guide-festival-cultures','guide-trusted-reports','guide-service-continuity','guide-incident-evidence','guide-access-law','guide-workplace-safeguards'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/案内を守り、離れた地域と対応する/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-release-safeguards group missing');
   };
   const quest=p.getByRole('button',{name:/案内の道具を作るときから使い終わるまで守る/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["試作品で何を調べるか","広がる前に対応","一か所で対応しきれない","今使える経路","古い鍵を止め","回復した時刻を比べる"];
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
    await p.locator('#guide-release-safeguards-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('guide-release-safeguards overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-release-safeguards-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage='order work and manage tradeoffs';
   await answer([1,3,2,0]);await mustShow('全体の流れ');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('unverified publication accepted');
   for(const index of [1,3,2,0])await choice(index).click();
   await choice(1).focus();await p.keyboard.press('Space');await resume();
   if(!(await choice(1).innerText()).startsWith('1番'))throw Error('lifecycle step not saved');
   await answer([2,3,0]);await mustShow('各段階で続け');await check();
   await answer([0]);await check();await mustShow("最初の報告が来た時点");
   await choice(0).click();await answer([1]);await mustShow('停止、責任者、戻す条件');
   if(await p.locator('.task-columns').getByRole('table',{name:'町の案内の更新案（架空）'}).getByRole('rowheader').count()!==3)throw Error('tradeoff evidence missing');await check();
   await answer([2]);await mustShow('復旧支援');await check();
   await answer([0]);await mustShow('今できること');await check();
   await answer([1]);await mustShow('引き継ぐ責任');await check();
   await answer([2]);await mustShow('互いに関わります');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('何を確かめるか相談'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-release-safeguards.webp"]');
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
