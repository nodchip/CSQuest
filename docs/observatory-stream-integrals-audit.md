# 水路を進む小舟の道のりを測る

区切る数や測る位置を変え、道のりと変位を照合する。光の目盛りを変え、雨の記録を範囲ごとに積み上げる。

観測所の依頼 `observatory-stream-integrals` は、CS2023 の `MSF-Calculus` KA Core トピック 3 と学習成果 3.a〜3.d（印刷ページ 193）に対応する。[速さと定積分](endgame-light-integral-audit.md)にある正の速度の模型から、移動途中で向きが変わる例へ進む。

| 場面 | 操作と確認 |
|---|---|
| 符号付きの和を取る | v(t)=2t−2 を時刻０から３まで積み上げる。２、６、12分割の左端と右端の和を比べる。幅が０に近づく極限でどちらも３になる。 |
| 定積分と不定積分を区別する | t²−2t+C は任意の定数 C を含む原始関数。指定した区間の定積分は一つの値になり、端点の差を取ると C は消える。 |
| 道のりと変位を比べる | 時刻１で速度の符号が変わる。前半の積分は −1、後半は 4。符号付きで足した変位は 3。各区間の移動の大きさを足した道のりは 5。 |
| 微積分の基本定理を使う | ０から t までの積分 A(t) について、連続な v では A′(t)=v(t)。時刻２で A(2)=0 でも変化率は２。原始関数の差で区間の定積分を計算する手順と比べる。 |
| 置換積分を使う | 2t cos(t²) を u=t² で置換。du=2t dt と上下端 0 と 1 を使い、原始関数は sin(t²)+C、定積分は sin 1。角度はラジアン。 |
| 部分積分を使う | (t eᵗ)′ = eᵗ + t eᵗ を使い、t eᵗ の原始関数を (t−1)eᵗ+C とする。時刻０から１の積分は１。 |
| 確率密度を積分する | ０から１の間だけ密度が 2x の模型。全体の確率は１で、1/4 から 3/4 の面積は 1/2、０から 1/2 の面積は 1/4。x を掛けた密度の積分から平均 2/3 を求められる。 |

選択と試行で、定義の区別、公式の使い分け、応用を確認する。一般の積分可能性の判定、任意関数の原始関数を求めること、基本定理の証明、多次元の確率密度、自由な計算と説明は評価範囲外。

[計算と進行のテスト](../tests/observatory-stream-integrals.test.js)で、分割の違い、変位と道のり、密度の範囲、開放と正答判定を確認する。[ブラウザーの検証](../scripts/observatory-stream-integrals.playwright.js)では幅 213・390・1200 px で表、誤答、キーボード操作、保存・再開、結末と専用の絵を確認する。

参照資料

- [CS2023 Final Report](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [OpenStax の定積分](https://openstax.org/books/calculus-volume-1/pages/5-2-the-definite-integral)
- [OpenStax の微積分の基本定理](https://openstax.org/books/calculus-volume-1/pages/5-3-the-fundamental-theorem-of-calculus)
- [OpenStax の置換積分](https://openstax.org/books/calculus-volume-1/pages/5-5-substitution)
- [OpenStax の部分積分](https://openstax.org/books/calculus-volume-2/pages/3-1-integration-by-parts)
