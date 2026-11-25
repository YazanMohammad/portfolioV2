import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "@/styles/project.css";

function safeImage(src: string | undefined): src is string {
  if (!src || /[\u0000-\u0020\u007f-\u009f\\]/.test(src)) return false;
  try {
    const decoded = decodeURIComponent(src);
    if (/[\u0000-\u0020\u007f-\u009f\\]/.test(decoded)) return false;
    if (/^https:\/\//i.test(src)) return new URL(src).protocol === "https:";
    if (!/^\/api\/files\/[A-Za-z0-9_.!~*'()%-]+$/.test(src)) return false;
    return !decoded.split("/").some((part) => part === "." || part === "..");
  } catch {
    return false;
  }
}

export function Markdown({ source }: { source: string }) {
  return (
    <div className="markdown stack-5">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
        h1: ({ children }) => <h2>{children}</h2>,
        h2: ({ children }) => <h3>{children}</h3>,
        h3: ({ children }) => <h4>{children}</h4>,
        a: ({ href, children, title }) => <a href={href || undefined} title={title} rel="noopener noreferrer">{children}</a>,
        pre: ({ children }) => <pre className="markdown-code">{children}</pre>,
        img: ({ src, alt, title }) => safeImage(src) ? <img src={src} alt={alt ?? ""} title={title} loading="lazy" decoding="async" /> : null,
      }}>{source}</ReactMarkdown>
    </div>
  );
}
