# 箱から札を一枚ずつ渡そう

CS2023 の GIT-Physical を扱う。練習の箱は札を一枚渡すたびに記録を残し、返事がなくても同じ札を二重に渡さなくなりました。

## 検証の根拠

- 有線なし、中継ありの固定例。通知30件でBLE30mJ、Wi-Fi90mJ（教材の仮定、待機と動作は別）。番号31の作動と通知を区別。

木の札を使う設計と固定の状態を評価します。薬や用量の判断、臨床機器の製造・評価、実通信、物理的な装置の制作は扱いません。

## 操作型での確認

同じ30件の通知を届ける模型では、館内向けが90 mJ、近くの中継台経由が30 mJ。中継台を離すと範囲外になる。通知の返事を失った後、番号31の処理を再実行すると二枚、控えを送り直すと一枚のまま。控えを読めない場合は発行を止める。通知だけの消費とし、待機と箱の作動は計算に入れない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Bluetooth SIG: The Bluetooth Low Energy Primer](https://www.bluetooth.com/bluetooth-resources/the-bluetooth-low-energy-primer/)
