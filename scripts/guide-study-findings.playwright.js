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
    const {workshopHelpingIds}=await import('./src/workshop-journey-data.js');
    const completed=[...workshopHelpingIds.slice(0,2),...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/旅人と案内を試す/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('missing sign study group');
   };
   const quest=p.getByRole('button',{name:/旅人の記録から案内を直す/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=async()=>{
    await p.locator('#new-check').click();
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=()=>p.locator('#guide-study-findings-trial').click();
   const report=p.locator('#guide-study-findings-trial-results');
   const notes=p.locator('figure').filter({hasText:'旅人の試用記録'});
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='record and labels';
   await answer(0);
   if(!(await notes.innerText()).includes('橋はどれか分からず'))throw Error('raw quote missing');
   await choice(4).focus();await p.keyboard.press('Space');await trial();await check();
   if(!(await p.locator('#new-step').innerText()).includes('2 / 6'))throw Error('incomplete classification accepted');
   await resume();
   if(await choice(4).getAttribute('aria-pressed')!=='true')throw Error('classification not restored');
   await choice(2).focus();await p.keyboard.press('Space');await trial();
   await mustShow('札で行き先が分かる');await mustShow('地図の橋を特定できない');await check();
   await answer(1);
   stage='review interpretation';
   if(!(await notes.innerText()).includes('前にもここへ来た'))throw Error('counterexample missing');
   await answer(0);await mustShow('元の記録と照らし');
   if(!(await p.locator('#new-step').innerText()).includes('4 / 6'))throw Error('exception discarded');
   await choice(0).click();await choice(2).click();await trial();
   await mustShow('橋を選ぶ手がかりが要る');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('notes overflow');
   await check();await answer(1);await answer(0);
   const dialog=p.locator('#success-dialog');
   if(!(await dialog.innerText()).includes('複数の記録に共通する意味'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-study-findings.webp"]');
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
