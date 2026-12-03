# 火鐘と水鐘に順番に応じよう

CS2023 の AR-IO を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 通知とデータ | 鐘を聞くことと、実際に窓から札を取ることを別々に試す。 |
| ベクタ表 | Cortex-M4向けに人工の表を組み立て、項目19・20をPythonで読み直し、0x08000201・0x08000241を再確認した。ゲームでは先頭の16項目を数えた場合と無視した場合を比べる。 |
| 処理の順 | 既存の優先順位模型で、水鐘を中断し火鐘から戻る。二件を保留してから解くと火鐘を先に扱う。 |
| 後処理 | 新しい札がないときと、受け取って整理を後にする場合を比べる。 |

固定の人工表と二件の優先順位の模型。実機の割込み処理、優先設定全般、電気的な遅延、自由な設計は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Arm CMSIS-Core NVIC](https://arm-software.github.io/CMSIS_6/v6.0.0/Core/group__NVIC__gr.html)
- [Microchip Receive Complete Flag and Interrupt](https://onlinedocs.microchip.com/oxy/GUID-173AD72D-41FE-4760-A93C-7078A02BD908-en-US-7.1.1/GUID-CF2D0C3E-D9F7-476A-A8A7-C926AD8C4596.html)
