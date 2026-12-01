# 紋章の汚れを落とし、穴をふさごう

CS2023 の GIT-Image を扱う。点を落とした紋章と、穴を埋めた紋章を見比べて、それぞれに合う手入れができました。

## 検証の根拠

- 既存 morphCurrent を利用。白の数（左,右）は元(10,8)、開(5,0)、閉(9,9)。ゼロ境界で画像範囲を各回保つ。

固定の７×７画像へ処理を組み立てて適用します。任意画像へのプログラム作成、真の輪郭の推定と一般の精度は評価しません。

## 操作型での確認

既存の7×7の紋章で、収縮から膨張とその逆を実際に計算する。孤立点のある紋章は前者で中心の十字5画素を残す。穴のある紋章は前者で0画素、後者で9画素になり、中央の穴が埋まる。別の紋章を枠の左上に置き、画像の外を0として十字と四角を比較する。膨張で斜めに届くのは四角だけ。収縮後は十字で1画素、四角で0画素になる。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [scikit-image: Morphological Filtering](https://scikit-image.org/docs/stable/auto_examples/applications/plot_morphology.html)
