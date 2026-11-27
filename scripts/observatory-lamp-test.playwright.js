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
    throw Error('testing group missing');
   };
   const quest=p.getByRole('button',{name:/灯りがともる割合の違いを確かめる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#observatory-lamp-test-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('test comparison overflow');
   };
   const report=p.locator('#observatory-lamp-test-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase+'; got '+await report.innerText());
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='experiment and p-value';
   await answer(0);await mustShow('予定回数だけ試すときの誤検出率は適用できません');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('optional stopping advanced');
   await choice(0).click();await choice(1).focus();await p.keyboard.press('Enter');await trial();await check();
   await answer(0);await mustShow('２回以下');await mustShow('約 10.94％');
   await choice(0).click();await choice(2).click();await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('tail selection was not saved');
   await trial();await check();
   await answer(1);await mustShow('帰無仮説が正しい場合の試行結果');await mustShow('約 2.15％');
   await choice(1).click();await answer(0);
   stage='power and multiple comparisons';
   await answer(0);await mustShow('24.41％、20回で 61.72％');
   const table=report.getByRole('table',{name:'同じ基準で観測回数を変える'});
   if((await table.getByRole('columnheader').allTextContents()).join(',')!=='回数,誤検出,検出力')throw Error('test comparison headings missing');
   if((await table.getByRole('rowheader').allTextContents()).join(',')!=='10回,20回')throw Error('test comparison rows missing');
   await choice(0).click();await answer(1);
   await answer(0);await mustShow('約 22.62％');await mustShow('約 4.90％');
   await choice(0).click();await choice(2).focus();await p.keyboard.press('Space');await trial();await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('検出力'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-lamp-test.webp"]');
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
