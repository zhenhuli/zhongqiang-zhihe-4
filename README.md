# 在线网盘系统

一个功能完整的在线网盘系统，支持多级文件夹管理、文件上传下载、文件移动等功能。

## 功能特性

### 前端功能
- ✅ 多级文件夹创建和导航
- ✅ 文件上传和下载
- ✅ 文件/文件夹重命名
- ✅ 文件/文件夹移动到其他目录
- ✅ 文件/文件夹删除
- ✅ 列表视图 / 网格视图切换
- ✅ 模糊搜索文件和文件夹
- ✅ 右键菜单操作
- ✅ 存储空间使用情况显示

### 后端功能
- ✅ 内存维护树形目录结构
- ✅ 文件临时存储
- ✅ 目录 CRUD 接口
- ✅ 文件上传下载接口
- ✅ 文件移动接口
- ✅ 模糊搜索接口
- ✅ 单用户存储空间上限限制（默认 100MB）
- ✅ 文件创建/修改时间记录

## 技术栈

- **前端**: React 18 + TypeScript + Vite + Axios
- **后端**: Node.js + Express + TypeScript + Multer
- **数据存储**: 内存存储（树形结构）+ 本地临时文件

## 项目结构

```
.
├── backend/                # 后端项目
│   ├── src/
│   │   ├── routes/         # API 路由
│   │   │   ├── directories.ts   # 目录相关接口
│   │   │   ├── files.ts         # 文件相关接口
│   │   │   └── operations.ts    # 操作相关接口
│   │   ├── store.ts        # 内存存储和树形目录管理
│   │   ├── types.ts        # 类型定义
│   │   └── index.ts        # 入口文件
│   ├── package.json
│   └── tsconfig.json
├── frontend/               # 前端项目
│   ├── src/
│   │   ├── services/       # API 服务
│   │   │   └── api.ts
│   │   ├── App.tsx         # 主应用组件
│   │   ├── main.tsx        # 入口文件
│   │   ├── types.ts        # 类型定义
│   │   └── index.css       # 样式文件
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
└── package.json            # 根项目配置
```

## 安装和运行

### 1. 安装依赖

在项目根目录执行：

```bash
npm run install:all
```

或者分别安装后端和前端依赖：

```bash
# 安装后端依赖
cd backend && npm install

# 安装前端依赖
cd frontend && npm install
```

### 2. 运行项目

需要同时启动后端和前端服务：

**终端 1 - 启动后端服务：**
```bash
npm run dev:backend
```
后端服务将运行在 `http://localhost:3001`

**终端 2 - 启动前端服务：**
```bash
npm run dev:frontend
```
前端服务将运行在 `http://localhost:3000`

### 3. 访问应用

打开浏览器访问：`http://localhost:3000`

## API 接口说明

### 目录接口

- `GET /api/directories/:id` - 获取目录内容
- `POST /api/directories` - 创建文件夹
- `PUT /api/directories/:id/rename` - 重命名文件夹
- `DELETE /api/directories/:id` - 删除文件夹

### 文件接口

- `POST /api/files/upload` - 上传文件
- `GET /api/files/:id` - 获取文件信息
- `GET /api/files/:id/download` - 下载文件
- `PUT /api/files/:id/rename` - 重命名文件
- `DELETE /api/files/:id` - 删除文件

### 操作接口

- `POST /api/move` - 移动文件/文件夹
- `GET /api/search` - 模糊搜索
- `GET /api/storage` - 获取存储信息
- `GET /api/path/:id` - 获取节点路径

## 存储配置

默认单用户存储空间上限为 **100MB**，如需修改可在 `backend/src/store.ts` 中调整：

```typescript
const defaultUser: User = {
  id: 'default_user',
  name: 'Default User',
  storageLimit: 100 * 1024 * 1024, // 修改此处，单位为字节
  usedStorage: 0
};
```

## 注意事项

1. 本项目使用内存存储目录结构，服务器重启后数据将丢失
2. 上传的文件临时存储在 `backend/temp_files` 目录中
3. 默认只支持单用户操作
4. 不支持大文件分片上传

## 开发说明

- 后端使用 TypeScript 编写，运行时使用 `ts-node`
- 前端使用 Vite 作为构建工具，支持热更新
- 前后端通过 RESTful API 通信
- 前端请求通过 Vite 代理转发到后端

## License

MIT
