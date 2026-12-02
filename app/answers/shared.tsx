import type { ReactNode } from "react"
import data from "@/content/answers.json"
import { answerHubPath } from "@/lib/answer-paths"
import { answerStructuredData } from "@/lib/answer-seo"
import "./answers.css"

type Answer = (typeof data.answers)[number]

export function AnswersHero({ answer, children }: { answer?: Answer; children: ReactNode }) {
  return (
    <header className={answer ? "phero answers-hero answer-detail-hero" : "phero answers-hero"}>
      <div className="dots" aria-hidden="true" />
      <div className="wrap">
        <div className="phero-c">
          <nav className="crumb" aria-label="Breadcrumb">
            <a href="/">Home</a><i aria-hidden="true">/</i>
            {answer ? <>
              <a href={answerHubPath}>All questions</a><i aria-hidden="true">/</i>
              <span aria-current="page" aria-label={answer.question}>{answer.number}</span>
            </> : <span aria-current="page">Answers</span>}
          </nav>
          {children}
        </div>
      </div>
    </header>
  )
}

export function AnswerStructuredData({ answer }: { answer?: Answer }) {
  const json = JSON.stringify(answerStructuredData(answer)).replace(/</g, "\\u003c")
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
