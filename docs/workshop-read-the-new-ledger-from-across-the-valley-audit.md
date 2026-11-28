# 谷の向こうの工房から、新しい台帳を読む

CS2023 の OS-Advanced-Files を扱う。通信先の同じファイルを使う場合は、書込みが反映され、別の人が新しい版を読む条件を確認する。どの操作ができるか、通信が途切れた後と同時更新の状況も考える。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 二人の読取り順 | 直接 | 既存の共有模型で、閉じる前後と開き直しの1、1、1、2を照合する。 |
| 二つのプロトコルと通信の中断 | 代替 | 一次資料からNFSv4.1とSMBのキャッシュ制御の例を比べ、通信が途切れた際に確認する事柄を選ぶ。 |

版が1と2の有限模型。NFSやSMBを実機でマウントせず、異なるサーバーの挙動や通信の復旧、実際の一貫性保証とアプリの開発は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [IETF NFSv4.1, RFC 8881](https://www.rfc-editor.org/rfc/rfc8881.html)
- [Microsoft SMB2 Leasing](https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-smb2/d8df943d-6ad7-4b30-9f58-96ae90fc6204)
