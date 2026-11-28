# 仲間と変更を読み、試験で見つけた食い違いを伝えよう

CS2023 の SE-Validation を扱う。工房は検査で見つかったことと、まだ判断できないことをまとめました。

## 検証の根拠

- 新しい表示／満員なら次の便を出す／新規の操作で合格、記録の読み戻し／時刻の欄を常に読む／時刻の無い旧保存でその表示ができない、規約／見出しをそろえた／旧記録の挙動を調べる条件とは別。
- 変更した人／旧保存に欄が無い場合の扱いを直す、確認する人／新規・旧保存・満員の試験と差分を読む、話し合い／合意したことと、別の変更にすることを区別。

固定の変更と仲間の応答です。実際の分担や議論、中規模コードの自由なレビューと全欠陥の検出は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Google Engineering Practices: Reviewer guide](https://google.github.io/eng-practices/review/reviewer/)
