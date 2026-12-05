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
     'guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','guide-safety-dissent','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','guide-rights-exhibit'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'guide',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#guide-open-quests').click();
    const group=p.getByRole('button',{name:/作品と発明を使う決まりを調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('guide-invention-policy group missing');
   };
   const id="guide-invention-policy",lesson="知的財産の制度には、創作者への評価、制作への投資、社会への公開や改良を支えるという複数の考え方があります",trials=[[[["run"],"図を読める工房 1軒"],[["policy:funded","run"],"町の共同の財布から出る費用 12"],[["policy:shared","run"],"職人が受け取る銅貨 0"]],[[["run"],"何のために一定の期間だけ"],[["sheet:art","run"],"絵や文の写しを配れる人"],[["sheet:gear","run"],"比べる古い道具と認める範囲"]],[[["run"],"学校の手習いで一部を写してよい"],[["town:hill","run"],"手習いに配る前にも窓口"]],[[["run"],"名前の違いしか"],[["design:draft","run"],"別の職人が作れる説明がない"],[["design:drawn","run"],"古い道具と比べて独自の工夫か"]],[[["run"],"帳面を合わせる決まり"],[["filing:ordinary","run"],"机の動きの工夫は示していない"],[["filing:mechanism","run"],"認める条件はまだすべて調べていない"]],[[["run"],"図を読める工房 0軒"],[["scope:paid","run"],"すぐに改良を始められる工房 2軒"],[["scope:open","run"],"すぐに改良を始められる工房 4軒"]]];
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
   const explanations=["組合だけに図を渡すと読める工房は1軒に限られます","大きな決まりを読めば公開や制作を促す理由は分かりますが、この絵の写しを誰が配れるかまでは決まりません","どちらでも作者の名を残しますが、川辺では手習いで一部を写せて、峠では手習いでも先に窓口へ確認します","名前を替えただけでは古い戸との動きの差がありません","同じ決まりを計算机で行うと書いても、机そのものがどう変わるかは示されません","図を公開すると4軒が作り方を読めますが、使うのに料金が要る場合は、払える2軒しか改良に着手できません"];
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
   for(const [label,href] of [["米国国立公文書館の憲法本文","https://www.archives.gov/founding-docs/constitution-transcript"],["米国最高裁のAlice判決","https://www.supremecourt.gov/opinions/boundvolumes/573BV.pdf#page=251"],["米国特許商標庁の対象適格性の解説","https://www.uspto.gov/web/offices/pac/mpep/s2106.html"]]){
    const link=citations.getByRole('link',{name:label,exact:true});
    await link.waitFor();
    if(await link.getAttribute('href')!==href)throw Error('lesson source is missing');
   }
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-guide-invention-policy.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("図を読める工房と、すぐ仕事に使える工房の数が違ったね。どこで使うか知っていれば、次の職人も相談しやすいよ。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
