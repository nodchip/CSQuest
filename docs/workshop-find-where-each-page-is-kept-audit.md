# 台帳の番号で、記憶のどこに届くか調べる

CS2023 の OS-Memory を扱う。仮想アドレスはアプリから見える番号で、OSと記憶管理用のハードウェアが物理枠への変換と操作の許可を扱う。変換はTLBに保つ場合があり、データそのものを保つ仕組みとは役割が異なる。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| Windowsの二ページ | 直接 | VirtualAllocで4096バイトの二ページを確保。VirtualProtectで二枚目だけ読取り専用にし、VirtualQueryで一枚目が読書き可、二枚目が読取り専用と照合。 |
| ページと物理枠 | 直接 | 既存のページ対応模型で別々の枠ならB0・A7、共有枠ならB7・A3と比較。 |
| 番地の変換とキャッシュ | 代替 | ページ表の数を追い、変換の再利用、データ、ページの許可を区別。 |

数値の番地とページ表は有限模型。Windowsの実験で確認したのは自分のプロセスの仮想ページの保護。物理枠の番号、カーネルのページ表、キャッシュの中身、一般の設計や記述は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Windows Virtual Address Space](https://learn.microsoft.com/en-us/windows/win32/memory/virtual-address-space)
- [Windows VirtualProtect](https://learn.microsoft.com/en-us/windows/win32/api/memoryapi/nf-memoryapi-virtualprotect)
- [Linux Page Tables](https://docs.kernel.org/mm/page_tables.html)
