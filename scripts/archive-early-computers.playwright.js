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
     'garden-sets','garden-logic','observatory-classify','observatory-predict','tailor-design','tailor-testing','guide-needs','guide-signs','guide-access','guide-observe','guide-privacy','guide-release-duty','guide-platform-budgets','guide-platform-io','guide-platform-workbench','guide-web-counter','guide-sign-study','guide-study-findings','guide-study-plan','guide-notice-arguments','guide-community-notices','guide-ethical-lenses','guide-notice-review','guide-bridge-briefing','guide-relay-team','guide-technical-manual','guide-travel-data','guide-private-reports','guide-privacy-context','guide-research-privacy','guide-public-notices','guide-release-quality','archive-early-computers','guide-work-conditions','guide-mentored-work','guide-credentials-codes','guide-technology-values','guide-ewaste-policy','guide-lantern-lifecycle','guide-system-footprint','guide-river-observations','guide-context-directions','guide-notice-exposure','guide-accessible-services','guide-civic-review','guide-network-access','archive-calculation-instruments'];
    localStorage.setItem('csquest-workshop-journey-story-v2',JSON.stringify({
     place:'mid-archive',program:['forward','forward'],executed:true,completed:[...new Set(completed)],
     storyClimaxHistory:story.climaxSteps.map(step=>step.answer),storyClimaxComplete:true
    }));
   });
   const resume=async()=>{await p.reload();await p.locator('#continue').click();};
   const open=async()=>{
    await p.locator('#archive-open-quests').click();
    const group=p.getByRole('button',{name:/計算の道具と作った人を調べる/});
    for(let i=0;i<20;i++){
     if(await group.count()){await group.click();return;}
     await p.getByRole('button',{name:'次の種類 →'}).click();
    }
    throw Error('archive-early-computers group missing');
   };
   const id="archive-early-computers",lesson="ポーランドの先行研究とブレッチリー・パークのボンブの設計・運用は、異なる人々の仕事に支えられました",trials=[[[["run"],"先に調べた人の見つけたこと"],[["record:builders","run"],"手間を減らすよう部品を組んだ"],[["record:clerks","run"],"元の知らせと照らした"]],[[["run"],"台が返した数 3"],[["method:wired","run"],"台が返した数 5"],[["method:twice","run"],"台が返した数 6"]],[[["run"],"該当する人 14人"],[["how:east","run"],"該当する人 6人"],[["how:work","run"],"該当する人 7人"]],[[["run"],"使った力 18目盛り"],[["method:small","run"],"使った力 12目盛り"],[["method:joined","run"],"置く場所 5目盛り"]],[[["run"],"古い巻物をそのまま読めるか 読める"],[["bench:fast","run"],"一度に仕事を頼める束 4束"],[["bench:other","run"],"印を合わせる必要がある"]],[[["run"],"人数を照らした係"],[["work:craft","run"],"大きさや力を測った"],[["work:public","run"],"共通の印を決めた"]]];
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
   const explanations=["印を解けることが分かっても、たくさんの札を処理する台がすぐ扱えるわけではありません","一つ目だけなら3、同じ籠を二度読めば6になり、二つ目の2はどちらにも入りません","全体は4軒の人数を足して14人です","同じ合図に応える台を比べると、大きな球の台は広さ12・力18、一枚にまとめた台は広さ5・力6でした","古い印を読む大きな台なら、巻物を変えずに1束から4束へ増やせます","人口を集計する台には記録を集めて結果を確かめる人が必要です"];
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
   for(const [label,href] of [["英国国立計算博物館のボンブ資料","https://www.tnmoc.org/bombe"],["SmithsonianのENIACを支えた人々","https://womenshistory.si.edu/human-computer-project"],["米国国勢調査局のUNIVAC I資料","https://www.census.gov/about/history/bureau-history/census-innovations/technology/univac-i.html"],["ベル研究所の計算の歴史","https://archive.computerhistory.org/resources/access/text/2022/08/102804421-05-01-acc.pdf"],["IBM System/360の発表資料","https://archive.computerhistory.org/resources/text/IBM/IBM.System_360.1964.102646088.pdf"]]){
    const link=citations.getByRole('link',{name:label,exact:true});
    await link.waitFor();
    if(await link.getAttribute('href')!==href)throw Error('lesson source is missing');
   }
   stage='ending';
   await p.keyboard.press('Escape');await p.waitForFunction(()=>document.activeElement.id==='open-result');
   await p.locator('#open-result').click();await p.locator('#finish').click();await resume();
   const art=p.locator('img[src$="result-archive-early-computers.webp"]');
   await art.evaluate(img=>img.decode());
   if(!(await p.locator("#app").innerText()).includes("同じ巻物が読めても、大きい台と小さい台では一度にできる仕事は違ったね。使った人が何を選べたかも展示に書こう。"))throw Error("quest ending missing");
   if(await art.evaluate(img=>img.naturalWidth)<1000)throw Error('ending art missing');
   await p.locator('#new-back').click();await open();
   if(!(await quest.getAttribute('aria-label'))?.includes('達成済み'))throw Error('completion missing');
   results.push({width,ok:errors.length===0,errors});
  }catch(error){results.push({width,ok:false,stage,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
