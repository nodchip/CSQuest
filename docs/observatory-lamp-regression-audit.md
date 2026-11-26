# 観測所の「灯りの明るさを数値で予測する」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) 印字71〜74頁の回帰、目的関数、勾配降下、回帰の評価、最近傍法、線形回帰と、学習成果6に対応する。夢見の観測所で、観測道具とアヤメの依頼を達成すると「予測の方法を試す」から開ける。

| 場面 | 操作と解説 |
| --- | --- |
| 回帰の入力と出力 | 照らした時間から明るさの目盛を予測する。手本には時間と明るさの測定値を残す。 |
| 最小二乗 | 0・1・2・3時間で明るさが1・2・3・4なら傾き1、切片1。最後の4が9なら、傾き2.5、切片0が二乗誤差を最小にする。生の残差を足すだけでは正負が打ち消し合う。 |
| 勾配降下 | 傾きと切片の両方の勾配を更新前の値で計算し、その逆へ進む。学習率0.01、0.1、0.5で３回の更新を試す。この設定の0.5では損失が増える。 |
| 近傍回帰 | ３時間を予測するとき、１件なら明るさ4、３件なら4・8・2の平均14/3。時間の差が等しい記録は、短い時間の方を先に使う。分類のときは数値の平均に代えて種のラベルを使った。[分類演習](observatory-iris-fieldwork-audit.md) |
| 三つの誤差 | 実測0・0・9に対して、予測0の MAE は3、MSE は27。予測3の MAE は4、MSE は18。RMSE は MSE の平方根で、明るさの単位に戻る。 |
| 取り置いた例 | ４件に対する MAE は、二つの直線でおよそ0.38と2.44。４時間は訓練の範囲外で、予測は5と10、実測は5。 |

線形回帰では、時間と明るさそれぞれの平均を引いて、積の和を時間の偏差の二乗の和で割ると傾きが求まる。切片は予測と観測の平均が一致するよう決める。時間がすべて同じ場合は傾き０とし、定数で平均を予測する。勾配降下は、予測と実測の差の平均から切片の勾配、差と時間を掛けたものの平均から傾きの勾配を求める。どちらも平均に２を掛ける。この例では最小二乗の解に近付く学習率と、損失が増える学習率を比較する。[Google の線形回帰の教材](https://developers.google.com/machine-learning/crash-course/linear-regression) [勾配降下の教材](https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent)

数値は架空の水晶の記録。３時間の値を変えた比較は、値の違いが最小二乗の当てはめにどう影響するかを試す。大きな値を見ただけで、測定誤りと判断することはできない。固定の計算・予測・比較を代替評価とし、任意のモデルの実装や数式の自由記述、実測への適用、別の入力範囲での性能は評価外とした。

`tests/observatory-lamp-regression.test.js` と既存の最小二乗・近傍・誤差のテストで、係数と損失、学習率、平均、全選択、途中保存を検査した。`scripts/observatory-lamp-regression.playwright.js` で Edge の213・390・1,200 pxで試行、誤答、途中保存・再開、達成と結末絵を確認した。新規開始からの確認には `scripts/story-climax-journey.playwright.js` を使う。

### Modern Web Guidance

試行結果を追加したとき、結果見出しへフォーカスを移す。試行ボタンをキーボードから操作して確認した。

結末絵は内蔵の画像生成で作り、`data/art/result-observatory-lamp-regression.webp` に保存した。

<details>
<summary>画像生成のプロンプト</summary>

Original 16:9 watercolor anime fantasy quest ending for CSQuest. Reference only for character appearance: observatory keeper Sena with glasses, dark brown hair and midnight blue embroidered clothes, young adventurer in feathered hat. Distinct scene inside the observatory at quiet midnight: several illuminated quartz crystals rest under small hooded lanterns, the young traveler adjusts a rotating brass brightness dial, and Sena compares its glow with a vial of faint captured light beside a window overlooking starry mountains. Deep blue with subtle cyan highlights, moonlight glints, gentle dreamy hand-painted storybook texture, close-up from a new diagonal perspective. No letters, digits, readable charts, modern interface, logos or watermark.

</details>
