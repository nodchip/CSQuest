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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','garden-bend-path'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#garden-open-quests').click();
    const group=p.getByRole('button',{name:/花の道と光の向きを調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('mirror group missing');
   };
   const quest=p.getByRole('button',{name:/鏡を通る光の向きを調べる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["−1×0なので0","元の横の2倍","残りの横の量","2×2×2","横にyが足される","倍率が対応"];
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
   const trial=()=>p.locator('#garden-mirror-directions-trial').click();
   const report=p.locator('#garden-mirror-directions-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='characteristic polynomial';
   await answer(0);await mustShow('□を一つだけ掛ける数は 5');
   await mustShow("足すと−5");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('wrong polynomial accepted');
   await choice(0).click();await choice(1).focus();await p.keyboard.press('Space');await trial();
   await mustShow('□を一つだけ掛ける数は -5');await check();
   await answer(2);
   stage='independent directions and powers';
   await answer(2);await mustShow('縦に進む矢印は作れません');
   await choice(2).click();await choice(0).click();await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('basis selection not restored');
   await trial();await mustShow('鏡を通した表は (2, 3)、(0, 3)');await check();
   await answer(2);await mustShow('(16, 27)');await mustShow('(35, 27)');
   await choice(2).click();await answer(1);
   await answer(1);await mustShow('すべての方向が2倍');
   await choice(1).click();await answer(2);
   await choice(0).focus();await p.keyboard.press('Space');await trial();
   await mustShow('(3, 0)、(0, 2)');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('result overflows');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('対角行列'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-garden-mirror-directions.webp"]');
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
