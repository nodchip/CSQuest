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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context'];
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
    throw Error('research privacy group missing');
   };
   const id="guide-research-privacy",lesson="現実の資料では、GDPRが目的の限定、必要な範囲と本人のアクセス・訂正・消去などを扱います",trials=[[[["run"],"必要な住所と新しい用途の確認"],[["visit:care","rule:care","run"],"診療所と預かり手の役割"],[["visit:work","rule:work","run"],"働く場か、医療や安全のためか"]],[[["actor:check","run"],"配達の係が必要な住所を読めた"],[["purpose:shop","actor:pass","run"],"商人にも渡った"],[["actor:check","run"],"店の知らせ用の提供は確認を待つ"]],[[["run"],"本人の住所の控えを見せる"],[["wish:fix","run"],"正しい住所に直す"],[["wish:erase","run"],"この仕事で要らない控えを消す"],[["hold:yes","run"],"残す理由を伝え"]],[[["run"],"診察する係"],[["record:keeper","run"],"診療所の代わりに控えを預かる係"],[["record:own","run"],"手帳を誰に見せるかを考える"]],[[["run"],"使う案は止める"],[["use:care","run"],"役に立つ証拠と許可はあるか"],[["use:festival","run"],"説明と使う情報を確かめる"]],[[["run"],"毎回同じ集落に頼む"],[["invite:choose","run"],"説明を聞いて旅人が選べる"],[["risk:brief","run"],"名前を残さず、短い時間で試せる"],[["load:shared","run"],"三つの集落に声をかける"]],[[["run"],"店の案内に使うことは聞いていない"],[["plan:explain","run"],"店の案内への利用も自分で選べる"]]];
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
   const explanations=["配達の住所では使う目的を、診察の控えでは誰が何の仕事で預かるかを確かめます","配達係は頼まれた荷を届けるために住所を読めます","本人が見ることと古い住所を直すことは、荷の控えを残したままでもできます","診療所の控えは診察のために、見張り係は診療所から頼まれて預かっています","使う道具が同じでも、工房で仕事の評価に使う場合と、診療所で治療を助ける場合では、目的も受ける影響も違います","断っても案内を使えると伝えると、旅人は参加を選べます","最初の控えは、そのとき説明した目的についての意思を示すものです"];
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
   for(const [label,href] of [["GDPRの原文（EUR-Lex）","https://eur-lex.europa.eu/eli/reg/2016/679"],["HIPAAプライバシー規則（米国保健福祉省）","https://www.hhs.gov/hipaa/for-professionals/privacy/laws-regulations/index.html"],["EU AI Actの原文","https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng/pdf"],["ベルモント・レポート（米国保健福祉省）","https://www.hhs.gov/ohrp/regulations-and-policy/belmont-report/read-the-belmont-report/index.html"],["世界人権宣言（国際連合）","https://www.un.org/en/about-us/universal-declaration-of-human-rights"]]){
    const link=citations.getByRole('link',{name:label,exact:true});
    await link.waitFor();
    if(await link.getAttribute('href')!==href)throw Error('lesson source is missing');
   }
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-research-privacy.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("案内の使い方を変えたら、旅人にもう一度聞くことにしましたね。預かった控えは、何のためかを確かめながら使いましょう。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
