import {changingConditions,measurement} from './workshop-measurements.js';
import {assessDigitCards,digitCardLabels} from './workshop-digit-model.js';
import {householdPowerSums} from './workshop-household-power-data.js';
import {workshopCanvasPicture} from './workshop-observation-charts-experiments.js';

const jobs={fuel:'薪の便を送る家を選ぶ',light:'ひと刻分の灯りを備える'};
const kinds={names:'手伝いが必要そうな家の札',strength:'次に使う灯りの強さ'};
const task=measurement('寄り合いで二つの仕事を頼まれました。手伝う家が知りたいときと、必要な灯りの強さを知りたいときで、どんな返事なら使えるか確かめよう。',
  [['job','頼まれた仕事',jobs],['kind','道具が返すもの',kinds]],({job,kind})=>{
    const useful=job==='fuel'?kind==='names':kind==='strength';
    return [['この返事でできるか',useful?'頼まれた仕事を始められる':'頼まれたものとは違う返事'],
      ['次に調べること',job==='fuel'?'助けが必要だった家のうち、選んだ家の数':'測った強さと、予想した強さの差']];
  },[{job:'fuel',kind:'names'},{job:'light',kind:'names'},{job:'light',kind:'strength'}]);
const findHomes=measurement('薪を必要とした家と、薪を買いに来た家を別々に数えます。二つの手がかりで選ばれた家を、冬のあとに分かった必要のありかと照らそう。',
  [['clue','選ぶための帳面',{buy:'以前に薪を買った家',cold:'暖炉が使えなかった家'}]],({clue})=>{
    const actual=new Set([1,2,4,7,8]);
    const selected=clue==='buy'?[1,2,3,6]:[1,2,4,7];
    const found=selected.filter(n=>actual.has(n)).length;
    return [['必要な家に届いた数',found+'／'+actual.size],['選んだ家で本当に必要だった数',found+'／'+selected.length]];
  },[{clue:'buy'},{clue:'cold'}]);
const readPower=measurement('七月の灯りの帳面を使って、前日と前週を頼りにした二つの見込みを比べます。灯りがたくさん必要だった時間も調べよう。',
  [['previous','どの見込みを試すか',{day:'前日の同じ刻',week:'先週の同じ刻'}],
   ['scope','どの刻を調べるか',{all:'帳面がそろった刻全部',peak:'灯りを多く使った刻'}]],({previous,scope})=>{
    const rows=householdPowerSums.slice(888).map((actual,i)=>[actual,householdPowerSums[888+i-24],householdPowerSums[888+i-168]])
      .filter(r=>r.every(x=>x!==null)&&(scope==='all'||r[0]>=120000));
    const errors=rows.map(r=>(r[previous==='day'?1:2]-r[0])/60000);
    return [['比べた刻の数',rows.length],['ずれの大きさの平均',(errors.reduce((s,x)=>s+Math.abs(x),0)/errors.length).toFixed(4)],
      ['見込みが少なかった刻',errors.filter(x=>x<0).length]];
  },[{previous:'day',scope:'all'},{previous:'week',scope:'all'},{previous:'week',scope:'peak'}]);

const prior=measurement('見習いが同じ型の作業をまた試します。前の練習からどれくらい身についたと見ていたかと、今度の結果を手がかりに、次に頼む練習を考えよう。',
  [['seen','練習前の見込み',{early:'ようやく練習し始めた',ready:'もう何度か練習した'}],['outcome','今回の結果',{right:'できた',wrong:'間違えた'}]],({seen,outcome})=>{
    const p=seen==='early'?.25:.75;
    const observedKnown=outcome==='right'?.9:.1,observedNew=outcome==='right'?.2:.8;
    const posterior=p*observedKnown/(p*observedKnown+(1-p)*observedNew);
    return [['今回の結果を見たあとの見込み',Math.round(posterior*100)+'%'],['次に頼む練習',posterior>=.8?'少し違う仕事で確かめる':'同じ型をもう一回練習する']];
  },[{seen:'early',outcome:'right'},{seen:'early',outcome:'wrong'},{seen:'ready',outcome:'wrong'},{seen:'ready',outcome:'right'}]);
const handwritten=measurement('こちらは物に書かれた数字を読む台です。見習いの練習結果とは別に、台には見本の外に置いた札を渡し、読めた枚数を数えます。',
  [['which','試す道具',{start:'練習をする前の台',learned:'見本を練習したあとの台'}],['number','数える札',{all:'試験札全部',five:'5の札だけ'}]],({which,number})=>{
    const data=assessDigitCards(which==='start'?'before':'after');
    const correct=data.map((rows,i)=>rows.filter(value=>value===digitCardLabels[i]).length);
    const n=number==='all'?correct.reduce((total,count)=>total+count,0):correct[digitCardLabels.indexOf(5)];
    return [['当たった札',n+'／'+(number==='all'?90:30)]];
  },[{which:'start',number:'all'},{which:'learned',number:'all'},{which:'learned',number:'five'}]);
const separateChecks=measurement('二つの道具の報告を同じ棚に置きたいと頼まれました。中に何を記せば、仕事の違いが次の係に分かるでしょう。',
  [['use','誰や何を調べるか',{learn:'見習いの今回の練習',image:'数字の札を読む台'}]],({use})=>{
    return [['確かめたこと',use==='learn'?'今の記録から見習いの練習を選ぶ材料':'別の札で何枚の数字を読み取れたか'],
      ['次の仕事',use==='learn'?'次の練習でもできるか確かめる':'別の書き手の札を追加して確かめる']];
  },[{use:'learn'},{use:'image'}]);

const scrolls={
  noun:{line:'鐘は橋にあります',words:['鐘','は','橋','に','あります'],marks:['ものの名','添えることば','ものの名','添えることば','動き']},
  verb:{line:'荷車が橋を渡る',words:['荷車','が','橋','を','渡る'],marks:['ものの名','添えることば','ものの名','添えることば','動き']},
};
const findNotices=measurement('橋についての二枚の知らせです。ことばに付けた印で、新しい札にも同じ印を付けます。言葉の順が違うときは、それぞれで照らし合わせよう。',
  [['note','手に取る知らせ',{noun:scrolls.noun.line,verb:scrolls.verb.line}],['pick','調べることば',{first:'最初のことば',second:'二つ目',final:'最後のことば'}]],({note,pick})=>{
    const i=pick==='first'?0:pick==='second'?1:4;
    return [['札のことば',scrolls[note].words[i]],['ことばの印',scrolls[note].marks[i]]];
  },[{note:'noun',pick:'first'},{note:'noun',pick:'second'},{note:'verb',pick:'final'}]);
const wagonGround={sand:{colors:[1,1,2,1,0,2],checked:'砂'},rock:{colors:[0,3,3,1,2,3],checked:'石が多い'}};
const findGround=measurement('見張り台から送られた地面の見取り図で、砂と石を分けて荷車に知らせます。影が出た見取り図も調べ、見張りの印と比べよう。',
  [['place','地面の見取り図',{sand:'細かい粒の場所',rock:'大きな粒の場所'}],
   ['shade','地面への光',{bright:'よく見える時',dark:'樹の下で影が出た時'}]],({place,shade})=>{
    const {colors,checked}=wagonGround[place];
    const seen=shade==='bright'?colors:colors.map(value=>Math.max(0,value-2));
    const estimated=seen.filter(v=>v>=2).length>=3?'石が多い':'砂';
    return [['道具が見分けた地面',estimated],['見張りが確かめた地面',checked],['知らせに使うとき',estimated===checked?'この見取り図では合っていた':'影のない見取り図も取り直す']];
  },[{place:'sand',shade:'bright'},{place:'rock',shade:'bright'},{place:'rock',shade:'dark'}],({place,shade})=>
    workshopCanvasPicture('地面の見取り図。樹の影が出ると粒が見えにくい。',ctx=>{
      const colors=['#3e3731','#7c6345','#ad8850','#e9ca82'];
      const {width:w,height:h}=ctx.canvas,marks=wagonGround[place].colors;
      marks.forEach((v,i)=>{ctx.fillStyle=colors[Math.max(0,v-(shade==='dark'?2:0))];ctx.fillRect(i%3*w/3,Math.floor(i/3)*h/2,w/3,h/2);});
    }));
const paths=measurement('ことばに印を付ける仕事と、地面を知らせる仕事の両方を使う準備をします。どんな試験なら覚えたもの以外にも使えそうか調べられるでしょう。',
  [['scope','調べる内容',{same:'練習に使った同じ知らせや見取り図',later:'別の書き手や別の日の見取り図',field:'荷車を動かす日と行き先の確認'}]],({scope})=>{
    return [['この試験で分かること',scope==='same'?'練習したものに付けられた印':scope==='later'?'初めて見るものにも印を付けられるか':'実際の地面を確かめ、荷車を止められるか']];
  },[{scope:'same'},{scope:'later'},{scope:'field'}]);

export const workshopEvidenceForDifferentJobs={
  'workshop-choose-evaluation-for-support-allocation-and-cost-forecasting':changingConditions([task,findHomes,readPower]),
  'workshop-compare-educational-knowledge-tracing-with-real-visual-classification':changingConditions([prior,handwritten,separateChecks]),
  'workshop-learn-from-language-tags-and-marked-rover-terrain-with-care':changingConditions([findNotices,findGround,paths]),
};
