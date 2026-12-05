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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs',
     'workshop-debug-trace','workshop-debug-breakpoint','workshop-debug-repair','workshop-typed-lanterns','workshop-typing-time','workshop-shared-pouch','workshop-lamp-dispatch'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'choices',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#workshop-open-quests').click();
    const group=p.getByRole('button',{name:/名前・形と振る舞いを比べる/});
    for(let i=0;i<40;i++){
     if(await group.count()){await group.click();return;}
     const next=p.getByRole('button',{name:'次の種類 →'});
     if(!await next.count())break;
     await next.click();
    }
    throw Error('lifecycle group missing');
   };
   const id="workshop-matching-tools",lesson="名前的型付け（nominal typing）では名前や宣言された関係で互換性を決め、構造的型付け（structural typing）では要求された項目と型を確認します",trials=[[[["run"],"同じ名前か はい"],[["map:scout","run"],"必要な二つの数はあるか はい"],[["map:map","run"],"同じ名前か いいえ、欄はそっくり同じか はい"],[["map:label","run"],"必要な二つの数はあるか いいえ"]],[[["run"],"台の返事 受け取る"],[["rule:nominal","run"],"台の返事 受け取らない"],[["map:scout","run"],"台の返事 受け取る"],[["rule:structural","map:label","run"],"台の返事 受け取らない"]],[[["run"],"同じ手順の約束を受け継いで"],[["lamp:declared","run"],"指定した使い方の約束"],[["lamp:matching","run"],"印を求める窓口では受け付けない"]],[[["run"],"受け取ったか 受け取った"],[["bag:strict","run"],"受け取ったか 受け取らない"],[["bag:wide","run"],"取り出せた石の数 0個"],[["amount:one","run"],"取り出せた石の数 1個"]],[[["run"],"あとで取り出せた数 1個"],[["bag:leaky","run"],"あとで取り出せた数 0個"],[["bag:wide","run"],"あとで取り出せた数 1個"]]];
   const act=action=>p.locator('[data-experiment-action="'+action+'"]');
   const quest=p.locator('[data-board-quest="'+id+'"]');
   const status=p.locator('#experiment-status');
   const next=p.locator('#experiment-next');
   const advance=p.locator('#new-check');
   await resume();await open();await quest.click();
   stage='compare conditions';
   await act('run').waitFor();
   if(await advance.count())throw Error('untried scene can advance');
   await next.locator('summary').focus();await p.keyboard.press('Space');
   if(await next.getAttribute('open')===null)throw Error('keyboard did not open the hint');
   const explanations=["見張りの巻物は表紙の名前が違いますが、東と北の数を持っています","中身を見る台なら、必要な東と北の数があるので地図を読めます","元の作り方を継いだ灯はその約束を受け継ぎます","1個しか受け取れない袋では、元の袋で受け付けていた空の籠が断られます","穴の開いた袋は石を預けるところまでは使えても、石が落ちてしまい後から受け取れません"];
   for(const [i,comparisons] of trials.entries()){
    for(const [j,[actions,expected]] of comparisons.entries()){
     for(const action of actions){
      if(action==='run'){
       await act(action).focus();
       await p.keyboard.press('Space');
      }else await act(action).click();
     }
     if(!(await status.innerText()).includes(expected))throw Error('missing result '+expected);
     if(j===0&&await advance.count())throw Error('scene advanced after one trial');
     if(i===0&&j===0){
      if(await next.getAttribute('open')===null)throw Error('the hint closed during a trial');
      const remaining=await next.locator('li').allTextContents();
      await resume();await act('run').waitFor();
      if(!(await status.innerText()).includes(expected))throw Error('lost the saved trial');
      if(JSON.stringify(await next.locator('li').allTextContents())!==JSON.stringify(remaining))throw Error('lost the saved list of remaining trials');
     }
    }
    if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('horizontal overflow');
    if(await next.count())throw Error('completed trials still listed');
    await advance.click();
    const reason=p.locator('#new-reason');
    await reason.waitFor();
    if(!(await reason.innerText()).includes(explanations[i]))throw Error('missing explanation: '+explanations[i]);
    await p.keyboard.press('Enter');
   }
   await p.locator('#success-dialog[open]').waitFor();
   if(!(await p.locator('#success-dialog').innerText()).includes(lesson))throw Error('lesson missing');
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-workshop-matching-tools.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("一個は預かれる袋でも、空の籠を断ったり、預かった石が穴から落ちたりしたね。前と同じ仕事をしてみて、違いが分かったよ。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
