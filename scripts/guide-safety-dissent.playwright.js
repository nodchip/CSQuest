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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/懸念を伝え、安全に働く/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('safety dissent group missing');
   };
   const id="guide-safety-dissent",lesson="専門職の報告では観測した事実、証拠の欠落、推測を区別します",trials=[[[["entry:motive","run"],"誰が何をしたかを示す控えがない"],[["entry:lamp","run"],"どの時刻の表示と控えを比べるか分かる"]],[[["run"],"灯りを止め、いつの表示か確かめる"],[["case:afraid","desk:afraid","run"],"事情を預けた人を明かす範囲"],[["case:unseen","desk:unseen","run"],"扱う条件に照らして相談できる"]],[[["run"],"混んでいる場所に「空き」と出た"],[["plan:board","run"],"当番がいまの混み方を知らせた"]],[[["run"],"誰が名前を読むかは分からないまま"],[["plan:scope","run"],"この相談に合う窓口"]],[[["run"],"知らなくてよい係にも広がる"],[["plan:none","run"],"混んだ時に何が出たか伝わらない"],[["plan:limits","run"],"必要な点検の係にだけ届く"]],[[["run"],"残る準備と日取りを一緒に決められる"],[["problem:report","run"],"控えが外れた理由は分からない"],[["path:inspect","run"],"点検係が元の控えを見て、条件を確認できる"]]];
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
   const explanations=["時刻と表示を記せば、別の係がそのときの控えを探せます","誤表示を止める必要があるなら、停止できる当番に情報を届ければすぐ対応できます","理由の調査を待つ間も「空き」が出続けると、旅人が混んだ場所へ向かいます","どこでも同じように守れると約束すると、実際に名前を読む係や、扱えない場合の行き先が分かりません","全員に名前を回すと修理と関係のない人にも相談者が分かり、何も伝えなければ修理できません","日取りを早める話し合いで決められるのは、何をいつまでに用意するかです"];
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
   for(const [label,href] of [["通報する人の保護に関するEU指令2019/1937","https://eur-lex.europa.eu/eli/dir/2019/1937/oj/eng"]]){
    const link=citations.getByRole('link',{name:label,exact:true});
    await link.waitFor();
    if(await link.getAttribute('href')!==href)throw Error('lesson source is missing');
   }
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-safety-dissent.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("今の間違いを止めても、控えがなぜ外れたかは別に調べられますね。必要な人にだけ話を渡せました。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
