# 花の形と灯りを記録する

星読みの庭園の依頼 `garden-sampling-studio` は「月の絵をコマで動かす」「祭りの絵と音に合う形式を選ぶ」の達成後に受けられる。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| GIT-Fundamentals CS Core トピック5.a・5.b（印字155頁） | 三頂点から画素の中心を塗り、５ × ５と10 × 10で標本の間隔と数を比較する。低解像度の絵を伸ばす場合と区別する。 |
| GIT-Fundamentals CS Core トピック5.c・学習成果2（印字155〜156頁） | 明暗を測る間隔と、値を４段階へ置き換えることを区別する。0.2と0.8の記録が同じになる例と、値4.2で上限を超えた例を比べる。 |
| GIT-Fundamentals CS Core 学習成果8（印字156頁） | アナログの連続信号を複製したときの値の変化、番号を誤りなくコピーする場合、再符号化での丸め、記録の欠損を四つの結果で比較する。 |
| GIT-Fundamentals CS Core 学習成果10（印字156頁） | １ Hzと５ Hzの光を毎秒４回測ると同じ４値になり、元の速さが異なる場合を区別できない。８回と12回を比べ、最も高い周波数の２倍より多く測る例を選ぶ。 |
| GIT-Rendering KA Core トピック4.a・4.g（印字157〜158頁） | 辺の向きを使う中心判定と共有辺の重複・欠けを操作する。上側・左側の辺を含める規則で、隣り合う三角を１回ずつ塗る。４点による境界の被覆率25%を色に反映する。 |

代替評価では、標本の位置、量子化した値、複製での変化を固定例で予想して選ぶ。自由な説明、実機の画質測定、任意の信号の復元や実装は評価外。アナログとデジタルの四つの値は模型であり、記録媒体や圧縮方式全体の品質を示さない。三角形の例は直接計算した辺判定と４点の平均で、GPU の実装全般やテクスチャのアンチエイリアスは対象外。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[Direct3D のラスタ化規則](https://learn.microsoft.com/en-us/windows/win32/direct3d11/d3d10-graphics-programming-guide-rasterizer-stage-rules)、[Physically Based Rendering の標本化](https://pbr-book.org/4ed/Sampling_and_Reconstruction/Sampling_Theory)、[MIT の標本化教材](https://ocw.mit.edu/courses/2-161-signal-processing-continuous-and-discrete-fall-2008/80ec6fb9bd027f30adcdc16577e8ab16_samplingdft.pdf)、[米国議会図書館の映像保存に関する資料](https://www.loc.gov/static/programs/national-film-preservation-board/documents/tvvanbogart.pdf)。
- `tests/garden-sampling-studio.test.js` は傾いた三角、逆順、面積０、共有辺、４点・中心の違い、標本列、飽和、４種類の複製結果、誤選択を検査した。
- 2026-11-27、ローカルの Edge で幅213・390・1200pxを確認した。囲む四角、共有辺の二重描画、毎秒４回の記録を差し戻した。キーボード、標本化の選択の途中保存、図と数値、達成ダイアログ、結末絵、再開を検査した。 `scripts/garden-sampling-studio.playwright.js`
