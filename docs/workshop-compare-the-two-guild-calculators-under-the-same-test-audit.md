# 二つの計算方法を、時間と電力量で評価できました

CS2023 の PDC-Algorithms を扱う。既存の二配列方式の出力を比較し、時間と装置の測定範囲から採用の判断を行った。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じ実GPUでの二方式 | 代替 | RTX 4070の固定の256レーン設定で二回。全4,194,304出力の一致。GPU時間の中央値は連続0.1024 ms、飛び飛び2.433024 ms。 |
| 一回あたりの参考値 | 代替 | 各試験のGPUボード電力標本平均×測定区間秒÷実行回数。連続は86.52 W×2.600/10928≒0.0206 J、90.45 W×2.602/11664≒0.0202 J。飛び飛びは102.66 W×2.622/1008≒0.2670 J、103.84 W×2.612/992≒0.2734 J。 |

同じGPUボードの短い時区間の概算。一定間隔で採取した電力は、CPU、メモリーなど機器全体の消費と転送を測った値ではない。任意の実装・装置、誤差の一般化と自由な批評は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ARでの測定記録](workshop-measure-how-the-many-tiles-move-audit.md)
- [NVIDIA GPU Power Readings](https://docs.nvidia.com/deploy/nvidia-smi/index.html)
- [W3C WebGPU](https://www.w3.org/TR/webgpu/)
