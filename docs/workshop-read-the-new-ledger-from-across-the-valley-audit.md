# 谷の向こうの工房から、新しい台帳を読む

CS2023 の OS-Advanced-Files を扱う。通信先の同じファイルを使う場合は、書込みが反映され、別の人が新しい版を読む条件を確認する。どの操作ができるか、通信が途切れた後と同時更新の状況も考える。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二人の読取り順 | 直接 | 書き手の開始・終了と読み手の開き直しを操作し、版を読むたび1、1、1、2になることを確かめる。 |
| 控えと通信の中断 | 代替 | 道が通れるか、控えの利用を取り消す知らせが届くかを切り替える。NFSv4.1 と SMB の具体的な機構は出典の仕様に置く。 |
| 再接続と競合 | 代替 | 古い版を無条件に送る場合、版を照合する場合、書き換え権限がない場合で、書庫に残る数字を比べる。 |

版が1と2の有限模型。NFSやSMBを実機でマウントせず、異なるサーバーの挙動や通信の復旧、実際の一貫性保証とアプリの開発は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IETF NFSv4.1, RFC 8881](https://www.rfc-editor.org/rfc/rfc8881.html)
- [Microsoft SMB2 Leasing](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-smb2/d8df943d-6ad7-4b30-9f58-96ae90fc6204)
