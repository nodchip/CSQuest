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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/仕事の学びと資格を確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-credentials-codes group missing');
   };
   const id="guide-credentials-codes",lesson="講習の修了証、職業上の認定、免許、学位、教育課程の認定では、証明する主体と評価範囲が違います",trials=[[[["run"],"講習を最後まで受けた"],[["record:guild","run"],"腕や経験を確かめた"],[["record:permit","run"],"その町で図面に名を書ける"],[["record:degree","run"],"学校の課程を終えた"],[["record:program","run"],"学校の課程が基準に合った"]],[[["run"],"この町で図面に名を書ける"],[["worker:repair","run"],"名を書く許しが確認できない"],[["work:notices","run"],"今の札の修理を確かめられた"],[["worker:course","run"],"修理できるかはこの証から分からない"]],[[["run"],"頼んだ仕事ができた"],[["task:detour","run"],"直す仕事を確かめられなかった"],[["evidence:repair","run"],"頼んだ仕事ができた"]],[[["run"],"町の人に与える影響"],[["book:makers","run"],"公開を決める人"],[["book:learned","run"],"選ばれにくい人への影響"]],[[["run"],"現地のことはまだ分からない"],[["evidence:logs","run"],"担当と期限はまだ分からない"],[["evidence:both","run"],"当日中に点検する約束"]],[[["run"],"一緒に使う試験をまだしていない"],[["checks:travelers","run"],"誰が止めるかまだ決めていない"],[["checks:full","run"],"窓口の係が止めて、別の案内を伝えられる"]]];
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
   const explanations=["講習の札で分かるのは本人がその講習を終えたことです","図面に名を書くにはこの町の許しが必要です","以前の講習で時刻を読めることは確かめられても、そこになかった迂回路を直せるかは分かりません","町全体への案内、札を作って直す責任、見本から道を選ぶ仕掛けでは、気を付ける範囲が違います","手引きを読むだけでは、閉まった門で旅人が何を見たか分かりません","修理の試しだけでは、直した仕掛けで旅人が行き先を選べるかは分かりません"];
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
   const art=p.locator('img[src$="result-guide-credentials-codes.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("この町の許しを持つ人でも、今の札を直せるとは限りませんでしたね。札を渡す前に、使う人と一緒に歩き、困ったときの相談先も決めました。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
