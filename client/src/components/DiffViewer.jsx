import { useState } from 'react';

export default function DiffViewer({ files }) {
  const [expandedFiles, setExpandedFiles] = useState(new Set([0]));

  const toggleFile = (index) => {
    setExpandedFiles(prev => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const parsePatch = (patch) => {
    if (!patch) return [];
    return patch.split('\n').map((line, i) => {
      let type = 'context';
      if (line.startsWith('+')) type = 'addition';
      else if (line.startsWith('-')) type = 'deletion';
      return { content: line, type, lineNum: i + 1 };
    });
  };

  const statusIcons = {
    added: { icon: '+', color: 'var(--accent-emerald)' },
    modified: { icon: '~', color: 'var(--accent-amber)' },
    removed: { icon: '-', color: 'var(--accent-rose)' },
    renamed: { icon: '→', color: 'var(--accent-violet)' },
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {files.map((file, idx) => {
        const isExpanded = expandedFiles.has(idx);
        const lines = parsePatch(file.patch);
        const st = statusIcons[file.status] || statusIcons.modified;

        return (
          <div key={idx} className="diff-viewer">
            <div className="diff-file-header" onClick={() => toggleFile(idx)}>
              <div className="diff-filename">
                <span style={{ color: st.color, fontWeight: 700, fontSize: 14 }}>{st.icon}</span>
                <span>{file.filename}</span>
                <span className={`badge ${file.status === 'added' ? 'badge-emerald' : file.status === 'removed' ? 'badge-rose' : 'badge-amber'}`}>
                  {file.status}
                </span>
              </div>
              <div className="diff-file-stats">
                <span style={{ color: 'var(--accent-emerald)' }}>+{file.additions}</span>
                <span style={{ color: 'var(--accent-rose)' }}>-{file.deletions}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: 12, marginLeft: 4 }}>
                  {isExpanded ? '▼' : '▶'}
                </span>
              </div>
            </div>
            {isExpanded && lines.length > 0 && (
              <div className="diff-content">
                {lines.map((line, i) => (
                  <div key={i} className={`diff-line ${line.type}`}>
                    <span className="diff-line-num">{line.lineNum}</span>
                    <span>{line.content}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
