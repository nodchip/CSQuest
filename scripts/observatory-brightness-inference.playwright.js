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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/推定と区間を確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('inference group missing');
   };
   const quest=p.getByRole('button',{name:/灯りの見込みに幅を付ける/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["その後は下がる","積は1","Aが1+1+4","0.98を平均10","3/√9=1","作る区間も毎回"];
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
    await p.locator('#observatory-brightness-inference-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('probability expressions overflow');
   };
   const report=p.locator('#observatory-brightness-inference-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='maximum likelihood';
   await answer(2);await mustShow('順序の確率にはなりません');
   await mustShow("観測した特定の順番");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('wrong likelihood accepted');
   await choice(2).click();await choice(1).focus();await p.keyboard.press('Enter');await trial();
   await mustShow('p=6/8');await check();
   await answer(0);
   await answer(0);await mustShow('そのまま足した値はどちらも2');
   await choice(0).click();await choice(2).click();await trial();
   await mustShow('Aが 6、Bが 10');await check();
   stage='confidence intervals';
   await answer(1);await mustShow('3.92');
   await choice(1).click();await choice(0).click();await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('confidence interval choice not restored');
   await trial();await mustShow('[9.02, 10.98]');await check();
   await choice(1).click();await trial();await mustShow('[7.694, 12.306]');await check();
   await answer(0);await mustShow('標本を取り直すと区間が変わります');
   await choice(0).click();await choice(2).focus();await p.keyboard.press('Space');await trial();
   await mustShow('手順の被覆率');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('信頼区間'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-brightness-inference.webp"]');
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
