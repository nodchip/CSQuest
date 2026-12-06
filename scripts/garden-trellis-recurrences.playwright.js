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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','garden-bend-path','garden-mirror-directions','garden-delivery-ledger','garden-flower-routes'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'garden',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#garden-open-quests').click();
    const group=p.getByRole('button',{name:/数え方と並べ方を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('trellis recurrence group missing');
   };
   const quest=p.getByRole('button',{name:/小さな枝をつないで花の棚を作る/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["分岐は左の2","差が1に戻ります","最後の動きが違う","2×3ⁱから","1+2T(n/2)","最初の1回を足して"];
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
    await p.locator('#garden-trellis-recurrences-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('trellis recurrence overflow '+await p.locator('#new-step').innerText());
   };
   const report=p.locator('#garden-trellis-recurrences-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='tree definitions and recurrences';
   await answer(2);await mustShow('葉は 5、分岐は 4');
   await mustShow("つなぐ分かれ目です");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('incorrect tree rule advanced');
   await choice(2).click();await choice(0).focus();await p.keyboard.press('Space');await trial();await check();
   await answer(0);await mustShow('大きい木の結論を先に仮定できません');
   await choice(0).click();await answer(1);
   await answer(1);await mustShow('動かない一つの方法');await mustShow('5+3=8');
   await choice(1).click();await answer(2);
   await answer(1);await mustShow('A₁=5、A₂=17、A₃=53');
   await choice(1).click();await answer(0);
   stage='calls and proof';
   if(await p.locator('#new-instructions li').count()!==4)throw Error('pseudocode missing');
   await answer(0);await mustShow('実行する呼び出しは二つ');
   const calls=p.locator('.task-columns').getByRole('table',{name:'点検する札の枚数と呼び出し回数'});
   if(!(await calls.getByRole('row').last().innerText()).includes('31'))throw Error('recursion count missing');
   await choice(0).click();await answer(1);
   for(const i of [0,2,3])await choice(i).click();
   await trial();await check();
   if(!(await p.locator('#new-step').innerText()).includes('6 / 6'))throw Error('proof without base advanced');
   for(const i of [0,2,3])await choice(i).click();
   await choice(2).click();await choice(0).click();await resume();
   if(!(await choice(2).innerText()).startsWith('1番')||!(await choice(0).innerText()).startsWith('2番'))throw Error('base and hypothesis were not saved');
   await choice(3).focus();await p.keyboard.press('Space');await trial();
   await mustShow('4m−1 = 2n−1');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('漸化式'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-garden-trellis-recurrences.webp"]');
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
