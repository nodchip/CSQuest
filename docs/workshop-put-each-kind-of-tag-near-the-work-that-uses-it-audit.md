# 使う記録を計算する場所の近くに置けました

CS2023 の PDC-Communication を扱う。計算する場所へ必要な値を移し、連続する項目とキャッシュ行の位置を比べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 配置と偽共有 | 直接 | Python ctypes の32ビットの二値のレコードでサイズ8、重さの開始位置4/12/20/28と連続0/4/8/12を照合した。模型では32と36は同じ64バイト行、32と96は別の行。 |
| 装置間の転送 | 直接 | 既存の工房の装置間転送依頼で Edge の WebGPU 実機の各回転送とGPU側保持を照合している。 |

固定のデータ配置・行サイズでの確認。別の構造体、実際のキャッシュの遅延と整合性、実時間の重なりや全体の最適配置は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WebGPU buffers](https://www.w3.org/TR/webgpu/#buffers)
- [Linux false sharing](https://docs.kernel.org/kernel-hacking/false-sharing.html)
