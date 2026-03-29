export default function StatsRow({ stats }) {
  const items = [
    { label: 'Conversations', value: stats?.totalConversations ?? '—' },
    { label: 'Contacts Reached', value: stats?.contactsReached ?? '—' },
    { label: 'Avg Length', value: stats?.avgDuration ?? '—' },
  ]

  return (
    <div className="grid grid-cols-3 gap-2">
      {items.map((item) => (
        <div key={item.label} className="bg-white rounded-xl border border-light-gray p-3 text-center">
          <div className="text-xl font-bold text-navy">{item.value}</div>
          <div className="text-[10px] text-mid-gray uppercase tracking-wider mt-0.5">{item.label}</div>
        </div>
      ))}
    </div>
  )
}
