# CS2023 の対象総数の照合

2026-11-26に全17分野の対象を照合し、2026-11-28に FPL-Types の再掲1件を統合した。対象は **トピック2,227件・例示学習成果1,305件**。[対象目録と台帳の対応](curriculum-scope.csv)

| 分野 | トピック | 例示学習成果 |
| --- | ---: | ---: |
| AI | 328 | 99 |
| AL | 113 | 73 |
| AR | 118 | 61 |
| DM | 134 | 60 |
| FPL | 294 | 124 |
| GIT | 208 | 93 |
| HCI | 134 | 54 |
| MSF | 37 | 147 |
| NC | 40 | 31 |
| OS | 116 | 74 |
| PDC | 100 | 48 |
| SDF | 27 | 31 |
| SE | 184 | 97 |
| SEC | 80 | 67 |
| SEP | 100 | 107 |
| SF | 54 | 50 |
| SPD | 160 | 89 |
| **合計** | **2,227** | **1,305** |

原典の表示区分別では、トピック・成果の順に CS Core が672件・430件、KA Core が944件・619件、Non-core が602件・155件、区分の明記がないものが9件・101件。原典が上位区分で範囲を深めるよう求めている場合は、同じ原典項目に検証条件を付ける。たとえば MSF-Probability の六つのトピックでは、両区分の範囲を一件ずつで追跡する。[確率の照合記録](curriculum-audit-msf-probability.md)

## 集計基準

- 番号付きリストの末端項目を各1件とする。親行の範囲・条件は子の教材に引き継ぎ、親の本文と子の範囲の両方について根拠を確認する。例示や選択肢も扱える教材を用意し、原典で選択式のものはその条件を記録する。
- 親自体に子から独立した学習内容があり、台帳が別に追跡するトピックは15件を数える。たとえば開発プラットフォームの概要は、個々の入力・計算資源の学習とは別に比較する。親自体が統合的な行動を求める例示学習成果は3件を数える。量子系の公準を例と結び付ける課題、CAD で形状を作る課題、反復設計を一巡させる課題が該当する。親と子をそれぞれ評価する際は、評価対象となる行動を記録する。[プラットフォーム](curriculum-audit-spd-common.md)・[計算モデル](curriculum-audit-al-models.md)・[CAD](curriculum-audit-git-physical.md)・[反復設計](curriculum-audit-hci-design.md)
- 同じ要求を再掲した原典番号は両方残し、1件と数える。該当するのは FPL-Types の6c・6f、FPL-Pragmatics の3b・6、GIT-Animation の2b・2d、PDC-Evaluation の成果10・11。文言が同じでも、範囲や要求する深さが異なる場合は区別する。たとえば FPL-Parallel のスレッドは、実行を制御する範囲と、通信・協調に使う範囲を追跡する。[言語設計](curriculum-audit-fpl-pragmatics.md)・[アニメーション](curriculum-audit-git-animation.md)・[並列処理の評価](curriculum-audit-pdc-evaluation.md)・[並行プログラミング](curriculum-audit-fpl-parallel.md)
- 原典で一つの番号に含まれる内容を台帳で分けた場合は、全体を同じ対象に対応づける。番号のない説明例も目録に関連づける。別の知識単位への参照は、参照先の項目を増やさない。

対象目録には、原典の3,965行と OS-SEP の番号のない例1行を載せた。内訳は集計対象3,532行、子と合わせて検証する親429行、同じ要求を参照する重複4行、例1行。親子の関係、原典ページ、番号・区分、対応する台帳 ID を保持する。教材と検証の進み具合は、対象総数と別に判定する。

FPL-Types の印字137頁では、CS Core 6c と 6f は同じ比較を求め、英語の ad hoc のハイフン表記だけが異なる。両方の番号と個別の原文ハッシュを保持し、6f は 6c の根拠を参照する。別区分や子の内容で求める範囲が変わる同名項目は従来通り区別する。[FPL-Types の台帳](coverage-fpl-types.md)

## 原典と台帳の照合

CS2023 の全17分野・166知識単位を、[IEEE Computer Society の PDF](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)と [ACM の HTML](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm)で確認した。166単位すべての見出しが HTML にあり、PDF でも[知識単位の目録](knowledge-units.md)の各ページで一致した。

| 対象 | トピックの行数 | 例示学習成果の行数 |
| --- | ---: | ---: |
| 現在の候補台帳 | 2,506 | 1,312 |
| 公式 PDF・HTML のリスト抽出 | 2,620 | 1,345 |

PDF と HTML の抽出結果は166単位すべてで行数・順番・種別・区分・本文冒頭が一致した。HTML の一覧属性から取れない番号は PDF から補った。原典と候補台帳の行数が異なる46単位は、目録の親子関係と対応先で追跡できる。

候補台帳で区分が空欄だった6単位・89行に、原典の区分を反映した。内訳は KA Core が DM-Processing・DM-Analytics・OS-Process、Non-core が DM-Distributed・DM-Unstructured、CS Core が SPD-Common。原典が区分を示していない項目はそのまま記録する。

行の番号・階層・区分を使った照合では、トピック2,479行と例示学習成果1,312行に対応候補が一意に見つかった。残りの候補は、子の台帳行で範囲を追跡する親（トピック130行、成果33行）、既存の親に含まれる子（トピック8行）、同じ原典番号を台帳内で補足したもの（トピック3行）。台帳から原典への逆向きの照合で対応候補が見つからなかったのは OS-SEP の番号なしプライバシー例の1行で、番号付きトピックとは別に説明部分の例として記録されている。[OS-SEP の照合記録](curriculum-audit-os-sep.md)

学習成果の行数が異なるのは MSF の5単位。33行の差は見出しによる。MSF の成果欄の180行のうち、親見出し33行を除いた147行が個別の成果で、既存の台帳にも147行ある。たとえば MSF-Linear の印字191〜192頁では、同名のトピックを例示学習成果の親見出しにも使っている。[離散数学](curriculum-audit-msf-discrete.md)・[確率](curriculum-audit-msf-probability.md)・[統計](curriculum-audit-msf-statistics.md)・[線形代数](curriculum-audit-msf-linear.md)・[微積分](curriculum-audit-msf-calculus.md)

SE-Design は API の一貫性、契約、エラー報告の3行に、それぞれ該当する原典の小項目を明記した。詳細を追跡できるようにし、対応済みの教材や検証の判定は変えていない。[SE-Design の台帳](coverage-se-design.md)

トピックは、親にまとめた説明や選択肢、台帳で細分化した原典の列挙を照合する。たとえば SE-Design では親や下位の説明を子の台帳行に含め、SEC-Crypto では一つの原典番号の内容を台帳で細分化している。元の内容がすべて追跡されるよう対応関係を確認し、見出しや同じ要求の言い換えを二重計上しない。[SE-Design の照合記録](curriculum-audit-se-design.md)・[SEC-Crypto の照合記録](curriculum-audit-sec-crypto.md)

最上位番号の照合で差が出た6箇所は、PDF の番号と台帳の記録を確認した。

| 単位・種別 | PDF で確認したこと |
| --- | --- |
| HCI-Accessibility のトピック | 印字177頁に7〜13がある。HTML は通常の段落に番号を記載している。 |
| HCI-SEP のトピック | 印字181頁に Non-core の8がある。HTML は通常の段落に番号を記載している。 |
| HCI-SEP の例示学習成果 | 印字181〜182頁に CS Core と KA Core の2があり、内容は異なる。 |
| OS-Advanced-Files のトピック | 印字212〜213頁で KA Core の1〜6に続き、Non-core の番号が1から始まる。 |
| PDC-Coordination の例示学習成果 | 印字223頁に1〜9がある。HTML では番号がリストの属性から取得できない。 |
| SF-Evaluation のトピック | 印字295頁に CS Core と KA Core の7があり、内容は異なる。 |

## 再現手順

公式 PDF と HTML を取得し、PyMuPDF を利用できる Python で次のコマンドを実行する。出力する JSON と照合用 CSV は原典の文面を含むため、一時ファイルとして扱う。

```text
python scripts/coverage_source.py CS2023-Report.htm source-lists.json --cross-check CS2023.pdf --inventory docs/curriculum-inventory-draft.csv
python scripts/coverage_scope.py source-lists.json docs/curriculum-inventory-draft.csv --check-manifest docs/curriculum-scope.csv --review scope-review.csv
python scripts/coverage_inventory.py --check docs/curriculum-inventory-draft.csv --audit docs/curriculum-audits.json --assessments docs/curriculum-assessments.json
```

照合に用いた原典の SHA-256 は以下のとおり。

- HTML `8fc7212255af71eb4458122ccb8a93052601e6a2fff59d7c2f4e2db18081b72e`
- PDF `c7cc63986e866b7cdda60c3f02dea83099a1d975c628a02b3f8bf50c07f524dd`


## 本編の入口を一本化した後の再照合

2026-11-29 に ACM の公式 HTML と IEEE Computer Society の公式 PDF を再取得し、両版から全166知識単位の番号付き項目を抽出し直した。抽出結果を現行の台帳と照合し、[対象目録](curriculum-scope.csv)が再生成した範囲と一致することを確認した。対象は全17分野、トピック2,227件、例示学習成果1,305件で、分野別の内訳と集計基準は上記の表のとおり。

| 原典 | 取得ファイルの SHA-256 |
| --- | --- |
| [ACM の HTML](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm) | `8fc7212255af71eb4458122ccb8a93052601e6a2fff59d7c2f4e2db18081b72e` |
| [IEEE Computer Society の PDF](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) | `c7cc63986e866b7cdda60c3f02dea83099a1d975c628a02b3f8bf50c07f524dd` |

抽出には `scripts/coverage_source.py` の `--cross-check` を使い、照合には `scripts/coverage_scope.py` の `--check-manifest` を使った。台帳側だけにある1行は OS-SEP の番号のない説明例として引き続き関連づける。原典の親・子の違いや補足を含む対応は目録に記録している。教材を増やす前に現在の対応を再集計し、すべての対象から依頼と内容、テスト、ブラウザー確認の根拠を参照できることも確かめた。[項目別の検証記録](curriculum-verification.csv)
