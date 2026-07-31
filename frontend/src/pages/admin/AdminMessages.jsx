import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Mail, MailOpen, Trash2, Inbox } from "lucide-react";
import { contactService } from "../../services";
import { getApiError } from "../../services/api";
import { TableSkeleton } from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import Pagination from "../../components/ui/Pagination";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { formatRelative } from "../../utils/format";

export default function AdminMessages() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
  const status = searchParams.get("status") || "";

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(null);

  const fetchMessages = () => {
    setLoading(true);
    setError(null);
    const params = { page, limit: 8 };
    if (status === "unread") params.status = status;
    contactService
      .all(params)
      .then((res) => setResult(res))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  };

  useEffect(fetchMessages, [page, status]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    setSearchParams(next);
  };

  const toggleRead = async (message) => {
    try {
      await contactService.setRead(message._id, !message.isRead);
      fetchMessages();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const remove = async (id) => {
    try {
      await contactService.remove(id);
      toast.success("Message deleted");
      if (expanded === id) setExpanded(null);
      fetchMessages();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const unreadCount = result?.data.filter((m) => !m.isRead).length || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Messages</h1>
        <p className="mt-1 text-sm text-ink-soft">
          {unreadCount ? `${unreadCount} unread from the contact form.` : "Nothing new from the contact form."}
        </p>
      </div>

      <div className="flex gap-2">
        {[
          { value: "", label: "All" },
          { value: "unread", label: "Unread" },
        ].map((s) => (
          <button
            key={s.value}
            onClick={() => setParam("status", s.value)}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
              status === s.value ? "bg-ink text-paper" : "bg-white border border-ink/15 text-ink-soft hover:border-ink/30"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={4} />
      ) : error ? (
        <ErrorState error={error} onRetry={fetchMessages} />
      ) : result.data.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="Inbox zero"
          description={status === "unread" ? "All caught up — no unread messages." : "Messages from the contact page will land here."}
        />
      ) : (
        <ul className="space-y-3">
          {result.data.map((message) => (
            <li
              key={message._id}
              className={`overflow-hidden rounded-xl border bg-white shadow-soft transition-colors ${
                message.isRead ? "border-ink/8" : "border-flame/40"
              }`}
            >
              <button
                className="flex w-full items-center gap-4 px-5 py-4 text-left"
                onClick={() => setExpanded((v) => (v === message._id ? null : message._id))}
                aria-expanded={expanded === message._id}
              >
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
                    message.isRead ? "bg-paper-dark text-ink-faint" : "bg-flame-ghost text-flame"
                  }`}
                >
                  {message.isRead ? <MailOpen size={16} /> : <Mail size={16} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {message.subject}
                    {!message.isRead && <span className="ml-2 inline-block size-2 rounded-full bg-flame align-middle" aria-label="Unread" />}
                  </p>
                  <p className="truncate text-xs text-ink-faint">
                    {message.name} · {message.email} · {formatRelative(message.createdAt)}
                  </p>
                </div>
              </button>

              {expanded === message._id && (
                <div className="animate-fade-in border-t border-ink/8 bg-paper/40 px-5 py-4">
                  <p className="whitespace-pre-line text-sm leading-relaxed text-ink-soft">{message.body}</p>
                  <div className="mt-4 flex gap-2">
                    <a
                      href={`mailto:${message.email}?subject=Re: ${encodeURIComponent(message.subject)}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-xs font-medium text-paper transition-colors hover:bg-ink/85"
                    >
                      <Mail size={13} aria-hidden /> Reply by email
                    </a>
                    <button
                      onClick={() => toggleRead(message)}
                      className="rounded-lg border border-ink/15 px-3.5 py-2 text-xs font-medium text-ink-soft transition-colors hover:border-ink/35"
                    >
                      {message.isRead ? "Mark as unread" : "Mark as read"}
                    </button>
                    <ConfirmDialog
                      trigger={({ open }) => (
                        <button
                          onClick={open}
                          className="rounded-lg border border-red-200 px-3.5 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                        >
                          <Trash2 size={13} className="mr-1 inline" aria-hidden />
                          Delete
                        </button>
                      )}
                      title="Delete this message?"
                      description="The message will be removed permanently."
                      confirmLabel="Delete"
                      onConfirm={() => remove(message._id)}
                    />
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {result && (
        <Pagination
          page={page}
          totalPages={result.meta.totalPages}
          onChange={(p) => setParam("page", p)}
        />
      )}
    </div>
  );
}
