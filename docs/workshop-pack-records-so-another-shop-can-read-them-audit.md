# 伝票を別の工房でも読めるようにしよう

CS2023 の AR-Representation を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 欄の位置 | 既存の recordLayout で、印・数・旗を二通りに並べて余白と全体のサイズを比べる。 |
| 配列の番地 | 基点100から二件目、さらに欄まで進む位置を求め、既存モデルの値116、108などを照合する。 |
| 名前の符号化 | TextEncoder とUTF-16コード単位への変換で、灯、🌱、A灯を異なる幅の印に変える。 |
| 交換形式 | 固定の欄とUTF-8の名前を実際に11バイトの伝票に書く。名前の長さに記号数を入れた場合を拒否し、バイト数なら読み戻す。 |

Clang の C11 静的アサートで sizeof、offsetof、_Alignof を再検査し、Python でも伝票の11バイトと復元結果を照合した。すべてのABI、文字境界・正規化、実プロトコルの自由な設計は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft x64 ABI Conventions](https://learn.microsoft.com/en-us/cpp/build/x64-software-conventions)
- [Unicode UTF FAQ](https://www.unicode.org/faq/utf_bom.html)
