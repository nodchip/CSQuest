# 舟の二席を、決まり、窓口の試し、模型で確かめよう

CS2023 の SE-Reliability を扱う。

## 検証の根拠

二席の予約と取消を列挙し、到達した3状態の合計・範囲を独立に検査する。元のTLCの実行でも3 distinct statesを確認している。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [TLA+: Tools](https://lamport.azurewebsites.net/tla/tools.html)
