# 二つの鐘が鳴ったら、応じる順を決める

CS2023 の AR-IO を扱う。通知の経路とデータの経路を別に追う。ベクタの示す入口と優先順位を調べ、割込み処理の後に先の仕事を再開する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| ベクタ表の実データ | 直接 | ClangでCortex-M4向けの人工ベクタ表をアセンブルし、バイナリの表19/20の値0x08000201・0x08000241をPythonで確認。先頭のアドレスは仮定。 |
| 通知の順と転送 | 代替 | Cortex-Mの優先規則を参考に、優先度、保留、復帰、装置の準備ビットからデータを読む条件を選択。 |

人工のベクタ表と固定順序を確認した。実際のマイコンの実行、全マスク・優先設定、応答時間、装置のデータエラー処理や自由な説明は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Arm CMSIS-Core NVIC](https://arm-software.github.io/CMSIS_6/v6.0.0/Core/group__NVIC__gr.html)
- [Microchip Receive Complete Flag and Interrupt](https://onlinedocs.microchip.com/oxy/GUID-173AD72D-41FE-4760-A93C-7078A02BD908-en-US-7.1.1/GUID-CF2D0C3E-D9F7-476A-A8A7-C926AD8C4596.html)
