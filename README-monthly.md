# KK朝活部 月別カレンダー改修（feature/monthly-calendar-2027）

- 本番（main）には未反映。確認後にマージ／公開すること。
- 2026年12月は従来どおりトップレベル（goal / reward / targetTime / toleranceMinutes / days / greetings / plans / dailyTargets）が正。
- 他の年月は `months: { "YYYY-MM": { goal, reward, targetTime, toleranceMinutes, days, greetings, plans, dailyTargets, stampSnapshots } }` に追加保存する。既存データの削除・移行はしない。
- `habits`（マイスタンプ設定）は全月共通。削除したスタンプは `archivedHabits` に残り、押した時点の絵文字・名前は `stampSnapshots` に保存されるため、過去記録は消えない。
- 同期は変更したキーだけを patch するので、旧クライアントが `months` を消すことはない。

## 確認方法

注意: そのまま開くと本番 Firebase に接続します。既存アカウントでログインすると通常どおり自分の記録に書き込まれます。ダミー確認だけしたい場合は、テストを実行してください（Firebase には接続しません）。

```sh
node tests/monthly.test.mjs
```

ローカルプレビュー（実 Firebase 接続あり）:

```sh
python3 -m http.server 8000
# http://localhost:8000/ を開く
```
