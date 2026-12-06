'use client';

import katex from 'katex';
import React from 'react';

interface Segment {
  type: 'text' | 'inline' | 'display';
  content: string;
}

function parseMathSegments(input: string): Segment[] {
  const segments: Segment[] = [];
  let i = 0;
  let textStart = 0;

  while (i < input.length) {
    if (input[i] === '$') {
      const isDisplay = input[i + 1] === '$';
      const delim = isDisplay ? '$$' : '$';
      const exprStart = i + delim.length;
      const exprEnd = input.indexOf(delim, exprStart);

      if (exprEnd !== -1) {
        if (i > textStart) {
          segments.push({ type: 'text', content: input.slice(textStart, i) });
        }
        segments.push({
          type: isDisplay ? 'display' : 'inline',
          content: input.slice(exprStart, exprEnd),
        });
        i = exprEnd + delim.length;
        textStart = i;
        continue;
      }
    }
    i += 1;
  }

  if (textStart < input.length) {
    segments.push({ type: 'text', content: input.slice(textStart) });
  }
  return segments;
}

function renderPlainWithBold(text: string, keyPrefix: string): React.ReactNode {
  if (!text.includes('**')) {
    return text;
  }
  const parts = text.split(/(\*\*[^*\n]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={`${keyPrefix}-t-${idx}`}>{part}</React.Fragment>;
  });
}

function renderLine(line: string, lineKey: string): React.ReactNode {
  const segments = parseMathSegments(line);
  return segments.map((seg, idx) => {
    if (seg.type === 'text') {
      return (
        <React.Fragment key={`${lineKey}-${idx}`}>
          {renderPlainWithBold(seg.content, `${lineKey}-${idx}`)}
        </React.Fragment>
      );
    }
    const html = katex.renderToString(seg.content, {
      displayMode: seg.type === 'display',
      throwOnError: false,
      strict: 'ignore',
      trust: false,
    });
    if (seg.type === 'display') {
      return (
        <span
          key={`${lineKey}-${idx}`}
          className="my-2 block overflow-x-auto text-center"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }
    return (
      <span
        key={`${lineKey}-${idx}`}
        className="inline-block align-baseline"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  });
}

export function MathText({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const lines = React.useMemo(() => text.split('\n'), [text]);

  if (lines.length === 1) {
    return <span className={className}>{renderLine(lines[0], 'l0')}</span>;
  }

  return (
    <div className={className}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return null;
        return (
          <div key={idx} className="mt-1.5 first:mt-0">
            {renderLine(line, `l${idx}`)}
          </div>
        );
      })}
    </div>
  );
}
