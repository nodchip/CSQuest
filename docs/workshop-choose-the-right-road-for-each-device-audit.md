# 装置をつなぐ道ごとに、受け渡しの決まりを選ぶ

CS2023 の AR-IO を扱う。場所を指定する情報、データ、制御の合図を区別し、相互接続ごとの転送の規則と装置までの経路を確認する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| バスとプロトコル | 代替 | 公開AXIのAR/R/AW/W/B、I²CのSDA/SCL、USBのハブ、PCIeのポイント間リンク、メモリの接続を比較し、症状に応じた確認箇所を選ぶ。 |
| 接続例の照合 | 直接 | 既存bus-topologyでI²Cの0x48重複と0x49分離、USBハブ2、PCIeルートポート1を検査。 |

仕様から選んだ固定例。実機の列挙、電気的条件、AXIのバーストやID順序、USB・PCIe・DDRの全機能、自由な列挙や設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Arm Introduction to AMBA AXI](https://documentation-service.arm.com/static/66fd59a21669c0388dca99b7)
- [NXP I²C-bus Specification](https://www.nxp.com/docs/en/user-guide/UM10204.pdf)
- [Linux USB Host Side API](https://docs.kernel.org/driver-api/usb/usb.html)
- [Linux PCI Controller Drivers](https://docs.kernel.org/PCI/controller/pci-controller-drivers.html)
