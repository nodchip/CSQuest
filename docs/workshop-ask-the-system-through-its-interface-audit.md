# 違う窓口へ、工房の台帳を読むよう頼む

CS2023 の OS-Principles を扱う。APIの名前、引数、正常結果、失敗の伝え方は仕様ごとに異なる。ファイルのようなOS管理の資源を使うときは、実行環境からカーネルに依頼する。目的の分類では、同じような呼び方でも何の資源や状態を操作するかを考える。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 窓口の契約 | 直接 | WindowsでWin32 CreateFileW、ReadFile、CloseHandleを使い、2バイトのABと存在しないファイルのエラー2を確認。Temurin Java 21でFiles.readAllBytesを呼び、ABCDとNoSuchFileExceptionを確認。 |
| OSへの依頼の分類 | 代替 | 四つの操作の目的を分類し、APIからライブラリ・OSへ至る境界を読み取る。 |

実機で比較したのはWindows上のWin32とJavaの代表例。POSIXは仕様の比較。カーネルトレースやシステムコールごとの回数を実測する課題、任意のAPIを調べてプログラムを書く課題は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Win32 ReadFile](https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-readfile)
- [Java SE 21 Files](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/nio/file/Files.html#readAllBytes(java.nio.file.Path))
- [The Open Group POSIX read](https://pubs.opengroup.org/onlinepubs/9799919799/functions/read.html)
