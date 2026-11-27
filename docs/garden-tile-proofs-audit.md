# 庭の敷石がぴたりと合う理由を示す

庭園の依頼 `garden-tile-proofs` は、CS2023 の `MSF-Discrete` トピック 3、CS Core 学習成果 3.a〜3.d と 3.f（印刷ページ 187–188）に対応する。再帰構造と帰納法の関係（3.e）は[花の棚の依頼](garden-trellis-recurrences-audit.md)で扱う。

| 場面 | 操作と確認 |
|---|---|
| 定義から直接証明する | 二つの奇数を 2a+1、2b+1 と表し、和を 2(a+b+1) と変形し、整数の２倍だと示す。札を必要な順に置く。 |
| 対偶を使う | n² が偶数なら n が偶数。対偶は、n が奇数なら n² が奇数。n=2k+1 の平方を展開して示し、仮定と結論を入れ替える逆と比べる。 |
| 背理法で無理数を示す | √2=p/q と仮定し、p,q を互いに素とする。p²=2q² から p が偶数。代入して q²=2k² から q も偶数になり、互いに素と矛盾する。有限桁の小数を根拠にする札を退ける。 |
| 普通の帰納法で敷石の和を示す | n=0、和０から始める。仮定 k² に 2k+1 を加えると (k+1)²。右辺と上辺を k 枚ずつ足した最後に角を一枚置く模型で比較する。 |
| 強い帰納法で長さを示す | 長さ４と７で18〜21を作る。任意の n≥22 では n−4≥18 を仮定から使い、長さ４を足す。長さ17は作れない。 |
| 証明法を識別する | 与えられた道筋を直接・背理・二種類の帰納法に対応づける。自然数での強い帰納法を「そこまでの全て」を主張する普通の帰納法で表せることを説明する。 |

選択した証明の札と順序から、定義、仮定、途中の式、結論のつながりを確かめる。別の正しい証明の存在を認める。自由記述での証明作成、任意の命題に最適な手法を選ぶこと、形式体系での証明の一般性は評価範囲外。

[計算と進行のテスト](../tests/garden-tile-proofs.test.js)で、基底の長さ、直接証明と背理法の順序、正答判定を確認する。[ブラウザーの検証](../scripts/garden-tile-proofs.playwright.js)では幅 213・390・1200 px で表と札、誤答、保存・再開、キーボード操作、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT の背理法と帰納法](https://ocw.mit.edu/courses/6-1200j-mathematics-for-computer-science-spring-2024/mit6_1200j_s24_lec02.pdf)
- [MIT の Mathematics for Computer Science 第3章](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/e5079d6e1b0dc66d426df26e05dee250_MIT6_042JF10_chap03.pdf)
