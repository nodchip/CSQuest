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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit','observatory-pattern-summary'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/観測の特徴と調べ方を確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('sampling group missing');
   };
   const quest=p.getByRole('button',{name:/尾根と谷から記録を選ぶ/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["谷を重く数え過ぎ","全体では3/16","新しく分かる天気","Beta(8,4)","観測後の割合の分布"];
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
    await p.locator('#observatory-sample-plans-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('sampling exercise overflow');
   };
   const report=p.locator('#observatory-sample-plans-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase+'; got '+await report.innerText());
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='sampling and weighting';
   await answer(1);await mustShow('尾根の違いが反映されません');
   await mustShow("雨の日を多く数え過ぎ");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('biased sample advanced');
   await choice(1).click();await choice(0).focus();await p.keyboard.press('Space');await trial();await check();
   await answer(0);await mustShow('標本の単純な割合は 0.5。元の区域の比で重みを付けると 0.375');
   const table=p.locator('.task-columns').getByRole('table',{name:'区域ごとの日数と標本'});
   if((await table.getByRole('columnheader').allTextContents()).join(',')!=='区域,対象,測定,雨')throw Error('sampling counts headings missing');
   if((await table.getByRole('rowheader').allTextContents()).join(',')!=='尾根,谷')throw Error('sampling counts rows missing');
   await choice(0).click();await choice(2).click();await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('sampling estimate was not saved');
   await trial();await mustShow('母集団の値と毎回一致するとは限りません');await check();
   await answer(0);await mustShow('写した行は別の日ではありません');await choice(0).click();await answer(1);
   stage='posterior and interpretation';
   await choice(0).click();await trial();await mustShow('Beta(8, 4)');await mustShow('Beta(7, 3)');await check();
   await answer(0);await mustShow('真の確率は固定して考えます');
   await choice(0).click();await choice(2).focus();await p.keyboard.press('Space');await trial();
   await mustShow('約 88.67％');await mustShow('約 91.02％');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('事後分布'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-sample-plans.webp"]');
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
