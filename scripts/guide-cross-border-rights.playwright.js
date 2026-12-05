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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','guide-rights-exhibit','guide-invention-policy','guide-license-choices','guide-open-repair','guide-reading-permissions','guide-source-review','guide-training-sources'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/案内に使う資料と国ごとの決まりを調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-cross-border-rights group missing');
   };
   const id="guide-cross-border-rights",lesson="ベルヌ条約では他の同盟国の著作者の国民待遇や、権利の享有・行使を方式に従属させない原則を扱います",trials=[[[["run"],"机で絵を開ける"],[["action:send","run"],"写しを川辺へ渡す許しは読めない"],[["permit:copy","run"],"名を添えて川辺で渡せる"]],[[["run"],"同じ土地の作者とどう扱うか"],[["shelf:trade","run"],"申し立てられる手段"],[["shelf:distance","run"],"好きな時に絵を開ける"],[["shelf:desk","run"],"例外・異議の扱い"]],[[["run"],"受け付けた時刻を控える"],[["record:reply","run"],"見直しの手順を確認する"],[["record:leave","run"],"その町の窓口と規則"]],[[["run"],"無償で配ってよい"],[["copy:quiet","run"],"配る許しがあるかは調べる"],[["copy:fake","run"],"印では出どころを信じられない"]],[[["run"],"写した数や購入した数は数えていない"],[["report:hill","run"],"町全体の数は分からない"],[["report:river","run"],"無断の写しの数は分からない"]],[[["run"],"今も開けるもの 0枚"],[["policy:linked","run"],"置いた人も知らせを送れる"],[["policy:wait","run"],"確かめ直す絵で、開けるもの 3枚"]]];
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
   const explanations=["文庫で絵を開く条件が合っていても、別の土地へ写しを渡す許しはその札から読めません","よその土地の作者をどう扱うかは、参加した土地どうしの決まりから調べられます","最初の申し立てを受けたら、要件と対象の写しを控えてから対応を進めます","無償で受け取れる絵でも、作者が認めた条件を確認できるものと、確認できないものがあります","掲示を開いた48回は写した回数でも購入した数でもありません","八枚を一度に引っ込めると、許しを確認した五枚まで旅人が開けなくなります"];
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
   for(const [label,href] of [["ベルヌ条約5条とWIPO著作権条約","https://www.wipo.int/edocs/pubdocs/en/wipo_pub_226.pdf"],["WTOのTRIPS協定","https://www.wto.org/ENGLISH/docs_e/legal_e/31bis_trips_01_e.htm"],["米国著作権局の512条の説明","https://www.copyright.gov/512/"],["EUIPOによる2023年までの調査","https://euipo.europa.eu/tunnel-web/secure/webdav/guest/document_library/observatory/documents/reports/2024_online_copyright_infringement/2024_online_copyright_infringement_in_the_EU_FullR_en.pdf#page=48"]]){
    const link=citations.getByRole('link',{name:label,exact:true});
    await link.waitFor();
    if(await link.getAttribute('href')!==href)throw Error('lesson source is missing');
   }
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-cross-border-rights.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("札に書かれた許しは、値段や見た人の数とは別に調べられたね。異議を届ける先も、窓口に残しておこう。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
