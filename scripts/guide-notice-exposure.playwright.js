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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/知らせが人に届く条件を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-notice-exposure group missing');
   };
   const id="guide-notice-exposure",lesson="フィードの並びを決めるランキングアルゴリズムや自動要約では、何が見えるかが変わります",trials=[[[["run"],"受け取った人だけが読める"],[["way:meeting","run"],"夜の当番は来られない"],[["way:board","run"],"後から来た人も読める"]],[[["run"],"会の誘い、東の渡し場の休み"],[["order:replies","run"],"先頭に出た地区 中央"],[["order:urgent","run"],"東の渡し場の休み、西門の通行止め"]],[[["run"],"落ちた話 南の道は細い荷車なら通れる"],[["summary:trace","run"],"落ちた話 なし"],[["summary:copied","run"],"落ちた話 北の道は雪が深い"]],[[["run"],"この控えで見えた差 5件"],[["groups:fromPopular","run"],"この控えで見えた差 0件"],[["groups:mixed","run"],"最初の順が違い"]],[[["run"],"西 6人"],[["result:found","run"],"西 2人"],[["result:understood","run"],"西 1人"]],[[["run"],"当日の通行止めの控え"],[["case:insults","run"],"事情を相談できる人"],[["case:wrongPay","run"],"報告して訂正"]],[[["run"],"急ぎの二枚のうち出ている数 0枚"],[["order:urgent","run"],"急ぎの二枚のうち出ている数 2枚"]]];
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
   const explanations=["広間ならその場で質問できますが、その時刻に来られない人には決まりが届きません","新しさで並べると東の渡し場の休みが先頭に入り、返事の多さで並べると市場の飾りが前に出ます","北道と広間だけの短い文では、南の道を使う荷車に必要な条件が消えます","初めが新しい順の組では替えた方が5件多く見つけ、初めが返事の多い順の組では差がありません","西では6人が掲示を開いても、通行止めを見つけたのは2人で、回る道を選べたのは1人です","閉鎖の相談では札の時刻と当日の控えを比べると、どこで古い案内が残ったか調べられます","返事の多い札を先にすると、通行止めの2枚はどちらも最初の範囲から外れます"];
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
   const citations=p.locator('#success-dialog details').filter({hasText:'出典'});
   await citations.locator('summary').click();
   for(const [label,href] of [["GauthierらのXのフィード研究","https://www.nature.com/articles/s41586-026-10098-2"],["W3Cの利用者を含む評価","https://www.w3.org/WAI/test-evaluate/involving-users/"]]){
    const link=citations.getByRole('link',{name:label,exact:true});
    await link.waitFor();
    if(await link.getAttribute('href')!==href)throw Error('lesson source is missing');
   }
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-notice-exposure.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("返事の多い二枚だけを上に出すと、どちらの通行止めも見えなかったね。急ぎの札を並べたあとも、誰に届いたか調べよう。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
