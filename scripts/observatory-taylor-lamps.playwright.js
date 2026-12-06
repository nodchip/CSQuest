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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit','observatory-pattern-summary','observatory-sample-plans','observatory-lamp-test','observatory-light-limits','observatory-pulse-rates','observatory-stream-integrals'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/光の軌道と近似を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('Taylor lamp group missing');
   };
   const quest=p.getByRole('button',{name:/少ない計算で灯りの変化を見積もる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["k!が掛かり","0!、1!","4階導関数の絶対値","奇数の次数だけ","係数も1での値e","分子が0に近づきます"];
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
    await p.locator('#observatory-taylor-lamps-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('Taylor exercise overflow');
   };
   const report=p.locator('#observatory-taylor-lamps-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase+'; got '+await report.innerText());
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='Taylor coefficients and errors';
   await answer(2);await mustShow('二階導関数の値を2で割る');
   await mustShow("二階導関数の2倍");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('wrong coefficient advanced');
   await choice(2).click();await choice(0).focus();await p.keyboard.press('Space');await trial();await check();
   await answer(2);await mustShow('中心を離れたところの値は一般に近似');
   const exp=p.locator('.task-columns').getByRole('table',{name:'x = 0.25 での指数関数の近似'});
   if((await exp.getByRole('columnheader').allTextContents()).join(',')!=='次数,近似,誤差')throw Error('Taylor approximation headers missing');
   if((await exp.getByRole('rowheader').allTextContents()).join(',')!=='0,1,2,3')throw Error('Taylor degrees missing');
   await mustShow('1.283854');await mustShow('0.000171');
   await choice(2).click();await choice(1).click();await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('exponential approximation was not saved');
   await trial();await check();
   await answer(0);await mustShow('0.00020899');
   await choice(0).click();await answer(2);
   stage='sine, center and convergence';
   await answer(2);await mustShow('符号と0になる次数');
   await choice(2).click();await choice(0).click();await trial();await mustShow('0.479427');await check();
   await answer(0);await mustShow('新しい中心 x=1');
   await choice(0).click();await answer(1);
   await answer(1);await mustShow('部分和は 1/2 に近づいていません');
   await choice(1).click();await choice(2).focus();await p.keyboard.press('Space');await trial();
   await mustShow('収束半径は1で、両端は含みません');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('テイラー多項式'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-taylor-lamps.webp"]');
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
