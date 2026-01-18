# API Doc (Mini Program Integration)

## Basics

- Base URL: `http://localhost:8080`
- Unified response:

```json
{
  "code": 0,
  "message": "ok",
  "data": {},
  "traceId": "optional"
}
```

- Auth:
  - Normal API: `Authorization: Bearer <token>`
  - Admin API: `X-Admin-Token: <admin-token>`

## Auth & User

### WeChat login
- `POST /api/v1/auth/wx-login`
- Body (JSON):

```json
{
  "code": "wx_code",
  "nickname": "nickname",
  "avatarUrl": "avatar_url"
}
```

- Response data:

```json
{
  "token": "jwt",
  "user": {
    "id": 1,
    "nickname": "nickname",
    "avatarUrl": "avatar_url"
  }
}
```

### Current user
- `GET /api/v1/users/me`
- Response data:

```json
{
  "id": 1,
  "nickname": "nickname",
  "avatarUrl": "avatar_url"
}
```

### User stats
- `GET /api/v1/users/me/stats`
- Response data:

```json
{
  "postCount": 0,
  "likeCount": 0,
  "commentCount": 0
}
```

## Tags

### Tag list
- `GET /api/v1/tags`
- Response data:

```json
[
  { "id": 1, "name": "tag" }
]
```

## Posts

### Post list (latest)
- `GET /api/v1/posts`
- Query:
  - `keyword` (optional)
  - `page` default 1
  - `size` default 10
- Response data:

```json
{
  "items": [
    {
      "id": 1,
      "companyName": "company",
      "title": "title",
      "content": "content",
      "createdAt": "2026-01-17T10:00:00",
      "tags": ["tag"],
      "likeCount": 0,
      "commentCount": 0,
      "shareCount": 0,
      "anonymous": false,
      "authorName": "nickname",
      "authorAvatar": "avatar_url"
    }
  ],
  "page": 1,
  "size": 10,
  "total": 1
}
```

### Create post
- `POST /api/v1/posts`
- Body (JSON):

```json
{
  "companyName": "company",
  "title": "title",
  "content": "content",
  "tagIds": [1, 2],
  "evidenceIds": [101, 102],
  "anonymous": false
}
```

- Response data: `postId` (number)

### Post detail
- `GET /api/v1/posts/{id}`
- Response data:

```json
{
  "id": 1,
  "companyName": "company",
  "title": "title",
  "content": "content",
  "createdAt": "2026-01-17T10:00:00",
  "tags": ["tag"],
  "evidenceUrls": ["http://localhost:8080/static/evidence/2026/1/17/xxx.jpg"],
  "anonymous": false,
  "authorName": "nickname",
  "authorAvatar": "avatar_url",
  "likeCount": 0,
  "commentCount": 0,
  "shareCount": 0
}
```

### Post like / unlike
- `POST /api/v1/posts/{id}/likes`
- `DELETE /api/v1/posts/{id}/likes`

### Post share
- `POST /api/v1/posts/{id}/shares`

## Comments

### Comment list
- `GET /api/v1/posts/{postId}/comments`
- Response data:

```json
[
  {
    "id": 1,
    "postId": 1,
    "userId": 2,
    "authorName": "nickname",
    "authorAvatar": "avatar_url",
    "content": "comment",
    "parentId": null,
    "likeCount": 0,
    "createdAt": "2026-01-17T10:00:00"
  }
]
```

### Create comment / reply
- `POST /api/v1/posts/{postId}/comments`
- Body (JSON):

```json
{
  "content": "comment",
  "replyToCommentId": 123
}
```

- Response data: `commentId` (number)

### Comment like / unlike
- `POST /api/v1/comments/{id}/likes`
- `DELETE /api/v1/comments/{id}/likes`

## Files

### Upload evidence image
- `POST /api/v1/files/evidence`
- Content-Type: `multipart/form-data`
- Form field: `file`
- Response data:

```json
{
  "evidenceId": 101,
  "url": "http://localhost:8080/static/evidence/2026/1/17/xxx.jpg"
}
```

## Admin (Audit)

### Admin post list
- `GET /admin/posts`
- Query:
  - `status` (0 pending / 1 approved / 2 rejected)
  - `page` default 1
  - `size` default 10
- Response data:

```json
{
  "items": [
    {
      "id": 1,
      "userId": 2,
      "companyName": "company",
      "title": "title",
      "content": "content",
      "anonymous": false,
      "status": 0,
      "rejectReason": null,
      "authorName": "nickname",
      "authorAvatar": "avatar_url",
      "tags": ["tag"],
      "evidenceUrls": ["http://localhost:8080/static/evidence/2026/1/17/xxx.jpg"],
      "createdAt": "2026-01-17T10:00:00"
    }
  ],
  "page": 1,
  "size": 10,
  "total": 1
}
```

### Admin post audit
- `PUT /admin/posts/{id}/audit`
- Body (JSON):

```json
{
  "status": 1,
  "reason": "required when rejected"
}
```

### Admin comment list
- `GET /admin/comments`
- Query:
  - `status` (0 pending / 1 approved / 2 rejected)
  - `page` default 1
  - `size` default 10
- Response data:

```json
{
  "items": [
    {
      "id": 1,
      "postId": 1,
      "userId": 2,
      "parentId": null,
      "content": "comment",
      "status": 0,
      "rejectReason": null,
      "authorName": "nickname",
      "authorAvatar": "avatar_url",
      "createdAt": "2026-01-17T10:00:00"
    }
  ],
  "page": 1,
  "size": 10,
  "total": 1
}
```

### Admin comment audit
- `PUT /admin/comments/{id}/audit`
- Body (JSON):

```json
{
  "status": 1,
  "reason": "required when rejected"
}
```

## Error codes

| code | message |
| --- | --- |
| 4001 | parameter error |
| 4010 | unauthorized |
| 4030 | forbidden |
| 4040 | not found |
| 4091 | duplicate like |
| 4092 | duplicate share |
| 4130 | too many images |
| 4230 | not approved |
| 5000 | server error |
