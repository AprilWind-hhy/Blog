#博客系统数据库设计

## 用户表（users）
- id（主键）、username（唯一）、email（唯一）、password（加密存储）、avatar（头像URL）
- created_at：创建时间

## 文章表（articles）
- id、title：标题
- content：内容（Markdown格式）、cover：封面图URL
- category：分类、tags：标签（JSON数组）
- author_id：作者ID（外键关联users）
- views：浏览次数
- created_at：创建时间、updated_at：更新时间

## 分类表（categories）
- id、name：分类名称
- description：分类描述

