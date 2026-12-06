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

export function MathText({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  const segments = React.useMemo(() => parseMathSegments(text), [text]);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.type === 'text') {
          return <React.Fragment key={idx}>{seg.content}</React.Fragment>;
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
              key={idx}
              className="my-2 block overflow-x-auto text-center"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return (
          <span
            key={idx}
            className="inline-block align-baseline"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </span>
  );
}
