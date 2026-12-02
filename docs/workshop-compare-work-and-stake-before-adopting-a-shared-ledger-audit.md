# 三つの工房で台帳を預かる係を決めよう

CS2023 の AL-SEP を扱う。二つの方式で主に使う資源と参加者の負担を比較し、方式ごとに確かめる条件を選んだ。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 提案を重み付けする三つの工房 | 固定例と説明の代替 | 30%などの割合は簡略化した模型の値。実際の提案者選択、承認や確定の規則、資産没収は実装により異なる。 |

固定の資源配分による代替。実ネットワークの安全性や実測、自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [AL-SEP 対応表](coverage-al-sep.md)
- [Ethereum の Proof of Work の説明](https://ethereum.org/developers/docs/consensus-mechanisms/pow/)
- [Ethereum の合意の技術資料](https://ethereum.org/developers/docs/consensus-mechanisms/)

## ???????

計算や預けた札を重みにして提案者のくじを作り、試行と検証、預け札の負担を模型で区別する。記録の不一致がある場合に、取り消しや預け札の減少が次の選出比率をどう変えるか確かめる。
