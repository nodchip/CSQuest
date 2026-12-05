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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','guide-rights-exhibit','guide-invention-policy','guide-license-choices','guide-open-repair','guide-reading-permissions','guide-source-review','guide-training-sources','guide-cross-border-rights','guide-reading-controls','guide-market-services','guide-message-market','guide-workforce-access'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/誰もが選べて使える案内を作る/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-attention-consent group missing');
   };
   const id="guide-attention-consent",lesson="データ最小化",trials=[
    [
     [["run"],"閉鎖を見つけるまでに読む札 4枚、見つける前に見えた店の枠 3、掲示板にある店の枠 3"],
     [["layout:safety","run"],"閉鎖を見つけるまでに読む札 1枚、見つける前に見えた店の枠 0、掲示板にある店の枠 3"],
    ],
    [
     [["run"],"目的に要らない控え 届け先・知らせたい橋・店の札を見た控え"],
     [["record:needed","run"],"渡してほしい控え なし、目的に要らない控え なし"],
     [["task:delivery","run"],"渡してほしい控え 届け先・知らせたい橋、目的に要らない控え なし"],
     [["task:ads","run"],"渡してほしい控え 店の札を見た控え、目的に要らない控え なし"],
    ],
    [
     [["run"],"閉鎖の知らせ 届く、店を見た控え 記録が始まる"],
     [["layout:separated","run"],"店を見た控え 集めない、配信だけのつもりで申し込めたか 配信だけが始まった"],
     [["layout:preset","run"],"店を見た控え 記録が始まる、配信だけのつもりで申し込めたか 店の控えも残った"],
    ],
    [
     [["run"],"橋の掲示を読めた人 100、配信を選んだ人 70、店の控えを許可した人 70、控えの用途を説明できた人 28"],
     [["layout:separated","run"],"橋の掲示を読めた人 100、配信を選んだ人 72、店の控えを許可した人 26、控えの用途を説明できた人 81"],
    ],
    [
     [["run"],"希望していた配信 止まる、新しく店を見た控え 残さない、期限を迎えた控え 帳面に残った"],
     [["stop:ads","run"],"希望していた配信 届く、新しく店を見た控え 残さない、期限を迎えた控え 帳面に残った"],
     [["previous:remove","run"],"希望していた配信 届く、新しく店を見た控え 残さない、期限を迎えた控え 帳面から外れた"],
    ],
    [
     [["run"],"橋の知らせだけ申し込めるか 店の控えも残る"],
     [["safety","split","run"],"閉鎖を見つけるまでに読む札 1枚、掲示板にある店の枠 3、橋の知らせだけ申し込めるか 申し込める、店の控えだけを止められるか 配信まで止まる"],
     [["stop","run"],"店の控えだけを止められるか 止められる"],
    ],
   ];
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
   const explanations=["店の枠を先にすると閉鎖へ着くまで4枚を読む必要があります","今ある閉鎖を読むだけなら、誰に次を届けるかや前にどの店を見たかは要りません","配信と店の記録を一緒に申し込む札では、一方だけ欲しい旅人も余分な記録を渡すことになります","配信を選んだ人数は70と72で近くても、用途を説明できた人数は28と81で差があります","二つを一緒に止めると、希望している橋の便まで止まります","閉鎖の位置と店の記録の扱いは別なので、急ぎの知らせを先に置きながら店の枠も残せます"];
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
   const art=p.locator('img[src$="result-guide-attention-consent.webp"]');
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
