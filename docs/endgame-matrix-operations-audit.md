# 庭の配置を行列で計算する

星読みの庭園で「変える順番を比べる」を達成すると開く。行・列の数から演算が定義されるかと結果の形を判定し、定義される場合は結果を一成分ずつ作る。長方形行列の加算、負の数によるスカラー倍、転置、掛ける順序を入れ替えた二つの積を使う。加算や積が定義されない場合も判定する。

CS2023 の MSF-Linear 例示学習成果2aに対応する。加算は同じ形、積は左の列数と右の行数が同じときに定義される。転置は行と列を入れ替える。固定の答えを選ぶ方法で四つの演算を検証し、任意の入力での自力計算は未評価とする。[CS2023 印字191頁](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=191)・[MIT の行列教材](https://live.ocw.mit.edu/courses/18-02-multivariable-calculus-spring-2006/563f7af2cb4c4d55f6be6a4978b9316a_matrices_algebra.pdf)

単体テストで各演算の全成分と、不正な履歴が通らないことを確認した。ローカルの本番用ビルドでは幅320pxと1280pxで、先行依頼まで進めた検証用記録から解放を確認した。誤答、キーボード操作、途中再開、達成ダイアログ、計算結果の振り返り、達成の保存を確認した。[単体テスト](../tests/endgame-matrix-operations.test.js)・[ブラウザー検証](../scripts/endgame-matrix-operations.playwright.js)
