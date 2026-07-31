import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Search, ShieldCheck, ShieldOff, Trash2, UserRoundX } from "lucide-react";
import { userService } from "../../services";
import { useDebounce } from "../../hooks/useDebounce";
import { getApiError } from "../../services/api";
import { TableSkeleton } from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import Pagination from "../../components/ui/Pagination";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import { formatDate } from "../../utils/format";
import { useAuth } from "../../context/AuthContext";

export default function AdminUsers() {
  const { profile: me } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
  const role = searchParams.get("role") || "";

  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 350);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchUsers = () => {
    setLoading(true);
    setError(null);
    const params = { page, limit: 10 };
    if (role) params.role = role;
    if (debouncedQuery.trim()) params.search = debouncedQuery.trim();
    userService
      .all(params)
      .then((res) => setResult(res))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  };

  useEffect(fetchUsers, [page, role, debouncedQuery]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    setSearchParams(next);
  };

  const toggleRole = async (user) => {
    try {
      await userService.setRole(user._id, user.role === "admin" ? "user" : "admin");
      toast.success(
        user.role === "admin" ? `${user.name} is no longer an admin` : `${user.name} is now an admin`
      );
      fetchUsers();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const toggleStatus = async (user) => {
    try {
      await userService.setStatus(user._id, !user.isActive);
      toast.success(
        user.isActive ? `${user.name}'s account deactivated` : `${user.name}'s account reactivated`
      );
      fetchUsers();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const remove = async (user) => {
    try {
      await userService.remove(user._id);
      toast.success(`${user.name} removed (bookings and reviews cleaned up)`);
      fetchUsers();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight">Users</h1>
        <p className="mt-1 text-sm text-ink-soft">Manage members, roles and account status.</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or email…"
            className="w-full rounded-xl border border-ink/15 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-flame focus:outline-none focus:ring-2 focus:ring-flame/25"
          />
        </div>
        <div className="flex gap-2">
          {[
            { value: "", label: "All" },
            { value: "user", label: "Users" },
            { value: "admin", label: "Admins" },
          ].map((s) => (
            <button
              key={s.value}
              onClick={() => setParam("role", s.value)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                role === s.value ? "bg-ink text-paper" : "bg-white border border-ink/15 text-ink-soft hover:border-ink/30"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={6} cols={5} />
      ) : error ? (
        <ErrorState error={error} onRetry={fetchUsers} />
      ) : result.data.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No users found"
          description={debouncedQuery || role ? "Try a different search or filter." : "New sign-ups will appear here."}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-ink/8 bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink/8 bg-paper/60 text-xs uppercase tracking-wider text-ink-faint">
                  <th className="px-4 py-3 font-medium">Member</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/6">
                {result.data.map((user) => {
                  const isMe = user._id === me?._id;
                  return (
                    <tr key={user._id} className={`transition-colors hover:bg-paper/40 ${!user.isActive ? "opacity-60" : ""}`}>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={user.name} photoURL={user.photoURL} size={32} />
                          <div className="min-w-0">
                            <p className="max-w-44 truncate font-medium">
                              {user.name}
                              {isMe && <span className="ml-1.5 text-xs font-normal text-ink-faint">(you)</span>}
                            </p>
                            <p className="max-w-44 truncate text-xs text-ink-faint">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge className={user.role === "admin" ? "bg-ink text-paper" : "bg-paper-dark text-ink-soft"}>
                          {user.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-ink-soft">{formatDate(user.createdAt)}</td>
                      <td className="px-4 py-3.5">
                        <Badge className={user.isActive ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"} dot>
                          {user.isActive ? "Active" : "Deactivated"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => toggleRole(user)}
                            disabled={isMe}
                            className="rounded-lg p-2 text-ink-faint transition-colors hover:bg-paper-dark hover:text-ink disabled:opacity-30"
                            title={isMe ? "You can't change your own role" : user.role === "admin" ? "Remove admin" : "Make admin"}
                            aria-label={`${user.role === "admin" ? "Remove admin" : "Make admin"} for ${user.name}`}
                          >
                            {user.role === "admin" ? <ShieldOff size={15} /> : <ShieldCheck size={15} />}
                          </button>
                          <button
                            onClick={() => toggleStatus(user)}
                            disabled={isMe}
                            className="rounded-lg p-2 text-ink-faint transition-colors hover:bg-amber-50 hover:text-amber-700 disabled:opacity-30"
                            title={isMe ? "You can't deactivate yourself" : user.isActive ? "Deactivate account" : "Reactivate account"}
                            aria-label={`${user.isActive ? "Deactivate" : "Reactivate"} ${user.name}`}
                          >
                            <UserRoundX size={15} />
                          </button>
                          <ConfirmDialog
                            trigger={({ open }) => (
                              <button
                                onClick={open}
                                disabled={isMe}
                                className="rounded-lg p-2 text-ink-faint transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                                title={isMe ? "You can't delete yourself" : "Delete user"}
                                aria-label={`Delete ${user.name}`}
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                            title="Delete this user?"
                            description={`${user.name} will be removed along with their bookings and reviews. This can't be undone.`}
                            confirmLabel="Delete user"
                            onConfirm={() => remove(user)}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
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
