# 離れた塔で光の状態を復元できました

CS2023 の AR-Quantum を扱う。未知の状態を複製することと、もつれた対から受け手が復元することを区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 全補正を独立照合 | 直接 | Python状態ベクトルで純粋状態5種類・測定の4枝、各確率1/4、補正後の複素振幅の一致を確認した。 |
| 複製と移送に必要な操作 | 代替 | 内積の矛盾と、測定から通常の通信、受け手の補正の順を選ぶ。 |

理想ゲートでの有限例。実験の損失、任意の状態での証明、自由な回路設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IBM Quantum Teleportation](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information/entanglement-in-action/quantum-teleportation)
