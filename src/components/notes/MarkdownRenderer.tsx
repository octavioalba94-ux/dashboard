import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Copy, Check } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
}

const PreBlock: React.FC<React.HTMLAttributes<HTMLPreElement>> = ({ children, ...props }) => {
  const [copied, setCopied] = useState(false);

  const extractText = (node: React.ReactNode): string => {
    if (typeof node === 'string') return node;
    if (Array.isArray(node)) return node.map(extractText).join('');
    if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
      return extractText(node.props.children);
    }
    return '';
  };

  const handleCopy = () => {
    const codeText = extractText(children);
    navigator.clipboard.writeText(codeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="relative group my-4 rounded-xl overflow-hidden border border-slate-800/80 dark:border-white/10 bg-slate-950 shadow-md">
      <button
        type="button"
        onClick={handleCopy}
        className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-mono font-medium bg-slate-800/90 hover:bg-indigo-600 text-slate-200 transition opacity-80 group-hover:opacity-100"
      >
        {copied ? (
          <>
            <Check className="w-3 h-3 text-emerald-400" />
            <span>Copiado</span>
          </>
        ) : (
          <>
            <Copy className="w-3 h-3" />
            <span>Copiar</span>
          </>
        )}
      </button>
      <pre className="p-4 text-[13px] overflow-x-auto font-mono text-slate-100 leading-relaxed" {...props}>
        {children}
      </pre>
    </div>
  );
};

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  return (
    <div className="max-w-none text-slate-700 dark:text-slate-200 text-[15px] leading-7">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          h1: ({ ...props }) => (
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-5 mb-3 pb-2 border-b border-slate-900/10 dark:border-white/10" {...props} />
          ),
          h2: ({ ...props }) => (
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-5 mb-2.5 pb-1 border-b border-slate-900/5 dark:border-white/10" {...props} />
          ),
          h3: ({ ...props }) => (
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mt-4 mb-2" {...props} />
          ),
          p: ({ ...props }) => <p className="leading-7 mb-3 text-slate-700 dark:text-slate-300" {...props} />,
          ul: ({ ...props }) => <ul className="list-disc list-inside space-y-1.5 my-2.5 text-slate-700 dark:text-slate-300" {...props} />,
          ol: ({ ...props }) => <ol className="list-decimal list-inside space-y-1.5 my-2.5 text-slate-700 dark:text-slate-300" {...props} />,
          li: ({ ...props }) => <li className="text-slate-700 dark:text-slate-300" {...props} />,
          a: ({ ...props }) => <a className="text-indigo-600 dark:text-indigo-400 underline hover:opacity-80" target="_blank" rel="noopener noreferrer" {...props} />,
          blockquote: ({ ...props }) => (
            <blockquote className="border-l-4 border-indigo-500 liquid-glass-subtle px-4 py-2.5 my-3 rounded-r-xl text-slate-700 dark:text-slate-300 italic" {...props} />
          ),
          table: ({ ...props }) => (
            <div className="overflow-x-auto my-4 border border-slate-900/10 dark:border-white/10 rounded-xl">
              <table className="w-full text-left text-sm border-collapse" {...props} />
            </div>
          ),
          th: ({ ...props }) => (
            <th className="bg-slate-900/5 dark:bg-white/5 p-3 font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-900/10 dark:border-white/10" {...props} />
          ),
          td: ({ ...props }) => (
            <td className="p-3 border-b border-slate-900/5 dark:border-white/5 text-slate-700 dark:text-slate-300" {...props} />
          ),
          pre: ({ children, ...props }) => <PreBlock {...props}>{children}</PreBlock>,
          code: ({ className, children, ...props }) => {
            const isInline = !className;
            if (isInline) {
              return (
                <code
                  className="px-1.5 py-0.5 rounded-md bg-slate-900/8 dark:bg-white/10 text-indigo-700 dark:text-indigo-300 font-mono text-[13px]"
                  {...props}
                >
                  {children}
                </code>
              );
            }
            return (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
