async page=>{
 const results=[];
 for(const width of [213,390,1280]){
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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs',
     'workshop-debug-repair','workshop-grammar-trees','workshop-typed-lanterns','workshop-program-tools','workshop-name-boxes','workshop-binding-paths','workshop-shared-lanterns','workshop-stored-steps','workshop-lantern-procedures','workshop-module-boundaries'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/巻物を別の道具に渡す/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const quest=p.getByRole('button',{name:/精霊と黒板に残る数を調べる/});
   const choice=index=>p.locator('[data-new-choice="'+index+'"]');
   const check=()=>p.locator('#new-check').click();
   const trial=async()=>{
    await p.locator('#workshop-passing-lanterns-trial').click();
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))throw Error('ledger benefits table overflow');
   };
   const report=p.locator('#workshop-passing-lanterns-trial-results');
   const mustShow=async phrase=>{
    if(!(await report.innerText()).includes(phrase))throw Error('result missing '+phrase);
   };
   const answer=async indices=>{for(const index of indices)await choice(index).click();await trial();};
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   stage='observe value, reference, copy-back, and delayed calls';
   await choice(0).waitFor({state:'visible'});
   const firstPrompt=await p.locator('body').innerText();
   if(!firstPrompt.includes('小さな黒板にチョークで「10」')||
      !firstPrompt.includes('どちらの欄にも机の上の同じ黒板')||
      !firstPrompt.includes('作業後、元の黒板には何と書いてあるでしょう？'))throw Error('the shared blackboard setup is unclear');
   await answer([0]);await mustShow('別々に変えます');await check();
   if(!(await p.locator('#new-step').innerText()).includes('1 / 5'))throw Error('copy-back confused with aliasing');
   await choice(0).click();await answer([1]);await mustShow('B、A の順に書き戻す');
   await mustShow('作業後の数（A ／ B）');await mustShow('元の黒板の数');
   if(/値渡し|参照渡し|値結果渡し/.test(await report.innerText()))throw Error('formal passing modes shown during trial');
   await check();
   await answer([2]);await mustShow('ノノの札が示す黒板（棚）');await check();
   await choice(0).focus();await p.keyboard.press('Space');await resume();
   if(await choice(0).getAttribute('aria-pressed')!=='true')throw Error('lazy parameter choice not saved');
   await trial();await mustShow('使うたびに計算する');await check();
   if(!(await p.locator('body').innerText()).includes('机の黒板に書いてある数字は、それぞれ何でしょう？'))throw Error('the question should ask what is written on the blackboard');
   await answer([1]);await mustShow('机の黒板に書いてある数字');
   const blackboardNumbers=await report.locator('tbody tr td:nth-child(3)').allTextContents();
   if(blackboardNumbers.join(',')!=='11,10')throw Error('incorrect numbers on the blackboard');
   await check();
   await answer([2]);await mustShow('別の巻物から、公開された手順を借りる');await check();
   const lesson=await p.locator('#success-dialog').innerText();
   for(const term of ['値渡し','参照渡し','値結果渡し','名前呼び','必要呼び'])if(!lesson.includes(term))throw Error(term+' missing from lesson');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-passing-lanterns.webp"]');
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
