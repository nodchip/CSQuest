# 庭の配達の知らせを条件の札にする

庭園の依頼 `garden-notice-logic` は、CS2023 の `MSF-Discrete` CS Core 学習成果 6.a と 6.f（印刷ページ 187–188）に対応する。真理値表、標準形と量化の否定は、続く推論の教材で妥当性を判断する準備にも使う。

| 場面 | 操作と確認 |
|---|---|
| 配達の条件を式にする | 水路 P、門 Q、長雨 R。「少なくとも一方の経路が使え、長雨はない」を (P∨Q)∧¬R にする。かっこ、包含的な「または」、「かつ」と否定を比べる。 |
| 含意と同値を読む | P が真で Q が偽の場合だけ P→Q は偽。四行を比べ、P が偽のときの含意と、値が同じときだけ真の同値を区別する。 |
| 二つの標準形を使う | (P∧¬R)∨(Q∧¬R) と (P∨Q)∧¬R を全８行で比べる。真になる行は 010、100、110。真の行を選言で合わせる方法と、偽の行を除く節を連言で合わせる方法を読む。 |
| 担当の範囲を量化する | x は村、y は係。北と南を別々の人が担当する表で、∀x∃y C(x,y) が真と ∃y∀x C(x,y) が偽を確認する。 |
| 量化された条件を否定する | ¬∀x∃y C(x,y) は ∃x∀y ¬C(x,y)。東の担当が誰もいない記録を作り、全村の条件を破るのに一つの村で足りることを比べる。 |
| 命題の列挙と述語を比べる | 固定の北と南は名指しの二命題の連言で表せる。東が加わったとき、名指しした二命題は両方真でも、全村についての条件は偽。範囲と関係を指定して評価する。 |

選択と試行で自然言語と式、命題と量化された述語の対応を確認する。領域は非空の有限な村と係を使う。任意の自然言語の形式化、無限領域での妥当性判定、自由記述での証明と説明は評価範囲外。

[計算と進行のテスト](../tests/garden-notice-logic.test.js)で真理値表の全行と標準形、村の担当の量化と開放を確認する。[ブラウザーの検証](../scripts/garden-notice-logic.playwright.js)では幅 213・390・1200 px で表、誤答、キーボード操作、保存・再開、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT の Mathematics for Computer Science の論理式](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/mit6_042js15_textbook.pdf)
- [Stanford Introduction to Logic の関係論理](https://logic.stanford.edu/intrologic/chapters/chapter_07.html)
