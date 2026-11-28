# 札を渡す装置をつなぎ、返事が来なくても二重に渡さないようにしよう

CS2023 の GIT-Physical を扱う。練習の箱は札を一枚渡すたびに記録を残し、返事がなくても同じ札を二重に渡さなくなりました。

## 検証の根拠

- 有線なし、中継ありの固定例。通知30件でBLE30mJ、Wi-Fi90mJ（教材の仮定、待機と動作は別）。番号31の作動と通知を区別。

木の札を使う設計と固定の状態を評価します。薬や用量の判断、臨床機器の製造・評価、実通信、物理的な装置の制作は扱いません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Bluetooth SIG: The Bluetooth Low Energy Primer](https://www.bluetooth.com/bluetooth-resources/the-bluetooth-low-energy-primer/)
