import { useState } from "react";

import AddUserFormModal from "../components/AddUserFormModal.jsx";

export default function UserManagement() {
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);

  return (
    <div className="mx-auto flex min-h-full min-w-0 max-w-7xl flex-col overflow-x-hidden p-3 sm:p-4 lg:p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            Roles &amp; Access
          </p>
          <h1 className="text-2xl font-bold sm:text-3xl">User Management</h1>
        </div>

        <button
          type="button"
          onClick={() => setIsAddUserOpen(true)}
          className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow transition hover:bg-emerald-700"
        >
          Add User
        </button>
      </div>

      {isAddUserOpen && <AddUserFormModal onClose={() => setIsAddUserOpen(false)} />}
    </div>
  );
}

