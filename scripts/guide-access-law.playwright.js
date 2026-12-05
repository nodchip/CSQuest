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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','guide-rights-exhibit','guide-invention-policy','guide-license-choices','guide-open-repair','guide-reading-permissions','guide-source-review','guide-training-sources','guide-cross-border-rights','guide-reading-controls','guide-market-services','guide-message-market','guide-workforce-access','guide-attention-consent','guide-identity-registration','guide-access-workshop','guide-team-review','guide-shared-terminology','guide-learning-routes','guide-structural-routes','guide-computing-contributors','guide-festival-cultures','guide-trusted-reports','guide-service-continuity','guide-incident-evidence'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/台帳を扱う法律と仕事の決まりを考える/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-access-law group missing');
   };
   const id="guide-access-law",lesson="米国のVan Buren判決は、CFAA上の権限超過について、アクセス権が及ばない情報の取得と、読める情報の不適切な目的での利用を区別しました",trials=[[[["run"],"荷を渡すための依頼"],[["reason:private","run"],"私用で使ってよい約束はない"],[["ledger:outside","reason:work","run"],"担当ではないので窓口は渡さない"]],[[["run"],"仕事の外に渡ったか、まだ調べていない"],[["plan:review","run"],"仕事と違う用途だったと分かった"]],[[["run"],"この町の約束で必要な事情の一部が分かった"],[["rule:intent","run"],"この町で確かめる条件が足りない"],[["report:intent","run"],"この町の約束で必要な事情の一部が分かった"]],[[["run"],"許された見本の確認だけを行う"],[["scope:private","run"],"工房からの許可を確かめる"],[["scope:trial","signal:courts","run"],"工房からの許可を確かめる"]],[[["run"],"誰のどの仕事まで許されるかが決まらない"],[["rule:scope","run"],"当番が仕事を続けられる"],[["person:other","run"],"頼まれていない帳面は渡さない"]],[[["run"],"今の約束と案のどちらか分からない"],[["record:separate","run"],"今守ることと、意見を伝えられる案を読める"]]];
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
   const explanations=["荷を渡すために担当の帳面を開くのは頼まれた範囲です","読む許しだけを確かめると、帳面を開けたという事実までしか分かりません","担当を示す控えで分かるのは、どの帳面まで開ける係だったかです","見本の確認は頼まれた範囲に入りますが、旅人の控えを開く話は元の許しには書かれていません","証しの種類だけを決めると、当番だと分かってもその人が今の仕事でどこまで読めるか分かりません","三つを一つにすると、住民が今すぐ守ることと、意見を伝えて変えられる案が区別できません"];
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
   for(const [label,href] of [["Van Buren判決（米国最高裁）","https://www.supremecourt.gov/opinions/20pdf/19-783_k53l.pdf"],["英国Computer Misuse Act第1条","https://www.legislation.gov.uk/ukpga/1990/18/section/1"],["CFAAの起訴方針（米国司法省）","https://www.justice.gov/jm/jm-9-48000-computer-fraud"],["2015年の提案に関する説明（米国司法省）","https://www.justice.gov/archives/opa/speech/principal-deputy-assistant-attorney-general-david-bitkower-delivers-keynote-address"]]){
    const link=citations.getByRole('link',{name:label,exact:true});
    await link.waitFor();
    if(await link.getAttribute('href')!==href)throw Error('lesson source is missing');
   }
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-access-law.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("担当と使い道を別に読めましたね。新しく決めることは、もう決まっていることと分けて伝えましょう。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
