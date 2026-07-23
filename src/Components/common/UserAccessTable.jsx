import { Trash2 } from "lucide-react";
import { getRoleLabel, getUserLabel } from "../../lib/userDisplay.js";
import StatusLabel from "./StatusLabel.jsx";

export default function UserAccessTable({
  users,
  currentUserId,
  onRequestDelete,
}) {
  return (
    <div className="campaign-list-scrollbar hidden max-h-[calc(100dvh-300px)] overflow-auto rounded-lg bg-white shadow dark:bg-slate-900 xl:block">
      <table className="w-full min-w-[860px]">
        <thead className="bg-gray-100 dark:bg-slate-800">
          <tr>
            <th className="p-4 text-left">Name</th>
            <th className="p-4 text-left">Email</th>
            <th className="p-4 text-left">Role</th>
            <th className="p-4 text-center">Status</th>
            <th className="p-4 text-center">Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => {
            const isSelf = user.id === currentUserId;
            const userLabel = getUserLabel(user);

            return (
              <tr
                key={user.id}
                className="border-t border-gray-100 hover:bg-gray-50 dark:border-slate-800 dark:hover:bg-slate-800/70"
              >
                <td className="p-4 font-semibold text-gray-900 dark:text-slate-100">
                  {userLabel}
                  {isSelf && (
                    <span className="ml-2 text-xs font-medium text-gray-400 dark:text-slate-500">
                      (You)
                    </span>
                  )}
                </td>
                <td className="max-w-64 break-all p-4 text-sm font-medium text-gray-600 dark:text-slate-300">
                  {user.email || user.username}
                </td>
                <td className="p-4">{getRoleLabel(user.role)}</td>
                <td className="p-4 text-center">
                  <StatusLabel status="active" />
                </td>
                <td className="p-4">
                  <div className="flex justify-center gap-2">
                    {user.role === "superadmin" ? (
                      <span className="rounded-lg bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-500 dark:bg-slate-800 dark:text-slate-300">
                        No Action
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onRequestDelete(user)}
                        className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                        aria-label="Delete user"
                        title="Delete user"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

