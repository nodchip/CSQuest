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
    const completed=[...world.storyRegions.flatMap(region=>world.worldRegionQuests[region].slice(0,2)),
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit','observatory-pattern-summary','observatory-sample-plans','observatory-lamp-test','observatory-light-limits','observatory-pulse-rates','observatory-stream-integrals','observatory-orbit-lights','observatory-taylor-lamps','observatory-beam-gradient','observatory-lens-balance'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/観測の計算を仕掛けに使う/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('wind simulation group missing');
   };
   const quest=p.getByRole('button',{name:/風に乗る灯りの行き先を予測する/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#observatory-wind-simulation-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('wind simulation overflow');
   };
   const report=p.locator('#observatory-wind-simulation-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase+'; got '+await report.innerText());
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='initial values and Euler updates';
   await answer(0);await mustShow('その後の値も異なります');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('missing initial value advanced');
   await choice(0).click();await choice(1).focus();await p.keyboard.press('Enter');await trial();await check();
   await answer(2);await mustShow('各区間の始めの値');await mustShow('0.21875');await mustShow('0.2734375');
   const sums=report.getByRole('table',{name:'時刻１までの積み上げ'});
   if((await sums.getByRole('columnheader').allTextContents()).join(',')!=='分割,近似')throw Error('Euler sum headers missing');
   await choice(2).click();await choice(0).click();await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('Euler integration was not saved');
   await trial();await check();
   await answer(1);await mustShow('負の値は近似');await mustShow('なら -2');
   await choice(1).click();await answer(2);
   await answer(0);await mustShow('同じ時刻の位置');await mustShow('距離 1.25');
   await choice(0).click();await answer(1);
   stage='sampling and uncertainty';
   await answer(1);await mustShow('標本数で割って平均');
   const monte=report.getByRole('table',{name:'疑似乱数で見積もった積分'});
   if((await monte.getByRole('columnheader').allTextContents()).join(',')!=='回数,組１,組２')throw Error('simulation headers missing');
   await mustShow('0.34572');await mustShow('0.293307');
   await choice(1).click();await answer(0);
   await answer(1);await mustShow('偶然に最初の標本');
   await choice(1).click();await choice(2).focus();await p.keyboard.press('Space');await trial();
   await mustShow('4/45');await mustShow('16点から64点');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('モンテカルロ積分'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-wind-simulation.webp"]');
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
