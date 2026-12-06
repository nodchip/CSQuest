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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','garden-bend-path','garden-mirror-directions'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#garden-open-quests').click();
    const group=p.getByRole('button',{name:/花壇の準備をする/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('flower route group missing');
   };
   const quest=p.getByRole('button',{name:/花の札から届け先と時刻を決める/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["Cは札一枚","ⅡにないのはA、E、F","Cの分を1回","3×3で9組","届けられる色がない","北と東の両方"];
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
    await p.locator('#garden-flower-routes-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('flower records overflow');
   };
   const report=p.locator('#garden-flower-routes-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='set membership, operations and counting';
   await answer(2);await mustShow('同じ元の繰り返しで変わりません');
   await mustShow("Cという種類が増える");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('duplicate card advanced');
   await choice(2).click();await choice(0).focus();await p.keyboard.press('Space');await trial();await check();
   await answer(0);await mustShow('共通部分は {B, C}');
   const beds=p.locator('.task-columns').getByRole('table',{name:'札を置く花壇'});
   if((await beds.getByRole('columnheader').allTextContents()).join(',')!=='花壇,札')throw Error('flower beds not labelled');
   await choice(0).click();await choice(1).click();await resume();
   if(await choice(1).getAttribute('aria-pressed')!=='true')throw Error('set selection did not persist');
   await trial();await mustShow('{A, E, F}');await check();
   await answer(1);await mustShow('9 − (2 + 1 + 2) + 1 = 5');
   await choice(1).click();await answer(2);
   await answer(2);await mustShow('直積 Ⅰ×Ⅱ は 9 組');
   await choice(2).click();await answer(0);
   stage='relations and composition';
   await answer(0);await mustShow('南の村につながる色はありません');
   await choice(0).click();await answer(1);
   await answer(0);await mustShow('赤に決まる村は北と東');
   await choice(0).click();await choice(2).focus();await p.keyboard.press('Space');await trial();
   await mustShow('終域は赤・青・白、値域は赤・青');
   const schedule=p.locator('.task-columns').getByRole('table',{name:'村から色を経て時刻を決める'});
   if(!(await schedule.getByRole('row').last().innerText()).includes('昼'))throw Error('composition schedule missing');
   await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('包除原理'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-garden-flower-routes.webp"]');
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
