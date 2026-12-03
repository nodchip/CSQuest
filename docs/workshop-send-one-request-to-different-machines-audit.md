# 二つの水晶に灯りを頼もう

CS2023 の OS-Devices を扱う。

## 検証の根拠

| 場面 | 操作と判定 |
| --- | --- |
| 同じ頼み | 共通の点灯を頼み、東と西で届く印が変わることを既存の模型で確認。 |
| 届かない理由 | 西の係を外した場合、窓口の許しがない場合、両方がそろった場合の違いを記す。 |
| 途中で外す | 水晶を外して新しい受付を止め、中止を頼んでから、知らせが来る前に札を返そうとする。処理が止まった後にだけ札を返せる。 |
| 順の違い | 点灯が先に済む場合と取り外しが先の場合を、同じ模型に異なる順を与えて試す。完了を二重に数えず、使い終わった札を返す。 |

模型で層の違いと寿命を確かめる。実機の電源、タイミングやドライバーの実装・設定は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft What is a Driver?](https://learn.microsoft.com/en-us/windows-hardware/drivers/gettingstarted/what-is-a-driver-)
- [Linux driver model overview](https://docs.kernel.org/driver-api/driver-model/overview.html)
- [Linux USB URB](https://docs.kernel.org/driver-api/usb/URB.html)
