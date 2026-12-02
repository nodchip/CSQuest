# 増水の知らせを読み比べて書庫に残そう

CS2023 の GIT-Visualization を扱う。頻度と言葉の関係を区別し、用途ごとにデータの構造を選ぶ。

## 検証の根拠

- 固定の文章長40/120に出現8/12、100語あたり20/10。主要な形式の用途はRFCと配布元仕様から確認。

固定集計と形式の選択。実データの読込、整形、自然言語処理の精度は評価しない。

## 操作型での確認

教材用の語の列で回数と100語あたりの頻度を計算し、出現回数が同じ文の文脈を比較する。架空の資料をJSONで写し直し、最初の項目だけを残した場合のメタデータの損失を確認する。実データのCSV・GeoJSON・GeoTIFF・netCDF・HDF5への変換やファイルの検証は扱わない。[GeoJSON](https://www.rfc-editor.org/rfc/rfc7946.html) [GeoTIFF](https://www.ogc.org/standards/geotiff/) [netCDFデータモデル](https://docs.unidata.ucar.edu/netcdf-c/current/netcdf_data_model.html)

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [CSV の仕様](https://www.rfc-editor.org/rfc/rfc4180)
- [GeoJSON の仕様](https://www.rfc-editor.org/rfc/rfc7946)
- [OGC GeoTIFF](https://www.ogc.org/standard/geotiff/)
- [Unidata netCDF](https://www.unidata.ucar.edu/software/netcdf/)
