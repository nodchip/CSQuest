# ろうの花に広がる光とやわらかい影を描こう

CS2023 の GIT-Shading を扱う。工房の絵には、ほんのり透ける花びらと、台に落ちるやわらかい影が入りました。

## 検証の根拠

- ろうの花と内部に光を通さない花を取り替え、表面反射、内部で散乱して別の場所から出る光、吸収の内訳を比べる。吸収率はどちらも30%とし、離れた花びらから出る光は50%と0%。
- 小さな灯は一か所、大きな灯は四か所から光線を出す。光線と仕切りの位置から遮蔽を判定すると、影の外と中心の明るさは同じまま、縁では0%から75%に変わる。

材質の散乱率と吸収率を既知とする。媒質内の確率的な経路追跡、実材質の測定、面光源までの距離や角度を含む積分は評価範囲外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [A Practical Model for Subsurface Light Transport](https://graphics.stanford.edu/~henrik/papers/bssrdf/)
- [PBRT: Area Lights](https://pbr-book.org/4ed/Light_Sources/Area_Lights)
