# 関数の名前、引数、評価の順を確かめる

現行の精霊の工房と水辺の村の依頼を、CS2023 FPL-Functional（印字131〜132頁）、FPL-Abstraction（印字140頁）、FPL-Constructs（印字144頁）の指定項目と照合した。

| 原典の項目 | 体験と判定 |
| --- | --- |
| FPL-Functional CS Core トピック1.a・1.c、FPL-Abstraction Non-core トピック16 | 工房で、単純な置換を行い、入れ子の `(λx.λy.x) y` では内側の束縛名を `z` に変えてから置き換える。自由な `y` を捕捉しない `λz.y` を選ぶ。引数を先に計算する場合と後で必要になったときに計算する場合を、以下の依頼で比較する。 |
| FPL-Functional CS Core トピック1.b、KA Core トピック6.d、FPL-Constructs Non-core トピック3 | ３を返す引数の処理を二度参照する。値呼びは入る前に１回、名前呼びは参照ごとに計２回、必要呼びは最初の参照で１回計算して再利用する。いずれも結果は６。 |
| FPL-Functional KA Core トピック6.a・6.c、学習成果6 | 倍率を覚える封印を別々に作る。２倍・３倍を作って４を渡すと８・12、３倍・１倍を作って３を渡すと９・３。呼び出すたびに作られる束縛と、各封印が覚えた値を区別する。どちらの値を使うかを選ぶ操作が、自由な説明の代替となる。 |
| FPL-Constructs Non-core トピック2 | 有限４個から２個取るとき、全部を作る方法は４個、必要になった分だけ作る方法は２個を生成する。生成が終わってから進む方法では無限列から取り出せず、必要な分を順に生成する場合は先頭３個を取り出せる。 |
| FPL-Functional CS Core トピック2.a・2.c | 水辺では元の列を変えずに選別、変換、合計を組み合わせる。順番で結果が７と９に変わる例を確かめる。工房では同じような列の集約で再帰と反復を比べ、枝分かれする箱に再帰を使う判断も行う。 |
| FPL-Functional CS Core トピック3.a | 入れ子の箱を、札１枚、空の箱０枚、箱の中の各部分の数を合計する三つの場合に分ける。子箱の答えを使って親の答えを決める。 |

課題は用意された式、引数、列と箱を使う。すべての式の簡約や停止性の証明、可変な束縛を共有するクロージャ、任意のコード・数式・説明は評価外。遅延の例は値・名前・必要呼びに副作用や例外がない条件で比べる。無限列の全体を作る処理は実行せず、終わるのを待てない条件を示す。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[Cornell のラムダ計算教材](https://www.cs.cornell.edu/courses/cs3110/2014sp/recitations/25/lambda-calculus.html)、[Cornell のストリームと遅延評価](https://www.cs.cornell.edu/courses/cs3110/2009fa/Lectures/lec25.html)、[Haskell 公式チュートリアル](https://www.haskell.org/tutorial/haskell-98-tutorial.pdf)。
- 判定と操作は [簡約](endgame-lambda-journey-audit.md)、[引数の評価](endgame-sharing-journey-audit.md)、[束縛](endgame-closure-journey-audit.md)、[無限列](endgame-stream-journey-audit.md)、[列の操作](endgame-functional-audit.md)、[再帰と反復](workshop-recursion-choice-audit.md) を参照。
- 2026-11-27、ローカルの Edge の幅213・390・1200pxで上記の各教材に入り、誤答と正答、途中保存と再開、達成を検査した。水辺の検査スクリプトは現行の「依頼を選ぶ」から分類を開き、達成した依頼の再挑戦で次の依頼が早く開かないことも確認する。
