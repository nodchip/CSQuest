# 組み合わせても道から外れない光を探す

星読みの庭園で展示の２件を達成すると、「光の広がりを調べる」から `garden-subspace-paths` を受けられる。原点からの矢印を扱い、後半は実係数多項式を同じ見方で考える。

| CS2023 原典（印字191頁） | 体験と判定 |
| --- | --- |
| MSF-Linear KA Core 学習成果4.a | 代替評価。もとの加算と実数倍を用いる部分集合で、零、加算への閉性、任意の実数倍への閉性を選ぶ。 |
| MSF-Linear KA Core 学習成果4.b | 代替評価。平面の部分空間として、原点を通る直線、零ベクトルだけ、平面全体の三例を選ぶ。 |
| MSF-Linear KA Core 学習成果4.c | 代替評価。二つの矢印が部分空間にあるとき、−1 倍と加算を組み合わせて差もその中にあることを判断する。 |
| MSF-Linear KA Core 学習成果4.d | 代替評価。ずれた直線には零がない、第一象限は負の実数倍、両軸の和集合は加算に閉じていないと見分ける。両軸では、二つとも集合にある (1,0) と (0,1) を足して集合の外に出ることを確かめる。原点を通る斜めの直線が閉じている理由は任意の実数で示す。 |
| MSF-Linear KA Core 学習成果4.e | 代替評価。有限の生成集合から他の札で作れる札を取り除き、二次以下の多項式の基底を選ぶ。全多項式には単項式をすべて用意し、一つの式には有限個を使う。最大限まで延ばした独立な集合が全体を張る理由を選び、一般のベクトル空間での存在と選択公理の関係を読む。 |

零・閉性の確認は部分集合で使う演算がもとのベクトル空間と同じであることを前提とする。有限個の試行で閉性全体が証明されるとは扱わない。基底の存在は有限の例、無限多項式、極大な独立集合の議論を区別し、ツォルンの補題そのものの証明や自由な証明は評価外。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[MIT の基底と次元](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/0bbc30e3f1d7933ea07a2d2e9ab050d9_MIT18_06SCF11_Ses1.9sum.pdf)、[MIT の生成集合と多項式の講義](https://math.mit.edu/~sschiavo/18-700/Lectures/LessonPlan5.pdf)、[Bourbaki の基底の存在定理](https://math.mit.edu/~hrm/palestine/bourbaki-algebra-1i.pdf)。
- `tests/garden-subspace-paths.test.js` と `tests/subspace-gates.test.js` は、部分集合の条件、反例として使える二本の矢印、基底の選択、進行と開放を確認する。
- `scripts/garden-subspace-paths.playwright.js` はローカルの Edge を幅213・390・1200pxで使い、誤答、キーボード、途中保存と再開、専用の結末絵、達成状態を確認する。
