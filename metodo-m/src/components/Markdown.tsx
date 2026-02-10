import { marked } from 'marked';

type MarkdownProps = {
  content: string;
};

export default function Markdown({ content }: MarkdownProps) {
  const html = marked.parse(content, { async: false });

  return <article className="markdown" dangerouslySetInnerHTML={{ __html: html }} />;
}
