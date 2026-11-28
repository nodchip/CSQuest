# 記録所の一部が止まっても決めたことを引き継げました

CS2023 の PDC-Communication を扱う。過半数の意味を確かめ、代表停止後に記録を守りながら判断を続ける条件を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 過半数と実際の再選出 | 直接 | 5か所の全10通りの3人組のどの2組にも共通要素がある。ローカル3プロセスのetcdでも、代表を停止してから残る2プロセスで記録を読み更新した。 |

過半数の固定模型と一つのローカル試験。Raft/Paxos の全状態、ログ修復や並べ替え、障害や復旧の一般定理、意図的に規則に反する参加者は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Raft paper](https://raft.github.io/raft.pdf)
- [Paxos Made Simple](https://lamport.azurewebsites.net/pubs/paxos-simple.pdf)
