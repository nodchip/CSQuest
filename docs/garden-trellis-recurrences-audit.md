# 小さな枝をつないで花の棚を作る

庭園の依頼 `garden-trellis-recurrences` は、CS2023 の `MSF-Discrete` トピック 2、CS Core 学習成果 2.a〜2.e、3.e（印刷ページ 187–188）に対応する。

| 場面 | 操作と確認 |
|---|---|
| 二分木を再帰で作る | 葉を基底とし、二つの小さい木をつなぐと分岐を一つ追加する。左右の葉の和が全体の葉の数。左右の分岐の和に１を足す。形の異なる二つの木をつないで葉５・分岐４を求める。 |
| 構造的帰納法を使う | 葉だけなら葉１・分岐０。分岐では左右それぞれに Lᵢ=Bᵢ+1 を仮定し、L=B₁+B₂+2、B=B₁+B₂+1 から L=B+1。木の二つの作り方を証明の二つの場合に対応させる。 |
| 問題を分けて漸化式を作る | １段か２段を進む。最後の動きで重複なく分けて f(n)=f(n−1)+f(n−2)。０段は何もしない一通り、１段も一通り。５段の８通りまでを短い結果から求める。 |
| 漸化式を解く | A₀=1、Aᵢ=3Aᵢ₋₁+2 に対し Bᵢ=Aᵢ+1 と置く。B₀=2、比３の等比数列になるので Aᵢ=2×3ⁱ−1。基底と一段の更新を確認する。 |
| コードから回数を求める | 札 n 枚を点検するコードは最初に１回、n=1 なら止め、n>1 なら左右それぞれで n/2 を呼ぶ。T(1)=1 と T(n)=1+2T(n/2)。２のべき乗について呼び出し木から 2n−1 を予想する。 |
| 閉形式を証明する | n=1、半分 m での仮定、n=2m での式 1+2(2m−1)=2n−1 の札を順に置き、数例の表と全段に通用する証明を区別する。 |

選択、試行、順序札で再帰的な定義、異なる種類の漸化式、構造的帰納法を確認する。任意の再帰構造、一般の漸化式、コードを書いて回数を測ること、未知の証明を自由に構築することは評価範囲外。

[計算と進行のテスト](../tests/garden-trellis-recurrences.test.js)で木の数え方、回数と閉形式、誤答と証明の順を確認する。[ブラウザーの検証](../scripts/garden-trellis-recurrences.playwright.js)では幅 213・390・1200 px で表、命令札、キーボード操作、順序札の保存・再開、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT の Mathematics for Computer Science の帰納法](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/93cad640cf3ed0b23ef70688f452d4d5_MIT6_042JF10_notes.pdf)
- [MIT の漸化式](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/18b5495f7408055f9679e3afebb108ab_MIT6_042JF10_chap10.pdf)
