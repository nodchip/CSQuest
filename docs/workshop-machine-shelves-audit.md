# 値を置く棚の幅と目印を調べる

CS2023 の FPL-Run-Time を扱う。C11の構造体、配列、返されたヒープの箱を実際に確認し、値と活性化記録に付く目印の役割を区別する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 位置と幅 | 実際のWindows x86-64のClang C11で、2種類の並び・要素間隔とオブジェクトの大きさを検査 | WG14 N1570 §6.2.8、§6.7.2.1 |
| 三種類の配置 | 静的な変数を2回呼び、ヒープで確保した整数5を呼出し元で読んでからfree | WG14 N1570 §6.2.4、§7.22.3、固定C11を実行 |
| 付帯情報の役割 | 配列の長さ、実物の型と表、戻る位置、フレームポインタを照合 | [メソッド表の検証](workshop-runtime-holders-audit.md)、[枠の検証](workshop-call-frames-audit.md) |

Cの物理配置を一つのターゲットの実測に限る。配列の長さは、実行時に管理する表現の例として扱う。任意のABIや処理系のオブジェクト配置、自由なアロケータの実装は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [WG14 N1570 C11 Committee Draft](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)
