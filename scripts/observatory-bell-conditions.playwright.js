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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/鐘の時刻と観測のばらつきを調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('bell group missing');
   };
   const quest=p.getByRole('button',{name:/二つの鐘が鳴る時刻を調べる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["雨の有無をまとめた","それぞれの印の列","13日分で割って","同じ組になります","早いxは0からy","確率が1になる高さ","二つの端の平均"];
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
    await p.locator('#observatory-bell-conditions-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('probability expressions overflow');
   };
   const report=p.locator('#observatory-bell-conditions-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='discrete conditional distribution';
   await answer(2);await mustShow('雨の有無を区別しません');
   await mustShow("一つの組を数える3/20");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('probability labels accepted incorrectly');
   await choice(2).click();await choice(1).focus();await p.keyboard.press('Space');await trial();
   const table=p.locator('.task-columns').getByRole('table',{name:'雨と雲の印の同時確率'});
   if(await table.getByRole('columnheader').count()!==3||await table.getByRole('rowheader').count()!==2)throw Error('joint distribution table headings missing');
   await check();
   await answer(2);await mustShow('それぞれの列で計算します');
   await choice(2).click();await choice(0).click();await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('column choice was lost');
   await trial();await mustShow('3/7、1/13');await check();
   await choice(2).click();await trial();await mustShow('16/7、印なしでは 16/13');await check();
   stage='continuous conditional density';
   await answer(2);await mustShow('全確率は1');
   await choice(2).click();await answer(0);
   await choice(1).click();await trial();await mustShow('それぞれの幅 1−x と y');await check();
   await answer(0);await mustShow('合計は1になる');
   await choice(0).click();await choice(2).click();await trial();await mustShow('=1/3');await check();
   await choice(1).focus();await p.keyboard.press('Space');await trial();
   await mustShow('3/8、つまり 0.375');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('条件付き期待値'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-bell-conditions.webp"]');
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
