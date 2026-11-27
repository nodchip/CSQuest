# 貸し出す袋の知らせを確かめる

庭園の依頼 `garden-loan-logic` は、CS2023 の `MSF-Discrete` トピック 6、CS Core 学習成果 6.b〜6.e と 6.g（印刷ページ 187–188）に対応する。[配達の条件を札にする依頼](garden-notice-logic-audit.md)で、真理値表、二つの標準形、述語の否定と量化の順を扱う。

| 場面 | 操作と確認 |
|---|---|
| 条件をモデル化する | 袋 x が乾く P(x)、札がある Q(x)、貸し出せる L(x) を区別し、∀x ((P(x)∧Q(x))→L(x)) とする。条件が揃った場合の規則とその逆を区別する。 |
| 命題の規則をつなぐ | 事実 P と P→Q で Q を導き、Q→R から受取口へ届ける予定 R を得る。使う前提と結論の順序を札で組み立てる。 |
| 否定を使う | P→Q と ¬Q から ¬P を導く後件否定を使う。前件否定と後件肯定は P が偽、Q が真で崩れる。 |
| 真理値表で妥当性を調べる | 前提の連言から結論への含意を作る。前件肯定は全行真。後件肯定は P が偽、Q が真で偽。前提が全部真で結論が偽の反例を確かめる。 |
| 量化された規則を使う | 青い袋で全称条件を具体化し、確認した二条件で L(青) を導く。青を例に ∃x L(x) を結論する順序を選ぶ。 |
| 存在の証拠を分ける | 乾いて札のない白と、濡れた札付きの緑を用意する。乾いた袋・札付きの袋はそれぞれ存在するが、両方を満たす袋はない。 |
| 事実を確認して適用する | 札があっても乾いたかが不明なら、前提を確認する。結論がたまたま実際に真なことと、推論として必ず真になることを区別する。 |

与えられた規則と観測から、命題・述語の証明を組み立て、反例で妥当性を判定する。任意の自然言語を形式化すること、無限の対象や一般の論理式のための決定手続きを設計すること、自由に証明を書くことは評価範囲外。

[計算と進行のテスト](../tests/garden-loan-logic.test.js)で、妥当性の全行、存在の反例、二つの順序と開放を確認する。[ブラウザーの検証](../scripts/garden-loan-logic.playwright.js)では幅 213・390・1200 px で誤答、真理値表、順序札、キーボード操作、保存・再開、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT の Mathematics for Computer Science の論理式](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/mit6_042js15_textbook.pdf)
- [Stanford Introduction to Logic の量化と証明](https://logic.stanford.edu/intrologic/lessons/lesson_10_04.html)
