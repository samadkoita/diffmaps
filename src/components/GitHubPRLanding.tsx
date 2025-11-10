import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface PRInfo {
  owner: string;
  repo: string;
  prNumber?: string;
  commitSha?: string;
}

const GitHubPRLanding: React.FC = () => {
  const [prUrl, setPrUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const navigate = useNavigate();

  const parsePRUrl = (url: string): PRInfo | null => {
    // Supports formats:
    // 1. PR: https://github.com/owner/repo/pull/123
    // 2. PR Commit: https://github.com/owner/repo/pull/123/commits/abc123...
    // 3. Direct commit: https://github.com/owner/repo/commit/abc123...

    // Try PR with commit first
    let match = url.match(/github\.com\/([^\/]+)\/([^\/]+)\/pull\/(\d+)\/commits\/([a-f0-9]+)/);
    if (match) {
      return {
        owner: match[1],
        repo: match[2],
        prNumber: match[3],
        commitSha: match[4],
      };
    }

    // Try regular PR
    match = url.match(/github\.com\/([^\/]+)\/([^\/]+)\/pull\/(\d+)/);
    if (match) {
      return {
        owner: match[1],
        repo: match[2],
        prNumber: match[3],
      };
    }

    // Try direct commit
    match = url.match(/github\.com\/([^\/]+)\/([^\/]+)\/commit\/([a-f0-9]+)/);
    if (match) {
      return {
        owner: match[1],
        repo: match[2],
        commitSha: match[3],
      };
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setProgress([]);
    setIsAnalyzing(false);

    const prInfo = parsePRUrl(prUrl);
    if (!prInfo) {
      setError('Invalid GitHub URL. Supported formats: PR (pull/123), PR commit (pull/123/commits/abc...), or direct commit (commit/abc...)');
      return;
    }

    setLoading(true);
    setIsAnalyzing(true);
    setProgress(prev => [...prev, 'Validating GitHub PR...']);

    try {
      const response = await fetch('/api/process-github-pr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(prInfo),
      });

      if (!response.ok) {
        // For streaming responses, we can't parse JSON on error
        throw new Error(`Failed to process PR: ${response.status} ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response body');
      }

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = JSON.parse(line.slice(6));

            if (data.type === 'progress') {
              setProgress(prev => [...prev, data.message]);
            } else if (data.type === 'error') {
              throw new Error(data.message);
            } else if (data.type === 'complete') {
              setProgress(prev => [...prev, 'Analysis complete! Redirecting...']);
              setTimeout(() => {
                navigate(`/diffmap/${data.workspace_name}`);
              }, 1000);
            }
          }
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      setError(errorMessage);
      setProgress(prev => [...prev, `Error: ${errorMessage}`]);
      setIsAnalyzing(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] flex flex-col">
      {/* Header */}
      <header className="border-b border-[#30363d] bg-[#161b22]">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-end">
            <div className="flex items-center gap-3">
              <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 3L5 6.99h3V14h2V6.99h3L9 3zm7 14.01V10h-2v7.01h-3L15 21l4-3.99h-3z"/>
              </svg>
              <div>
                <h1 className="text-xl font-semibold text-white">DiffMaps</h1>
                <p className="text-xs text-[#8b949e]">AI-Powered Code Change Analysis</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-6 py-16 max-w-4xl">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white mb-4">
            Analyze Pull Requests
          </h2>
          <p className="text-lg text-[#8b949e] max-w-2xl mx-auto">
            Understand code changes with AI-generated trace maps, visualizations, and comprehensive diff analysis
          </p>
        </div>

        {/* Input Card */}
        <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-8 mb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="prUrl" className="block text-sm font-medium text-[#c9d1d9] mb-3">
                GitHub URL (PR, PR Commit, or Commit)
              </label>
              <input
                type="text"
                id="prUrl"
                value={prUrl}
                onChange={(e) => setPrUrl(e.target.value)}
                placeholder="https://github.com/owner/repo/pull/123 or .../commit/abc123"
                className="w-full px-4 py-3 bg-[#0d1117] border border-[#30363d] rounded-md text-[#c9d1d9] placeholder-[#6e7681] focus:outline-none focus:ring-2 focus:ring-[#1f6feb] focus:border-transparent font-mono text-sm"
                disabled={loading}
                required
              />
            </div>

            {/* Info Banner */}
            {!isAnalyzing && (
              <div className="bg-[#0d1117] border border-[#30363d] rounded-md p-4">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-[#58a6ff] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[#c9d1d9] mb-1">Public Repositories Only</p>
                    <p className="text-sm text-[#8b949e]">
                      Currently limited to public GitHub repositories. Private repository support is planned for a future release.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !prUrl.trim()}
              className="w-full bg-[#238636] hover:bg-[#2ea043] text-white py-3 px-4 rounded-md font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-[#238636] focus:ring-offset-2 focus:ring-offset-[#161b22]"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing...
                </span>
              ) : (
                'Analyze Pull Request'
              )}
            </button>
          </form>

          {/* Progress Display */}
          {progress.length > 0 && (
            <div className="mt-6 bg-[#0d1117] border border-[#30363d] rounded-md overflow-hidden">
              <div className="px-4 py-3 border-b border-[#30363d] flex items-center gap-2">
                <div className="flex items-center gap-2">
                  {isAnalyzing && (
                    <div className="w-2 h-2 bg-[#3fb950] rounded-full animate-pulse"></div>
                  )}
                  <span className="text-xs font-medium text-[#8b949e] uppercase tracking-wide">
                    {isAnalyzing ? 'Processing' : 'Complete'}
                  </span>
                </div>
              </div>
              <div className="px-4 py-3 max-h-64 overflow-y-auto space-y-2">
                {progress.map((msg, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-sm">
                    <svg className="w-4 h-4 text-[#58a6ff] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                    <span className="text-[#c9d1d9] font-mono text-xs">{msg}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="mt-6 bg-[#0d1117] border border-[#f85149] rounded-md overflow-hidden">
              <div className="px-4 py-3 border-b border-[#f85149] flex items-center gap-2">
                <svg className="w-4 h-4 text-[#f85149]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-sm font-medium text-[#f85149]">Error</span>
              </div>
              <div className="px-4 py-3">
                <p className="text-sm text-[#c9d1d9]">{error}</p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#30363d] bg-[#161b22]">
        <div className="container mx-auto px-6 py-4">
          <p className="text-xs text-[#8b949e] text-center">
            Powered by Claude AI • Built for understanding code changes
          </p>
        </div>
      </footer>
    </div>
  );
};

export default GitHubPRLanding;
