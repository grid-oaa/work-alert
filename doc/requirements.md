# 需求文档

## 简介

津企避雷小程序后端系统，为微信小程序用户提供登录、发帖、评论、点赞、分享与个人中心统计能力，并为管理员提供帖子/评论审核与管理能力。

## 术语表

- **System**: 津企避雷小程序后端系统
- **User**: 使用小程序的普通用户
- **Admin**: 进行审核与管理的后台人员
- **OpenID**: 微信登录返回的用户唯一标识
- **Post**: 避雷帖子
- **Comment**: 评论/回复
- **Tag**: 标签
- **Like**: 点赞记录
- **Share**: 分享记录
- **Evidence**: 证据图片

## 需求

### 需求 1: 微信登录与用户资料

**用户故事：** 作为用户，我想要使用微信登录，以便快速进入系统并建立个人身份。

#### 验收标准

1. WHEN 用户提交微信登录 code THEN THE System SHALL 调用微信登录接口换取 openid 并创建或更新用户记录。
2. WHEN 用户提供昵称与头像 THEN THE System SHALL 保存昵称与头像到用户资料。
3. WHEN 登录成功 THEN THE System SHALL 返回登录令牌与用户基础资料（用户ID、昵称、头像）。

### 需求 2: 发布帖子（含匿名与标签）

**用户故事：** 作为用户，我想要发布公司避雷信息，以便分享经历并提醒他人。

#### 验收标准

1. WHEN 用户提交发帖 THEN THE System SHALL 校验公司名称、标题、正文为必填字段。
2. WHEN 用户选择多个标签 THEN THE System SHALL 支持多选并保存帖子与标签的关联关系。
3. WHEN 用户上传证据图片 THEN THE System SHALL 支持 0-5 张图片并拒绝超过 5 张的上传。
4. WHEN 用户选择匿名发布 THEN THE System SHALL 标记帖子为匿名并在对外展示时隐藏作者信息。
5. WHEN 用户未选择匿名发布 THEN THE System SHALL 对外展示作者昵称与头像。

### 需求 3: 帖子列表与搜索

**用户故事：** 作为用户，我想要在首页查看最新帖子并支持搜索，以便快速找到相关公司信息。

#### 验收标准

1. WHEN 用户请求帖子列表 THEN THE System SHALL 返回按发布时间倒序排列的帖子列表。
2. WHEN 用户输入关键词搜索 THEN THE System SHALL 对公司名称与帖子内容进行模糊匹配过滤。
3. WHEN 帖子处于非通过状态 THEN THE System SHALL 不在列表中展示该帖子。

### 需求 4: 帖子详情

**用户故事：** 作为用户，我想要查看帖子详情，以便了解完整信息与证据。

#### 验收标准

1. WHEN 用户请求帖子详情 THEN THE System SHALL 返回帖子内容、标签、证据图片与互动统计。
2. WHEN 帖子为匿名发布 THEN THE System SHALL 在详情中隐藏作者信息。
3. WHEN 帖子处于非通过状态 THEN THE System SHALL 拒绝普通用户访问该详情。

### 需求 5: 评论与回复（单级）

**用户故事：** 作为用户，我想要对帖子进行评论与回复，以便交流观点。

#### 验收标准

1. WHEN 用户提交评论 THEN THE System SHALL 创建评论并关联到对应帖子。
2. WHEN 用户回复他人评论 THEN THE System SHALL 允许所有人回复并仅支持单级回复。
3. WHEN 评论为回复类型 THEN THE System SHALL 禁止对该回复再次回复（不允许多级回复）。
4. WHEN 评论处于非通过状态 THEN THE System SHALL 不在评论列表中展示该评论。
5. WHEN 用户点赞评论 THEN THE System SHALL 记录评论点赞并保证用户对同一评论仅能点赞一次。

### 需求 6: 点赞与分享

**用户故事：** 作为用户，我想要点赞与分享帖子，以便表达认可与传播信息。

#### 验收标准

1. WHEN 用户点赞帖子 THEN THE System SHALL 记录点赞并保证同一用户对同一帖子仅能点赞一次。
2. WHEN 用户取消点赞 THEN THE System SHALL 删除对应点赞记录。
3. WHEN 用户分享帖子 THEN THE System SHALL 记录分享行为并保证同一用户对同一帖子仅记录一次分享。

### 需求 7: 个人中心统计

**用户故事：** 作为用户，我想要查看个人中心统计数据，以便了解自己的贡献与互动情况。

#### 验收标准

1. WHEN 用户请求个人中心统计 THEN THE System SHALL 返回我的发布数、我的点赞数、我的评论数。
2. WHEN 用户请求个人资料 THEN THE System SHALL 返回昵称与头像信息。

### 需求 8: 审核与后台管理

**用户故事：** 作为管理员，我想要审核帖子与评论，以便控制内容合规性。

#### 验收标准

1. WHEN 用户发布帖子或评论 THEN THE System SHALL 将状态设置为待审。
2. WHEN 管理员审核通过 THEN THE System SHALL 将状态更新为通过并允许前台展示。
3. WHEN 管理员审核驳回 THEN THE System SHALL 将状态更新为驳回并记录驳回原因。

### 需求 9: 证据图片存储

**用户故事：** 作为系统，我需要保存证据图片，以便在帖子详情中展示。

#### 验收标准

1. WHEN 用户上传证据图片 THEN THE System SHALL 将图片保存到本地磁盘并返回可访问 URL。
2. WHEN 图片保存失败 THEN THE System SHALL 返回明确的错误信息。