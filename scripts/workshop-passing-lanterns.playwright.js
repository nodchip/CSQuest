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
   const act=action=>p.locator('[data-experiment-action="'+action+'"]').click();
   const status=p.locator('#experiment-status');
   await resume();await open();
   if((await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('quest was already complete');
   await quest.click();
   await p.locator('[data-experiment-action="run"]').waitFor();
   stage='operate and compare blackboard work';
   if(await p.locator('#new-check').count())throw Error('the untried scene can advance');
   const trials=[
    [[["mode:copy"],"数字 10"],[["mode:direct"],"ときの答え 11、2を足したときの答え 13"],[["mode:forward"],"数字 12"],[["mode:reverse"],"数字 11"]],
    [[["where:desk"],"黒板の数字 11"],[["where:shelf"],"黒板の数字 99、リラの札が示す黒板 机、机の黒板に書いてある数字 11"]],
    [[["when:before","uses:2"],"回数 1、使った数字の合計 2"],[["when:each"],"回数 2、使った数字の合計 3"],[["when:first"],"回数 1、使った数字の合計 2"],[["uses:0"],"回数 0"],[["when:before"],"回数 1"]],
    [[["mode:direct","stop:early"],"机の黒板に書いてある数字 11"],[["mode:forward"],"机の黒板に書いてある数字 10"],[["stop:finish"],"机の黒板に書いてある数字 12、書き戻し 行った"]],
    [[["place:guest","task:double"],"受け取った数字 6"],[["task:note"],"この手順は借りられない"],[["place:local"],"工房の帳面 3"]]
   ];
   const explanations=["直接書くと、2回目は最初の答えの11に2を足すので、机の黒板は13になります","机の黒板を11に変えると、机を見る人には11が見えます","使うたびに動かすと1と2を使うので合計は3です","直接書くと、止めた時点で机の黒板は11です","隣の職人も3個を2倍にして6を得られますが、リラの帳面には書き込めません"];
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
