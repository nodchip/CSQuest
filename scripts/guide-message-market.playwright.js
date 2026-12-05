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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','guide-rights-exhibit','guide-invention-policy','guide-license-choices','guide-open-repair','guide-reading-permissions','guide-source-review','guide-training-sources','guide-cross-border-rights','guide-reading-controls','guide-market-services'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/案内を支える市場と仕事を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-message-market group missing');
   };
   const id="guide-message-market",lesson="ネットワーク外部性",trials=[
    [
     [["run"],"町でやり取りできる組 2組、ダンが連絡できる相手 1人"],
     [["groups:big","run"],"町でやり取りできる組 3組、ダンが連絡できる相手 0人"],
     [["groups:split","bridge:on","run"],"町でやり取りできる組 6組、ダンが連絡できる相手 3人"],
    ],
    [
     [["run"],"ダンの相手 1人、今週ダンが払う銅貨 2、元から使っていた青の網 選べる"],
     [["method:move","run"],"ダンの相手 3人、今週ダンが払う銅貨 4、元から使っていた青の網 二人とも移った"],
     [["method:connect","run"],"ダンの相手 3人、今週ダンが払う銅貨 3、元から使っていた青の網 選べる"],
    ],
    [
     [["run"],"広場で選べる網 3つ、坂に届けられる網 1つ、町が負担する銅貨 0"],
     [["policy:minimum","run"],"広場で選べる網 2つ、坂に届けられる網 2つ、町が負担する銅貨 0"],
     [["aid:2","run"],"広場で選べる網 3つ、坂に届けられる網 3つ、町が負担する銅貨 6"],
    ],
    [
     [["run"],"写し直す連絡先 0件、変更にかかる銅貨 2、網を選んだ後で連絡できる人数 3"],
     [["book:locked","run"],"写し直す連絡先 2件、変更にかかる銅貨 4、網を選んだ後で連絡できる人数 3"],
     [["book:kept","bridge:closed","run"],"写し直す連絡先 0件、変更にかかる銅貨 2、網を選んだ後で連絡できる人数 1"],
    ],
    [
     [["run"],"地図で直せた間違い 1か所、急ぐ旅人が読める道 1本、広告を並べた枠 6枠"],
     [["hours:2","run"],"地図で直せた間違い 2か所、急ぐ旅人が読める道 2本、広告を並べた枠 4枠"],
     [["hours:3","run"],"地図で直せた間違い 3か所、急ぐ旅人が読める道 3本、広告を並べた枠 2枠"],
    ],
    [
     [["run"],"青の網も選べるか 選べる、ダンが払う銅貨 2、町に渡せる案か 条件が残っている"],
     [["method:move","run"],"青の網も選べるか 誰も使わない、ダンが払う銅貨 4、町に渡せる案か 条件が残っている"],
     [["method:connect","run"],"青の網も選べるか 選べる、ダンが払う銅貨 3、町に渡せる案か 条件を満たした"],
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
   const explanations=["赤に3人を集めると赤の中だけで3組つながりますが、青に一人のダンは相手がいません","青に残るだけなら2枚で相手は一人です","店ごとに任せると広場では3つから選べますが、坂へ届けるのは1つです","名簿を持ち出せれば書き直しの2件と費用が減りますが、網がつながっていなければ、名簿にある別の網の相手に届けられません","地図に回す時間を1刻から3刻にすると、直した道は1から3に増え、広告は6枠から2枠になります","網を分けたままでは2組だけで、全員を赤へ移すと6組でも青を使えず4枚かかります"];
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
   const art=p.locator('img[src$="result-guide-message-market.webp"]');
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
