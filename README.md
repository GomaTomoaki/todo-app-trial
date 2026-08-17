# My Todo PWA

ブラウザ内にタスクを保存し、オフラインで使える個人用Todoリストです。サーバーや外部サービスへの通信は行いません。

## GitHub Pagesで公開する方法

1. GitHubで空のリポジトリを作成します。
2. このフォルダの内容をリポジトリへコミットしてプッシュします。
3. GitHubのリポジトリで **Settings → Pages** を開き、`Deploy from a branch`、対象ブランチを `main`、フォルダを `/(root)` に設定して保存します。
4. 数分後に表示されるURLをiPhoneのSafariで開き、共有メニューの「ホーム画面に追加」を選びます。

## iPhoneでアプリとして登録するURL

GitHubを開いて、以下に書かれているパスをコピーする。
Settings → Pages → GitHub Pages → Visit site

GitHub上では、リポジトリの **Settings → Pages → GitHub Pages → Visit site** からも、この公開URLを開けます。

## データについて

タスクはiPhoneのSafariの`localStorage`に保存されます。機種変更・ブラウザデータ削除に備えて、メニュー（•••）の「データを書き出す」で定期的にバックアップしてください。
