async (page,capture=async()=>{})=>{
 const key='csquest-workshop-journey-story-v2',url=new URL('./',page.url()).href;
 const results=[];
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await page.context().browser().newContext({viewport,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];
  p.setDefaultTimeout(7500);
  p.on('pageerror',error=>errors.push(error.message));
  p.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  p.on('response',response=>{if(response.status()===404)errors.push(response.url());});
  let stage='start';
  try{
   await p.goto(url);
   const save=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
   const record={place:'journey-quest',program:['forward','forward'],executed:true,
    completed:['forest'],drafts:{branch:{program:['forward','ifWall','forward'],executed:false}},activeQuest:'branch',
    mapVisited:['workshop'],travelKnown:['workshop'],travelNew:[],travelPending:[]};
   const load=async overrides=>{
    await p.evaluate(({key,value})=>localStorage.setItem(key,JSON.stringify(value)),{key,value:{...record,...overrides}});
    await p.reload();await p.locator('#continue').click();
   };
   const finishBranch=async storyHeard=>{
    await load({storyHeard});
    await p.locator('#execute').click();
    await p.locator('#open-result').click();
    return p.locator('#success-dialog[open]');
   };
   const unlock=p.getByRole('heading',{name:'新しい旅先が見つかりました',exact:true});
   const clue=p.getByRole('heading',{name:'旅先で聞いた話',exact:true});
   const hub=p.getByRole('heading',{name:'精霊の工房',exact:true,level:1});
   const checkView=async name=>{
    if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth||
      [...document.querySelectorAll('dialog[open]')].some(dialog=>dialog.scrollWidth>dialog.clientWidth)))throw Error('横にはみ出しています');
    await capture(p,name,viewport);
   };
   const checkPrimary=async (container,name)=>{
    const primary=container.locator('button.primary');
    if(await primary.count()!==1)throw Error('主ボタンが一つに定まっていません');
    await container.getByRole('button',{name}).and(primary).waitFor();
   };
   const checkNext=async container=>{
    const next=container.locator('[data-result-next="loop"]');
    await next.getByText('次の依頼へ進む',{exact:false}).waitFor();
    if(!await next.locator('span').textContent()||await next.evaluate(button=>button.classList.contains('primary')))throw Error('次の依頼名または主ボタンの優先順位が違います');
    return next;
   };

   stage='会話が待つ達成モーダルから次の依頼へ';
   const both=await finishBranch([]);
   await both.locator('.completion-notice').getByText('精霊の工房の仲間から話があります。').waitFor();
   await checkPrimary(both,'精霊の工房へ戻って話を聞く');
   await checkView('conversation-priority');
   await (await checkNext(both)).click();
   await p.locator('#accept').waitFor();
   let saved=await save();
   if(saved.activeQuest!=='loop'||saved.storyHeard?.length||saved.travelPending?.length!==3)throw Error('依頼への直行中にイベントが消化されました');
   if(await unlock.isVisible()||await clue.isVisible())throw Error('依頼を開く途中でイベントが割り込みました');
   await p.locator('#quest-return').click();
   await clue.waitFor();
   await p.locator('#story-conversation-next').click();
   await unlock.waitFor();
   await p.locator('#unlock-continue').click();
   await hub.waitFor();
   saved=await save();
   if(!saved.storyHeard.includes('workshop')||saved.travelPending.length)throw Error('会話と旅先の確認が保存されていません');

   stage='達成結果から新しい旅先の地図へ';
   const newPlaces=await finishBranch(['workshop']);
   await checkPrimary(newPlaces,'新しい旅先を見る');
   await newPlaces.locator('.completion-notice').getByText(/新しい旅先が見つかりました。.*水辺の村/u).waitFor();
   await p.locator('#return').click();
   const result=p.locator('[data-quest-result="branch"]');
   await checkPrimary(result,'新しい旅先を見る');
   await checkNext(result);
   await result.getByRole('button',{name:'新しい旅先を見る'}).click();
   await unlock.waitFor();
   await checkView('new-destinations');
   const pending=(await save()).travelPending;
   await p.locator('#unlock-map').press('Enter');
   await p.getByRole('heading',{name:'地図',exact:true}).waitFor();
   const selected=await p.locator('#travel-list').inputValue();
   if(!pending.includes(selected)||await p.locator(`[data-travel-place="${selected}"]`).getAttribute('aria-pressed')!=='true')throw Error('新しい旅先が初期選択されていません');
   if((await save()).travelPending.length)throw Error('旅先の通知が残っています');
   await checkView('new-destination-map');
   await p.locator('#back').click();
   await hub.waitFor();
   if(await p.locator('#accept').isVisible())throw Error('以前の依頼起動が残っています');

   stage='結果ページから次の依頼へ直行した後に地図を開く';
   await finishBranch(['workshop']);
   await p.locator('#return').click();
   await (await checkNext(result)).click();
   await p.locator('#accept').waitFor();
   if((await save()).activeQuest!=='loop')throw Error('結果ページから依頼に進めませんでした');
   await p.locator('#quest-return').click();
   await unlock.waitFor();
   await p.locator('#unlock-map').click();
   await p.locator('.travel-sidebar #back').click();
   await hub.waitFor();
   if(await p.locator('#accept').isVisible())throw Error('地図から戻ると直前の依頼が開きました');

   stage='地図の通知から冒険を続けて会話する';
   await load({place:'travel',travelFrom:'choices',completed:['forest','branch'],storyHeard:[],
    travelKnown:['workshop','river','city','harbor'],travelPending:['river','city','harbor']});
   await unlock.waitFor();
   await p.locator('#unlock-continue').click();
   await clue.waitFor();
   await p.locator('#story-conversation-next').click();
   await hub.waitFor();

   stage='掲示板から会話が待つ土地の依頼へ';
   await load({place:'travel',travelFrom:'city',completed:['forest','branch','city-sort'],
    storyHeard:['workshop'],travelKnown:['workshop','river','city','harbor']});
   await p.locator('.travel-sidebar .open-quest-board').click();
   const board=p.locator('dialog[aria-labelledby="quest-board-heading"]');
   await board.locator('input[type="search"]').fill('ギルドの荷物を届ける');
   await board.getByRole('button',{name:/ギルドの荷物を届ける/u}).click();
   await p.locator('[data-quest-id="city-queue"]').waitFor();
   if((await save()).storyHeard.includes('city'))throw Error('掲示板からの移動中に会話が消化されました');
   await p.locator('#quest-return').click();
   await clue.waitFor();
   await checkView('deferred-board-conversation');

   stage='イベントがない達成モーダルの進行テンポ';
   await load({completed:['forest','workshop-steps'],storyHeard:['workshop'],travelKnown:['workshop','river','city','harbor']});
   await p.locator('#execute').click();
   await p.locator('#open-result').click();
   const plain=p.locator('#success-dialog[open]');
   await plain.locator('#return.primary:focus').waitFor();
   if(await plain.locator('.completion-notice').count())throw Error('イベントがないときに案内が表示されました');
   await p.keyboard.press('Escape');
   await p.locator('#settings').click();
   await p.locator('#tempo').selectOption('quick');
   await p.locator('.settings-dialog[open]').getByRole('button',{name:'閉じる',exact:true}).click();
   await p.locator('#open-result').click();
   await plain.locator('[data-result-next="loop"].primary:focus').waitFor();
   await p.keyboard.press('Enter');
   await p.locator('#accept').waitFor();
   if((await save()).activeQuest!=='loop')throw Error('Enterで次の依頼に進めませんでした');
   results.push({viewport,ok:!errors.length,errors});
  }catch(error){results.push({viewport,stage,ok:false,error:String(error),errors});}
  finally{await context.close();}
 }
 return {ok:results.every(result=>result.ok),results};
}
