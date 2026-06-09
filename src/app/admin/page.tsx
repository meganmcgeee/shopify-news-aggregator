import { db } from "@/db";
import { trackedAccounts } from "@/db/schema";
import { addTrackedAccount, toggleAccountStatus, deleteAccount } from "./actions";
import { Trash2, UserPlus, Power, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const accounts = await db.query.trackedAccounts.findMany({
    orderBy: (table, { desc }) => [desc(table.createdAt)],
  });

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">Admin</h1>
            <p className="text-gray-600 mt-1 text-sm">Manage tracked X (Twitter) accounts</p>
          </div>
          <Link
            href="/"
            className="text-sm font-medium text-blue-600 hover:text-blue-500"
          >
            ← Back to News
          </Link>
        </header>

        {/* Add Account Form */}
        <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-blue-500" />
            Add New Account
          </h2>
          <form action={addTrackedAccount} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              name="handle"
              placeholder="X Handle (e.g. ShopifyDevs)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
              required
            />
            <input
              type="text"
              name="name"
              placeholder="Display Name (optional)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-sm"
            >
              Add
            </button>
          </form>
        </section>

        {/* Tracked Accounts List */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-gray-900 px-1">Currently Tracking</h2>
          {accounts.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-xl shadow-sm border border-gray-100">
              <p className="text-gray-500 text-sm italic">No accounts being tracked yet.</p>
            </div>
          ) : (
            accounts.map((account) => (
              <div
                key={account.id}
                className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  {account.isActive ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-gray-300" />
                  )}
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">
                      {account.name}
                    </h3>
                    <p className="text-xs text-gray-500">@{account.handle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <form action={toggleAccountStatus.bind(null, account.id, account.isActive)}>
                    <button
                      type="submit"
                      title={account.isActive ? "Deactivate" : "Activate"}
                      className={`p-2 rounded-lg transition-colors ${
                        account.isActive
                          ? "text-gray-400 hover:bg-gray-100"
                          : "text-blue-600 hover:bg-blue-50"
                      }`}
                    >
                      <Power className="w-4 h-4" />
                    </button>
                  </form>
                  <form action={deleteAccount.bind(null, account.id)}>
                    <button
                      type="submit"
                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
