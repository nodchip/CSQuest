# 道具に合う道へ合図を届けよう

CS2023 の AR-IO を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 信号の役割 | アドレス32と42を切り替え、同じ棚への読取りと書込み、データの違いを試す。 |
| チャネル | 読みたい場所と返る数、書きたい場所とデータ、書込みの応答を別々に進める。 |
| 接続 | 既存の bus-topology を使い、I²Cの重複と分離、USBの二つのポート、PCIeの二つの経路を比較し、メモリとの用途の違いも扱う。 |
| 診断 | 各症状で確認する場所と、どこまで原因を説明できるかを照合する。 |

固定の模型。電気的条件、プロトコルの全機能、実機の列挙や任意の設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Arm Introduction to AMBA AXI](https://documentation-service.arm.com/static/66fd59a21669c0388dca99b7)
- [NXP I²C-bus Specification](https://www.nxp.com/docs/en/user-guide/UM10204.pdf)
- [Linux USB Host Side API](https://docs.kernel.org/driver-api/usb/usb.html)
- [Linux PCI Controller Drivers](https://docs.kernel.org/PCI/controller/pci-controller-drivers.html)
