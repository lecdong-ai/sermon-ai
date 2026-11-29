interface MarkdownRendererProps {
  content: string
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  if (!content) return null

  const lines = content.split('\n')
  const elements: React.ReactNode[] = []
  let key = 0

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]

    // H3 Heading
    if (line.startsWith('### ')) {
      elements.push(
        <h3
          key={key++}
          className="font-editorial text-[1.15rem] sm:text-[1.25rem] font-semibold text-[#161614] tracking-[-0.015em] mt-9 mb-3"
        >
          {line.slice(4)}
        </h3>
      )
      continue
    }

    // H2 Heading
    if (line.startsWith('## ')) {
      elements.push(
        <div key={key++} className="mt-12 mb-4 pt-2 flex items-center gap-3">
          <div className="w-[3px] h-5 bg-[#2F483B] shrink-0" aria-hidden="true" />
          <h2 className="font-editorial text-[1.3rem] sm:text-[1.5rem] text-[#161614] font-medium tracking-[-0.02em]">
            {line.slice(3)}
          </h2>
        </div>
      )
      continue
    }

    // H1 Heading
    if (line.startsWith('# ')) {
      elements.push(
        <div key={key++} className="mt-12 mb-5 pb-3 border-b border-[#E6E2D9]">
          <h1 className="font-editorial text-[1.5rem] sm:text-[1.8rem] text-[#161614] font-medium tracking-[-0.02em]">
            {line.slice(2)}
          </h1>
        </div>
      )
      continue
    }

    // Bullet list
    if (line.startsWith('- ') || line.startsWith('* ')) {
      const listItems: string[] = [line.slice(2)]
      while (
        i + 1 < lines.length &&
        (lines[i + 1].startsWith('- ') || lines[i + 1].startsWith('* '))
      ) {
        i++
        listItems.push(lines[i].slice(2))
      }
      elements.push(
        <ul
          key={key++}
          className="my-6 space-y-2.5 pl-5 list-disc marker:text-[#2F483B] text-[16px] text-[#161614]/90 leading-[1.8]"
        >
          {listItems.map((item, li) => (
            <li key={li}>{item}</li>
          ))}
        </ul>
      )
      continue
    }

    // Blockquote
    if (line.startsWith('> ')) {
      const quoteLines: string[] = [line.slice(2)]
      while (i + 1 < lines.length && lines[i + 1].startsWith('> ')) {
        i++
        quoteLines.push(lines[i].slice(2))
      }
      elements.push(
        <blockquote
          key={key++}
          className="my-8 border-l-2 border-[#2F483B] pl-5 sm:pl-6 py-1.5 space-y-2"
        >
          {quoteLines.map((ql, qi) => (
            <p
              key={qi}
              className="font-editorial text-[16.5px] sm:text-[17.5px] text-[#57534E] leading-[1.8]"
            >
              {ql}
            </p>
          ))}
        </blockquote>
      )
      continue
    }

    // Horizontal rule
    if (line.trim() === '---' || line.trim() === '***') {
      elements.push(<hr key={key++} className="my-10 border-t border-[#E6E2D9]" />)
      continue
    }

    // Empty line
    if (line.trim() === '') {
      continue
    }

    // Regular paragraph
    elements.push(
      <p
        key={key++}
        className="text-[16px] sm:text-[16.5px] text-[#161614]/90 leading-[1.85] mb-6 break-keep"
      >
        {line}
      </p>
    )
  }

  return <div className="qt-content">{elements}</div>
}
