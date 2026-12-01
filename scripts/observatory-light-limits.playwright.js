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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit','observatory-pattern-summary','observatory-sample-plans'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/灯りの結果を数で確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('light calculation group missing');
   };
   const quest=p.getByRole('button',{name:/鏡を並べて光の行き先を調べる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#observatory-light-limits-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('limit exercise overflow');
   };
   const report=p.locator('#observatory-light-limits-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase+'; got '+await report.innerText());
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='ordered values and limits';
   await answer(0);await mustShow('項番号ごとの値を区別します');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('sequence confused with set');
   const order=report.getByRole('table',{name:'二つの並びの最初の６項'});
   if((await order.getByRole('columnheader').allTextContents()).join(',')!=='項番号,順番に並べる,１を間に入れる')throw Error('sequence table headings missing');
   if(!(await order.getByRole('row').nth(3).innerText()).endsWith('1'))throw Error('third repeated term missing');
   await choice(0).click();await choice(1).focus();await p.keyboard.press('Enter');await trial();await check();
   await answer(1);await mustShow('境目より内側に入るのは５番目から');
   await choice(1).click();await choice(0).click();await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('epsilon selection was not saved');
   await trial();await mustShow('幅が 1/10 なら 11');await check();
   await answer(0);await mustShow('x=2 そのもの以外');
   await choice(0).click();await choice(2).click();await trial();await mustShow('指定幅の５分の１');
   if(/[εδ]/.test(await report.innerText()))throw Error('formal limit notation shown in the trial');
   await check();
   stage='series and indeterminate form';
   await answer(0);await mustShow('各日に足す量と、初日からの合計は別');
   await choice(0).click();await choice(1).click();await trial();await mustShow('0.9375');await check();
   await answer(0);await mustShow('部分和の収束を保証しません');
   const blocks=report.getByRole('table',{name:'調和級数を区間に分けたときの下限'});
   if((await blocks.getByRole('rowheader').allTextContents()).join(',')!=='2,3,5,9')throw Error('harmonic intervals missing');
   await choice(0).click();await answer(2);
   await answer(2);await mustShow('0/0 は不定形');
   await choice(2).click();await choice(0).focus();await p.keyboard.press('Space');await trial();
   await mustShow('cos x / 2 で、極限は 1/2');await check();
   const lesson=await p.locator('#success-dialog').innerText();
   if(!lesson.includes('部分和の極限')||!lesson.includes('ε–δ'))throw Error('formal limit notation missing from the lesson');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-light-limits.webp"]');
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
