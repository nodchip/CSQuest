# 調べる前に並べ替えて、必要な札を見つけられました

CS2023 の AL-Strategies を扱う。よい並びや内部の形を作ってから、目的の操作にかかる仕事を比較した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 固定例の比較 | 直接 | 5札は全対10、隣接4回で重複確認できる（整列費用は別）。最小ヒープは既存の構築・挿入・取り出し記録と照合する。 |

固定の5札と最小ヒープの観察。変換の一般的な有利さ、実際の速度や実装、他の表現は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Open Data Structures Heaps](https://opendatastructures.org/ods-java/10_Heaps.html)
- [ヒープ整列の検証](archive-heap-work-audit.md)
