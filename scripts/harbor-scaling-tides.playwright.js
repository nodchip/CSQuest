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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','harbor-dependencies','harbor-work-span'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'harbor',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#harbor-open-quests').click();
    await p.getByRole('button',{name:/知らせと荷物を運ぶ/}).click();
   };
   const quest=p.getByRole('button',{name:/港の荷物を数える時間を見積もる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=async()=>{
    await p.locator('#new-check').click();
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=()=>p.locator('#harbor-scaling-tides-trial').click();
   const report=p.locator('#harbor-scaling-tides-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='fixed workload';
   await answer(1);await mustShow('二人にしても1刻になりません');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('fixed setup was divided');
   await choice(1).click();await choice(0).focus();await p.keyboard.press('Space');await trial();
   const fixed=p.locator('.task-columns').getByRole('table',{name:'荷物を6個に固定した場合'});
   if(await fixed.getByRole('row').count()!==5)throw Error('fixed workload table incomplete');
   if(!(await fixed.getByRole('row').filter({has:p.getByRole('rowheader',{name:'6人',exact:true})}).innerText()).includes('3刻'))throw Error('six-worker fixed time incorrect');
   await check();await choice(1).click();await trial();
   await mustShow('4倍');await mustShow('3刻より短くなりません');await check();
   stage='scaled workload';
   await answer(1);await mustShow('8刻は同じ');
   await choice(1).click();await choice(2).click();await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('scaled selection not restored');
   await trial();await mustShow('どの人数でも8刻');
   const scaled=p.locator('.task-columns').getByRole('table',{name:'一人あたり6個に固定した場合'});
   if(await scaled.getByRole('columnheader').count()!==3)throw Error('column headers missing');
   if(!(await scaled.innerText()).includes('36個'))throw Error('scaled load not recorded');
   if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('table overflow');
   await check();
   stage='efficiency';
   await choice(0).click();await trial();await mustShow('87.5％');await mustShow('100％');await check();
   await answer(2);await mustShow('以前と同じ仕事をした比較になりません');
   await choice(2).click();await choice(1).focus();await p.keyboard.press('Space');await trial();
   await mustShow('六人なら3刻から2刻');await check();
   await choice(2).click();await trial();await mustShow('10002 刻');await mustShow('102 刻');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('弱スケーリング'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-harbor-scaling-tides.webp"]');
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
