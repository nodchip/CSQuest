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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','guide-rights-exhibit','guide-invention-policy','guide-license-choices','guide-open-repair'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/引用と出典を確かめる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-reading-permissions group missing');
   };
   const id="guide-reading-permissions",lesson="米国著作権法のフェアユースでは目的、著作物の性質、量と重要性、市場への影響を考えます",trials=[[[["run"],"古い道の説明を検討する批評のため"],[["book:original","run"],"作者が書いた旅の物語"],[["book:passage","run"],"本の中心になる地図は別"],[["book:readers","run"],"新しい本で用が済む人"]],[[["run"],"批評で見た文を確かめられた"],[["guest:travel","run"],"一節からは全体の道順が分からない"],[["plan:large","run"],"もとの本の道順をほとんど読める"]],[[["reading:general","run"],"どの指示も自由に写せるとは書かれていない"],[["reading:case","run"],"この使い方を調べたと読める"]],[[["run"],"渡し終えた後にある本 1冊"],[["method:copy","run"],"写しが一冊増えた"]],[[["run"],"新しい写しは作らなかった"],[["method:copy","run"],"相手の石に写しを作った"]],[[["run"],"別の石にできた歌の写し"],[["record:tools","run"],"道具を使い続ける約束"]],[[["run"],"出典だけでは使う条件を満たしたか分からない"],[["record:bound","run"],"許しや利用の条件をどう確認したかを読める"]]];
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
   const explanations=["批評のためと分かっても、地図や物語をどれだけ載せるか、元の本の代わりになるかはその控えから分かりません","説明の一節は批評した箇所を確かめるのには足りますが、全部の道順を知るには足りません","控えでは、指示が守られるものだと仮に置き、この使い方について判断しています","手渡すとその本の持ち主が変わるだけで冊数は1のままです","もとの石を渡すだけなら、新しい石に歌は作られません","歌の控えでは相手の石に新しい写しができたことを調べます","作者名と題があれば出所は分かりますが、その箇所を載せてよいと判断した理由は分かりません"];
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
   for(const [label,href] of [["米国著作権局のフェアユース資料","https://www.copyright.gov/fair-use/"],["Google対Oracle（米国最高裁）","https://www.supremecourt.gov/opinions/20pdf/18-956diff_n6p1.pdf"],["Capitol Records対ReDigi（米国連邦控訴裁判所）","https://www.govinfo.gov/content/pkg/USCOURTS-ca2-16-02321/pdf/USCOURTS-ca2-16-02321-0.pdf"],["UsedSoft対Oracle（EU司法裁判所資料）","https://curia.europa.eu/site/upload/docs/application/pdf/2012-07/cp120094en.pdf"]]){
    const link=citations.getByRole('link',{name:label,exact:true});
    await link.waitFor();
    if(await link.getAttribute('href')!==href)throw Error('lesson source is missing');
   }
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-reading-permissions.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("同じ一冊を譲る時と、別の紙や石に写す時では、確かめることが違いましたね。冊子には借りた箇所と、その理由を残せました。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
