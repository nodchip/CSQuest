# 文庫の案内帳と版管理

## CS2023 の学習成果 SE-Tools 2

2026-11-26 に原典の印字241頁と現行教材を照合した。記録した版と書きかけを区別し、変更を統合し、公開対象になった版自身を試す。応用では検証した版Ｂに公開タグを付け、開発ブランチが進んだ後にタグから版Ｂを選び直す。ソースの版に加えて、利用者に渡した成果物と作成時の道具・設定の記録を残す理由も確かめる。[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf) [Git のタグの説明](https://git-scm.com/book/en/v2/Appendix-C%3A-Git-Commands-Branching-and-Merging)

自由な説明の代わりに、検証対象、タグの付け先、調査時に参照する版、保存する成果物を選ぶ。公開の操作は案内帳の模型内で行う。実際のデプロイ、ビルドの再現性の証明、複数人でのリリース運用は評価しない。

結末後の準備済みセーブから、ローカルの Edge の幅213・390・1200pxで文庫の分類を開いた。解放、誤答、キーボード、途中再開、達成、再挑戦を確認した。以前のセーブの達成記録を保持し、追加問題から再開できる。操作は `scripts/endgame-versioning.playwright.js`、判定は `tests/endgame-versioning.test.js` を参照。

## 当初の監査

[CS2023 SE-Tools、印字241〜242ページ](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=241) の構成管理、変更の統合、リリース管理に関連する固定模型。保存された２つの版と書きかけを区別し、共通の元からの別欄の変更と、同じ欄の異なる変更を統合する。さらに公開する版自身について、道名が空でないという一つの試験を行う。

版を見る操作は書きかけの復元や上書きではない。別欄を合わせられても内容の正しさは保証されず、同一欄でも同じ内容への変更が必ず競合するとは限らない。一つの試験の合格は他の誤りがない保証ではない。[Git の status](https://git-scm.com/docs/git-status) と [merge](https://git-scm.com/docs/git-merge) も参照したが、この模型は実 Git の index・merge・rebase や分散同期を再現していない。実際のチーム作業、自由な説明、再現可能なビルドや一般のテストは未評価であり、関連項目は部分対応である。

実装担当と別の coverage_next が原典、版と書きかけ、統合と競合、公開版ごとの試験、誤答と保存・開放をコード上で確認した。独立担当自身のブラウザー操作は行っていない。`tests/endgame-versioning.test.js` は両方の取込順、競合の再選択、版ごとの試験を検証し、`scripts/endgame-versioning.playwright.js` は集いと４地域の達成状態を用意した記録から誤答、途中保存、再挑戦、開放と達成を確認する。実スクリーンリーダー音声は未検証。
