# 帳面を借りる頼み方を比べよう

CS2023 の OS-Principles を扱う。

## 検証の根拠

書庫の模型で窓口を替え、違う成功値と見つからない通知を比較する。何を頼むかで応答する担当を変え、手元の計算だけの場合と、帳面を開く・読む・返す場合の依頼数を一手ずつ記す。Win32とJavaの開発時の実行例とPOSIXの仕様比較は解説に残す。実際のシステムコール回数や任意のAPIの実装は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Win32 ReadFile](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-readfile)
- [Java SE 21 Files](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html#readAllBytes(java.nio.file.Path))
- [The Open Group POSIX read](https://pubs.opengroup.org/onlinepubs/9799919799/functions/read.html)
