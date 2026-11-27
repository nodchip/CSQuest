# 操作できる庭の案内板を作る

星読みの庭園の依頼 `garden-display-controls` は「庭をいろいろな場所から写す」「見え方に合わせて庭を案内する」の達成後に受けられる。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| GIT-Fundamentals KA Core トピック10（印字155頁） | 状態を持ち、入力で状態を変え、背景・小道・灯を描く。状態を変えても描画を更新しない試作品で、文字と絵の食い違いを見る。描く順番を並べ、古い像が残る場合や、新しく描いた像まで消す場合も試す。 |
| GIT-Fundamentals KA Core トピック11（印字155頁） | HDMI と VGA の信号の違いから、変換機器の向きを選ぶ。USB-C 端子を持つ端末の仕様を比べ、DisplayPort Alt Mode で映像を出せるものを選ぶ。画素数、更新回数、色のビット数から画素データの量を求める。EDID の表示条件と、送信側・経路の条件を照合する。 |
| GIT-Fundamentals KA Core 学習成果14（印字156頁） | 代替評価。状態、Canvas 2D、ボタン、入力時の更新、文字表示を組み合わせて、実際に動く案内板を組み立てる。左右に移動でき、端で止まり、出発点へ戻る。描画できない場合も、同じボタンと文字案内で灯の位置を確認できる。 |

プレーヤーは部品の組合せと手順を選ぶ。自由にプログラムを書いたり、任意の操作や画面を設計したりする能力は評価外。表示器の課題は架空の機器の模型。15 Gbit/s・10 Gbit/s は画素部分に利用できる量の仮定であり、規格の回線速度や実機の推奨値ではない。走査に伴う余白、符号化などのオーバーヘッド、圧縮、実機の交渉・互換性は評価外。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[HTML 標準の Canvas](https://html.spec.whatwg.org/dev/canvas.html)、[VESA の DisplayPort over USB-C](https://www.displayport.org/displayport-over-usb-c/)、[HDMI Licensing Administrator の仕様解説](https://www.hdmi.org/spec/hdmi2/)、[Analog Devices の HDMI–VGA 変換資料](https://www.analog.com/jp/resources/analog-dialogue/articles/hdmi-made-easy.html)、[Linux の表示モードと EDID の資料](https://docs.kernel.org/gpu/drm-kms.html)。
- `tests/garden-display-controls.test.js` は範囲内の移動と初期位置への復帰、描画順の誤り、画素データ量、送信側と表示器のモードの共通部分、選択肢と進行判定の一致を検査する。
- `scripts/garden-display-controls.playwright.js` はローカルの Edge で幅213・390・1200pxを使い、キーボード入力、灯を描き直した画素、描画できない環境での位置表示、処理順の保存、誤答の差し戻し、結末絵と達成の保存を検査する。
