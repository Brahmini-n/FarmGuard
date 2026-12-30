import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Ban,
  CheckCircle2,
  CloudRain,
  Droplets,
  Loader2,
  PawPrint,
  RefreshCw,
  ScanSearch,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../data/farmData';
import {
  adminFetchSystemActivity,
  adminFetchUsersAndOverview,
  adminUpdateUserAccountStatus,
  adminUpdateUserRole,
  logSystemActivity,
} from '../../lib/farmFirestore';
import type {
  AccountStatus,
  AdminUserSummary,
  Language,
  SystemActivityEntry,
  UserRole,
} from '../../types/farmguard';

interface AdminPageProps {
  language: Language;
}

export function AdminPage({ language }: AdminPageProps) {
  const { profile: currentAdmin, isAdmin } = useAuth();
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [activities, setActivities] = useState<SystemActivityEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'farmer' | 'admin'>('all');
  const [busyUid, setBusyUid] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const [userRows, activityRows] = await Promise.all([
        adminFetchUsersAndOverview(),
        adminFetchSystemActivity(),
      ]);
      setUsers(userRows);
      setActivities(activityRows);
    } catch (err) {
      setError(
        err instanceof Error && err.message.includes('permissions')
          ? 'Admin access is required to view registered users and system activity.'
          : 'Could not load admin dashboard data. Please try refreshing.'
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleToggleStatus = async (row: AdminUserSummary) => {
    if (!currentAdmin || row.profile.uid === currentAdmin.uid) return;
    const nextStatus: AccountStatus =
      row.profile.accountStatus === 'active' ? 'suspended' : 'active';
    setBusyUid(row.profile.uid);
    setError(null);
    try {
      await adminUpdateUserAccountStatus(row.profile.uid, nextStatus);
      setUsers((prev) =>
        prev.map((item) =>
          item.profile.uid === row.profile.uid
            ? {
                ...item,
                profile: { ...item.profile, accountStatus: nextStatus },
              }
            : item
        )
      );
      await logSystemActivity({
        actorUid: currentAdmin.uid,
        actorName: currentAdmin.fullName,
        action: 'ACCOUNT_STATUS_CHANGE',
        detail: `Set ${row.profile.email} to ${nextStatus}.`,
      });
      const updatedActivity = await adminFetchSystemActivity();
      setActivities(updatedActivity);
    } catch {
      setError('Failed to update user account status. Please retry.');
    } finally {
      setBusyUid(null);
    }
  };

  const handleToggleRole = async (row: AdminUserSummary) => {
    if (!currentAdmin || row.profile.uid === currentAdmin.uid) return;
    const nextRole: UserRole = row.profile.role === 'admin' ? 'farmer' : 'admin';
    setBusyUid(row.profile.uid);
    setError(null);
    try {
      await adminUpdateUserRole(row.profile.uid, nextRole);
      setUsers((prev) =>
        prev.map((item) =>
          item.profile.uid === row.profile.uid
            ? {
                ...item,
                profile: { ...item.profile, role: nextRole },
              }
            : item
        )
      );
      await logSystemActivity({
        actorUid: currentAdmin.uid,
        actorName: currentAdmin.fullName,
        action: 'ROLE_CHANGE',
        detail: `Changed ${row.profile.email} role to ${nextRole}.`,
      });
      const updatedActivity = await adminFetchSystemActivity();
      setActivities(updatedActivity);
    } catch {
      setError('Failed to update user role. Please retry.');
    } finally {
      setBusyUid(null);
    }
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.profile.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.profile.fullName.toLowerCase().includes(q) ||
        u.profile.email.toLowerCase().includes(q) ||
        u.profile.village.toLowerCase().includes(q) ||
        u.profile.state.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  const metrics = useMemo(() => {
    let active = 0;
    let suspended = 0;
    let totalAlerts = 0;
    let unackAlerts = 0;
    let totalReports = 0;
    let animalActiveCount = 0;
    let rainActiveCount = 0;

    for (const u of users) {
      if (u.profile.accountStatus === 'active') active += 1;
      else suspended += 1;
      totalAlerts += u.alertCount;
      unackAlerts += u.unacknowledgedCount;
      totalReports += u.reportCount;
      if (u.farmState?.animalDetected) animalActiveCount += 1;
      if (u.farmState?.rainDetected) rainActiveCount += 1;
    }

    return {
      totalUsers: users.length,
      active,
      suspended,
      totalAlerts,
      unackAlerts,
      totalReports,
      animalActiveCount,
      rainActiveCount,
    };
  }, [users]);

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl border border-red-200 p-8">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-700 mx-auto flex items-center justify-center mb-4">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="font-display text-xl font-bold text-[#1A241E]">
            Admin Access Required
          </h1>
          <p className="text-sm text-[#506055] mt-2">
            This management console is strictly restricted to verified
            FarmGuard administrators.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#7F5539] mb-1 inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>Protected Administrator Console</span>
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1A241E] tracking-tight">
            FarmGuard Admin Dashboard
          </h1>
          <p className="text-sm text-[#506055] mt-1">
            Monitor registered farmers, manage account access, review system
            activity, and check overall sensor & alert status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadData()}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#23533E] text-white text-xs font-semibold disabled:opacity-60 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800 flex items-start gap-2.5"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Overall Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E1E6DE] p-5">
          <div className="flex items-center justify-between text-[#1B4332]">
            <Users className="w-5 h-5" />
            <span className="text-xs font-semibold text-[#506055]">
              {metrics.active} active
            </span>
          </div>
          <div className="font-mono text-3xl font-bold text-[#1A241E] tabular-nums mt-3">
            {loading ? '—' : metrics.totalUsers}
          </div>
          <div className="text-xs text-[#506055] mt-1">Registered Users</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E1E6DE] p-5">
          <div className="flex items-center justify-between text-red-700">
            <PawPrint className="w-5 h-5" />
            <span className="text-xs font-semibold text-[#506055]">
              {metrics.unackAlerts} unreviewed
            </span>
          </div>
          <div className="font-mono text-3xl font-bold text-[#1A241E] tabular-nums mt-3">
            {loading ? '—' : metrics.totalAlerts}
          </div>
          <div className="text-xs text-[#506055] mt-1">Total Farm Alerts</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E1E6DE] p-5">
          <div className="flex items-center justify-between text-[#2D6A4F]">
            <ScanSearch className="w-5 h-5" />
            <span className="text-xs font-semibold text-[#506055]">
              AI screening
            </span>
          </div>
          <div className="font-mono text-3xl font-bold text-[#1A241E] tabular-nums mt-3">
            {loading ? '—' : metrics.totalReports}
          </div>
          <div className="text-xs text-[#506055] mt-1">Disease Reports</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E1E6DE] p-5">
          <div className="flex items-center justify-between text-amber-700">
            <CloudRain className="w-5 h-5" />
            <span className="text-xs font-semibold text-[#506055]">
              {metrics.suspended} suspended
            </span>
          </div>
          <div className="font-mono text-lg font-bold text-[#1A241E] tabular-nums mt-3">
            {loading
              ? '—'
              : `${metrics.animalActiveCount} Animal · ${metrics.rainActiveCount} Rain`}
          </div>
          <div className="text-xs text-[#506055] mt-1">
            Active Field Conditions
          </div>
        </div>
      </div>

      {/* Users Management Table */}
      <section className="bg-white rounded-2xl border border-[#E1E6DE] overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[#E1E6DE] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A241E]">
              Registered Accounts & Sensor Status
            </h2>
            <p className="text-xs text-[#506055] mt-0.5">
              Suspend or reactivate farmer accounts and inspect live monitoring
              totals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B7A70] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, village..."
                className="pl-9 pr-3 py-2 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-xs text-[#1A241E] focus:outline-none focus:bg-white focus:border-[#2D6A4F]"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) =>
                setRoleFilter(e.target.value as 'all' | 'farmer' | 'admin')
              }
              aria-label="Filter users by role"
              className="px-3 py-2 rounded-xl border border-[#DCE1D9] bg-[#F7F8F5] text-xs font-medium text-[#1A241E] focus:outline-none focus:border-[#2D6A4F]"
            >
              <option value="all">All Roles</option>
              <option value="farmer">Farmers</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-sm text-[#506055]">
            <Loader2 className="w-4 h-4 animate-spin text-[#1B4332]" />
            <span>Loading registered accounts...</span>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#506055]">
            No users match your current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="bg-[#F7F8F5] border-b border-[#E1E6DE] text-[11px] font-semibold uppercase tracking-wide text-[#506055]">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Location & Mobile</th>
                  <th className="py-3 px-4">Role / Status</th>
                  <th className="py-3 px-4">Sensor Snapshot</th>
                  <th className="py-3 px-4">Alerts / Reports</th>
                  <th className="py-3 px-4 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF1EC] text-sm">
                {filteredUsers.map((row) => {
                  const isSelf = row.profile.uid === currentAdmin?.uid;
                  const busy = busyUid === row.profile.uid;
                  return (
                    <tr key={row.profile.uid} className="hover:bg-[#FAFBF9]">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#1A241E]">
                          {row.profile.fullName}
                          {isSelf && (
                            <span className="ml-1.5 text-[11px] text-[#2D6A4F] font-normal">
                              (You)
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#506055]">
                          {row.profile.email}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-[#506055]">
                        <div>
                          {[row.profile.village, row.profile.state]
                            .filter(Boolean)
                            .join(', ') || '—'}
                        </div>
                        <div className="font-mono mt-0.5 tabular-nums">
                          {row.profile.mobile || 'No mobile'}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-col items-start gap-1">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                              row.profile.role === 'admin'
                                ? 'bg-[#7F5539]/15 text-[#6B442A]'
                                : 'bg-[#E7F3EC] text-[#1B4332]'
                            }`}
                          >
                            {row.profile.role === 'admin' ? 'Admin' : 'Farmer'}
                          </span>
                          <span
                            className={`text-[11px] font-semibold inline-flex items-center gap-1 ${
                              row.profile.accountStatus === 'active'
                                ? 'text-[#2D6A4F]'
                                : 'text-red-700'
                            }`}
                          >
                            {row.profile.accountStatus === 'active' ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <Ban className="w-3 h-3" />
                            )}
                            {row.profile.accountStatus}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-[#506055]">
                        {row.farmState ? (
                          <div className="space-y-0.5">
                            <div className="inline-flex items-center gap-1 font-mono tabular-nums text-[#1A241E]">
                              <Droplets className="w-3.5 h-3.5 text-[#1D5B6E]" />
                              {row.farmState.moisturePct}% ({row.farmState.mode})
                            </div>
                            <div className="text-[11px]">
                              {row.farmState.animalDetected ? (
                                <span className="text-red-700 font-semibold">
                                  Animal Alert
                                </span>
                              ) : (
                                <span>No Animal</span>
                              )}{' '}
                              ·{' '}
                              {row.farmState.rainDetected ? (
                                <span className="text-amber-800 font-semibold">
                                  Rain Active
                                </span>
                              ) : (
                                <span>Dry</span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[#7A877E]">Not initialized</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-[#1A241E]">
                        <div>
                          {row.alertCount} alerts{' '}
                          <span className="text-[#506055]">
                            ({row.unacknowledgedCount} open)
                          </span>
                        </div>
                        <div className="text-[#506055] mt-0.5">
                          {row.reportCount} disease reports
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        {isSelf ? (
                          <span className="text-xs text-[#7A877E]">
                            Current Admin
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleToggleRole(row)}
                              className="px-2.5 py-1.5 rounded-lg border border-[#DCE1D9] bg-white hover:bg-[#F7F8F5] text-xs font-semibold text-[#1A241E] disabled:opacity-50 cursor-pointer"
                            >
                              {row.profile.role === 'admin'
                                ? 'Set Farmer'
                                : 'Make Admin'}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleToggleStatus(row)}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold disabled:opacity-50 cursor-pointer ${
                                row.profile.accountStatus === 'active'
                                  ? 'bg-red-50 border border-red-200 text-red-700 hover:bg-red-100'
                                  : 'bg-[#E7F3EC] border border-[#CBE3D4] text-[#1B4332] hover:bg-[#D5ECDE]'
                              }`}
                            >
                              {row.profile.accountStatus === 'active'
                                ? 'Suspend'
                                : 'Activate'}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* System Activity Log */}
      <section className="bg-white rounded-2xl border border-[#E1E6DE] overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-[#E1E6DE] flex items-center gap-2.5">
          <Activity className="w-5 h-5 text-[#1B4332]" />
          <div>
            <h2 className="font-display text-lg font-bold text-[#1A241E]">
              Recent System Activity
            </h2>
            <p className="text-xs text-[#506055]">
              Immutable audit log of logins, registrations, scans, and admin
              actions.
            </p>
          </div>
        </div>

        {activities.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#506055]">
            No activity events recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-[#EEF1EC] max-h-[420px] overflow-y-auto">
            {activities.map((ev) => (
              <div
                key={ev.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <span className="px-2 py-0.5 rounded bg-[#F0F3EE] text-[#1B4332] font-mono font-bold text-[11px] shrink-0">
                    {ev.action}
                  </span>
                  <div>
                    <span className="font-semibold text-[#1A241E]">
                      {ev.actorName}
                    </span>
                    <span className="text-[#506055]"> — {ev.detail}</span>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-[#6B7A70] tabular-nums shrink-0">
                  {formatDateTime(ev.createdAt, language)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
