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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/灯りの回数と待ち時間を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('lamp group missing');
   };
   const quest=p.getByRole('button',{name:/灯りがともる回数を比べる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["引くのは一度","残りの3/4","位置を二つ選ぶ","この順に起きる確率","掛けて、1/4","X=0なら面が違う"];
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
   const trial=()=>p.locator('#observatory-lamp-counts-trial').click();
   const report=p.locator('#observatory-lamp-counts-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='four discrete distributions';
   await answer(2);await mustShow('番号4までに限られます');
   await mustShow("当たりが出るまで3回");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('wrong distribution accepted');
   await choice(2).click();await choice(0).focus();await p.keyboard.press('Space');await trial();
   const table=p.locator('.task-columns').getByRole('table',{name:'四つの番号の抽選'});
   if(await table.getByRole('columnheader').count()!==2||await table.getByRole('rowheader').count()!==4)throw Error('distribution table headings missing');
   await check();await answer(1);
   await answer(0);await mustShow('確率は 2/16');
   await choice(0).click();await choice(2).click();await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('binomial selection not restored');
   await trial();await mustShow('確率は 6/16');await check();
   await answer(1);await mustShow('最初に点灯したのは1回目');
   await choice(1).click();await answer(0);
   stage='independent random variables';
   await choice(1).click();await trial();await mustShow('四つの組の同時確率はどれも 1/4');await check();
   await answer(0);await mustShow('共分散が零でも');
   await choice(0).click();await choice(2).focus();await p.keyboard.press('Space');await trial();
   const joint=p.locator('.task-columns').getByRole('table',{name:'同じ二枚から作る X、Y'});
   if(await joint.getByRole('columnheader').count()!==3||await joint.getByRole('rowheader').count()!==3)throw Error('joint distribution table headings missing');
   await mustShow('同時確率は0');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('distribution tables overflow');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('離散確率分布'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-lamp-counts.webp"]');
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
