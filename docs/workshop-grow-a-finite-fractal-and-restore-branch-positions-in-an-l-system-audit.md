# 簡単な規則を繰り返し、細かい曲線と枝を作った

CS2023 の GIT-Modeling を扱う。線の細分と増え方を計算し、枝状の形を作る規則と描画を固定操作で組む。

## 検証の根拠

- Koch の２世代は(4/3)²の合計長で16本。Lシステム F→F[+F]F[−F] は初代のF４本、枝は２、括弧外の幹は２。並行書換とタートル描画を区別。

固定の有限世代。任意のフラクタル、実ツール、確率的な枝や自由な地形作成は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GIT-Modeling 対応表](coverage-git-modeling.md)
