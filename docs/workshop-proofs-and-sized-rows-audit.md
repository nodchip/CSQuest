# 証拠の形と、長さを添えた箱を組み立てる

CS2023 の FPL-Formalism を扱う。含意・連言・選言を型の値の構成と対応づけ、長さに依存する列の型と、長さの値を添えた依存対を扱う。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 命題と型 | 含意は関数、連言は組、選言は印の付いた値 | 固定のCoqの命題と証拠を照合 |
| 長さ付きの列 | 2では長さ2、3では長さ3。長さが異なる試みを拒否 | Coqで添字付きの型を定義し、実際に型を検査 |
| 依存対 | 数2と長さ2の列を一緒に受け取り、数を取り出す | CoqのexistTとprojT1を実行 |

有限の固定例。任意の論理体系、依存型の実装、新しい型や自由な証明の作成は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Software Foundations, Proof Objects](https://softwarefoundations.cis.upenn.edu/lf-current/ProofObjects.html)
- [jsCoq](https://github.com/jscoq/jscoq)
