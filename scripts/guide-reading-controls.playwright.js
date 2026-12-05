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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','guide-rights-exhibit','guide-invention-policy','guide-license-choices','guide-open-repair','guide-reading-permissions','guide-source-review','guide-training-sources','guide-cross-border-rights'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/本を守り、使える方法を考える/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-reading-controls group missing');
   };
   const id="guide-reading-controls",lesson="デジタル著作権管理で使われる暗号化と認証、透かし、複製制御、地域制限は目的が異なります",trials=[[[["run"],"正しく買った人も開けない"],[["rule:mark","run"],"誰が本を配ったかまでは分からない"],[["rule:copy","run"],"保存用の写しも使えない"],[["rule:town","run"],"旅に出ると"]],[[["run"],"写しを渡したかの手がかり"],[["record:handoff","run"],"誰が写したかはまだ分からない"],[["record:disputed","run"],"確認できる窓口"]],[[["run"],"勝手に渡された時"],[["wish:reader","run"],"別の板でも読み続けられる"],[["wish:library","run"],"貸出や保存に許された控え"]],[[["run"],"閉めた後に誰が直すか"],[["promise:caretaker","run"],"困った時の窓口がある"],[["promise:open","run"],"本を直す人は決まらない"]],[[["run"],"別の板で開けるか"],[["permit:format","run"],"対象と期間を確かめる"],[["permit:other","run"],"その町の決まり"]],[[["run"],"旅先で読める版と条件"],[["case:large","run"],"受け取れる人"],[["case:outage","run"],"続けて読める版"]]];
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
   const explanations=["買った札と照らす仕掛けは、照合できるときだけ本を開きます","印が分かるだけでは、最初の持ち主が写したとまでは分かりません","作者のために配る範囲を決めても、旅人が別の板で開けるかや、書庫が必要な版を渡せるかは別です","工房だけで作り方を保っていると、閉めた後に壊れた板を誰が直すかは分かりません","一節の紹介を認めた札からは、別の板で本全体を開けるとは分かりません","旅先の板で開けないときは、渡した工房が使える版を案内できるかを調べます"];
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
   for(const [label,href] of [["米国著作権法と1201条","https://www.copyright.gov/title17/92chap12.html"],["WIPOのマラケシュ条約","https://www.wipo.int/en/web/treaties/ip/marrakesh/index"]]){
    const link=citations.getByRole('link',{name:label,exact:true});
    await link.waitFor();
    if(await link.getAttribute('href')!==href)throw Error('lesson source is missing');
   }
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-reading-controls.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("本に印があっても、誰が写したかまでは分からないね。持っている本が読めない人には、相談できる係を伝えておこう。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
