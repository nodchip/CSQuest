# 旅人と案内板を試す

案内所の「旅人と案内を試す」から `guide-sign-study` に入る。案Ａの「進む」などの札と、案Ｂの行き先を示す札は、どちらも実際にボタンで操作できる。別の札を押すと、その札で開く情報が表示される。ゲームでの操作は試作品の体験に使い、試行の時間や参加者の発言には架空の記録を使う。

| CS2023 原典 | 体験と判定 |
| --- | --- |
| HCI-Evaluation CS Core トピック1.b（印字178頁） | 目的の道が載っているか、助けなしで到達したか、所要時間、学んだ操作を別の道でも使えるかを分ける。満足度と迷ったときの不安は本人に尋ねる。 |
| HCI-Evaluation KA Core トピック2.c、2.e（印字178頁） | 「薬草を届ける」という状況と目的地を伝え、札の選び方を教えずに試し、行動と発言を別々に記録する。時間を測る回と、考えを声に出す回を分け、二つの記録を合わせて解釈する。 |
| HCI-Evaluation KA Core トピック2.g（印字178頁） | 参加者の案内への慣れを揃える。４人ずつの結果をすべての旅人に広げる結論を退け、次の確認で案内や操作方法が異なる人を含める。 |
| HCI-Evaluation KA Core トピック3.a、3.b、3.e（印字178頁） | 初めての利用で２分以内に助けなしで到着できるかを目的と指標にする。行き先を書くと達成割合が上がるという仮説を置く。一人一案をくじで割り当てる方法を、全員が同じ順で両方使う方法や異なる経験の組で比べる方法と比較する。同じ人が両方を試す場合の順番の影響にも触れる。 |
| HCI-Evaluation KA Core 学習成果3（印字179頁） | 代替評価。案Ｂで助けなしの到着が１人多いという数と、札の解釈についての発言を合わせて、改善と次の調査の判断に使う。 |
| HCI-Evaluation KA Core 学習成果5（印字179頁） | 代替評価。案内を評価する目的、操作を誘導しない課題、達成条件と仮説、二組への割当を組み合わせ、代替案に生じる学習効果と経験差を比較する。 |
| HCI-Evaluation KA Core 学習成果6（印字179頁） | 代替評価。案内を実際に操作し、架空の試行の観察と集計、結論の報告を追う。開始者４人ずつを分母にして２対３と判定し、助けありと時間切れを分ける。到着者だけの秒数や事例だけで全員に当てはまるとは言わない。 |

自由な調査計画・報告書の作成、実際の調査、統計的な有意性の判定、倫理審査は評価の範囲外。時間を測る回と発話する回を分けるのは、この依頼で比較する目的に合わせた例。

- 出典は [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)、[GOV.UK の司会付きユーザビリティテスト手引き](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing)、[Digital.gov の実施手引き](https://digital.gov/resources/how-conduct-usability-test)、[GOV.UK の発話法の解説](https://www.gov.uk/guidance/think-aloud-study-qualitative-studies)、[NIST のユーザビリティ評価手引き](https://www.nist.gov/system/files/documents/2017/04/28/Guide_Final_Publication_Version.pdf)。
- `tests/guide-sign-study.test.js` は120秒の境界、助けを受けた結果、対象と順序の偏り、各選択肢の判定と依頼の分類を確認する。
- `scripts/guide-sign-study.playwright.js` はローカルの Edge で幅213・390・1200pxを使い、二つの試作品、Space と Enter、誤答、途中保存と再開、結末と達成状態を確認する。
