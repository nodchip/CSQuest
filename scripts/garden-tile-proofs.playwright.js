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
    throw Error('tile proof group missing');
   };
   const quest=p.getByRole('button',{name:/庭の敷石がぴたりと合う理由を示す/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=async()=>{
    await p.locator('#new-check').click();
    const review=p.locator('#new-next:visible');
    if(await review.count())await review.click();
   };
   const trial=async()=>{
    await p.locator('#garden-tile-proofs-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('tile proof overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#garden-tile-proofs-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='direct proof and the contrapositive';
   for(const i of [0,2,3])await choice(i).click();
   await trial();await check();await mustShow('与えられた奇数の条件から始めます');
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('wrong direct proof order advanced');
   for(const i of [0,2,3])await choice(i).click();
   await choice(2).focus();await p.keyboard.press('Space');await choice(0).click();await choice(3).click();
   await trial();await check();
   await answer(1);await mustShow('元と同値とは限りません');
   await choice(1).click();await answer(0);
   stage='contradiction and induction';
   for(const i of [1,2,4])await choice(i).click();
   await trial();await check();await mustShow('p が偶数と分かってから');
   for(const i of [1,2,4])await choice(i).click();
   await choice(1).click();await choice(3).click();await resume();
   if(!(await choice(1).innerText()).startsWith('1番')||!(await choice(3).innerText()).startsWith('2番'))throw Error('contradiction order not saved');
   await choice(0).click();await choice(4).click();await trial();await mustShow('互いに素という条件と矛盾');await check();
   await answer(0);await mustShow('一つずつ次に進める理由');
   await choice(0).click();await answer(1);
   await answer(0);await mustShow('長さ1を足すことはできません');
   const sizes=p.locator('.task-columns').getByRole('table',{name:'長さ4と7の部品で作る例'});
   if((await sizes.getByRole('rowheader').allTextContents()).join(',')!=='17,18,19,20,21,22,23')throw Error('assembly lengths missing');
   if(!(await sizes.getByRole('row').nth(1).innerText()).includes('なし'))throw Error('unreachable length not shown');
   await choice(0).click();await answer(2);
   await answer(2);await mustShow('自然数で使うとき');
   await choice(2).click();await choice(1).focus();await p.keyboard.press('Space');await trial();
   await mustShow('そこまでの全てが成り立つ');await check();
   if(!(await p.locator('#success-dialog').innerText()).includes('強い帰納法'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-garden-tile-proofs.webp"]');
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
