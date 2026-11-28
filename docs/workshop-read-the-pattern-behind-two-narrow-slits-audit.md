# すき間の先の模様を読み取れました

CS2023 の AR-Quantum を扱う。経路が区別できる時の分布と、波束の位置・運動量の幅を比べた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 画面の検出と位相差 | 直接 | 可視度0.8の四区画の固定模型を独立計算し、5・25・45・25%、経路を区別する印のある場合の一様分布を確認した。 |
| 波束の幅を比較 | 直接 | ℏ=1のガウス波束をPythonの離散的なフーリエ積分で確認し、標準偏差を(0.5,1)、(1,0.5)、(2,0.25)と求めた。 |

四区画の干渉は等しい包絡を仮定した離散模型。ガウス波束は別の最小不確定性の例。実際の光学装置、任意の波束、測定器の精度は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT Double-Slit Experiment](https://ocw.mit.edu/courses/sts-042-einstein-oppenheimer-feynman-physics-in-the-20th-century-fall-2020/mitsts_042j_f20_lecnote_doubleslit.pdf)
- [MIT Wavepackets and Uncertainty](https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/6ca5bd79a2121967796f7c0b8f6f48c9_MIT8_04S16_LecNotes7.pdf)
