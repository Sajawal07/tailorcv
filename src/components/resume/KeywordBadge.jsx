import Badge from '../ui/Badge'

export default function KeywordBadge({ keywords = [], type = 'added' }) {
  if (!keywords.length) {
    return (
      <p className="text-text-secondary text-sm italic">No keywords found</p>
    )
  }

  return (
    <div className="flex flex-wrap gap-2">
      {keywords.map((keyword, i) => (
        <Badge key={i} variant={type === 'added' ? 'success' : 'error'}>
          {keyword}
        </Badge>
      ))}
    </div>
  )
}
