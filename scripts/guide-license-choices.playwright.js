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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','guide-rights-exhibit','guide-invention-policy'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/許諾と修理の条件を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-license-choices group missing');
   };
   const id="guide-license-choices",lesson="現実のソフトウェアには、表示を残して再配布できるMIT、特許の許諾や変更・NOTICEの扱いを明示するApache 2.0、対象ファイルのソースを入手できるようにするMPL 2.0、配布する対象と対応するソース・条件を扱うGPLなどがあります",trials=[[[["run"],"同じ約束を守って作業できる"],[["purpose:patent","run"],"発明の許しが分からない"],[["guild:bridge","run"],"発明の許しの範囲"],[["guild:river","purpose:reuse","run"],"書き替えられる形"],[["guild:hill","run"],"対応する巻物と約束"]],[[["run"],"改めた所と元の知らせがない"],[["bundle:repair","run"],"元から入っていた知らせがない"],[["bundle:all","run"],"必要な札がそろった"],[["part:other","run"],"別の工房の許しが要る"]],[[["run"],"どこをどう直すか読めない"],[["copy:scope","run"],"直せる巻物も受け取れる"],[["copy:together","run"],"庭の作者に尋ねず"]],[[["run"],"渡す道具の版に合う巻物が必要"],[["version:current","run"],"渡す方も受け取る方も同じ版"],[["deliver:here","version:prior","run"],"箱を配る時の約束は生じない"]],[[["run"],"一緒に使う条件と合わない"],[["edition:three","run"],"許していない"],[["notice:later","run"],"両方の札で確認できた"]],[[["run"],"絵の作者と約束の表示を足す"],[["credit:shown","run"],"絵の作者の約束を添えて渡せる"],[["picture:free","run"],"このままでは売る地図に使えない"],[["market:gift","run"],"絵の作者の約束を添えて渡せる"]],[[["run"],"どの人の絵か分からない"],[["inventory:parts","run"],"元の絵と変えた所は分からない"],[["inventory:complete","scroll:source","run"],"今回の版を直す巻物もある"]]];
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
   const explanations=["広場の札を読めば、条件を守って道具を直して配れることが分かります","名前や約束に加えて変えた箇所を残すと、受け取った人が元の道具との差をたどれます","使える道具だけでは、川の巻物をどこから書き直すか調べられません","修理前の巻物では、渡した道具で新しく直した部分が読めません","「第二版だけ」の巻物はその約束の下で使えますが、第三版を必要とする道具とは今回の条件がそろいません","売る地図に使える絵でも、案内所の名前しかなければ作者や約束、変更を確認できません","箱全体の名前と日付だけでは、どの絵を誰がどこから持ってきたか追えません"];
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
   const art=p.locator('img[src$="result-guide-license-choices.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("絵を描いた人の約束と、道具の作り手の約束を別々に箱へ入れました。受け取る人も、どの巻物を開けば手直しできるか分かります。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
