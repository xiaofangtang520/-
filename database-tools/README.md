# 数据库管理工具

这个目录包含独立的数据库管理工具，用于查询、检查和分析数据库状态，不影响后端代码。

## 工具列表

- `check-db-structure.js` - 检查数据库表结构
- `check-login-records.js` - 查询登录记录表
- `query-users.js` - 查询用户信息

## 使用方法

1. 确保已安装相关依赖：`npm install mysql2`
2. 运行工具：`node database-tools/check-db-structure.js`

## 注意事项

- 这些工具仅用于数据库管理和查询，不会修改数据库结构
- 独立于后端代码，不影响后端功能 