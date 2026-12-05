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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/掲示の判断と仕事の責任を確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('public notices group missing');
   };
   const id="guide-public-notices",lesson="コンテンツモデレーションでは意見と具体的な害を区別し、文脈、対応の範囲、判断理由、異議と再検討を扱います",trials=[[[["run"],"意見は外されて読めない"],[["plan:open","run"],"橋を使うお金を少し減らしてほしい"],[["speaker:keep","run"],"橋を直すために今のお金が必要だ"]],[[["run"],"西の宿の二階"],[["plan:none","run"],"この札は読めない"],[["plan:narrow","run"],"宿の場所だけ外した理由と相談先"]],[[["run"],"同じ言葉だけでは何の話か決まらない"],[["read:more","run"],"会の締めを知らせていた"],[["place:door","run"],"入り口を確認する仕事を頼んでいた"]],[[["reply","run"],"札がまだ確認されていない"],[["inspect","reply","run"],"外した理由と相談先を知らせた"],[["appeal","run"],"別の係が異議と元の札を見比べた"]],[[["report:clear","run"],"その札を書いた町の係"],[["notice:host","report:vague","run"],"まずどの札を確かめるか尋ねる"],[["report:clear","run"],"札を確認し、理由を添えて返事する"]],[[["run"],"会を終える知らせは外れたまま"],[["plan:learn","run"],"会を終える知らせが掲示に戻った"]],[[["run"],"外した札は4枚減った"],[["record:voices","run"],"どの相談が届きにくかったか"]]];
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
   const explanations=["当番と同じ意見だけを載せると、費用を減らしてほしい人がいることを広場で知れません","札をそのまま出すと、必要のない宿の場所が分かってしまいます","言葉だけでは、実際に戸を閉めるように頼んだのか、会が終わることを知らせたのか決められません","元の札を確かめると、どの箇所が問題かを理由として知らせられます","町のお知らせは、書いた係が本文を確かめて直せます","最初に外したという記録だけでは、その後分かった使い方が判断に入りません","12枚から8枚に減っても、困る札が減ったのか、相談を届けられなかったのかは件数だけで分かりません"];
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
   for(const [label,href] of [["EUデジタルサービス法（EUR-Lex）","https://eur-lex.europa.eu/eli/reg/2022/2065"],["世界人権宣言第19条（国際連合）","https://www.un.org/en/about-us/universal-declaration-of-human-rights"]]){
    const link=citations.getByRole('link',{name:label,exact:true});
    await link.waitFor();
    if(await link.getAttribute('href')!==href)throw Error('lesson source is missing');
   }
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-public-notices.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("同じ言い方でも、川辺では会を終える合図のことがありましたね。本人の話を聞いてから、外した札も広場へ戻せました。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
