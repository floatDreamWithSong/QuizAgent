export default function ErrorLine({ error }: { error: string }) {
  return <div className='bg-red-500/30 ml-4 p-2 rounded'>{error}</div>
}
