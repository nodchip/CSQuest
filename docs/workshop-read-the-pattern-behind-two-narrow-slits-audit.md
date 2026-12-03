# すき間の先にできる光の模様を調べよう

CS2023 の AR-Quantum を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 四区画 | 位相差と印の有無の確率を計算し、再現試行を描画する。 |
| 波束 | 既存のwaveWidthsで0.5・1・2の位置幅に対する運動量の幅を計算。 |
| 分布 | 既存のwaveDensityで別の測定の密度を確認。 |

四区画の干渉とガウス波束の理想模型。実験光学の設備や観察条件の設定、較正値の推定は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT Double-Slit Experiment](https://ocw.mit.edu/courses/sts-042-einstein-oppenheimer-feynman-physics-in-the-20th-century-fall-2020/mitsts_042j_f20_lecnote_doubleslit.pdf)
- [MIT Wavepackets and Uncertainty](https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/6ca5bd79a2121967796f7c0b8f6f48c9_MIT8_04S16_LecNotes7.pdf)
