# 光とインクで花の色を作る

星読みの庭園の依頼 `garden-color-perception` は「月の絵をコマで動かす」「祭りの絵と音に合う形式を選ぶ」の達成後に受けられる。

| CS2023 GIT-Fundamentals（CS Core、印字155〜156頁） | 体験と判定 |
| --- | --- |
| トピック3.a 三刺激と色の受容 | L・M・S のうち複数が同じ灯に反応する見本を確認する。異なる灯の組で11・11・８の反応が一致する例を比較し、条件等色を判断する。 |
| トピック3.e 非線形応答と明暗の幅 | 最暗部と最明部に320倍の差がある見本を表示に収める。上限で切って３値が同じになる場合と、圧縮して明るい側の差を残す場合を比較する。目の暗順応、物理量の圧縮、sRGB の符号化を区別する。 |
| トピック6、学習成果6 | 表示の加法 RGB と、反射を変える減法 CMY、黒インクの K を選択する。HSV の彩度変更で最大 RGB 値を保つ。V が１の赤と青で相対輝度0.2126と0.0722を比べる。 |

代替評価では表示と印刷の調整を選び、数値と色見本で結果を確かめる。錐体の値とインクの吸収は仕組みを示す模型であり、CIE の実測表を用いた測定ではない。人による色の見え方、印刷機や実画面の色域・照明の測定、任意の色の変換と自由な説明は評価外。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[CIE の錐体感度表と測定条件](https://cie.co.at/datatable/cie-2006-lms-cone-fundamentals-2-field-size-terms-energy)、[Adobe の色モデル](https://helpx.adobe.com/creative-cloud/apps/colors/understand-color-modes.html)、[W3C の相対輝度](https://www.w3.org/TR/WCAG22/#dfn-relative-luminance)、[Reinhard らのトーンマッピング](https://w3.impa.br/~lvelho/ip02/papers/reinhard/)。
- `tests/garden-color-perception.test.js` は別の光の組の一致、加法と減法、彩度と輝度、暗部と明部、正誤を検査した。共有した輝度計算は既存の文字コントラスト検査でも確認した。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。錐体と RGB の一対一対応、明るい色の上限切捨てを差し戻した。色見本、キーボード、彩度の選択の途中保存、達成ダイアログ、結末絵、達成後の再開を検査した。 `scripts/garden-color-perception.playwright.js`
