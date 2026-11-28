# ろうの花に広がる光とやわらかい影を描こう

CS2023 の GIT-Shading を扱う。工房の絵には、ほんのり透ける花びらと、台に落ちるやわらかい影が入りました。

## 検証の根拠

- 離れた位置で内部散乱50%。等重み標本の可視率3/4と0/4。

見える割合を求める固定例です。媒質内の確率的な経路追跡、実材質の測定、面の面積積分は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [A Practical Model for Subsurface Light Transport](https://graphics.stanford.edu/~henrik/papers/bssrdf/)
- [PBRT: Area Lights](https://pbr-book.org/4ed/Light_Sources/Area_Lights)
