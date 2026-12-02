# 工房に届いた荷札をさばく

CS2023 の PDC-Programs を扱う。

## 検証の根拠

朝の手続きで二件の点検を用意し、荷物の到着時にだけ荷札の確認を始める。二つの作業台で先着順の列を処理し、席が空いたら三件目を始める。受付と異なる完了順で、受付順の配達と札の印による配達を比べ、三件の結果と宛先を記録する。実際のイベント処理系やワーカーを構成する実技は扱わない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Node.js Worker](https://nodejs.org/api/worker_threads.html#class-worker)
