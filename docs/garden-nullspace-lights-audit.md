# 三つの灯りで二つの門を静める

星読みの庭園で「組み合わせても道から外れない光を探す」を達成すると `garden-nullspace-lights` を受けられる。灯りの値は明るさを増やす信号を正、減らす信号を負とした実数で扱う。

| CS2023 原典（印字191頁） | 体験と判定 |
| --- | --- |
| MSF-Linear KA Core 学習成果2.b | 代替評価。２行３列の行列から x+y=0、y+z=0 を読み、いくつかの入力の積を求める。実数 t で (t,−t,t) と表すと、この例のすべての解になる。 |
| MSF-Linear KA Core 学習成果3.a | 代替評価。二門の信号の条件を連立方程式として選び、右辺が (0,0) の場合と (1,2) の場合の解を表す。後者では (1,0,0) が一つの解で、すべての解はそこに零空間の元を足したもの。零を含まない場合に部分空間にならないことを確認する。 |
| MSF-Linear KA Core 学習成果4.g | 代替評価。二行が独立な場合は零空間の基底を一本、二行目が一行目の２倍の場合は二本にする。後者は (1,−1,0) と (0,0,1) で、自由に選べる係数は二つ。 |
| MSF-Linear KA Core 学習成果4.j | 代替評価。水平と奥行きの二本から、一方を二本の和に置き換えても元の二本を復元できることを確かめる。基底の選び方を変えても次元は同じで、次元は基底のベクトルの数と判断する。 |
| MSF-Linear KA Core 学習成果5.c | 代替評価。出力は行ベクトルとの内積。二行の各内積が０なら、両行から作るどの線形結合とも直交する。行空間の直交補空間が零空間になる理由を選ぶ。 |

行列と答えの候補は固定。実数を用いたパラメーター表示から、選択した例以外の入力にも式が成り立つ理由を確認する。任意の線形方程式を自力で設定・解答する能力、階数と零空間の次元の一般の証明、自由な数式の記述は評価外。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[MIT の四つの基本部分空間](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/pages/ax-b-and-the-four-subspaces/the-four-fundamental-subspaces/)、[MIT の Ax=b と零空間の解説](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/f5a74578196a8afc2fd2ba8581acb17f_MIT18_06SCF11_Ses1.8sum.pdf)。
- `tests/garden-nullspace-lights.test.js` と `tests/nullspace-gates.test.js` は、二種類の行列の出力、整数と小数の入力、ずらした解、基底の数、進行を確認する。
- `scripts/garden-nullspace-lights.playwright.js` は幅213・390・1200pxのローカルの Edge で、行・列見出し、キーボード、誤答、保存・再開、専用の結末絵、達成状態を確認する。
