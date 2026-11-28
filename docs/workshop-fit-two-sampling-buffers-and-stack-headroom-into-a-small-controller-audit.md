# 小さな計算機に、測定の札と作業の余裕が収まるか調べよう

CS2023 の SPD-Embedded を扱う。工房は測る数を決め、作業の余裕を残して記録できるようにしました。

## 検証の根拠

- この設計のRAMの見積り。二つの表／２×64×２バイト、状態と作業／256＋512バイト、RAM／2,048バイト。
- 増えた容量と応答時間。二つの新しい表／２×512×２＝2,048バイト、ほかの用途／状態と作業の768バイトがさらに必要、別の案／必要な分だけ取り、処理の間隔と最悪時間を確かめる。

固定のバイト数を足す模型です。スタックの最悪使用量や実機の時間、割込みや処理負荷を実測していません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [ACM CS2023 Specialized Platform Development](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)
