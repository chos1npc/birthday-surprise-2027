# 週年驚喜｜四週年闖關外殼

以信封開場，拆開才進入主畫面。純前端 React，無後端、帳號、分析追蹤或外部字型。只把闖關進度儲存在目前瀏覽器。

```sh
npm ci
npm test
npm run dev
npm run build
npm run preview
```

- `src/content.mjs`：四關及結尾的內容預留。要做真正的謎題判定，替換完成按鈕的範例行為。
- `src/progress.mjs`：解鎖及儲存規則。
- `docs/`：已建置靜態網站。GitHub Pages 使用 `main` 的 `/docs`。更新後重新 build 並提交 docs。
- 公開部署的前端內容都可被訪客檢視；關卡解鎖和 noindex 不是隱私控制。不要提交不想公開的照片、日期或信件。
