# 繰り返す色をまとめ、絵の記録を何ビット減らせるか調べよう

CS2023 の GIT-Image を扱う。工房は同じ色が続く模様と、よく出る色がある模様で、それぞれ短い記録を使えました。

## 検証の根拠

- ８個４種類。固定長16ビット、Huffman本体14ビット、対応表などを除く。連長は1組と4組の例。

短い色の列と与えた符号表です。最適な一般の符号器、ファイル形式、実画像での圧縮率を評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [D. A. Huffman: A Method for the Construction of Minimum-Redundancy Codes](https://doi.org/10.1109/JRPROC.1952.273898)
