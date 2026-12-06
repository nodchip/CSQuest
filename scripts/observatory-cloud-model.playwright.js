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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cluster-map','observatory-soft-clusters'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/観測の地図と雲の印を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('cloud group missing');
   };
   const quest=p.getByRole('button',{name:/雲の印から雨の見込みを求める/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["雨なしで印あり","合計は7/20","雨と雨なしを合わせて7日分","計11日分","1回ずつ加わります","分母が0"];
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
   const trial=()=>p.locator('#observatory-cloud-model-trial').click();
   const report=p.locator('#observatory-cloud-model-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='sample space and joint probabilities';
   await answer(2);await mustShow('同じ日に記録できます');
   await mustShow("その日を一つの結果として");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('overlapping outcomes were accepted');
   await choice(2).click();await choice(1).focus();await p.keyboard.press('Space');await trial();
   await mustShow('雨・雲の印あり');await check();
   await answer(2);await mustShow('選んだ案では印が出る確率は 1/2');
   await choice(2).click();await choice(0).click();await trial();
   const table=p.locator('.task-columns').getByRole('table',{name:'雨の事前確率が 1/5 の模型'});
   if(await table.getByRole('columnheader').count()!==3||await table.getByRole('rowheader').count()!==2)throw Error('table headings missing');
   await mustShow('足して 7/20');await check();
   stage='Bayes update and zero-probability condition';
   await answer(0);await mustShow('3/4');await mustShow('=3/7');
   await choice(0).click();await choice(2).click();await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('condition selection not restored');
   await trial();await mustShow('=3/7');await check();
   await choice(1).click();await trial();await mustShow('=9/11');await check();
   await choice(0).click();await trial();await mustShow('1、0、1、0');await check();
   await answer(1);await mustShow('模型を見直す必要');
   await choice(1).click();await choice(2).focus();await p.keyboard.press('Space');await trial();
   await mustShow('0÷0');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('probability table overflows');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('ベイズの定理'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-cloud-model.webp"]');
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
