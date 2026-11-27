# 旅人の記録から案内を直す

案内所で「旅人と案内板を試す」を達成すると `guide-study-findings` が開く。同じ調査の架空の記録を読み、案内板の札と地図で起きたことを整理する。

| CS2023 原典（印字178頁） | 体験と判定 |
| --- | --- |
| HCI-Evaluation KA Core トピック2.a | 発言そのものと推測を区別する。地図を開けたあと橋で迷った発言に二つの分類を付ける。別の二つの記録から共通する意味を選び、札の位置を覚えた人の例で適用範囲を見直す。地図で橋を特定しにくいという別のテーマも記録を根拠に見つける。 |
| HCI-Evaluation KA Core トピック2.d | 報告に対象、方法、所見と証拠、範囲、次に試す変更を含める。設計担当者が使うペルソナとして、実際に見た初来訪の目的と状況を表す代表像を選び、根拠のない属性や個人を識別できる情報に頼る例と比べる。 |

記録は架空。用意された問いに合う分類と解釈を選ぶ。別の問いに向けた解釈、任意の分類の作成、実際の参加者を対象にした面接や報告、自由な記述は評価外。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[GOV.UK の調査記録の分析](https://www.gov.uk/service-manual/user-research/analyse-a-research-session)、[GOV.UK の結果の共有](https://www.gov.uk/service-manual/user-research/sharing-user-research-findings)、[Local Government Association のペルソナ作成手引き](https://www.local.gov.uk/our-support/transformation/transformation-capability-framework/design-persona)。
- `tests/guide-study-findings.test.js` は分類が一つだけの場合、テーマの範囲を見直す判定、原記録の表示、依頼の開放を確認する。
- `scripts/guide-study-findings.playwright.js` はローカルの Edge で幅213・390・1200pxを使い、記録の表示、誤答と修正、Space と Enter、途中保存と再開、結末と達成状態を確認する。
