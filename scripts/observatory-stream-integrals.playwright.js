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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit','observatory-pattern-summary','observatory-sample-plans','observatory-lamp-test','observatory-light-limits','observatory-pulse-rates'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/光の動きと道のりを調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('stream integral group missing');
   };
   const quest=p.getByRole('button',{name:/水路を進む小舟の道のりを測る/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#observatory-stream-integrals-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('integral exercise overflow');
   };
   const report=p.locator('#observatory-stream-integrals-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase+'; got '+await report.innerText());
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='signed sums and accumulation';
   await answer(2);await mustShow('負の値の寄与を残します');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('unsigned area advanced');
   const table=report.getByRole('table',{name:'分割数と符号付きの近似'});
   if((await table.getByRole('columnheader').allTextContents()).join(',')!=='分割,左端,右端')throw Error('integral sum headers missing');
   if((await table.getByRole('rowheader').allTextContents()).join(',')!=='2,6,12')throw Error('interval counts missing');
   await mustShow('2.25');await mustShow('3.75');
   await choice(2).click();await choice(0).focus();await p.keyboard.press('Enter');await trial();await check();
   await answer(2);await mustShow('同じ定数 C は消えます');
   await choice(2).click();await choice(1).click();await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('primitive function selection was not saved');
   await trial();await check();
   await answer(0);await mustShow('変位は 3、速度の絶対値を積分した道のりは 5');
   await choice(0).click();await answer(2);
   await answer(1);await mustShow('A(2)=0 でも傾きは２');
   await choice(1).click();await answer(0);
   stage='integration rules and density';
   await answer(0);await mustShow('新しい変数の幅にもこの倍率');
   await choice(0).click();await choice(1).click();await trial();await mustShow('約 0.8415');await check();
   await answer(1);await mustShow('eᵗ が余分に現れます');
   await choice(1).click();await answer(2);
   await answer(1);await mustShow('密度の面積');
   await choice(1).click();await choice(0).focus();await p.keyboard.press('Space');await trial();
   await mustShow('確率は 0.25');await mustShow('2/3 になります');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('不定積分'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-stream-integrals.webp"]');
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
