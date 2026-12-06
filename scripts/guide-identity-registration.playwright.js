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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','guide-rights-exhibit','guide-invention-policy','guide-license-choices','guide-open-repair','guide-reading-permissions','guide-source-review','guide-training-sources','guide-cross-border-rights','guide-reading-controls','guide-market-services','guide-message-market','guide-workforce-access','guide-attention-consent'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/誰もが選べて使える案内を作る/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-identity-registration group missing');
   };
   const quest=p.getByRole('button',{name:/集いで名乗る方法を旅人と見直す/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["名前が一つの人","受付名を町に見せず","欄を一つに直せば","通訳も用意すると","決める過程にも参加","別々に失敗"];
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
    await p.locator('#guide-identity-registration-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('guide-identity-registration overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-identity-registration-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage='review the three visitors';
   await answer([0]);await check();await mustShow("その欄に名前を入れられません");
   await choice(0).click();await answer([1]);await mustShow('どう見せ');await check();
   await answer([0,2]);await mustShow('合わなかった');
   if(/ASCII|Unicode/u.test(await p.locator('#app').innerText()))throw Error('technical terms appeared before completion');
   if(!(await p.locator('.task-columns').getByRole('table',{name:'変更後に三人が受付を試した結果'}).innerText()).includes('受付できない'))throw Error('missing registration result');
   await check();
   if(!(await p.locator('#new-step').innerText()).includes('2 / 6'))throw Error('partial changes accepted');
   await choice(1).focus();await p.keyboard.press('Space');await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('choice not saved');
   await trial();await mustShow('三人の条件');
   if(await p.locator('.task-columns').getByRole('table',{name:'変更後に三人が受付を試した結果'}).getByRole('rowheader').count()!==3)throw Error('visitor rows missing');
   await check();
   await answer([0]);await mustShow('個人の希望や社会の変化');await check();
   await answer([2]);await mustShow('公平の考え方');await check();
   await answer([1]);await mustShow('決定に届く');await check();
   await answer([0]);await mustShow('窓口');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   const lessonText=await p.locator('#success-dialog').innerText();
   if(!lessonText.includes('ASCIIの英字')||!lessonText.includes('Unicodeで表記')||!lessonText.includes('登録した名前と表示名'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-identity-registration.webp"]');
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
