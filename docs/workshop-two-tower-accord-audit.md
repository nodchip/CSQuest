# 三つの塔で灯りの色を決めよう

CS2023 の FPL-Parallel を扱う。

## 検証の根拠

既存の単一値合意モデルで、実際に塔へ問い合わせと札を届ける。返事を一つまたは二つに制限し、受理済みの値が異なる場合の選択と、古い番号の拒否を計算する。番号が一意で各塔が状態を保持する固定例。実環境での再送、復旧、並行する提案者の進行保証は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Lamport Paxos Made Simple](https://lamport.azurewebsites.net/pubs/paxos-simple.pdf)
