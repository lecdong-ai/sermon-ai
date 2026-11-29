interface BibleQuoteBlockProps {
  text: string
  reference?: string
}

export function BibleQuoteBlock({ text, reference }: BibleQuoteBlockProps) {
  if (!text) return null

  // Split long bible text into verses for better readability
  const sentences = text.split(/(?<=\.\s)/).filter((s) => s.trim())

  return (
    <blockquote className="my-10 bg-[#F4F1EA] border-l-2 border-[#2F483B] rounded-r-md px-6 sm:px-8 py-6 sm:py-7 space-y-4">
      <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#2F483B]">
        SCRIPTURE READING · 오늘의 본문
      </p>

      <div className="space-y-2.5">
        {sentences.map((sentence, i) => (
          <p
            key={i}
            className="font-editorial text-[16.5px] sm:text-[18px] leading-[1.85] text-[#161614] break-keep"
          >
            {sentence.trim()}
          </p>
        ))}
      </div>

      {reference && (
        <footer className="pt-3 border-t border-[#E6E2D9] flex items-center justify-end">
          <cite className="not-italic font-editorial text-[13.5px] text-[#57534E] font-medium">
            — {reference}
          </cite>
        </footer>
      )}
    </blockquote>
  )
}
