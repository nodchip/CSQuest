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
   const id="garden-notice-logic",lesson="真理値表で、式の括弧や結び方が同じ値を返すか調べられます",trials=[[[["run"],"札の返事 配達する"],[["rule:both","run"],"札の返事 配達を見送る、配達係の決まり 配達する"],[["day:rain","rule:anyWeather","run"],"札の返事 配達する、配達係の決まり 配達を見送る"],[["rule:either","run"],"札の返事 配達を見送る"]],[[["run"],"二つの入口が同じ状態か 同じ"],[["day:broken","run"],"水路が通れるのに門が閉じている"],[["day:leave","run"],"約束を破ったか 破っていない、二つの入口が同じ状態か 違う"],[["day:shut","run"],"約束を破ったか 破っていない"]],[[["run"],"八通りとも二枚の返事が同じ"],[["rules:omission","run"],"二枚の返事が違う日 2通り"]],[[["run"],"どの村にも担当がいるか いる、全村を受け持つ一人がいるか いない"],[["roster:shared","run"],"全村を受け持つ一人がいるか いる"]],[[["run"],"担当が誰もいない村 東の村"],[["roster:full","run"],"担当が誰もいない村 なし"]],[[["run"],"北と南の担当 いる、村全体の担当 いる"],[["roster:east","run"],"北と南の担当 いる、村全体の担当 いない"]]];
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
   const explanations=["二つとも開く条件にすると、水路だけ使える日に配達を見送ってしまいます","水路が通れるのに門が閉じた日だけ、開けておく約束を破っています","水路にも門にも長雨の条件を付ければ、どちらの道を使う日でも同じ決まりになります","北はミナ、南はハルなら各村の担当はいますが、二つの村の両方に名前が載る人はいません","北と南に担当がいても、東が空欄なら誰も担当しない村が一つあります","二村の間は、どちらも北と南に担当がいると答えます"];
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
   const art=p.locator('img[src$="result-garden-notice-logic.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("北も南も東も、誰が届けるのか分かるね。これで安心して荷を渡せるよ。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
