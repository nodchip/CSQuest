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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','garden-bend-path','garden-mirror-directions','garden-delivery-ledger','garden-flower-routes','garden-infinite-patterns','garden-trellis-recurrences','garden-tile-proofs','garden-feast-counts'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#garden-open-quests').click();
    const group=p.getByRole('button',{name:/配達の条件と推論を確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('notice group missing');
   };
   const quest=p.getByRole('button',{name:/庭の配達の知らせを条件の札にする/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#garden-notice-logic-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('notice logic overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#garden-notice-logic-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='propositional logic';
   await answer(2);await mustShow('かっこの位置で条件の効く範囲');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('rain rule advanced');
   await choice(2).click();await choice(1).focus();await p.keyboard.press('Enter');await trial();await check();
   await answer(1);await mustShow('この条件だけでは求められません');
   const implication=report.getByRole('table',{name:'含意と同値の真理値表'});
   if((await implication.getByRole('columnheader').allTextContents()).join('|')!=='P,Q|含意|同値')throw Error('implication headers missing');
   await choice(1).click();await answer(0);
   await answer(1);await mustShow('010、100、110');
   const values=report.getByRole('table',{name:'配達条件 D の真理値表'});
   if(await values.getByRole('rowheader').count()!==8)throw Error('three-variable table missing rows');
   await choice(1).click();await choice(2).click();await resume();
   if(await choice(2).getAttribute('aria-pressed')!=='true')throw Error('normal form was not saved');
   await trial();await check();
   stage='predicate logic and scope';
   await answer(0);await mustShow('共通の係がいる式は 偽');
   await choice(0).click();await answer(1);
   await answer(2);await mustShow('東が反例');
   await choice(2).click();await answer(0);
   await answer(0);await mustShow('式にない東');
   await choice(0).click();await choice(2).focus();await p.keyboard.press('Space');await trial();
   await mustShow('連言は 真。全村の条件は 偽');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('真理値表'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-garden-notice-logic.webp"]');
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
