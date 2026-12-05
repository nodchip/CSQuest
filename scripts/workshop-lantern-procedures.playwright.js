async page=>{
 const results=[];
 for(const width of [213,390,1280]){
  const context=await page.context().browser().newContext({viewport:{width,height:width===1280?800:844}});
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
     'workshop-debug-repair','workshop-grammar-trees','workshop-typed-lanterns','workshop-program-tools','workshop-name-boxes','workshop-binding-paths','workshop-shared-lanterns','workshop-stored-steps'];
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
   const quest=p.getByRole('button',{name:/灯りの手入れをくり返す巻物を組む/});
   const act=action=>p.locator('[data-experiment-action="'+action+'"]').click();
   const status=p.locator('#experiment-status');
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   await p.locator('[data-experiment-action="run"]').waitFor();
   stage='operate and compare blackboard work';
   if(await p.locator('#new-check').count())throw Error('the untried scene can advance');
   const trials=[
    [[["room:inside","amount:1"],"壁の黒板に書いてある数字 1、作業室の黒板に書いてある数字 3"],[["room:outside","amount:2"],"壁の黒板に書いてある数字 3、作業室の黒板に書いてある数字 2"],[["room:limit"],"封印つきの札の数字 4、書き込み 封印があるため書き換えられない"]],
    [[["place:east","task:oil"],"油の量 4さじ"],[["place:west"],"油の量 0さじ"],[["task:record"],"帳面の記入 西"]],
    [[["method:count","line:second"],"作業した回数 2"],[["method:ready"],"作業した回数 1"],[["line:first"],"作業した回数 0"]],
    [[["draw:2"],"2回目 「0」の札"],[["draw:4"],"4回目 札がない"]]
   ];
   const explanations=["作業室の黒板に1を足すと2が3になります","東は2つに2さじずつで4さじ、西はまだ点けないので0さじです","2つと決めれば並びに関わらず2回作業をします","2回目に引いた0は、札が出たということです"];
   for(const [i,comparisons] of trials.entries()){
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions)await act(action);
     const run=p.locator('[data-experiment-action="run"]');
     await run.focus();
     await p.keyboard.press('Space');
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected+' in '+await status.innerText());
     if(j===0&&await p.locator('#new-check').count())throw Error('scene advanced after one observation');
     if(i===0&&j===0){
      await resume();
      await run.waitFor();
      if(!(await status.innerText()).includes(expected))throw Error('the saved observation was lost');
     }
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
    await p.locator('#new-check').click();
    const reason=p.locator('#new-reason');
    await reason.waitFor();
    if(!(await reason.innerText()).includes(explanations[i]))throw Error('missing explanation: '+explanations[i]);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes('反復子'))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-lantern-procedures.webp"]');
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
