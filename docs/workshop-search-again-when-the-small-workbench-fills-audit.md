# 狭い机でも、候補の記録を使って道を探せました

CS2023 の AI-Search を扱う。三つの探索で何を残し、いつ候補を作り直すかを区別した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 同じ評価値を異なる方法で保持 | 固定例 | IDA*の閾値3→5→6。SMA*は空きを作るため値7の葉を削除して、その枝の情報を親に残す。RBFSは別候補5を上限に枝をたどり、7を記録して切り替える。 |

固定の探索木による代替。任意のヒューリスティック、記憶量、循環に対する実装や一般の最適性は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AI-Search 対応表](coverage-ai-search.md)
- [Korf の IDA* の原論文](https://ijcai.org/proceedings/1985/208)
- [Russell の SMA* の原論文](https://www.cse.sc.edu/~mgv/csce580f09/gradPres/Russell_ecai92-sma.pdf)
- [Korf の RBFS の原論文](https://doi.org/10.1016/0004-3702(93)90045-D)
