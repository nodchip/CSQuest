async page=>{
 const results=[];
 for(const width of [390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','archive-calculation-instruments','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'mid-archive',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#archive-open-quests').click();
    const group=p.getByRole('button',{name:/計算の道具と作った人を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('archive-calculation-instruments group missing');
   };
   const quest=p.getByRole('button',{name:/古い道具が何を測ったか展示しよう/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["別の用途","複数の組み方","機械の動きと鐘","片方が8","最大","完成品や運転の記録","結論を出せる範囲","電流が金具を動かし"];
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
    await p.locator('#archive-calculation-instruments-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('archive-calculation-instruments overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#archive-calculation-instruments-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();await quest.click();
   stage='read evidence about instruments';
   await answer([0]);await mustShow('目的をすべて決めることはできません');await check();
   if(!(await report.innerText()).includes("日数を数えた記録"))throw Error('choice-specific explanation missing');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 8'))throw Error('artifact purpose guessed');
   await choice(0).click();await answer([1]);await mustShow('至点の太陽');await check();
   await answer([0]);await mustShow('歯数');
   if(await p.locator('.task-visual').getByRole('table',{name:'古い計算の資料を比べる'}).getByRole('rowheader').count()!==3)throw Error('artifact evidence missing');
   await check();
   await answer([2]);await mustShow('変化の対応');await check();
   await answer([1]);await mustShow('誤りを見つける確認');await check();
   stage='trace a procedure and compare abstractions';
   await choice(2).focus();await p.keyboard.press('Space');await choice(1).click();await resume();
   if(!(await choice(2).innerText()).startsWith('1番')||!(await choice(1).innerText()).startsWith('2番'))throw Error('Euclid sequence not saved');
   await answer([0]);await mustShow('両方をぴったり測れる長さ');await check();
   await answer([0]);await mustShow('求めたい数にたどり着く手順');await check();
   await answer([1]);await mustShow('証明の巻物');await check();
   await answer([2]);await mustShow('電気で部品が動いて触れる場所');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('残った破片'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-archive-calculation-instruments.webp"]');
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
