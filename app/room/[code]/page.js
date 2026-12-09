import Lobby from './Lobby'

export default async function RoomPage({ params }) {
  const { code } = await params
  return <Lobby code={code.toUpperCase()} />
}