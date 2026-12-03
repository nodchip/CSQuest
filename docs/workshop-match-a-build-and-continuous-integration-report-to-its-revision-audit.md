# 新しい案内を写し、どの版まで確かめたか控えよう

CS2023 の SE-Tools を扱う。

## 検証の根拠

依存記録を使った場合と使わない場合で、増分で作る模型上の結果と作業量を比較する。検査の入力版を変えて、保留、失敗、成功を読み分ける。運用中のCIを実行したり、再現性や全テストの網羅を保証したりしない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Reproducible Builds: Definitions](https://reproducible-builds.org/docs/definition/)
