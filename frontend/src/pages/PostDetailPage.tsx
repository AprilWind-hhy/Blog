import React from 'react';
import { useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';

const PostDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  // 这里后续可以通过 id 调用后端接口获取文章详情
  const mockContent = '# 文章详情\n\n这里将展示文章的 Markdown 内容。';

  return (
    <div>
      <h1>文章详情 - {id}</h1>
      <ReactMarkdown>{mockContent}</ReactMarkdown>
    </div>
  );
};

export default PostDetailPage;

