# 離れた二つの塔の記録が揃いました

CS2023 の AR-Quantum を扱う。同じ二量子ビットの記録で、二人が比べた相関と、一人だけが読める情報を分けた。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 四つの共同分布を照合 | 直接 | Pythonのテンソル積と複素内積で四ベル状態のZ／Xの相関とBの周辺分布50/50を確認。四測定のCHSH値2√2を照合し、16個の古典的局所決定規則を列挙して勝率上限3/4を確認。 |
| 通信不能の例を選ぶ | 代替 | 共同分布でのみ変わる相関と、単独の50/50を区別する。 |

理想の状態と測定の有限例。ベルの実験の抜け穴や観測誤差、任意の局所操作を扱う定理の一般証明、自由記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Quantum CHSH Game](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/entanglement-in-action/chsh-game)
- [IBM Quantum Multiple Systems](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/multiple-systems/quantum-information)
