import data from "@/content/answers.json"
import { answerPath } from "@/lib/answer-paths"
import { answerMetadata } from "@/lib/answer-seo"
import { AnswersHero, AnswerStructuredData } from "./shared"

export const metadata = answerMetadata()

export default function AnswersPage() {
  const { hub, answers } = data
  return <>
    <AnswersHero>
      <span className="eb">{hub.eyebrow}</span>
      <h1>{hub.heading} <span>{hub.headingAccent}</span></h1>
      <div className="answer-stats">
        {hub.stats.map(stat => <span key={stat.label}><b>{stat.value}</b> {stat.label}</span>)}
      </div>
    </AnswersHero>
    <div className="wrap answers-content">
      <ol className="answers-list">
        {answers.map(answer => (
          <li key={answer.slug}>
            <a className="card answer-card" href={answerPath(answer.slug)}>
              <div className="answer-card-top">
                <span className="answer-number">{answer.number}</span>
                <span className="answer-tag">{answer.category}</span>
                <figure className="ic">
                  <img src={answer.icon} width="58" height="58" alt="" loading="lazy" />
                </figure>
              </div>
              <h2>{answer.question}</h2>
              <p>{answer.answer}</p>
              <div className="answer-card-foot">
                <code>{answerPath(answer.slug)}</code>
                <span className="lnk">Open page</span>
              </div>
            </a>
          </li>
        ))}
      </ol>
      <p className="answers-note">{hub.note}</p>
    </div>
    <AnswerStructuredData />
  </>
}
