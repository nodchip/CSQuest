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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','garden-bend-path','garden-mirror-directions','garden-delivery-ledger','garden-flower-routes','garden-infinite-patterns','garden-trellis-recurrences'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#garden-open-quests').click();
    const group=p.getByRole('button',{name:/庭の組み合わせと決まりを調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('feast group missing');
   };
   const quest=p.getByRole('button',{name:/庭の集まりの席と札を数える/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["別に葉が4種類","五組ある","一組と数える","円卓を回しただけ","全部で3744","4棚で最大12","同じ余りの札が二枚以上"];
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
    await p.locator('#garden-feast-counts-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('feast count overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#garden-feast-counts-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='counting rules, progressions and roles';
   await answer(1);await mustShow('3×2+4=10');await mustShow('18人');
   await mustShow("両方に来る6人が二度");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('counted overlapping guests twice');
   await choice(1).click();await choice(0).focus();await p.keyboard.press('Space');await trial();await check();
   await answer(0);await mustShow('155');await mustShow('121');
   await choice(0).click();await answer(2);
   await answer(2);await mustShow('順列は 20 通り、組合せは 10 組');
   await choice(2).click();await answer(1);
   stage='circular arrangements and hand counts';
   await answer(2);await mustShow('反対回りの並びは別');await mustShow('2×3! = 12');
   await choice(2).click();await choice(0).click();await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('circular arrangement not saved');
   await trial();await check();
   await answer(0);await mustShow('3744');
   await choice(0).click();await answer(2);
   stage='pigeonhole proof and residues';
   for(const i of [0,1,3])await choice(i).click();
   await trial();await check();await mustShow('実際の13個と比べます');
   if(!(await p.locator('#new-step').innerText()).includes('6 / 7'))throw Error('proof without hypothesis advanced');
   for(const i of [0,1,3])await choice(i).click();
   for(const i of [1,0,3])await choice(i).click();
   await trial();await mustShow('多くても12個');await check();
   await answer(0);await mustShow('番号が異なっても');
   const remainders=p.locator('.task-columns').getByRole('table',{name:'札を5で割った余り'});
   if((await remainders.getByRole('columnheader').allTextContents()).join(',')!=='番号,余り')throw Error('remainder table headings missing');
   await choice(0).click();await choice(1).focus();await p.keyboard.press('Space');await trial();
   await mustShow('ともに余り3、差は20');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('鳩の巣原理'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-garden-feast-counts.webp"]');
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
