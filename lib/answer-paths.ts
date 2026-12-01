export const answerHubPath = "/answers"

export function answerPath(slug: string) {
  return `${answerHubPath}/${slug}`
}
