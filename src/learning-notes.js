import {curriculumAreas,loadQuestAreas,questSearchWords,matchesQuestWords} from './quest-board.js';

let legacyNotes;
async function loadLegacyNotes() {
  legacyNotes??=fetch('./learning-legacy-index.json').then(response=>{
    if(!response.ok)throw Error('Learning notes unavailable');
    return response.json();
  }).catch(error=>{legacyNotes=undefined;throw error;});
  return legacyNotes;
}

let searchIndex;
function loadSearchIndex(){
  searchIndex??=fetch('./learning-note-search.json').then(response=>{
    if(!response.ok)throw Error('Learning note search unavailable');
    return response.json();
  }).catch(error=>{searchIndex=undefined;throw error;});
  return searchIndex;
}

export async function mountLearningNotes(section,{completed,titleFor,lessonFor,regions,regionFor,storyClimaxComplete}){
  const area=section.querySelector('#learning-notes-area');
  const region=section.querySelector('#learning-notes-region');
  const query=section.querySelector('#learning-notes-query');
  const list=section.querySelector('.learning-notes-list');
  const status=section.querySelector('.learning-notes-status');
  const more=section.querySelector('.learning-notes-more');
  const sorted=[...completed].reverse();
  let byQuest=new Map(),visible=12,areaUnavailable=false,revision=0;
  for(const {id,name} of regions)region.add(new Option(name,id));
  try{
    byQuest=await loadQuestAreas();
    if(!section.isConnected)return;
    for(const [id,label] of Object.entries(curriculumAreas))area.add(new Option(label,id));
    area.disabled=false;
  }catch{
    areaUnavailable=true;
  }
  function buildEntry(id,title){
    const entry=document.createElement('details');
    const heading=document.createElement('summary');
    heading.textContent=title;
    const content=document.createElement('div');
    content.className='learning-note-content';
    entry.append(heading,content);
    let loading=false,loaded=false;
    entry.ontoggle=async ()=>{
      if(!entry.open||loading||loaded)return;
      loading=true;
      content.textContent='解説を読み込んでいます……';
      try{
        const quest=await lessonFor(id);
        const text=quest?.lesson??(await loadLegacyNotes())[id];
        if(!text)throw Error('No learning note');
        const explanation=document.createElement('p');
        explanation.textContent=text;
        content.replaceChildren(explanation);
        if(quest?.lessonSources?.length){
          const sources=document.createElement('ul');
          for(const [title,href] of quest.lessonSources){
            const row=document.createElement('li'),link=document.createElement('a');
            link.textContent=title;link.href=href;row.append(link);sources.append(row);
          }
          content.append(sources);
        }
        loaded=true;
      }catch{
        content.textContent='解説を読み込めませんでした。いったん閉じてから開き直してください。';
      }finally{loading=false;}
    };
    return entry;
  }
  if(storyClimaxComplete){
    const id='world-finale';
    const special=buildEntry(id,`特別編：${titleFor(id)}`);
    section.querySelector('.learning-note-filters').before(special);
  }
  async function render({append=false}={}){
    const request=++revision,words=questSearchWords(query.value);
    let notes={},searchUnavailable=false;
    if(!append)list.replaceChildren();
    if(words.length){
      status.textContent='解説を検索しています……';
      more.hidden=true;
      try{notes=await loadSearchIndex();}
      catch{searchUnavailable=true;}
    }
    if(request!==revision||!section.isConnected)return;
    const matches=sorted.filter(id=>(!area.value||byQuest.get(id)?.has(area.value))&&
      (!region.value||regionFor(id)===region.value)&&matchesQuestWords(`${titleFor(id)} ${notes[id]??''}`,words));
    const first=append?list.children.length:0;
    list.append(...matches.slice(first,visible).map(id=>{
      const item=document.createElement('li');
      item.append(buildEntry(id,titleFor(id)));
      return item;
    }));
    const count=matches.length?`${Math.min(visible,matches.length)} / ${matches.length}件`:
      words.length||region.value?'条件に合う記録はありません。':'この分野で達成した依頼はありません。';
    const value=document.createElement('span');
    if(matches.length)value.className='metric-value';
    value.textContent=count;
    status.replaceChildren(
      areaUnavailable?'分野を読み込めません。':'',
      searchUnavailable?'解説本文を読み込めないため、依頼名で検索しました。':'',
      value);
    more.hidden=visible>=matches.length;
    if(append&&list.children[first])list.children[first].querySelector('summary').focus();
  }
  const filter=()=>{visible=12;render();};
  area.onchange=region.onchange=query.oncompositionend=filter;
  query.oninput=event=>{if(!event.isComposing)filter();};
  more.onclick=()=>{visible+=12;render({append:true});};
  render();
}
