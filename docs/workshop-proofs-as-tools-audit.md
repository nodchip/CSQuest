# 証明と道具を同じ手順で組み立てる

CS2023 の FPL-Types を扱う。五つの命題を、関数を作って適用する、積の値を作って取り出す、和に入れて二つの場合を処理する型と対応させる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 含意 | A→A の組立て、A→BとAの組からBを得る関数 | Wadler Propositions as Types、既存 curryDone |
| 連言 | AとBの組からBとAの積を構成 | Programming Language Foundations in Agda Connectives |
| 選言 | 両方のタグを扱って和の型の順を逆にする。積と和を含む分配の型へ適用 | Wadler、既存 curryVerify |

ここでは関数・積・和の構成的な証明の固定例を評価する。自由な証明や式の記述、プログラムと証明の一般的な同値の証明、一般再帰を含む任意の言語は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Wadler Propositions as Types](https://homepages.inf.ed.ac.uk/wadler/papers/propositions-as-types/stanford.pdf)
- [Programming Language Foundations in Agda Connectives](https://plfa.github.io/19.08/Connectives/)
