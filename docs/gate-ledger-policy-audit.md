# 関所の「帳面を使える条件を決める」の検証

[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) の SDF-Fundamentals トピック12（印字231頁）、SEC-Foundations トピック2・学習成果2（印字257〜258頁）、SE-Design トピック12a・12b（印字244頁）に対応する。最小権限と安全な既定値は [情報保護の設計原則](https://web.mit.edu/Saltzer/www/publications/protection/Basic.html) と [NIST の最小権限の定義](https://csrc.nist.gov/glossary/term/least_privilege) を参照した。

| 対象 | 対応する操作 |
| --- | --- |
| SDF-Fundamentals トピック12 | 守る情報と、漏えいや変更で起こる影響を先に判断する。役割の変更、本人確認ができない場合、画面で許可される操作と帳面を扱う側の判定を考える。 |
| SEC-Foundations トピック2 | 本人かどうかと、本人にその操作が許されているかを分ける。確認済みでも割り当てられた役割から外れる操作は拒否する。 |
| SEC-Foundations 学習成果2 | 固定の脅威に対し、役割の範囲、規則にない場合、確認不能時、拒否の記録を選ぶ。正常な利用と拒否すべき利用を含む６例で判定を確かめて修正する。 |
| SE-Design トピック12a・12b | 伝令は読むだけ、記録係は読む・書く権限に絞る。役割・操作・本人確認に許可の根拠がないときは拒否し、確認できてから再開する。 |

本人確認の結果と役割は、模型に用意された値を使う。実際の身元確認、実システムでの権限の実装や安全性の保証、コードや設計書の自由記述は直接評価しない。SEC-Foundations トピック5は設計原則の一部を扱う段階にある。

`tests/gate-ledger-policy.test.js` は全256通りと６つの判定、拒否の記録、途中記録を検証する。`scripts/gate-ledger-policy.playwright.js` は現行の関所の依頼一覧から、過剰な権限の結果、キーボード操作、フォーカス、試行が必須であること、保存と再開、結末と達成を確認する。通常の新規開始からの通し確認には `scripts/story-climax-journey.playwright.js` を使う。
