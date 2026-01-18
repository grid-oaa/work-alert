# 设计文档

## 概述
本设计面向“津企避雷”小程序后端，围绕微信登录、发帖、评论/回复、点赞/分享、个人中心统计与内容审核等核心流程，给出模块划分、数据模型、接口与落地约束，确保前端界面能够完成数据对接并满足审核与合规需求。

### 设计目标

- 支持微信 code 登录并沉淀用户昵称/头像
- 支持帖子发布、匿名展示、标签多选与证据图片（最多 5 张）
- 支持单级评论/回复、评论点赞
- 支持帖子点赞/分享去重与行为记录
- 支持审核流程与后台管理
- 图片先本地存储，保留对象存储扩展能力

### 技术栈

- Java 17
- Spring Boot 3.x
- MyBatis
- MySQL 8.x
- Maven
- Docker

## 架构
### 系统结构图

```mermaid
flowchart LR
  A[微信小程序] --> B[REST API/Controller]
  L[管理后台] --> B
  B --> C[认证与用户服务]
  B --> D[帖子服务]
  B --> E[评论服务]
  B --> F[互动服务]
  B --> G[标签服务]
  B --> H[审核管理服务]
  B --> I[文件服务]
  C --> J[(MySQL)]
  D --> J
  E --> J
  F --> J
  G --> J
  H --> J
  I --> K[本地文件存储]
```

### 组件关系

- 接入层：统一鉴权、参数校验、返回结构、分页
- 认证与用户服务：微信登录、用户资料、Token 生成
- 帖子服务：发帖、列表/搜索、详情、匿名展示、证据图片关联
- 评论服务：评论/回复（单级）、评论列表、评论点赞
- 互动服务：帖子点赞、帖子分享去重
- 标签服务：标签列表与管理
- 审核管理服务：帖子/评论审核与驳回原因
- 文件服务：证据图片上传与本地存储

## 组件和接口
### 1. 接入层/服务

- 职责
  - 统一鉴权与 Token 解析
  - 参数校验与分页默认值
  - 统一错误码与响应结构
- 接口
```text
POST   /api/v1/auth/wx-login
GET    /api/v1/users/me
GET    /api/v1/users/me/stats
GET    /api/v1/tags
GET    /api/v1/posts
POST   /api/v1/posts
GET    /api/v1/posts/{id}
GET    /api/v1/posts/{id}/comments
POST   /api/v1/posts/{id}/comments
POST   /api/v1/posts/{id}/likes
DELETE /api/v1/posts/{id}/likes
POST   /api/v1/comments/{id}/likes
DELETE /api/v1/comments/{id}/likes
POST   /api/v1/posts/{id}/shares
POST   /api/v1/files/evidence

GET    /admin/posts
PUT    /admin/posts/{id}/audit
GET    /admin/comments
PUT    /admin/comments/{id}/audit
```
- 必要的实现细节或验证规则
  - Token 必须在 `Authorization: Bearer <token>` 传递
  - `page/size` 默认值：1/10
  - 列表接口仅返回审核通过内容

### 2. 认证与用户服务

- 职责
  - 处理 code->openid 登录
  - 保存/更新昵称与头像
  - 生成访问 Token
- 接口
```text
wxLogin(code, nickname, avatarUrl) -> token, user
getCurrentUser(userId) -> user
```
- 必要的实现细节或验证规则
  - code 无效时返回明确错误
  - openid 为唯一键，登录幂等
  - 仅保存昵称/头像（符合需求 1）

### 3. 帖子服务

- 职责
  - 创建帖子、关联标签与证据图片
  - 按最新排序列表
  - 关键词模糊搜索
  - 匿名展示
- 接口
```text
createPost(userId, companyName, title, content, tagIds[], evidenceIds[], anonymous) -> postId
listPosts(keyword, page, size) -> posts
getPostDetail(postId, viewerId) -> postDetail
```
- 必要的实现细节或验证规则
  - companyName/title/content 必填
  - evidenceIds 最大 5 个
  - 新建帖子状态为“待审”
  - 匿名发布：详情与列表隐藏作者昵称/头像

### 4. 评论服务

- 职责
  - 创建评论/回复（单级）
  - 评论列表返回与排序
- 接口
```text
createComment(userId, postId, content, replyToCommentId?) -> commentId
listComments(postId, sort=latest) -> comments
```
- 必要的实现细节或验证规则
  - replyToCommentId 只能指向顶级评论
  - 不允许对回复再次回复
  - 新评论状态为“待审”
  - 评论列表仅返回审核通过

### 5. 互动服务

- 职责
  - 点赞/分享去重
  - 维护计数
- 接口
```text
likePost(userId, postId)
unlikePost(userId, postId)
likeComment(userId, commentId)
unlikeComment(userId, commentId)
sharePost(userId, postId)
```
- 必要的实现细节或验证规则
  - 同一用户对同一对象只能点赞一次
  - 同一用户对同一帖子仅记录一次分享

### 6. 标签服务

- 职责
  - 标签列表
  - 标签维护（后台）
- 接口
```text
listTags() -> tags
```
- 必要的实现细节或验证规则
  - 标签可禁用但不物理删除

### 7. 审核与后台管理服务

- 职责
  - 帖子/评论审核
  - 记录驳回原因
- 接口
```text
auditPost(postId, status, reason?)
auditComment(commentId, status, reason?)
```
- 必要的实现细节或验证规则
  - status: pending/approved/rejected
  - 驳回必须填写原因

### 8. 文件服务

- 职责
  - 证据图片上传与存储
  - 返回可访问 URL
- 接口
```text
uploadEvidence(file) -> evidenceId, url
```
- 必要的实现细节或验证规则
  - 仅允许图片类型
  - 本地路径建议：/data/evidence/yyyy/MM/dd/
  - 上传失败返回明确错误

### 9. 统计服务

- 职责
  - 个人中心统计
- 接口
```text
getUserStats(userId) -> {postCount, likeCount, commentCount}
```
- 必要的实现细节或验证规则
  - 统计口径严格为“我发布/我点赞/我评论”

## 数据模型

库表设计（摘要）：
```sql
-- 用户
CREATE TABLE user (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  openid VARCHAR(64) UNIQUE NOT NULL,
  nickname VARCHAR(64),
  avatar_url VARCHAR(255),
  status TINYINT DEFAULT 1,
  created_at DATETIME,
  updated_at DATETIME
);

-- 管理员
CREATE TABLE admin_user (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(64) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(32),
  created_at DATETIME
);

-- 帖子
CREATE TABLE post (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  company_name VARCHAR(128) NOT NULL,
  title VARCHAR(128) NOT NULL,
  content TEXT NOT NULL,
  anonymous TINYINT DEFAULT 0,
  status TINYINT DEFAULT 0,
  reject_reason VARCHAR(255),
  created_at DATETIME,
  updated_at DATETIME
);

-- 标签
CREATE TABLE tag (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(64) UNIQUE NOT NULL,
  status TINYINT DEFAULT 1
);

CREATE TABLE post_tag (
  post_id BIGINT NOT NULL,
  tag_id BIGINT NOT NULL,
  PRIMARY KEY (post_id, tag_id)
);

-- 证据图片
CREATE TABLE evidence (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  post_id BIGINT,
  url VARCHAR(255) NOT NULL,
  file_path VARCHAR(255) NOT NULL,
  size BIGINT,
  sort_order INT DEFAULT 0,
  created_at DATETIME
);

-- 评论/回复（单级）
CREATE TABLE comment (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  post_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  parent_id BIGINT,
  content TEXT NOT NULL,
  status TINYINT DEFAULT 0,
  reject_reason VARCHAR(255),
  created_at DATETIME,
  updated_at DATETIME
);

-- 点赞/分享（去重）
CREATE TABLE post_like (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  post_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  created_at DATETIME,
  UNIQUE KEY uk_post_like (post_id, user_id)
);

CREATE TABLE comment_like (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  comment_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  created_at DATETIME,
  UNIQUE KEY uk_comment_like (comment_id, user_id)
);

CREATE TABLE post_share (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  post_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  created_at DATETIME,
  UNIQUE KEY uk_post_share (post_id, user_id)
);
```

### 请求消息格式

```json
POST /api/v1/auth/wx-login
{
  "code": "wx_code",
  "nickname": "津企打工人",
  "avatarUrl": "https://example.com/a.png"
}
```

```json
POST /api/v1/posts
{
  "companyName": "天津科创解决方案有限公司",
  "title": "无偿加班，管理文化极其压抑。",
  "content": "入职半年...",
  "tagIds": [1, 2, 3],
  "evidenceIds": [101, 102],
  "anonymous": false
}
```

```json
POST /api/v1/posts/{postId}/comments
{
  "content": "建议保留证据",
  "replyToCommentId": 123
}
```

```text
POST /api/v1/files/evidence
Content-Type: multipart/form-data
file=<image>
```

### 响应消息格式

```json
{
  "code": 0,
  "message": "ok",
  "data": {},
  "traceId": "3b5b9c1e"
}
```

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "items": [],
    "page": 1,
    "size": 10,
    "total": 0
  },
  "traceId": "3b5b9c1e"
}
```

### 错误代码定义

| 错误码 | 含义 | 说明 |
| --- | --- | --- |
| 4001 | 参数错误 | 必填字段缺失/格式不合法 |
| 4010 | 未登录 | Token 缺失或失效 |
| 4030 | 无权限 | 审核接口非管理员 |
| 4040 | 资源不存在 | 帖子/评论不存在 |
| 4091 | 重复点赞 | 同一用户重复点赞 |
| 4092 | 重复分享 | 同一用户重复分享 |
| 4130 | 图片数量超限 | 证据图片超过 5 张 |
| 4230 | 内容未通过审核 | 列表/详情访问受限 |
| 5000 | 服务器错误 | 未知异常 |

## 正确性属性
### 属性 1: 微信登录幂等与用户唯一性
验证需求：1.1, 1.3
- 相同 openid 多次登录仅更新资料并返回同一用户身份。

### 属性 2: 匿名展示一致性
验证需求：2.4, 2.5, 4.2
- 匿名帖子在列表与详情均隐藏作者昵称/头像。

### 属性 3: 审核隔离
验证需求：3.3, 4.3, 8.1
- 待审/驳回内容不能被普通用户访问或检索到。

### 属性 4: 单级回复约束
验证需求：5.2, 5.3
- 回复只能指向顶级评论，禁止二级回复。

### 属性 5: 点赞/分享去重
验证需求：6.1, 6.3, 5.5
- 同一用户对同一对象点赞/分享仅记录一次。

### 属性 6: 证据图片数量上限
验证需求：2.3, 9.1
- 单帖证据图片数量不得超过 5 张。

## 错误处理
### 错误处理策略

- 登录 code 无效或过期
- 参数校验失败（必填、长度、图片数）
- 重复点赞/分享
- 访问未通过审核内容
- 文件上传失败/存储失败
- 数据库异常

### 错误处理流程图

```mermaid
flowchart TD
  A[请求进入] --> B{鉴权通过?}
  B -- 否 --> E[返回 401]
  B -- 是 --> C{参数校验通过?}
  C -- 否 --> F[返回 400]
  C -- 是 --> D{业务校验通过?}
  D -- 否 --> G[返回 409/423]
  D -- 是 --> H{外部/IO成功?}
  H -- 否 --> I[返回 500/502]
  H -- 是 --> J[返回成功]
```

## 测试策略
- 单元测试
  - Service 层业务校验（图片数量、匿名规则、去重）
  - Mapper 层 SQL 与唯一索引
- 属性测试
  - 配置与标签格式
    ```text
    配置:
    - 生成器: 随机标题/正文/标签集合
    标签格式: [property][dedupe][audit]
    ```
  - 测试列表：重复点赞幂等、匿名展示一致、审核隔离
- 集成测试
  - 登录流程（模拟微信接口）
  - 发帖-审核-列表闭环
  - 评论/回复与点赞闭环
  - 文件上传与本地读取
- 测试工具和框架
  - JUnit 5、Spring Boot Test、Mockito、Testcontainers(MySQL)
- 测试数据
  - 模拟公司名与关键词
  - 含匿名与非匿名样本
  - 待审/驳回/通过状态样本

## 实现注意事项
- 性能考虑：分页与索引（post.status+created_at、post.company_name），评论列表按分页加载
- 安全考虑：Token 校验、上传文件类型与大小限制、审计日志
- 可扩展性：文件服务抽象为接口，便于切换到 OSS/COS/MinIO
- 监控和日志：请求耗时、审核操作日志、上传失败告警
