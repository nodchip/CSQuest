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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/確率と観測記録を使う/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('wind summary group missing');
   };
   const quest=p.getByRole('button',{name:/山の風の記録を絵にする/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["28日が母集団","2日、真ん中","同じ比","0.0625","8日中5日","0.875の差"];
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
    await p.locator('#observatory-wind-records-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('probability expressions overflow');
   };
   const report=p.locator('#observatory-wind-records-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='population and frequency table';
   await answer(1);await mustShow('残りの日が含まれています');
   await mustShow("残り20日も入ります");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('sample mistaken for population');
   await choice(1).click();await choice(0).focus();await p.keyboard.press('Space');await trial();await check();
   await answer(0);
   const frequency=p.locator('.task-columns').getByRole('table',{name:'8日分の風の度数表'});
   if(await frequency.getByRole('rowheader').count()!==3||await frequency.getByRole('columnheader').count()!==3)throw Error('frequency headings missing');
   if(!(await frequency.getByRole('row').nth(1).innerText()).includes('3'))throw Error('wrong selection not shown');
   await choice(0).click();await choice(1).click();await trial();await mustShow('2、5、1 日');await check();
   stage='equal and unequal histogram bars';
   await choice(2).click();await trial();await mustShow('縦軸は度数');await check();
   await answer(1);await mustShow('幅が広い棒は日数以上に面積が大きく');
   await choice(1).click();await choice(0).click();await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('density selection not restored');
   await trial();await mustShow('縦軸は密度');await mustShow('高さは 0.0625');
   const canvas=report.locator('canvas');
   if(await canvas.getAttribute('aria-hidden')!=='true')throw Error('histogram announces alongside its description');
   const shape=await canvas.evaluate(el=>{
    const ctx=el.getContext('2d');
    return [ctx.getImageData(55,30,1,1).data[2],ctx.getImageData(100,30,1,1).data[2],ctx.getImageData(100,94,1,1).data[2]];
   });
   if(String(shape)!=='151,255,151')throw Error('bar widths or heights missing');
   await check();
   await answer(0);await mustShow('一番高い棒は最初の区間');await mustShow('面積が最も大きい真ん中');
   await choice(0).click();await answer(1);
   await choice(2).focus();await p.keyboard.press('Space');await trial();
   await mustShow('4.125');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('ヒストグラム'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-wind-records.webp"]');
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
