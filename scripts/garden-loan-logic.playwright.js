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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','garden-bend-path','garden-mirror-directions','garden-delivery-ledger','garden-flower-routes','garden-infinite-patterns','garden-trellis-recurrences','garden-tile-proofs','garden-feast-counts','garden-notice-logic'];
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
    throw Error('loan logic group missing');
   };
   const quest=p.getByRole('button',{name:/貸し出す袋の知らせを確かめる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#garden-loan-logic-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('loan logic overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#garden-loan-logic-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='model and propositional inference';
   await answer(1);await mustShow('逆は書かれていません');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 7'))throw Error('reverse implication advanced');
   await choice(1).click();await choice(0).focus();await p.keyboard.press('Enter');await trial();await check();
   for(const i of [0,2,3])await choice(i).click();
   await trial();await check();
   if(!(await p.locator('#new-step').innerText()).includes('2 / 7'))throw Error('chain accepted out of order');
   for(const i of [0,2,3])await choice(i).click();
   for(const i of [2,0,3])await choice(i).click();
   await trial();await mustShow('受取口に届ける予定');await check();
   await answer(1);await mustShow('理由が P だけだとは書かれていません');
   await choice(1).click();await answer(2);
   await answer(0);await mustShow('後件肯定');
   const values=report.getByRole('table',{name:'二つの推論を含意にした真理値表'});
   if(!(await values.getByRole('row').nth(2).innerText()).includes('偽'))throw Error('counterexample row missing');
   await choice(0).click();await answer(1);
   stage='quantified inference and facts';
   await choice(3).click();await choice(0).click();await resume();
   if(!(await choice(3).innerText()).startsWith('1番')||!(await choice(0).innerText()).startsWith('2番'))throw Error('proof selection was not saved');
   await choice(1).click();await trial();await mustShow('∃x L(x)');await check();
   await answer(1);await mustShow('同じ袋として使う根拠がありません');
   const witness=report.getByRole('table',{name:'二つの袋から証拠を探す'});
   if((await witness.getByRole('rowheader').allTextContents()).join(',')!=='白,緑')throw Error('two independent witnesses missing');
   await choice(1).click();await answer(0);
   await answer(0);await mustShow('記録がないこと');
   await choice(0).click();await choice(2).focus();await p.keyboard.press('Space');await trial();
   await mustShow('事実として前提がそろったか');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('妥当な推論'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-garden-loan-logic.webp"]');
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
