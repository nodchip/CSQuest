# 明るい光の道を多く調べながら、別の道も残した

CS2023 の GIT-Shading を扱う。光路の案を変える確率と滞在の記録を追い、光輸送で集めたい分布を説明する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 有 | 限 | 例 | の | 寄 | 与 | 1 | , | 2 | , | 4 | 。 | 対 | 称 | 提 | 案 | を | 仮 | 定 | し | て | 採 | 用 |   | m | i | n | ( | 1 | , | w | n | e | w | / | w | o | l | d | ) | 。 | A | → | C | = | 1 | , | C | → | B | = | 1 | / | 2 | 。 | 目 | 標 | 分 | 布 | は | 1 | : | 2 | : | 4 | で | 、 | 未 | 採 | 用 | な | ら | 同 | じ | 標 | 本 | を | 再 | 記 | 録 | 。 |

有限・対称の固定案。連続な光路と非対称の補正、現実の画像の収束・正規化を実装する力は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Veach・Guibas の Metropolis Light Transport](https://graphics.stanford.edu/papers/metro/metro.pdf)
