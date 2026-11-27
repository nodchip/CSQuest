# 荷札の書き方をそろえ、色ごとに数える

CS2023 の FPL-Scripting を扱う。Bash の正規表現と配列に対応する固定入力で、書式検査、部分の取得、順序の変更、色の集計を組み立てる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 書式検査 | 正しい4行を残し、接頭辞、桁、色の違う3行を除く | GNU Bash 5.3.20 の =~ と BASH_REMATCH を照合 |
| 順番と重複 | 番号順は A02、A02、A12、B05。重複を保つ | Bash の添字付き配列、LC_ALL=C の GNU sort を実行 |
| キーで数える | 連想配列で blue 3、amber 1 | Bash の連想配列と固定の抽出結果を照合 |

ASCII の固定書式で確認した例。任意の正規表現や Bash の自由記述、異なるロケール、引用を含む複雑な文書の構文を直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [GNU Bash Arrays](https://www.gnu.org/software/bash/manual/html_node/Arrays.html)
- [GNU Bash Conditional Constructs](https://www.gnu.org/software/bash/manual/html_node/Conditional-Constructs.html)
