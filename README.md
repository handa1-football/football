# 瀚达足球俱乐部 - 共享数据版

## 部署到 Render（免费）

### 步骤 1：上传代码到 GitHub

1. 创建一个新的 GitHub 仓库
2. 把这几个文件上传到仓库：
   - `server.js`
   - `package.json`
   - `render.yaml`
   - `public/index.html`

### 步骤 2：在 Render 部署

1. 打开 https://render.com
2. 用 GitHub 账号登录
3. 点击 **"New +"** → **"Web Service"**
4. 选择你的 GitHub 仓库
5. 配置：
   - **Name**: football-stats（或自定义）
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Plan**: Free
6. 点击 **"Create Web Service"**

### 步骤 3：访问应用

部署完成后，Render 会给你一个链接，比如：
```
https://football-stats-xxx.onrender.com
```

把这个链接发给其他人，大家就能共享数据了！

---

## 本地测试

```bash
npm install
npm start
```

访问 http://localhost:3000

---

## 数据说明

- 数据存储在服务器上的 `data.json` 文件
- 所有人访问同一个链接，数据实时同步
- Render 免费版有休眠机制（15分钟无访问会休眠，下次访问需要等几秒唤醒）
