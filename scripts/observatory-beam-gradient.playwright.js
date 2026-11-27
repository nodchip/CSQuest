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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit','observatory-pattern-summary','observatory-sample-plans','observatory-lamp-test','observatory-light-limits','observatory-pulse-rates','observatory-stream-integrals','observatory-orbit-lights','observatory-taylor-lamps'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/二つのつまみで光を整える/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('gradient group missing');
   };
   const quest=p.getByRole('button',{name:/二つのつまみで光の高さを調べる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#observatory-beam-gradient-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('gradient exercise overflow');
   };
   const report=p.locator('#observatory-beam-gradient-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase+'; got '+await report.innerText());
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='partials and unit directions';
   await answer(0);await mustShow('片方を固定すると残りの変数に比例');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('mixed term discarded');
   const slopes=report.getByRole('table',{name:'一方だけを動かした差商'});
   if((await slopes.getByRole('columnheader').allTextContents()).join(',')!=='幅 h,x の傾き,y の傾き')throw Error('slope table headers missing');
   await mustShow('3.125');await mustShow('5.25');
   await choice(0).click();await choice(1).focus();await p.keyboard.press('Enter');await trial();await check();
   await answer(0);await mustShow('ベクトルを長さ１にします');
   await choice(0).click();await choice(2).click();await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('unit direction was not saved');
   await trial();await mustShow('なら 5.8');await check();
   await answer(2);await mustShow('高さは (1,1) で４');await mustShow('4.28');
   await choice(2).click();await answer(0);
   stage='scalar and vector-valued rates';
   await answer(0);await mustShow('速度 r′(1)=(1, 2)、高さの変化率は 13');
   await choice(0).click();await answer(1);
   await answer(0);await mustShow('測定器の二つの出力は違う関数');
   await choice(0).click();await choice(2).focus();await p.keyboard.press('Space');await trial();
   await mustShow('行は (2, 1) と (1, 1)');await mustShow('出力の変化率は (4, 3)');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('ヤコビ行列'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-beam-gradient.webp"]');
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
