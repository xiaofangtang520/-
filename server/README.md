# 邀请码注册系统后端API

这是一个基于Node.js和Express构建的邀请码注册系统后端，支持邀请码验证、用户注册、用户认证等功能。

## 技术栈

- Node.js 16+
- Express 4.18+
- Sequelize 6.28+ (ORM)
- MySQL/MariaDB (数据库)
- JWT认证
- bcrypt密码加密

## 功能特性

- 邀请码生成与验证
- 用户注册与登录
- JWT令牌认证
- 邀请关系记录和查询
- 数据验证和错误处理
- 请求速率限制
- 数据库迁移和种子数据

## 开始使用

### 环境要求

- Node.js 16+
- MySQL 8.0+ 或 MariaDB 10.5+

### 安装与配置

1. 克隆项目并安装依赖：

```bash
git clone <项目仓库URL>
cd <项目目录>/server
npm install
```

2. 配置环境变量：

复制`.env.example`文件并重命名为`.env`，然后根据实际情况修改环境变量：

```bash
# 数据库配置
DB_HOST=localhost
DB_USER=root
DB_PASS=password
DB_NAME=invitation_platform
DB_PORT=3308

# JWT配置
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=24h

# 服务器配置
PORT=3000
NODE_ENV=development

# 邀请码配置
INVITATION_CODE_LENGTH=10
INVITATION_CODE_EXPIRES_DAYS=30
```

3. 创建数据库：

```sql
CREATE DATABASE invitation_platform;
```

4. 运行数据库迁移：

```bash
npm run migrate
```

如果需要重新创建所有表（会清除所有数据）：

```bash
npm run migrate:force
```

5. 启动开发服务器：

```bash
npm run dev
```

服务器将在`http://localhost:3000`启动（或根据.env中的PORT配置）。

## API接口

### 邀请码相关

- **验证邀请码**
  - 路径: `/api/invitation/verify`
  - 方法: `POST`
  - 请求体: `{ "code": "XXX123XXX" }`
  - 响应: `{ "valid": true, "invitationCode": {...} }`

- **生成邀请码**
  - 路径: `/api/invitation/generate`
  - 方法: `POST`
  - 认证: 需要JWT令牌
  - 请求体: `{ "usageLimit": 5, "expiresInDays": 30 }`
  - 响应: `{ "success": true, "invitationCode": {...} }`

- **查询邀请关系**
  - 路径: `/api/invitation/relations`
  - 方法: `GET`
  - 认证: 需要JWT令牌
  - 响应: `{ "success": true, "invitationStats": {...}, "createdCodes": [...], "invitedUsers": [...] }`

### 用户认证

- **用户注册**
  - 路径: `/api/auth/register`
  - 方法: `POST`
  - 请求体: `{ "username": "user@example.com", "password": "SecurePass123!", "invitationCode": "XXX123XXX" }`
  - 响应: `{ "success": true, "user": {...}, "tokens": {...} }`

- **用户登录**
  - 路径: `/api/auth/login`
  - 方法: `POST`
  - 请求体: `{ "username": "user@example.com", "password": "SecurePass123!" }`
  - 响应: `{ "success": true, "user": {...}, "tokens": {...} }`

- **刷新令牌**
  - 路径: `/api/auth/refresh-token`
  - 方法: `POST`
  - 请求体: `{ "refreshToken": "..." }`
  - 响应: `{ "success": true, "accessToken": "..." }`

- **获取当前用户信息**
  - 路径: `/api/auth/me`
  - 方法: `GET`
  - 认证: 需要JWT令牌
  - 响应: `{ "success": true, "user": {...} }`

## 安全说明

- 所有密码使用bcrypt加密存储
- 用户认证使用JWT令牌
- 关键API有速率限制以防止暴力破解
- 数据验证确保输入安全

## 开发命令

- `npm start` - 启动生产环境服务器
- `npm run dev` - 启动开发环境服务器（支持热重载）
- `npm test` - 运行测试
- `npm run migrate` - 运行数据库迁移
- `npm run migrate:force` - 强制重新创建所有表

## 项目结构

```
src/
├── api/                # 后端API接口
│   ├── routes/         # 路由定义
│   ├── controllers/    # 控制器逻辑
│   └── middleware/     # 中间件
├── models/             # 数据库模型
│   ├── index.js        # 模型索引和关联
│   ├── user.js         # 用户模型
│   ├── invitationCode.js # 邀请码模型
│   └── queries/        # 数据库查询功能
│       ├── index.js    # 查询功能索引
│       ├── userQueries.js # 用户相关查询函数
│       └── invitationQueries.js # 邀请码相关查询函数
├── utils/              # 工具函数
├── config/             # 配置文件
├── migrations/         # 数据库迁移
│   └── seeders/        # 种子数据
└── app.js              # 应用入口
```

## 数据库查询功能

### 用户查询功能

以下是可用的用户查询功能：

- `findUserByUsername(username)` - 根据用户名查找用户
- `findUserWithInvitationInfo(userId)` - 查找用户及其邀请信息
- `getUserInvitationStats(userId)` - 获取用户的邀请统计
- `registerUserWithInvitation(userData, invitationCode)` - 使用邀请码注册用户

### 邀请码查询功能

以下是可用的邀请码查询功能：

- `verifyInvitationCode(code)` - 验证邀请码有效性
- `generateInvitationCode(userId, options)` - 为用户生成新邀请码
- `expireInvitationCode(codeId)` - 使邀请码过期
- `listUserInvitationCodes(userId, options)` - 列出用户创建的所有邀请码

## 贡献指南

1. Fork项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交Pull Request

## 许可证

[MIT](LICENSE) 