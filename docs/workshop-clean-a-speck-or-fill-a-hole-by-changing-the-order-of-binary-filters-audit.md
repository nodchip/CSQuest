# 紋章から点を消す方法と、穴を埋める方法を選ぼう

CS2023 の GIT-Image を扱う。点を落とした紋章と、穴を埋めた紋章を見比べて、それぞれに合う手入れができました。

## 検証の根拠

- 既存 morphCurrent を利用。白の数（左,右）は元(10,8)、開(5,0)、閉(9,9)。ゼロ境界で画像範囲を各回保つ。

固定の７×７画像へ処理を組み立てて適用します。任意画像へのプログラム作成、真の輪郭の推定と一般の精度は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [scikit-image: Morphological Filtering](https://scikit-image.org/docs/stable/auto_examples/applications/plot_morphology.html)
