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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/集まりの記録と調査を見直す/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('privacy context group missing');
   };
   const id="guide-privacy-context",lesson="プライバシーには私生活、自己決定、文脈に合う情報の流れなどの考え方があります",trials=[[[["run"],"頼まれたことを守れた"],[["person:choose","help:choose","run"],"頼まれたことを守れた"],[["person:purpose","help:purpose","run"],"頼まれたことを守れた"]],[[["policy:need","run"],"頼んだ手助けに必要な滞在先だった"],[["role:care","run"],"頼んだ手助けに必要な滞在先だった"],[["role:board","policy:all","run"],"頼んでいない掲示へ滞在先が広がった"],[["policy:need","run"],"本人が頼んでいない掲示には渡さない"]],[[["run"],"通りかかった旅人も掲示を見られた"],[["plan:ask","run"],"手助けをする係だけが知った"],[["place:hill","run"],"必要な道具を持つ当番につながった"]],[[["run"],"家での話を聞かれないようにする"],[["scene:record","run"],"今回の頼みの返事が決まらない"],[["book:record","run"],"本人と照らして名簿を直し"]],[[["run"],"広場に来たことが残る"],[["record:count","run"],"名前を名乗らずに入れた"],[["queue:full","run"],"外で待つ人 2人"]],[[["visitor:help","run"],"入口にいる旅人にも事情が聞こえた"],[["choice:desk","run"],"事情は手当ての係にだけ話せた"],[["visitor:join","run"],"相談せずに集まりに参加した"]]];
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
   const explanations=["戸を閉めた机なら話が広場に聞こえにくくなりますが、相手を選べるようにはなりません","配達係は手紙を届ける場所が要るので、本人が頼んだ配達に限って知らせます","いつものやり方のままでは、今回の家が手助けを頼んだことを通りがかりの人も知ります","家の外で会話を聞かれないようにするには、家での話を守る約束を使います","32人の広場に3人来たら35人なので、名前がなくても入れると判断できます","入口で全員に相談の内容まで聞くと、入場するだけの人にも事情を伝えさせてしまいます"];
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
   for(const [label,href] of [["EU基本権憲章第7条・第8条","https://eur-lex.europa.eu/eli/treaty/char_2016/oj/eng"],["自由権規約第21条（国際連合）","https://treaties.un.org/doc/Publication/CTC/Ch_IV_4.pdf#page=43"]]){
    const link=citations.getByRole('link',{name:label,exact:true});
    await link.waitFor();
    if(await link.getAttribute('href')!==href)throw Error('lesson source is missing');
   }
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-privacy-context.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("名前を聞かなくても、満員なら広場の前で待ってもらえましたね。手当てのことは、本人が話したい相手にだけ届きました。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
