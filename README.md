# 學習大廳介紹網頁

https://coolbao0131.github.io/learning-lobby/

給小朋友的 3D 互動課程「學習大廳」的介紹頁。純靜態網頁，推上 `main` 就會更新。

- `index.html`：整個頁面（樣式和互動都在裡面）
- `privacy/index.html`：隱私權政策，課程存的資料或用到的外部服務有變動時要一起改
- `terms/index.html`：服務條款
- `assets/`：插圖、圖示、課程截圖
- `tools/update-courses.mjs`：大廳有新課程時，重新產生課程清單、課數和日期

```bash
node tools/update-courses.mjs
```

圖示來自 [Phosphor Icons](https://phosphoricons.com/) 和 [Tabler Icons](https://tabler.io/icons)（MIT 授權）。
