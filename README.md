# Code Noter - 程式碼分享平台

一個基於 Next.js 的程式碼分享平台，讓使用者可以快速貼上程式碼並生成短網址分享給他人。

## 功能特色

- 🚀 **一鍵分享** - 主頁面直接貼上程式碼，立即生成短網址
- 🎨 **自動語法高亮** - 系統自動偵測程式語言，無需手動選擇
- 📱 **響應式設計** - 完美支援桌面和行動裝置
- 🔗 **短網址** - 8位隨機ID，方便分享
- 👀 **瀏覽統計** - 記錄程式碼片段的瀏覽次數
- 💾 **SQLite 資料庫** - 輕量級本地資料庫
- 🎯 **無需註冊** - 立即使用，無需帳號
- 👨‍🎓 **學員號碼** - 支援學員號碼輸入，方便識別

## 技術架構

- **前端**: Next.js 14 + React 18 + TypeScript
- **樣式**: Tailwind CSS
- **資料庫**: SQLite3
- **語法高亮**: react-syntax-highlighter
- **圖示**: Lucide React
- **部署**: 支援 Vercel、Netlify 等平台

## 快速開始

### 安裝依賴

```bash
npm install
```

### 開發模式

```bash
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000) 查看結果。

### 建置生產版本

```bash
npm run build
npm start
```

## 使用方式

1. **輸入學員號碼** - 在首頁輸入您的學員號碼
2. **貼上程式碼** - 在程式碼區域貼上您的程式碼
3. **自動偵測** - 系統會自動偵測程式語言
4. **一鍵分享** - 點擊「建立並分享」按鈕
5. **複製連結** - 複製生成的短網址分享給他人

## 支援的程式語言

系統會自動偵測以下程式語言：

- JavaScript/TypeScript
- Python
- Java
- C++
- PHP
- Go
- Rust
- HTML/CSS
- SQL
- JSON/XML/YAML
- Markdown
- Bash
- 其他語言（預設為 JavaScript）

## 專案結構

```
code-noter/
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   │   └── code/          # 程式碼相關 API
│   ├── code/              # 程式碼查看頁面
│   ├── globals.css        # 全域樣式
│   ├── layout.tsx         # 根佈局
│   └── page.tsx           # 首頁（包含程式碼輸入）
├── lib/                   # 工具函數
│   └── database.ts        # 資料庫操作
├── components/            # React 元件
├── public/                # 靜態資源
└── database.sqlite        # SQLite 資料庫檔案
```

## API 端點

### POST /api/code
建立新的程式碼片段

**請求體:**
```json
{
  "code": "console.log('Hello World');",
  "language": "javascript",
  "title": "學員 A123456789 的程式碼",
  "description": "學員號碼: A123456789"
}
```

**回應:**
```json
{
  "success": true,
  "id": "abc12345",
  "url": "http://localhost:3000/code/abc12345"
}
```

### GET /api/code/[id]
獲取特定程式碼片段

**回應:**
```json
{
  "success": true,
  "snippet": {
    "id": "abc12345",
    "code": "console.log('Hello World');",
    "language": "javascript",
    "title": "學員 A123456789 的程式碼",
    "description": "學員號碼: A123456789",
    "created_at": "2024-01-01T00:00:00.000Z",
    "views": 42
  }
}
```

### GET /api/code
獲取所有程式碼片段（用於管理）

### DELETE /api/code/[id]
刪除程式碼片段

## 自動語言偵測

系統會根據以下規則自動偵測程式語言：

1. **Shebang 行** - 檢查檔案開頭的 shebang
2. **關鍵字偵測** - 根據程式碼中的特定關鍵字
3. **語法模式** - 分析程式碼的語法結構
4. **預設值** - 如果無法偵測，預設為 JavaScript

## 部署

### Vercel 部署

1. 將專案推送到 GitHub
2. 在 Vercel 中導入專案
3. 設定環境變數（如需要）
4. 部署完成

### 本地部署

```bash
npm run build
npm start
```

## 開發

### 新增程式語言支援

在 `app/page.tsx` 中的 `detectLanguage` 函數新增偵測規則。

### 自定義樣式

修改 `app/globals.css` 和 `tailwind.config.js` 來自定義樣式。

### 資料庫操作

所有資料庫操作都在 `lib/database.ts` 中定義，使用 SQLite3 進行資料持久化。

## 授權

ISC License

## 貢獻

歡迎提交 Issue 和 Pull Request！

## 更新日誌

### v1.1.0
- 簡化使用者介面，主頁面直接輸入程式碼
- 新增學員號碼欄位
- 自動程式語言偵測
- 移除手動語言選擇
- 移除標題和描述欄位

### v1.0.0
- 初始版本發布
- 基本程式碼分享功能
- 語法高亮支援
- 響應式設計 # apcsc-code-noter
