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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/暮らしの中で環境を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-river-observations group missing');
   };
   const quest=p.getByRole('button',{name:/川の観測を市場と渡し場の知らせに使う/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["いつどの値が要るか","人による観測を続ければ","水位の変化なのか測り方","誰が楽になり","必要な時刻と場所","連絡係がいない状態","測り方と見せる範囲"];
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
    await p.locator('#guide-river-observations-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('guide-river-observations overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#guide-river-observations-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage='sampling and use';
   await answer([1]);await mustShow('住民による観測');await check();
   await answer([1]);await mustShow('三回');await check();
   await mustShow("消費量16 Whから六回は導けません");
   if(!(await p.locator('#new-step').innerText()).includes('2 / 7'))throw Error('lowest energy chosen without observing enough events');
   await choice(1).click();await answer([0]);await mustShow('消費電力量28 Wh以内');
   const options=p.locator('.task-columns').getByRole('table',{name:'分かっている変化が六回あった日の試行'});
   if((await options.getByRole('row').last().getByRole('cell').allInnerTexts()).join(',')!=='26,5,1')throw Error('monitoring tradeoff missing');
   await check();
   await answer([2]);await mustShow('市民が参加する観測');await check();
   await answer([0]);await mustShow('農作物の運び直し');await check();
   stage='design maintain and transfer';
   await choice(1).focus();await p.keyboard.press('Space');await choice(2).click();await resume();
   if(!(await choice(1).innerText()).startsWith('1番')||!(await choice(2).innerText()).startsWith('2番'))throw Error('deployment plan not saved');
   await answer([0]);await mustShow('指針として組み立て');await check();
   await answer([1]);await mustShow('担当と予算');await check();
   await answer([2]);await mustShow('住民の環境活動');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('観測'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-river-observations.webp"]');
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
