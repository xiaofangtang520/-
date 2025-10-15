# 邀请码平台数据库设计文档

## 概述

本文档详细描述了邀请码平台系统的数据库设计，包括表结构、字段说明和表关系。

## 数据库信息

- **数据库名称**: invitation_platform
- **字符集**: utf8mb4
- **排序规则**: utf8mb4_unicode_ci

## 表结构

### 用户表 (users)

存储系统用户信息。

| 字段名 | 类型 | 允许空值 | 键 | 默认值 | 描述 |
|--------|------|----------|-----|--------|------|
| id | INT | 否 | PK | 自增 | 用户ID |
| username | VARCHAR(50) | 否 | UNI | - | 用户名，唯一 |
| password | VARCHAR(255) | 否 | - | - | 密码（加密存储） |
| email | VARCHAR(100) | 是 | UNI | NULL | 电子邮箱，唯一 |
| invitation_code_id | VARCHAR(36) | 是 | FK | NULL | 注册使用的邀请码ID |
| invited_by_id | INT | 是 | FK | NULL | 邀请人的用户ID |
| created_at | TIMESTAMP | 否 | - | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 否 | - | CURRENT_TIMESTAMP | 更新时间 |

### 邀请码表 (invitation_codes)

存储系统中的邀请码信息。

| 字段名 | 类型 | 允许空值 | 键 | 默认值 | 描述 |
|--------|------|----------|-----|--------|------|
| id | VARCHAR(36) | 否 | PK | - | 邀请码ID（UUID） |
| code | VARCHAR(16) | 否 | UNI | - | 邀请码值，唯一 |
| status | ENUM | 否 | - | 'active' | 状态：active/used/expired |
| usage_limit | INT | 否 | - | 1 | 使用次数限制 |
| usage_count | INT | 否 | - | 0 | 已使用次数 |
| expires_at | TIMESTAMP | 是 | - | NULL | 过期时间 |
| created_by_id | INT | 是 | FK | NULL | 创建者的用户ID |
| used_by_id | INT | 是 | FK | NULL | 使用者的用户ID |
| description | VARCHAR(255) | 是 | - | NULL | 邀请码描述 |
| created_at | TIMESTAMP | 否 | - | CURRENT_TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 否 | - | CURRENT_TIMESTAMP | 更新时间 |

## 表关系

### users 表关系

- **self-reference**: 用户(invited_by_id) -> 用户(id)
  - 表示用户之间的邀请关系，即哪个用户邀请了当前用户

- **users -> invitation_codes**: 用户(invitation_code_id) -> 邀请码(id)
  - 表示用户注册时使用的邀请码

### invitation_codes 表关系

- **invitation_codes -> users**: 邀请码(created_by_id) -> 用户(id)
  - 表示哪个用户创建了此邀请码

- **invitation_codes -> users**: 邀请码(used_by_id) -> 用户(id)
  - 表示哪个用户使用了此邀请码（当邀请码只能使用一次时）

## 索引

### users 表索引

- **PRIMARY KEY**: id
- **UNIQUE INDEX**: username
- **UNIQUE INDEX**: email

### invitation_codes 表索引

- **PRIMARY KEY**: id
- **UNIQUE INDEX**: code
- **INDEX**: created_by_id
- **INDEX**: used_by_id

## 种子数据

系统初始化时会创建以下种子数据：

1. **管理员用户**:
   - username: admin
   - password: admin123 (加密存储)
   - email: admin@example.com

2. **管理员邀请码**:
   - 随机生成的8位邀请码
   - 无使用次数限制(usage_limit = 999999)
   - 状态为active

## 注意事项

1. 密码以加密方式存储，使用bcrypt算法加密
2. 邀请码ID使用UUID格式，确保全局唯一性
3. 表名采用复数形式，遵循Sequelize ORM默认命名规范
4. 索引设计考虑了查询性能和数据完整性 