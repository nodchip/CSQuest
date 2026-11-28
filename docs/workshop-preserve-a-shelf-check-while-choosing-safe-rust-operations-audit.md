# 同じ棚を調べる道具を、安全な Rust の部品に組み直そう

CS2023 の SEC-Coding を扱う。工房は棚から値を取る場所と、失敗を返す条件を揃えました。

## 検証の根拠

- 棚は３つ、棚番号は０から始まる。棚番号は負の場合もある／符号付きから位置の型へ、変換が成功した場合だけ進む、範囲の外もあり得る／スライスの get で、位置に値がなければ None を返す、在庫と量／０や在庫より多い量は断り、残りは checked_sub で計算。
- 両実装で照合する結果。１番から５個／９→４で成功、２番から２個／２→０で成功、－１番、３番、０番から０個、０番から５個／拒否。
- 実行したツールは Clang 23.1.5（C17）と rustc 1.100.0（Edition 2024）。２件成功は 1,5: accepted 9->4 と 2,2: accepted 2->0、４件拒否は -1,1・3,1・0,0・0,5。結果は両方で一致。

安全な２実装と固定６件の代替体験です。自由なコードの書換え、型をすり抜けるコード、実サービスの安全性は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [The Rust Standard Library: slice get](https://doc.rust-lang.org/std/primitive.slice.html#method.get)
- [The Rust Standard Library: u16 checked_sub](https://doc.rust-lang.org/std/primitive.u16.html#method.checked_sub)
