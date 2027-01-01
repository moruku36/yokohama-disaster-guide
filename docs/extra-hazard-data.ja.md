# 追加の災害地図データ（高潮・津波・土砂災害）

- 作成日: 2027-01-01 JST / ブランチ: `feat/hazard-data-prep`
- 範囲: 表示用データの作成だけ。画面、API、既存データ、依存パッケージは変更しない
- **実装者はコードを一度も実行していない。** 出力ファイルもまだない。実行と独立した確認は親セッションが行う

> **更新（2027-01-01）**: 出力ファイル（リリース `extra-42a1a8149bde`）はリポジトリに入った。親セッションの報告では、元データとの独立した照合で、高潮の571,484格子の面積が区分ごとに一致し、津波6,340件（ほかに不正170件）と土砂災害1,573件（877／696）も一致した。以下は生成前の記録で、「未実行」「まだ」の記載も当時のもの。画面への組込みは[GISの実装記録の11章](gis-mvp.ja.md#extra-hazards)にある。

## goal と boundary

**goal**: 3つの災害の公式データを、災害ごとに分けて、出典・凡例・注意と一緒に地図へ描けるようにする。

| 含む | 含まない |
|---|---|
| 作業範囲 `[139.6, 35.425, 139.675, 35.485]`（既存の洪水と同じ） | 横浜市全域 |
| 地図に描くための形と凡例 | 地点ごとの判定、警報、避難の指示 |
| 不正な形の範囲を枠で残すこと | 形の修復、簡略化、隙間の補完、座標変換 |

## trace

```text
../gis-extra/*.zip（リポジトリ外、SHA-256固定）
  → pipeline/build_extra_hazards.py
      → public/data/extra-hazards/storm-surge.geojson  高潮。区分ごとに1地物
      → public/data/extra-hazards/tsunami.geojson      津波。元データの1地物ごと
      → public/data/extra-hazards/landslide.geojson    土砂災害。元データの1地物ごと
      → public/data/extra-hazards/manifest.json        出典、凡例、件数、注意、ハッシュ
```

| | 高潮 | 津波 | 土砂災害 |
|---|---|---|---|
| 出典 | [神奈川県オープンデータ](https://catalog.opendata.pref.kanagawa.jp/dataset/36a1b06b87a386958396c4e6b0083528/resource/232d6c25-60c9-4343-ba0b-d024b53a595f) / [公式PDF](https://www.pref.kanagawa.jp/documents/48289/shinsuishin2024_8.pdf) | [国土数値情報 A40](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A40-2024.html) | [国土数値情報 A33](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A33-2025.html) |
| 版 | 2024年2月、最大浸水深の包絡 | 2020年度（神奈川県の最新） | 2025年度（2025年6月） |
| ZIPのSHA-256（先頭） | `803352557da9` | `6b3192e4ed4f` | `654e7f967c43` |
| 測地系 | JGD2000。**概略の重ね合わせ** | JGD2011 | JGD2011 |
| 利用条件 | CC BY | CC BY 4.0 | CC BY 4.0（一部制限。[公開条件](https://nlftp.mlit.go.jp/ksj/gml/codelist/A33_permision_R7.xlsx)） |
| 固定した件数 | 全4,133,894、範囲の正の格子572,565（区分1〜6別） | 全66,965、範囲6,510、うち不正170 | 全71,108、範囲1,573（警戒877、特別警戒696） |

## shape（出力の仕様）

各GeoJSONは `FeatureCollection` で、`dataRelease`、`datasetId`、`hazard`、`displayOnly: true`、`quarantine` を持つ。

| ファイル | `properties` | 凡例のキー |
|---|---|---|
| storm-surge | `rank` 1〜7、`sourceRecordCount`、`sourceRecordsSha256` | `rank` |
| tsunami | `rank` 1〜9、`clipped` | `rank` |
| landslide | `category` 1=警戒 / 2=特別警戒、`phenomenon` 1〜3、`clipped` | `category` |

- **凡例は共有しない。** 高潮と津波の `rank` は、同じ番号でも深さが違う。既存の洪水とも違う。manifestの `legend` を災害ごとに使う。
- **`quarantine`**: 形が不正な津波の地物の外接矩形。地物とは別の `FeatureCollection` で、作業範囲の外へ出ることもある。`features` だけを読むと見落とすため、**画面では必ず別のレイヤーとして描く。** 深さの色は付けない（`sourceRank` は参考値）。
- **描く順**: 津波は深い区分、土砂災害は特別警戒区域が後に来る。
- **ID**: `A40-20_14:00012` の数字は、元ファイルでの0始まりの順番。高潮の `sourceRecordsSha256` は、使ったレコード番号（0始まり、昇順、改行区切り）のハッシュ。

### 加工

- **高潮**: 座標を1e-8度（約1mm）の整数にして、範囲で切り取り、同じ区分で隣り合う格子を結合する。直線の途中にある点だけを除く。区分は `Decimal` で `[下限, 上限)` と判定する。データなし（-9999）と0.01m未満は描かず、件数だけを残す。
- **津波・土砂災害**: 有効な形だけを範囲で切り取る。範囲に収まる形は元の座標のまま。線や点で接するだけの地物は除き、件数を `withoutAreaInBounds` に残す。

### 停止する条件

次のどれかで、何も書かずに停止する。

- ハッシュ、件数、区分、測地系、属性の定義が固定値と違う
- 高潮の格子が長方形でない、重なる、ほぼ同じ位置に別の線がある
- 結合の前後で面積が整数で一致しない、または書き出すGeoJSONを読み戻した結果が元の格子と1つでも違う（GEOSを使わない方法で照合）
- 切り取った面積が、GEOSと自前の計算で一致しない
- 1ファイルが12MiBを超える（簡略化はしない）

## 注意として画面に出すこと

manifestの `caveats` に入れてある。

- 色がない場所は「安全」ではない。どの地図も、現在の警報や予測ではない。
- 高潮は測地系の差を補正していないので、位置は概略である。
- 実際の津波は、この想定より大きい場合がある。
- 土砂災害の区域は概略の参考図で、法的な図書ではない。重要事項説明や申請の根拠には使えない。現在の指定とは違う場合がある。

## checkpoint

新しいファイルだけの変更で、既存の `dataRelease` とは別の版（`extra-…`）を持つ。戻すときは、この3ファイルと `public/data/extra-hazards/` を削除する。

## verify（すべて未実行）

Shapely 2.0.7が必要。`python3 -I` は `PYTHONPATH` を無視するため使わない。

```sh
PYTHONPATH=../gis-topology-qa python3 -m unittest discover -s tests/pipeline -p "test_build_extra_hazards.py" -v
PYTHONPATH=../gis-topology-qa python3 pipeline/build_extra_hazards.py --input-dir ../gis-extra --out-root .
PYTHONPATH=../gis-topology-qa python3 pipeline/build_extra_hazards.py --input-dir ../gis-extra --out-root . --check
```

Shapelyがない環境では、このテストは**すべてskipになる**。`npm run test:pipeline` の成功だけでは確認したことにならない。

| Prismの項目（featureの項目、CLIは未実行） | 状態 | 根拠または不足 |
|---|---|---|
| trace / shape / checkpoint | pass | この文書 |
| build | unknown | コードは作成済み。実データでの生成がまだ |
| verify | unknown | 上の3つと、公式PDFとの目視の照合がまだ |
| challenge | unknown | 下の自己反証だけ |
| commits / pr | unknown | 未commit。範囲外 |

## challenge（実装者による自己反証）

- **土砂災害の時点**: 保存した出典ページには「2025年8月1日時点」とある。依頼で示された2025年6月を `dataAsOf` に入れたので、XLSXの神奈川県の欄と照合する。
- **現象の名前**: `phenomenon` 1〜3の名前は、公式コード表の現物で確認していない。凡例に使う前に[コード表](https://nlftp.mlit.go.jp/ksj/gml/codelist/CodeOfPhenomenon.html)と照合する。
- **津波の利用条件**: 手元の `A40-source.html` は2021・2022年度版のページで、2024年度版ではない。利用条件と版は依頼の記載に基づく。
- **高潮のライセンス**: CC BYの版番号は確認していないため、manifestにも書いていない。
- **取得日**: `retrievedAt` の2027-01-01は既存データに合わせた。違えば定数を直す。
- **津波の区分どうしの重なり**: 直さずに件数を `overlappingPairsOfDifferentRank` に出す。0でなければ、表示の順番で深い方が見える。
- **作業範囲外の高潮の格子**: 件数とレコードの順番は確かめるが、長方形かどうかと深さの値は調べない。
- **ファイルの大きさ**: 実測していない。通信量と描画の速さは生成後に確かめる。
