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
    throw Error('infinite pattern group missing');
   };
   const quest=p.getByRole('button',{name:/終わりのない花の並びを数える/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["2nへ結ぶと","正のqを取れる範囲","2ⁿ通り","反対の1001","どの行ともその行の番号","後ろの桁では埋められません"];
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
    await p.locator('#garden-infinite-patterns-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('infinite pattern overflow');
   };
   const report=p.locator('#garden-infinite-patterns-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='countable sets and finite strings';
   await answer(1);await mustShow('元の集合と等しくない部分集合');
   await mustShow("どちらにも余りません");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('incorrect comparison advanced');
   await choice(1).click();await choice(0).focus();await p.keyboard.press('Space');await trial();await check();
   await answer(2);await mustShow('有限の番号では届きません');
   const ratios=p.locator('.task-columns').getByRole('table',{name:'有理数を挙げる順番の例'});
   if((await ratios.getByRole('columnheader').allTextContents()).join(',')!=='番号,分数')throw Error('rational enumeration headings missing');
   await mustShow('-1/2');
   await choice(2).click();await answer(1);
   await answer(1);await mustShow('どの段にも入りません');
   await choice(1).click();await answer(2);
   stage='diagonal construction and proof order';
   await answer(0);await mustShow('対角線にある値は 0110');
   const diagonal=p.locator('.task-columns').getByRole('table',{name:'各行で対角線の色を反転する'});
   if((await diagonal.getByRole('rowheader').allTextContents()).join(',')!=='1,2,3,4')throw Error('diagonal rows missing');
   await choice(0).click();await answer(1);
   for(const i of [3,1,0])await choice(i).click();
   await trial();await check();
   if(!(await p.locator('#new-step').innerText()).includes('5 / 6'))throw Error('proof order accepted out of order');
   for(const i of [3,1,0])await choice(i).click();
   await choice(1).click();await choice(3).click();await resume();
   if(!(await choice(1).innerText()).startsWith('1番')||!(await choice(3).innerText()).startsWith('2番'))throw Error('proof order was not saved');
   await choice(0).click();await trial();await mustShow('全てが載るという仮定と矛盾');await check();
   await answer(1);await mustShow('全ての実数を指定したことにはなりません');
   await choice(1).click();await choice(0).focus();await p.keyboard.press('Space');await trial();
   await mustShow('1/3ᵏ 以下');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('対角線'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-garden-infinite-patterns.webp"]');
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
