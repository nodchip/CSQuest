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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','garden-exhibit-sources','garden-display-controls','garden-subspace-paths','garden-nullspace-lights','garden-projected-light','garden-compress-patterns','observatory-cloud-model','observatory-som-grid','observatory-lamp-counts','observatory-clock-waits','observatory-bell-conditions','observatory-lamp-averages','observatory-forecast-tools','observatory-wind-records','observatory-brightness-inference','observatory-curve-fit','observatory-pattern-summary','observatory-sample-plans','observatory-lamp-test','observatory-light-limits'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'observatory',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#observatory-open-quests').click();
    const group=p.getByRole('button',{name:/光の動きと道のりを調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('pulse rate group missing');
   };
   const quest=p.getByRole('button',{name:/精霊の速さがどう変わるか調べる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const reasons=["分子に h が一つ共通","2t+hのhの分","時間差hで割る","積には両方の変化","その二つの働き","内側の角度が2倍"];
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
    await p.locator('#observatory-pulse-rates-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('rate exercise overflow');
   };
   const report=p.locator('#observatory-pulse-rates-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase+'; got '+await report.innerText());
   };
   const answer=async index=>{await choice(index).click();await trial();await check();};
   await resume();await open();await quest.click();
   stage='difference quotient and derivative function';
   await answer(1);await mustShow('分母が0になる値を最初に入れると');
   await mustShow("0で割る値は決まらない");
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('division by zero advanced');
   await choice(1).click();
   await choice(0).click();await choice(2).click();await choice(3).click();await trial();await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 6'))throw Error('wrong proof order advanced');
   for(const i of [0,2,3])await choice(i).click();
   await choice(2).focus();await p.keyboard.press('Enter');await choice(0).click();await resume();
   if(!(await choice(2).innerText()).startsWith('1番')||!(await choice(0).innerText()).startsWith('2番'))throw Error('partial proof order was not saved');
   await choice(3).click();await trial();await mustShow('2t + h');await check();
   await answer(1);await mustShow('別の時刻に移ると傾きも変わります');
   await choice(1).click();await choice(2).click();await trial();await mustShow('5.9');await mustShow('6.1');await check();
   await answer(2);await mustShow('左右から同じ値が得られることを示せません');
   await choice(2).click();await answer(0);
   stage='rules and motion';
   await answer(0);await mustShow('もう一方の元の値を掛けます');
   await choice(0).click();await answer(1);
   await answer(1);await mustShow('商全体を微分する場合');
   await choice(1).click();await choice(2).click();await trial();await mustShow('t=1 では 1/2');await check();
   await answer(1);await mustShow('倍率2');
   await choice(1).click();await choice(0).focus();await p.keyboard.press('Space');await trial();
   await mustShow('位置は 0、速度は 7、加速度は -1');await check();
   if(reviewed!==reasons.length)throw Error('missing solution reviews');
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('加速度'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-observatory-pulse-rates.webp"]');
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
