import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';

interface TraceGuideProps {
  guide: string;
  description: string;
}

export const TraceGuide: React.FC<TraceGuideProps> = ({ guide }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="border-t border-[#30363d] bg-[#0d1117]">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#161b22] transition-colors"
      >
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-[#58a6ff]" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <span className="text-sm font-medium text-[#c9d1d9]">
            {isExpanded ? 'Hide' : 'Show'} Detailed Guide
          </span>
        </div>
        <div className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : 'rotate-0'}`}>
          <svg className="w-4 h-4 text-[#8b949e]" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </div>
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 max-h-96 overflow-y-auto">
          <div className="prose prose-invert prose-sm max-w-none">
            <ReactMarkdown
              components={{
                h1: ({node, ...props}) => <h1 className="text-xl font-bold text-[#c9d1d9] mt-4 mb-2" {...props} />,
                h2: ({node, ...props}) => <h2 className="text-lg font-bold text-[#c9d1d9] mt-3 mb-2" {...props} />,
                h3: ({node, ...props}) => <h3 className="text-md font-semibold text-[#c9d1d9] mt-2 mb-1" {...props} />,
                p: ({node, ...props}) => <p className="text-sm text-[#8b949e] mb-2 leading-relaxed" {...props} />,
                code: ({node, className, ...props}) =>
                  className ? (
                    <code className="block bg-[#161b22] text-[#c9d1d9] p-3 rounded-md my-2 overflow-x-auto text-xs font-mono border border-[#30363d]" {...props} />
                  ) : (
                    <code className="bg-[#161b22] text-[#c9d1d9] px-1.5 py-0.5 rounded text-xs font-mono border border-[#30363d]" {...props} />
                  ),
                ul: ({node, ...props}) => <ul className="list-disc list-inside text-[#8b949e] text-sm space-y-1 my-2" {...props} />,
                ol: ({node, ...props}) => <ol className="list-decimal list-inside text-[#8b949e] text-sm space-y-1 my-2" {...props} />,
                li: ({node, ...props}) => <li className="text-sm text-[#8b949e]" {...props} />,
                strong: ({node, ...props}) => <strong className="text-[#c9d1d9] font-semibold" {...props} />,
                em: ({node, ...props}) => <em className="text-[#c9d1d9] italic" {...props} />,
                blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-[#58a6ff] pl-3 my-2 text-[#8b949e] italic" {...props} />,
              }}
            >
              {guide}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
};
