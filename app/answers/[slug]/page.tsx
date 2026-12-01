import { notFound } from "next/navigation"
import data from "@/content/answers.json"
import { answerHubPath, answerPath } from "@/lib/answer-paths"
import { answerMetadata } from "@/lib/answer-seo"
import { AnswersHero, AnswerStructuredData } from "../shared"

type Props = { params: Promise<{ slug: string }> }
const { answers } = data
export const dynamicParams = false

export function generateStaticParams() {
  return answers.map(({ slug }) => ({ slug }))
}

function getAnswer(slug: string) {
  return answers.find(answer => answer.slug === slug) ?? notFound()
}

export async function generateMetadata({ params }: Props) {
  return answerMetadata(getAnswer((await params).slug))
}

export default async function AnswerPage({ params }: Props) {
  const answer = getAnswer((await params).slug)
  const index = answers.indexOf(answer)
  const previous = answers[index - 1]
  const next = answers[index + 1]
  const path = answerPath(answer.slug)

  return <>
    <AnswersHero answer={answer}>
      <div className="answer-heading-meta">
        <span className="answer-tag">{answer.category}</span>
        <code>n8ndevelopers.com{path}</code>
      </div>
      <h1>{answer.question}</h1>
    </AnswersHero>
    <div className="wrap answers-content answer-detail-grid">
      <div>
        <section className="card answer-short" aria-labelledby="short-answer">
          <img className="answer-icon" src={answer.icon} width="54" height="54" alt="" />
          <h2 id="short-answer" className="answer-label">Short answer</h2>
          <p>{answer.answer}</p>
          <div className="ctas">
            <a className="btn btn-p" href="/contact">Book a process review</a>
            <a className="btn btn-s" href={answerHubPath}>All {answers.length} questions</a>
          </div>
        </section>
        <section className="answer-related" aria-labelledby="related-questions">
          <h2 className="answer-label" id="related-questions">Related questions</h2>
          <div className="answer-related-grid">
            {answer.related.map(slug => {
              const related = getAnswer(slug)
              return (
                <a key={slug} href={answerPath(slug)} className="card answer-related-card">
                  <span className="answer-number">{related.number}</span>
                  <strong>{related.question}</strong>
                  <span className="lnk">Open page</span>
                </a>
              )
            })}
          </div>
        </section>
        <nav className="answer-pagination" aria-label="Question navigation">
          {previous && <a rel="prev" href={answerPath(previous.slug)}>← Previous question</a>}
          {next && <a rel="next" href={answerPath(next.slug)}>Next question →</a>}
        </nav>
      </div>
      <aside className="card answer-meta" aria-labelledby="about-answer">
        <h2 id="about-answer" className="answer-label">About this answer</h2>
        <dl>
          <div><dt>Intent</dt><dd>{answer.category}</dd></div>
          {answer.alsoShownOn && <div><dt>Also shown on</dt><dd>{answer.alsoShownOn}</dd></div>}
          <div><dt>Schema</dt><dd>FAQPage</dd></div>
          <div><dt>Length</dt><dd>{answer.wordCount} words</dd></div>
          <div><dt>Slug</dt><dd><code>{path}</code></dd></div>
        </dl>
      </aside>
    </div>
    <AnswerStructuredData answer={answer} />
  </>
}
