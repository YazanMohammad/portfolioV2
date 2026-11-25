import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function safeImageSrc(src: string | undefined): boolean {
  if (!src) return false;
  return /^https?:\/\//i.test(src) || src.startsWith("/api/files/");
}

export function MarkdownPreview({ source }: { source: string }) {
  return (
    <div className="prose prose-sm max-w-none text-foreground dark:prose-invert">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer nofollow" />,
          img: ({ node: _node, src, alt }) =>
            typeof src === "string" && safeImageSrc(src) ? <img src={src} alt={alt ?? ""} loading="lazy" /> : null,
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
