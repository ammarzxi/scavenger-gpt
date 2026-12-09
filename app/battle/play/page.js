import PlayForm from './PlayForm'

export default async function PlayPage({ searchParams }) {
  const { code } = await searchParams
  return <PlayForm initialCode={code ?? ''} />
}