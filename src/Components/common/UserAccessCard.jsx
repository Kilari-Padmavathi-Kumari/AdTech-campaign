import { Trash2 } from "lucide-react";
import { getRoleLabel, getUserLabel } from "../../lib/userDisplay.js";
import StatusLabel from "./StatusLabel.jsx";

export default function UserAccessCard({
  user,
  currentUserId,
  onRequestDelete,
}) {
  const isSelf = user.id === currentUserId;
  const userLabel = getUserLabel(user);

  return (
    <article className="min-w-0 rounded-lg bg-white p-4 shadow dark:bg-slate-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="max-w-full break-words text-base font-bold sm:text-lg">
            {userLabel}
            {isSelf && (
              <span className="ml-2 text-xs font-medium text-gray-400 dark:text-slate-500">
                (You)
              </span>
            )}
          </p>
          <p className="mt-1 break-all text-sm font-medium text-gray-600 dark:text-slate-300">
            {user.email || user.username}
          </p>
        </div>

        <StatusLabel status="active" className="w-fit shrink-0" />
      </div>

      <div className="mt-4 flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-slate-800">
        <span className="text-xs text-gray-500 dark:text-slate-400">Role</span>
        <span className="text-sm font-semibold">{getRoleLabel(user.role)}</span>
      </div>

      <div className="mt-4">
        {user.role === "superadmin" ? (
          <span className="block rounded-lg bg-gray-50 px-3 py-2 text-center text-sm font-semibold text-gray-500 dark:bg-slate-800 dark:text-slate-300">
            No Action
          </span>
        ) : (
          <button
            type="button"
            onClick={() => onRequestDelete(user)}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <Trash2 size={16} />
            Delete
          </button>
        )}
      </div>
    </article>
  );
}

