import { useEffect, useState } from 'react'
import { Bell, Check, Mail, MailOpen, Trash2, X } from 'lucide-react'

export type AppNotification = {
  id: string
  title: string
  body: string
  at: string
  read: boolean
}

type Props = {
  open: boolean
  onClose: () => void
  notifications: AppNotification[]
  onUpdate: (next: AppNotification[]) => void
  onMarkRead?: (id?: string) => void
}

export default function NotificationsPanel({
  open,
  onClose,
  notifications,
  onUpdate,
  onMarkRead,
}: Props) {
  const [tab, setTab] = useState<'new' | 'read'>('new')
  const [active, setActive] = useState<AppNotification | null>(null)

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const unread = notifications.filter((n) => !n.read)
  const read = notifications.filter((n) => n.read)
  const list = tab === 'new' ? unread : read

  function markAllRead() {
    onUpdate(notifications.map((n) => ({ ...n, read: true })))
    onMarkRead?.()
  }

  function markRead(id: string) {
    onUpdate(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    )
    onMarkRead?.(id)
  }

  function openNotification(n: AppNotification) {
    setActive(n)
    if (!n.read) markRead(n.id)
  }

  function remove(id: string) {
    onUpdate(notifications.filter((n) => n.id !== id))
  }

  function removeAllRead() {
    onUpdate(notifications.filter((n) => !n.read))
  }

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-[1100] bg-black/40 backdrop-blur-[2px]"
        aria-label="Bildirishnomalarni yopish"
        onClick={onClose}
      />
      <div
        className="fixed left-1/2 top-1/2 z-[1110] w-[min(calc(100vw-2rem),26rem)] -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-[0_24px_60px_rgba(15,23,42,0.18)] sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="notif-panel-title"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Bell className="size-5" strokeWidth={2} />
            </span>
            <h2
              id="notif-panel-title"
              className="truncate text-xl font-bold tracking-tight text-slate-900"
            >
              Bildirishnomalar
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 active:scale-95"
            aria-label="Yopish"
          >
            <X className="size-5" strokeWidth={2} />
          </button>
        </div>

        <div className="mb-4 flex gap-2">
          <button
            type="button"
            onClick={() => setTab('new')}
            className={`flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl px-3 text-sm font-semibold transition ${
              tab === 'new'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-blue-50 text-blue-600 hover:bg-blue-100/80'
            }`}
          >
            <Mail className="size-[18px] shrink-0" strokeWidth={2} />
            <span>Yangi</span>
            <span
              className={`flex size-6 items-center justify-center rounded-full text-xs font-bold ${
                tab === 'new'
                  ? 'bg-white text-slate-500'
                  : 'bg-slate-300 text-white'
              }`}
            >
              {unread.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab('read')}
            className={`flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl px-3 text-sm font-semibold transition ${
              tab === 'read'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-blue-50 text-blue-600 hover:bg-blue-100/80'
            }`}
          >
            <MailOpen className="size-[18px] shrink-0" strokeWidth={2} />
            <span>O&apos;qilgan</span>
            <span
              className={`flex size-6 items-center justify-center rounded-full text-xs font-bold ${
                tab === 'read'
                  ? 'bg-white text-slate-500'
                  : 'bg-slate-400 text-white'
              }`}
            >
              {read.length}
            </span>
          </button>
        </div>

        {unread.length > 0 && tab === 'new' ? (
          <button
            type="button"
            onClick={markAllRead}
            className="mb-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-100/70 active:scale-[0.99]"
          >
            <Check className="size-[18px]" strokeWidth={2.5} />
            Hammasini ko&apos;rildi
          </button>
        ) : null}

        {read.length > 0 && tab === 'read' ? (
          <button
            type="button"
            onClick={removeAllRead}
            className="mb-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 active:scale-[0.99]"
          >
            <Trash2 className="size-[18px]" strokeWidth={2} />
            O&apos;qilganlarni hammasini o&apos;chirish
          </button>
        ) : null}

        <div className="max-h-[min(50dvh,320px)] space-y-3 overflow-y-auto overscroll-contain pr-1">
          {list.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              {tab === 'new'
                ? 'Yangi bildirishnomalar yo‘q.'
                : 'O‘qilgan bildirishnomalar yo‘q.'}
            </p>
          ) : tab === 'new' ? (
            list.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => openNotification(n)}
                className="w-full rounded-2xl border border-blue-100 bg-white p-4 text-left transition hover:border-blue-200 hover:bg-blue-50/40 active:scale-[0.99]"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="mt-1.5 size-2 shrink-0 rounded-full bg-blue-600"
                      aria-hidden
                    />
                    <span className="font-bold text-slate-900">{n.title}</span>
                  </div>
                  <time
                    className="shrink-0 text-xs font-medium text-slate-500"
                    dateTime={n.at}
                  >
                    {n.at}
                  </time>
                </div>
                <p className="mb-3 pl-4 text-[15px] leading-snug text-slate-700">
                  {n.body}
                </p>
                <p className="pl-4 text-sm font-medium text-blue-600">O&apos;qish uchun bosing</p>
              </button>
            ))
          ) : (
            list.map((n) => (
              <div
                key={n.id}
                className="rounded-2xl border border-blue-100 bg-white p-4 transition hover:border-blue-200 hover:bg-slate-50/60"
              >
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <span className="w-2 shrink-0" aria-hidden />
                    <button
                      type="button"
                      onClick={() => openNotification(n)}
                      className="truncate text-left font-bold text-slate-900 hover:text-blue-700"
                    >
                      {n.title}
                    </button>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <time
                      className="text-xs font-medium text-slate-500"
                      dateTime={n.at}
                    >
                      {n.at}
                    </time>
                    <button
                      type="button"
                      onClick={() => remove(n.id)}
                      className="flex size-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 active:scale-95"
                      aria-label="Bildirishnomani o‘chirish"
                    >
                      <Trash2 className="size-[18px]" strokeWidth={2} />
                    </button>
                  </div>
                </div>
                <p className="pl-4 text-[15px] leading-snug text-slate-700">{n.body}</p>
              </div>
            ))
          )}
        </div>
      </div>
      {active ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-[1120] bg-black/30"
            onClick={() => setActive(null)}
            aria-label="Bildirishnoma popup yopish"
          />
          <div
            className="fixed left-1/2 top-1/2 z-[1130] w-[min(calc(100vw-2.5rem),28rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-5 shadow-[0_24px_60px_rgba(15,23,42,0.25)]"
            role="dialog"
            aria-modal="true"
            aria-label="Bildirishnoma tafsiloti"
          >
            <div className="mb-2 flex items-start justify-between gap-3">
              <h3 className="text-lg font-bold text-slate-900">{active.title}</h3>
              <button
                type="button"
                onClick={() => setActive(null)}
                className="rounded-lg border border-slate-200 px-2 py-1 text-sm text-slate-600"
              >
                Yopish
              </button>
            </div>
            <p className="mb-4 whitespace-pre-wrap text-[15px] leading-relaxed text-slate-700">
              {active.body}
            </p>
            <p className="text-xs text-slate-500">{active.at}</p>
          </div>
        </>
      ) : null}
    </>
  )
}
