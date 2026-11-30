import { Trash2, AlertCircle, Inbox } from 'lucide-react'
import { fetchMessages, deleteMessage } from '../../lib/api'
import { useToast } from '../../context/ToastContext'
import { formatDate } from '../../lib/format'
import useAdminData from '../../components/admin/useAdminData'
import Spinner from '../../components/ui/Spinner'
import StateMessage from '../../components/ui/StateMessage'

export default function AdminMessages() {
  const toast = useToast()
  const { data, loading, error, reload } = useAdminData(fetchMessages)

  if (loading && !data) return <Spinner />
  if (error) return <StateMessage icon={AlertCircle} title="Something went wrong" text={error} actionLabel="Try again" onAction={reload} />
  if (data.length === 0) return <StateMessage icon={Inbox} title="No messages yet" text="Messages sent from the Contact page will appear here." />

  const remove = async (id) => {
    try {
      await deleteMessage(id)
      toast.success('Message deleted.')
      reload()
    } catch (e) {
      toast.error(e.message)
    }
  }

  return (
    <ul className="space-y-4">
      {data.map((m) => (
        <li key={m.id} className="rounded-card bg-white p-5 ring-1 ring-forest/5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-bold">{m.name}</p>
              <p className="text-sm text-charcoal/60">
                <a href={`mailto:${m.email}`} className="text-forest underline underline-offset-4">{m.email}</a>
                {m.phone && <> - <a href={`tel:${m.phone.replace(/\s/g, '')}`} className="text-forest underline underline-offset-4">{m.phone}</a></>}
              </p>
              <p className="text-xs text-charcoal/50">{formatDate(m.created_at)}</p>
            </div>
            <button onClick={() => remove(m.id)} aria-label={`Delete message from ${m.name}`} className="rounded-full p-2.5 text-red-600 hover:bg-red-50"><Trash2 className="h-5 w-5" /></button>
          </div>
          <p className="mt-4 whitespace-pre-line leading-relaxed text-charcoal/80">{m.message}</p>
        </li>
      ))}
    </ul>
  )
}
