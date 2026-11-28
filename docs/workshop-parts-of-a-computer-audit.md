# 計算機の中で、数と命令がどこを通るか調べる

CS2023 の SF-Overview を扱う。ゲート、フリップフロップ、レジスター、記憶、データ経路、制御を、命令の実行と歴史の例に結び付ける。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 部品 | 値を求めるゲートと保持する回路、接続、制御 | 合図と許可を変えた固定例 |
| 命令 | 番地12を読み、途中の値は5、書込み後に箱も5 | 既存の命令の実行器で各命令後の状態を実際に取得 |
| 歴史 | Z3、ENIAC、Manchester Baby、4004で部品と構成を比べる | Computer History Museumの年表と機種例 |

固定の機関と代表的な歴史の例を扱う。全機種の実装、実際の回路遅延、歴史の自由な説明や任意の計算機設計は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Nand to Tetris Computer Architecture](https://www.nand2tetris.org/project05)
- [Computer History Museum, Computers Timeline](https://www.computerhistory.org/timeline/computers/)
