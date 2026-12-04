# ネットワーク教材の検証記録の更新

以前は部分対応だった13項目について、後続の教材と検証記録を現在の台帳に反映した。各記録に、依頼、原典との対応、テスト、ブラウザー確認、ゲーム内の代替評価の範囲がある。

| 項目 | 当初の評価 | 更新した検証根拠 |
| --- | --- | --- |
| NC-Applications:トピック:CS Core:3 | [評価記録](curriculum-assessment-nc-applications-needs.md) | [教材と検証](endgame-network-needs-audit.md) |
| NC-Applications:学習成果:CS Core:2 | [評価記録](curriculum-assessment-nc-applications-needs.md) | [教材と検証](endgame-network-needs-audit.md) |
| NC-Mobility:トピック:KA Core:1 | [評価記録](curriculum-assessment-nc-mobility-cellular.md) | [教材と検証](endgame-mobile-handoff-audit.md) |
| NC-Mobility:トピック:KA Core:2 | [評価記録](curriculum-assessment-nc-mobility-roaming.md) | [教材と検証](endgame-mobile-handoff-audit.md) |
| NC-Mobility:トピック:KA Core:3 | [評価記録](curriculum-assessment-nc-mobility-dtn.md) | [教材と検証](endgame-intermittent-delivery-audit.md) |
| NC-Mobility:トピック:KA Core:4 | [評価記録](curriculum-assessment-nc-mobility-dtn.md) | [教材と検証](endgame-intermittent-delivery-audit.md) |
| NC-Mobility:学習成果:KA Core:1 | [評価記録](curriculum-assessment-nc-mobility-cellular.md) | [教材と検証](endgame-mobile-handoff-audit.md) |
| NC-Mobility:学習成果:KA Core:2 | [評価記録](curriculum-assessment-nc-mobility-roaming.md) | [教材と検証](endgame-mobile-handoff-audit.md) |
| NC-Mobility:学習成果:KA Core:3 | [評価記録](curriculum-assessment-nc-mobility-dtn.md) | [教材と検証](endgame-intermittent-delivery-audit.md) |
| NC-Mobility:学習成果:KA Core:4 | [評価記録](curriculum-assessment-nc-mobility-dtn.md) | [教材と検証](endgame-intermittent-delivery-audit.md) |
| NC-Routing:トピック:KA Core:2 | [評価記録](curriculum-assessment-nc-routing-forwarding.md) | [教材と検証](endgame-route-prefix-audit.md) |
| NC-Routing:学習成果:KA Core:2 | [評価記録](curriculum-assessment-nc-routing-forwarding.md) | [教材と検証](endgame-route-prefix-audit.md) |
| NC-Security:トピック:KA Core:3c | [評価記録](curriculum-assessment-nc-security-monitoring.md) | [教材と検証](endgame-network-watch-audit.md) |

NC-Applications のトピック2の要約は、[CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf#page=199)に例示されたフォグを明記している。原典の照合と目録の再生成後も、対象総数はトピック2,228件、学習成果1,305件で一致した。

画面の確認に用いたコードは[評価時点の画面実装](https://github.com/nodchip/CSQuest/blob/4970cfa94641dcb4d311a3c2b54a21c7477e7763/src/app.js)に記録している。

2026-12-04 に共通テストを再実行した。中継塔の TCP 教材では画面とテストの数字を半角にそろえた。通信条件、回復時の値、正答判定が従来と一致することを確認し、この共通テストを参照する11項目のファイル照合値を更新した。
