import React, { useState, useMemo } from 'react';
import { useTraceability } from '../context/TraceabilityContext';
import { SystemUser, UserRole, PermissionMatrixItem } from '../types';
import {
  Lock,
  Search,
  Plus,
  MoreHorizontal,
  Check,
  Shield,
  UserCheck,
  KeyRound,
  FileText,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  X,
  ChevronRight,
  Filter,
  RefreshCw,
  Users,
  Settings2,
  History,
  ShieldCheck,
  Package,
  Cpu,
  Database,
  SlidersHorizontal,
  Save,
  RotateCcw,
  Info
} from 'lucide-react';

export interface RoleDefinition {
  role: UserRole;
  badgeColor: string;
  borderColor: string;
  bgColor: string;
  description: string;
  permissions: string[];
}

// Initial Role Definitions
const INITIAL_ROLE_DEFINITIONS: RoleDefinition[] = [
  {
    role: 'Admin',
    borderColor: 'border-red-500/80',
    bgColor: 'bg-red-50/20 dark:bg-red-950/20',
    badgeColor: 'bg-red-600 text-white',
    description: 'Full root access to system configurations, user provisioning, and encrypted logs.',
    permissions: [
      'User Creation',
      'Role Assignment',
      'System Master Edits',
      'Hard Delete Assets',
      'Audit Log Export',
      'Access PIN Reset',
      'Dispatch Overrides',
    ],
  },
  {
    role: 'Supervisor',
    borderColor: 'border-blue-500/80',
    bgColor: 'bg-blue-50/20 dark:bg-blue-950/20',
    badgeColor: 'bg-blue-600 text-white',
    description: 'Operational control of Area dispatch, material movements, and alert acknowledgments.',
    permissions: [
      'Dispatch Overrides',
      'Tracker Reassignment',
      'Shift Reports',
      'Zone Capacity Adjustments',
      'Log Movement',
      'View Floor Map',
    ],
  },
  {
    role: 'Operator',
    borderColor: 'border-emerald-500/80',
    bgColor: 'bg-emerald-50/20 dark:bg-emerald-950/20',
    badgeColor: 'bg-emerald-700 text-white',
    description: 'Plant floor terminal execution, asset scanning, BLE beacon tagging, and movement check-ins.',
    permissions: [
      'Barcode & RFID Scan',
      'Tag Material',
      'Log Movement',
      'View Floor Map',
    ],
  },
];

// Available Privileges Catalog Grouped by Domain
interface PrivilegeGroup {
  category: string;
  iconName: 'package' | 'cpu' | 'database' | 'shield';
  items: { id: string; label: string; desc: string }[];
}

const PRIVILEGE_CATALOG: PrivilegeGroup[] = [
  {
    category: 'Material & Traceability Operations',
    iconName: 'package',
    items: [
      { id: 'Barcode & RFID Scan', label: 'Barcode & RFID Scan', desc: 'Scan material QR, barcodes, and BLE beacons on plant floor terminals' },
      { id: 'Tag Material', label: 'Tag Material', desc: 'Pair hardware beacons/trackers to newly registered coils and billets' },
      { id: 'Log Movement', label: 'Log Movement', desc: 'Record manual transfer checks between plant sheds and storage bays' },
      { id: 'Dispatch Overrides', label: 'Dispatch Overrides', desc: 'Authorize high-priority outbound vehicle loading and gate clearance' },
      { id: 'Hard Delete Assets', label: 'Hard Delete Assets', desc: 'Permanently remove registered materials from the plant database' },
    ],
  },
  {
    category: 'Hardware & Plant Floor Fleet',
    iconName: 'cpu',
    items: [
      { id: 'Tracker Reassignment', label: 'Tracker Reassignment', desc: 'Reallocate battery-powered trackers between coils and inventory' },
      { id: 'Gateway Diagnostics', label: 'Gateway Diagnostics', desc: 'Access receiver ping latency, RSSI signal graphs, and battery telemetry' },
      { id: 'View Floor Map', label: 'View Floor Map', desc: 'Inspect live heatmaps, zone occupancies, and material pin locations' },
    ],
  },
  {
    category: 'Master Data & Plant Zones',
    iconName: 'database',
    items: [
      { id: 'Zone Capacity Adjustments', label: 'Zone Capacity Adjustments', desc: 'Modify safe stacking thresholds and area quarantine flags' },
      { id: 'System Master Edits', label: 'System Master Edits', desc: 'Update plant area boundaries, grade specs, and customer codes' },
      { id: 'Shift Reports', label: 'Shift Reports', desc: 'Generate and export dwell time analytics and shift bottleneck logs' },
    ],
  },
  {
    category: 'Security & Access Control',
    iconName: 'shield',
    items: [
      { id: 'User Creation', label: 'User Creation', desc: 'Invite new plant operators and assign employee identification numbers' },
      { id: 'Role Assignment', label: 'Role Assignment', desc: 'Promote or demote user authority levels across plant modules' },
      { id: 'Access PIN Reset', label: 'Access PIN Reset', desc: 'Issue temporary terminal authentication tokens and bypass PINs' },
      { id: 'Audit Log Export', label: 'Audit Log Export', desc: 'Export complete tamper-evident administrative action trails' },
    ],
  },
];

// Initial Users matching the user's reference screenshot
const INITIAL_USERS: SystemUser[] = [
  {
    id: 'usr-1',
    name: 'Surrenyar Name',
    employeeId: '200000:21',
    role: 'Supervisor',
    status: 'green_active',
    statusBadgeText: 'Green',
    department: 'Cold Rolling Mill (CRM)',
    email: 'surrenyar.n@tatasteel.com',
    assignedArea: 'Area A & Area B',
    lastLogin: 'Today, 08:30 AM',
  },
  {
    id: 'usr-2',
    name: 'Ashiya Name',
    employeeId: '200000:02',
    role: 'Operator',
    status: 'amber_standby',
    statusBadgeText: 'Green',
    department: 'Hot Strip Coil Yard',
    email: 'ashiya.n@tatasteel.com',
    assignedArea: 'Area B',
    lastLogin: 'Today, 07:45 AM',
  },
  {
    id: 'usr-3',
    name: 'Admin Name',
    employeeId: '200006:04',
    role: 'Admin',
    status: 'green_active',
    statusBadgeText: 'Green',
    department: 'System Architecture & Security',
    email: 'admin.sec@tatasteel.com',
    assignedArea: 'All Plant Areas (Global)',
    lastLogin: 'Active now',
  },
  {
    id: 'usr-4',
    name: 'Centia Name',
    employeeId: '200000:25',
    role: 'Operator',
    status: 'amber_standby',
    statusBadgeText: 'Green',
    department: 'Annealing & Processing Bay',
    email: 'centia.n@tatasteel.com',
    assignedArea: 'Area C',
    lastLogin: 'Yesterday, 11:15 PM',
  },
  {
    id: 'usr-5',
    name: 'Rajesh K. Sharma',
    employeeId: '200000:14',
    role: 'Supervisor',
    status: 'green_active',
    statusBadgeText: 'Green',
    department: 'Pre-Dispatch Staging Deck',
    email: 'rk.sharma@tatasteel.com',
    assignedArea: 'Area E',
    lastLogin: 'Today, 09:10 AM',
  },
];

// Initial Role Permissions Matrix matching user screenshot
const INITIAL_MATRIX: PermissionMatrixItem[] = [
  {
    id: 'matrix-1',
    rightsLabel: 'Access Rights',
    access: true,
    operate: true,
    admin: true,
    delete: true,
    template: true,
    escal: true,
  },
  {
    id: 'matrix-2',
    rightsLabel: 'Access Rights',
    access: true,
    operate: true,
    admin: true,
    delete: true,
    template: false,
    escal: false,
  },
  {
    id: 'matrix-3',
    rightsLabel: 'Access Rights',
    access: false,
    operate: false,
    admin: true,
    delete: true,
    template: true,
    escal: true,
  },
];

// Activity Logs Mock Data
const INITIAL_LOGS = [
  {
    id: 'log-1',
    user: 'Admin Name (200006:04)',
    action: 'Modified Role Permissions Matrix (Delete & Escal Rights)',
    timestamp: '22-Sep-2026 09:42:15',
    ip: '10.14.22.81',
    status: 'success',
  },
  {
    id: 'log-2',
    user: 'Surrenyar Name (200000:21)',
    action: 'Authorized Material Dispatch Override for TGS-2026-08-00847',
    timestamp: '22-Sep-2026 08:35:02',
    ip: '10.14.18.104',
    status: 'success',
  },
  {
    id: 'log-3',
    user: 'Ashiya Name (200000:02)',
    action: 'Assigned BLE Tag #BLE-TAG-00847 to Hot Rolled Coil',
    timestamp: '22-Sep-2026 07:50:41',
    ip: '10.14.19.12',
    status: 'success',
  },
  {
    id: 'log-4',
    user: 'Centia Name (200000:25)',
    action: 'Terminal Session Started at Shed Area C',
    timestamp: '21-Sep-2026 23:15:10',
    ip: '10.14.30.5',
    status: 'info',
  },
];

export const UserAccessMasterView: React.FC = () => {
  const { setActiveTab } = useTraceability();

  // Navigation Tabs state
  const [activeSubTab, setActiveSubTab] = useState<
    'user-management' | 'role-management' | 'permission-groups' | 'activity-logs'
  >('user-management');

  // Search filter
  const [searchTerm, setSearchTerm] = useState('');

  // Users State
  const [users, setUsers] = useState<SystemUser[]>(INITIAL_USERS);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [actionMenuOpenId, setActionMenuOpenId] = useState<string | null>(null);

  // Role Permissions Matrix State
  const [matrix, setMatrix] = useState<PermissionMatrixItem[]>(INITIAL_MATRIX);
  const [matrixSaveToast, setMatrixSaveToast] = useState(false);

  // Role Definitions State
  const [roleDefinitions, setRoleDefinitions] = useState<RoleDefinition[]>(INITIAL_ROLE_DEFINITIONS);

  // Configure Role Privileges Modal State
  const [configuringRole, setConfiguringRole] = useState<RoleDefinition | null>(null);
  const [activePrivileges, setActivePrivileges] = useState<string[]>([]);
  const [privilegeSearch, setPrivilegeSearch] = useState('');
  const [privilegeSaveSuccess, setPrivilegeSaveSuccess] = useState<string | null>(null);

  // Activity logs state (dynamic)
  const [activityLogs, setActivityLogs] = useState(INITIAL_LOGS);

  // Add User Modal state
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmpId, setNewUserEmpId] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('Operator');
  const [newUserDepartment, setNewUserDepartment] = useState('Cold Rolling Mill (CRM)');
  const [newUserStatus, setNewUserStatus] = useState<'green_active' | 'amber_standby'>('green_active');

  // Filtered Users based on search
  const filteredUsers = useMemo(() => {
    if (!searchTerm.trim()) return users;
    const q = searchTerm.toLowerCase();
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.employeeId.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        (u.department && u.department.toLowerCase().includes(q))
    );
  }, [users, searchTerm]);

  // Select all handler
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedUserIds(filteredUsers.map((u) => u.id));
    } else {
      setSelectedUserIds([]);
    }
  };

  // Toggle single user checkbox
  const handleToggleSelectUser = (id: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Toggle Matrix Cell Check
  const handleToggleMatrixCell = (
    rowId: string,
    field: 'access' | 'operate' | 'admin' | 'delete' | 'template' | 'escal'
  ) => {
    setMatrix((prev) =>
      prev.map((row) =>
        row.id === rowId ? { ...row, [field]: !row[field] } : row
      )
    );
    setMatrixSaveToast(true);
    setTimeout(() => setMatrixSaveToast(false), 2500);
  };

  // Open Configure Privileges Modal
  const handleOpenConfigurePrivileges = (roleDef: RoleDefinition) => {
    setConfiguringRole(roleDef);
    setActivePrivileges([...roleDef.permissions]);
    setPrivilegeSearch('');
  };

  // Toggle single privilege
  const handleTogglePrivilege = (privilegeId: string) => {
    setActivePrivileges((prev) =>
      prev.includes(privilegeId)
        ? prev.filter((p) => p !== privilegeId)
        : [...prev, privilegeId]
    );
  };

  // Select All Privileges
  const handleSelectAllPrivileges = () => {
    const allIds = PRIVILEGE_CATALOG.flatMap((cat) => cat.items.map((i) => i.id));
    setActivePrivileges(allIds);
  };

  // Clear All Privileges
  const handleClearAllPrivileges = () => {
    setActivePrivileges([]);
  };

  // Reset to Factory Default Privileges
  const handleResetToDefaultPrivileges = () => {
    if (!configuringRole) return;
    const defaultDef = INITIAL_ROLE_DEFINITIONS.find((r) => r.role === configuringRole.role);
    if (defaultDef) {
      setActivePrivileges([...defaultDef.permissions]);
    }
  };

  // Save Configured Privileges
  const handleSavePrivileges = () => {
    if (!configuringRole) return;

    // Update role definitions
    setRoleDefinitions((prev) =>
      prev.map((r) =>
        r.role === configuringRole.role
          ? { ...r, permissions: [...activePrivileges] }
          : r
      )
    );

    // Append to activity audit logs
    const newLog = {
      id: `log-${Date.now()}`,
      user: 'Admin Name (200006:04)',
      action: `Modified Role Privileges for ${configuringRole.role} (${activePrivileges.length} permissions active)`,
      timestamp: 'Today, Just now',
      ip: '10.14.22.81',
      status: 'success',
    };
    setActivityLogs((prev) => [newLog, ...prev]);

    const savedRole = configuringRole.role;
    setConfiguringRole(null);
    setPrivilegeSaveSuccess(`Privileges for ${savedRole} role saved successfully!`);
    setTimeout(() => setPrivilegeSaveSuccess(null), 3500);
  };

  // Add New User Submit
  const handleAddUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim()) return;

    const idNumber = Math.floor(10 + Math.random() * 89);
    const empId = newUserEmpId.trim() || `200000:${idNumber}`;

    const created: SystemUser = {
      id: `usr-${Date.now()}`,
      name: newUserName.trim(),
      employeeId: empId,
      role: newUserRole,
      status: newUserStatus,
      statusBadgeText: 'Green',
      department: newUserDepartment,
      email: `${newUserName.toLowerCase().replace(/\s+/g, '.')}@tatasteel.com`,
      assignedArea: 'Area A',
      lastLogin: 'Just registered',
    };

    setUsers((prev) => [created, ...prev]);
    setIsAddUserModalOpen(false);
    setNewUserName('');
    setNewUserEmpId('');
  };

  // Delete User
  const handleDeleteUser = (id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
    setSelectedUserIds((prev) => prev.filter((uid) => uid !== id));
    setActionMenuOpenId(null);
  };

  // Toggle User Status
  const handleToggleStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? {
              ...u,
              status: u.status === 'green_active' ? 'amber_standby' : 'green_active',
            }
          : u
      )
    );
    setActionMenuOpenId(null);
  };

  return (
    <div className="space-y-5 pb-16 animate-in fade-in duration-200">
      {/* 1. TOP BREADCRUMB & NAV */}
      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-sans">
        <button
          onClick={() => setActiveTab('dashboard')}
          className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer font-medium transition"
        >
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          Masters & Administration
        </span>
      </div>

      {/* 2. HEADER TITLE & ADMINISTRATOR BADGE */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Masters & Administration
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase bg-red-100 text-red-700 dark:bg-red-950/70 dark:text-red-400 border border-red-200 dark:border-red-900/60 shadow-2xs">
              <Lock className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
              ADMINISTRATOR
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure system masters, manage users, and control access
          </p>
        </div>
      </div>

      {/* 3. TABS & CONTROLS TOOLBAR (User Management | Role Management | Permission Groups | Activity Logs) */}
      <div className="bg-white dark:bg-[#0c2444] rounded-xl border border-slate-200 dark:border-[#173e6b] p-2.5 sm:p-3 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Sub Navigation Tabs without scroll */}
          <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
            <button
              onClick={() => setActiveSubTab('user-management')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition whitespace-nowrap cursor-pointer relative ${
                activeSubTab === 'user-management'
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/40 border-b-2 border-blue-600 dark:border-blue-400'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              User Management
            </button>

            <button
              onClick={() => setActiveSubTab('role-management')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition whitespace-nowrap cursor-pointer ${
                activeSubTab === 'role-management'
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/40 border-b-2 border-blue-600 dark:border-blue-400'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              Role Management
            </button>

            <button
              onClick={() => setActiveSubTab('permission-groups')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition whitespace-nowrap cursor-pointer ${
                activeSubTab === 'permission-groups'
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/40 border-b-2 border-blue-600 dark:border-blue-400'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              Permission Groups
            </button>

            <button
              onClick={() => setActiveSubTab('activity-logs')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition whitespace-nowrap cursor-pointer ${
                activeSubTab === 'activity-logs'
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/40 border-b-2 border-blue-600 dark:border-blue-400'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              Activity Logs
            </button>
          </div>

          {/* Right Action Tools: Search & Add New User Button */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-56 pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-800 transition"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={() => setIsAddUserModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-[#183a65] hover:bg-[#122e52] dark:bg-[#1a4478] dark:hover:bg-[#205292] text-white shadow-xs transition active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New User</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. TAB 1: USER MANAGEMENT (Table + Role Permissions Matrix) */}
      {activeSubTab === 'user-management' && (
        <div className="space-y-6">
          {/* USER MANAGEMENT TABLE */}
          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-[#173e6b] bg-white dark:bg-[#0c2444] shadow-xs">
            {/* Dark Navy Blue Table Header Banner */}
            <div className="bg-[#183a65] dark:bg-[#0a1e38] px-4 py-3 flex items-center justify-between">
              <h2 className="text-white font-bold text-sm tracking-wide">
                User Management Table
              </h2>
              {selectedUserIds.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-blue-200 font-mono">
                    {selectedUserIds.length} selected
                  </span>
                  <button
                    onClick={() => {
                      setUsers((prev) => prev.filter((u) => !selectedUserIds.includes(u.id)));
                      setSelectedUserIds([]);
                    }}
                    className="px-2 py-0.5 rounded bg-red-600/80 hover:bg-red-600 text-white text-[11px] font-semibold transition"
                  >
                    Delete Selected
                  </button>
                </div>
              )}
            </div>

            {/* Table Content */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#173e6b] bg-slate-50/90 dark:bg-[#0a1e36] text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    <th className="py-3 px-4 w-10">
                      <input
                        type="checkbox"
                        checked={
                          filteredUsers.length > 0 &&
                          selectedUserIds.length === filteredUsers.length
                        }
                        onChange={handleSelectAll}
                        className="rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                    </th>
                    <th className="py-3 px-4">Employee Name</th>
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-[#173e6b]/60">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No employees found matching &quot;{searchTerm}&quot;
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => {
                      const isSelected = selectedUserIds.includes(user.id);
                      return (
                        <tr
                          key={user.id}
                          className={`transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${
                            isSelected ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                          }`}
                        >
                          {/* Checkbox */}
                          <td className="py-3 px-4">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleSelectUser(user.id)}
                              className="rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 cursor-pointer"
                            />
                          </td>

                          {/* Employee Name + Visual Avatar */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              {/* Avatar Illustration matching the user reference screenshot */}
                              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700/80 border border-slate-200 dark:border-slate-600 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
                                <svg
                                  className="w-full h-full text-slate-400 dark:text-slate-300"
                                  viewBox="0 0 36 36"
                                  fill="none"
                                >
                                  {/* Hair */}
                                  <circle cx="18" cy="13" r="7" fill="#334155" />
                                  {/* Face */}
                                  <circle cx="18" cy="14" r="6" fill="#fcd34d" />
                                  {/* Suit / Body */}
                                  <path
                                    d="M8 34C8 28 12 25 18 25C24 25 28 28 28 34"
                                    fill="#1e293b"
                                  />
                                  {/* Tie */}
                                  <polygon points="18,25 16,30 18,34 20,30" fill="#dc2626" />
                                </svg>
                              </div>
                              <div>
                                <span className="font-semibold text-slate-800 dark:text-slate-100 text-xs block">
                                  {user.name}
                                </span>
                                {user.department && (
                                  <span className="text-[10px] text-slate-400 dark:text-slate-400 block truncate max-w-[200px]">
                                    {user.department}
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Employee ID */}
                          <td className="py-3 px-4 font-mono font-medium text-slate-800 dark:text-slate-200 text-xs">
                            {user.employeeId}
                          </td>

                          {/* Role Pill Badge */}
                          <td className="py-3 px-4">
                            {user.role === 'Supervisor' && (
                              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold text-white bg-blue-600 dark:bg-blue-500 shadow-2xs">
                                Supervisor
                              </span>
                            )}
                            {user.role === 'Operator' && (
                              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold text-white bg-[#227b46] dark:bg-emerald-600 shadow-2xs">
                                Operator
                              </span>
                            )}
                            {user.role === 'Admin' && (
                              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold text-white bg-red-600 dark:bg-red-500 shadow-2xs">
                                Admin
                              </span>
                            )}
                            {user.role === 'Inspector' && (
                              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold text-white bg-purple-600 shadow-2xs">
                                Inspector
                              </span>
                            )}
                            {user.role === 'Auditor' && (
                              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold text-white bg-slate-600 shadow-2xs">
                                Auditor
                              </span>
                            )}
                          </td>

                          {/* Status Pill Badge with colored Dot */}
                          <td className="py-3 px-4">
                            {user.status === 'green_active' ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                                Green
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
                                Green
                              </span>
                            )}
                          </td>

                          {/* Actions Three-dots Menu */}
                          <td className="py-3 px-4 text-right relative">
                            <button
                              onClick={() =>
                                setActionMenuOpenId(
                                  actionMenuOpenId === user.id ? null : user.id
                                )
                              }
                              className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                              title="Actions"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </button>

                            {/* Dropdown Menu */}
                            {actionMenuOpenId === user.id && (
                              <div className="absolute right-4 top-10 z-20 w-44 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg py-1 text-left animate-in fade-in zoom-in-95 duration-100">
                                <button
                                  onClick={() => handleToggleStatus(user.id)}
                                  className="w-full px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2"
                                >
                                  <RefreshCw className="w-3.5 h-3.5 text-blue-500" />
                                  <span>Toggle Status</span>
                                </button>
                                <button
                                  onClick={() => {
                                    alert(`Email sent to ${user.email} with reset PIN`);
                                    setActionMenuOpenId(null);
                                  }}
                                  className="w-full px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2"
                                >
                                  <KeyRound className="w-3.5 h-3.5 text-amber-500" />
                                  <span>Reset Access PIN</span>
                                </button>
                                <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
                                <button
                                  onClick={() => handleDeleteUser(user.id)}
                                  className="w-full px-3 py-1.5 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-2"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Revoke & Delete</span>
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ROLE PERMISSIONS MATRIX CARD */}
          <div className="bg-white dark:bg-[#0c2444] rounded-xl border border-slate-200 dark:border-[#173e6b] p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Role Permissions Matrix
                </h3>
                <span className="text-[11px] font-mono text-slate-400">
                  (Interactive access control)
                </span>
              </div>

              {matrixSaveToast && (
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 animate-in fade-in">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Matrix saved
                </span>
              )}
            </div>

            {/* Matrix Table with clean borders */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-slate-200 dark:border-slate-700 text-xs">
                <thead>
                  <tr className="bg-slate-50/90 dark:bg-[#0a1e36] text-slate-700 dark:text-slate-300 font-bold">
                    <th className="border border-slate-200 dark:border-slate-700 py-2.5 px-4 text-left w-48">
                      Rights
                    </th>
                    <th className="border border-slate-200 dark:border-slate-700 py-2.5 px-4 text-center">
                      Access
                    </th>
                    <th className="border border-slate-200 dark:border-slate-700 py-2.5 px-4 text-center">
                      Operate
                    </th>
                    <th className="border border-slate-200 dark:border-slate-700 py-2.5 px-4 text-center">
                      Admin
                    </th>
                    <th className="border border-slate-200 dark:border-slate-700 py-2.5 px-4 text-center">
                      Delete
                    </th>
                    <th className="border border-slate-200 dark:border-slate-700 py-2.5 px-4 text-center">
                      Templete
                    </th>
                    <th className="border border-slate-200 dark:border-slate-700 py-2.5 px-4 text-center">
                      Encal
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {matrix.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition"
                    >
                      {/* Rights Label */}
                      <td className="border border-slate-200 dark:border-slate-700 py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                        {row.rightsLabel}
                      </td>

                      {/* Access Checkbox Cell */}
                      <td className="border border-slate-200 dark:border-slate-700 py-3 px-4 text-center">
                        <button
                          onClick={() => handleToggleMatrixCell(row.id, 'access')}
                          className={`w-6 h-6 mx-auto rounded flex items-center justify-center transition cursor-pointer ${
                            row.access
                              ? 'text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700'
                              : 'text-slate-300 dark:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700/50'
                          }`}
                        >
                          {row.access ? (
                            <Check className="w-4 h-4 stroke-[2.5]" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                          )}
                        </button>
                      </td>

                      {/* Operate Checkbox Cell */}
                      <td className="border border-slate-200 dark:border-slate-700 py-3 px-4 text-center">
                        <button
                          onClick={() => handleToggleMatrixCell(row.id, 'operate')}
                          className={`w-6 h-6 mx-auto rounded flex items-center justify-center transition cursor-pointer ${
                            row.operate
                              ? 'text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700'
                              : 'text-slate-300 dark:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700/50'
                          }`}
                        >
                          {row.operate ? (
                            <Check className="w-4 h-4 stroke-[2.5]" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                          )}
                        </button>
                      </td>

                      {/* Admin Checkbox Cell */}
                      <td className="border border-slate-200 dark:border-slate-700 py-3 px-4 text-center">
                        <button
                          onClick={() => handleToggleMatrixCell(row.id, 'admin')}
                          className={`w-6 h-6 mx-auto rounded flex items-center justify-center transition cursor-pointer ${
                            row.admin
                              ? 'text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700'
                              : 'text-slate-300 dark:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700/50'
                          }`}
                        >
                          {row.admin ? (
                            <Check className="w-4 h-4 stroke-[2.5]" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                          )}
                        </button>
                      </td>

                      {/* Delete Checkbox Cell */}
                      <td className="border border-slate-200 dark:border-slate-700 py-3 px-4 text-center">
                        <button
                          onClick={() => handleToggleMatrixCell(row.id, 'delete')}
                          className={`w-6 h-6 mx-auto rounded flex items-center justify-center transition cursor-pointer ${
                            row.delete
                              ? 'text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700'
                              : 'text-slate-300 dark:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700/50'
                          }`}
                        >
                          {row.delete ? (
                            <Check className="w-4 h-4 stroke-[2.5]" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                          )}
                        </button>
                      </td>

                      {/* Templete Checkbox Cell */}
                      <td className="border border-slate-200 dark:border-slate-700 py-3 px-4 text-center">
                        <button
                          onClick={() => handleToggleMatrixCell(row.id, 'template')}
                          className={`w-6 h-6 mx-auto rounded flex items-center justify-center transition cursor-pointer ${
                            row.template
                              ? 'text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700'
                              : 'text-slate-300 dark:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700/50'
                          }`}
                        >
                          {row.template ? (
                            <Check className="w-4 h-4 stroke-[2.5]" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                          )}
                        </button>
                      </td>

                      {/* Encal Checkbox Cell */}
                      <td className="border border-slate-200 dark:border-slate-700 py-3 px-4 text-center">
                        <button
                          onClick={() => handleToggleMatrixCell(row.id, 'escal')}
                          className={`w-6 h-6 mx-auto rounded flex items-center justify-center transition cursor-pointer ${
                            row.escal
                              ? 'text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700'
                              : 'text-slate-300 dark:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700/50'
                          }`}
                        >
                          {row.escal ? (
                            <Check className="w-4 h-4 stroke-[2.5]" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. TAB 2: ROLE MANAGEMENT */}
      {activeSubTab === 'role-management' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {roleDefinitions.map((item) => {
              const usersCount = users.filter((u) => u.role === item.role).length;
              return (
                <div
                  key={item.role}
                  className={`p-4 rounded-xl border ${item.borderColor} ${item.bgColor} bg-white dark:bg-[#0c2444] shadow-xs flex flex-col justify-between transition hover:shadow-sm`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${item.badgeColor}`}>
                        {item.role}
                      </span>
                      <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
                        {usersCount} Active Users
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">
                      {item.description}
                    </p>
                    <div className="mt-3.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Granted Permissions ({item.permissions.length})
                        </span>
                        <span className="text-[10px] text-blue-600 dark:text-blue-400 font-medium">
                          Active
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {item.permissions.map((p) => (
                          <span
                            key={p}
                            className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-medium text-slate-700 dark:text-slate-200 border border-slate-200/50 dark:border-slate-700/50"
                          >
                            ✓ {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                    <button
                      onClick={() => handleOpenConfigurePrivileges(item)}
                      className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 font-semibold hover:text-blue-700 dark:hover:text-blue-300 hover:underline cursor-pointer group"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 transition group-hover:rotate-12" />
                      <span>Configure Privileges →</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. TAB 3: PERMISSION GROUPS */}
      {activeSubTab === 'permission-groups' && (
        <div className="space-y-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#0c2444] rounded-xl border border-slate-200 dark:border-[#173e6b] p-5 shadow-xs">
            <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
              Plant Floor Security Policies
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Enforce zone-level boundaries, RF tag encryptions, and segregation of duties.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
              <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40">
                <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-100 mb-1">
                  <span>Two-Person Dispatch Verification</span>
                  <span className="text-emerald-600 font-bold">Enabled</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Requires both Operator scanning and Supervisor PIN confirmation before high-value alloy coils can leave Area E.
                </p>
              </div>

              <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40">
                <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-100 mb-1">
                  <span>Geofence Sensor Tamper Lock</span>
                  <span className="text-emerald-600 font-bold">Enforced</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Automatically flags trackers unassigned from materials outside authorized tagging stations.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. TAB 4: ACTIVITY LOGS */}
      {activeSubTab === 'activity-logs' && (
        <div className="bg-white dark:bg-[#0c2444] rounded-xl border border-slate-200 dark:border-[#173e6b] overflow-hidden shadow-xs animate-in fade-in duration-150">
          <div className="px-4 py-3 bg-slate-50 dark:bg-[#0a1e38] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <span className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Audit & Access Trail
            </span>
            <span className="text-[11px] font-mono text-slate-400">Real-time syslog</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {activityLogs.map((log) => (
              <div key={log.id} className="p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-blue-500 shrink-0" />
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {log.user}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 ml-2">
                      {log.action}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono text-[11px] text-slate-400 block">
                    {log.timestamp}
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">
                    IP: {log.ip}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. MODAL: ADD NEW USER */}
      {isAddUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#0c2444] border border-slate-200 dark:border-[#173e6b] rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-5 py-4 bg-[#183a65] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-300" />
                <h3 className="font-bold text-sm tracking-wide">Add New Employee User</h3>
              </div>
              <button
                onClick={() => setIsAddUserModalOpen(false)}
                className="text-white/80 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleAddUserSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Full Employee Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikramaditya Das"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Employee ID Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. 200000:34 (Auto-generated if empty)"
                  value={newUserEmpId}
                  onChange={(e) => setNewUserEmpId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    System Role *
                  </label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value="Operator">Operator</option>
                    <option value="Supervisor">Supervisor</option>
                    <option value="Admin">Admin</option>
                    <option value="Inspector">Inspector</option>
                    <option value="Auditor">Auditor</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Initial Status
                  </label>
                  <select
                    value={newUserStatus}
                    onChange={(e) =>
                      setNewUserStatus(e.target.value as 'green_active' | 'amber_standby')
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    <option value="green_active">Green (Active Duty)</option>
                    <option value="amber_standby">Green (Standby)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Plant Department
                </label>
                <select
                  value={newUserDepartment}
                  onChange={(e) => setNewUserDepartment(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="Cold Rolling Mill (CRM)">Cold Rolling Mill (CRM)</option>
                  <option value="Hot Strip Coil Yard">Hot Strip Coil Yard</option>
                  <option value="Annealing & Processing Bay">Annealing & Processing Bay</option>
                  <option value="Pre-Dispatch Staging Deck">Pre-Dispatch Staging Deck</option>
                  <option value="Heavy Slag & Bar Storage">Heavy Slag & Bar Storage</option>
                  <option value="System Architecture & Security">System Architecture & Security</option>
                </select>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddUserModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#183a65] hover:bg-[#122e52] text-white font-semibold shadow-xs cursor-pointer"
                >
                  Save User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 9. MODAL: CONFIGURE ROLE PRIVILEGES */}
      {configuringRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-white dark:bg-[#0c2444] border border-slate-200 dark:border-[#173e6b] rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col my-auto max-h-[90vh] animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-5 py-4 bg-[#183a65] text-white flex items-center justify-between border-b border-blue-900/40">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-400/30">
                  <SlidersHorizontal className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-base tracking-tight">
                      Configure Role Privileges
                    </h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${configuringRole.badgeColor}`}>
                      {configuringRole.role}
                    </span>
                  </div>
                  <p className="text-xs text-blue-200/80 mt-0.5">
                    Assign granular operational authorities, bypasses, and traceability rights
                  </p>
                </div>
              </div>
              <button
                onClick={() => setConfiguringRole(null)}
                className="text-white/70 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Actions & Search Bar */}
            <div className="p-4 bg-slate-50 dark:bg-[#091b33] border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter privileges (e.g. RFID, dispatch, reports)..."
                  value={privilegeSearch}
                  onChange={(e) => setPrivilegeSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                />
                {privilegeSearch && (
                  <button
                    onClick={() => setPrivilegeSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
                <span className="font-semibold text-slate-600 dark:text-slate-300 mr-1">
                  {activePrivileges.length} Active Privileges
                </span>
                <button
                  type="button"
                  onClick={handleSelectAllPrivileges}
                  className="px-2.5 py-1 rounded bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/40 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-medium transition cursor-pointer"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={handleClearAllPrivileges}
                  className="px-2.5 py-1 rounded bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium transition cursor-pointer"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={handleResetToDefaultPrivileges}
                  title="Reset to recommended defaults"
                  className="p-1 rounded bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Privileges Categories Content */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-5 text-xs">
              {PRIVILEGE_CATALOG.map((group) => {
                const filteredItems = group.items.filter(
                  (item) =>
                    item.label.toLowerCase().includes(privilegeSearch.toLowerCase()) ||
                    item.desc.toLowerCase().includes(privilegeSearch.toLowerCase())
                );

                if (filteredItems.length === 0) return null;

                return (
                  <div key={group.category} className="space-y-2.5">
                    {/* Category Title Header */}
                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 font-bold uppercase tracking-wider text-[11px] pb-1 border-b border-slate-200 dark:border-slate-800">
                      {group.iconName === 'package' && <Package className="w-3.5 h-3.5 text-blue-500" />}
                      {group.iconName === 'cpu' && <Cpu className="w-3.5 h-3.5 text-purple-500" />}
                      {group.iconName === 'database' && <Database className="w-3.5 h-3.5 text-amber-500" />}
                      {group.iconName === 'shield' && <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />}
                      <span>{group.category}</span>
                      <span className="text-slate-400 font-normal lowercase">
                        ({filteredItems.filter((i) => activePrivileges.includes(i.id)).length} of {filteredItems.length} active)
                      </span>
                    </div>

                    {/* Privilege Items Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {filteredItems.map((item) => {
                        const isGranted = activePrivileges.includes(item.id);
                        return (
                          <div
                            key={item.id}
                            onClick={() => handleTogglePrivilege(item.id)}
                            className={`p-3 rounded-xl border transition cursor-pointer select-none flex items-start gap-3 ${
                              isGranted
                                ? 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-300 dark:border-blue-700/60 shadow-2xs'
                                : 'bg-slate-50/40 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 opacity-75 hover:opacity-100'
                            }`}
                          >
                            <div className="pt-0.5">
                              <input
                                type="checkbox"
                                checked={isGranted}
                                onChange={() => {}} // Handled by parent div
                                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-700 cursor-pointer pointer-events-none"
                              />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between gap-1">
                                <span className={`font-semibold ${isGranted ? 'text-blue-900 dark:text-blue-200' : 'text-slate-700 dark:text-slate-300'}`}>
                                  {item.label}
                                </span>
                                {isGranted && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-blue-200/80 dark:bg-blue-900/70 text-blue-800 dark:text-blue-300 shrink-0">
                                    Granted
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                                {item.desc}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Affected Employees Notice */}
              <div className="mt-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-start gap-3">
                <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                    Active Role Holders Notice
                  </span>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px]">
                    Updating these privileges will immediately adjust permissions for{' '}
                    <strong className="text-slate-700 dark:text-slate-200">
                      {users.filter((u) => u.role === configuringRole.role).length} active employee user(s)
                    </strong>:
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {users
                      .filter((u) => u.role === configuringRole.role)
                      .map((u) => (
                        <span
                          key={u.id}
                          className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-medium text-slate-700 dark:text-slate-300"
                        >
                          {u.name} ({u.employeeId})
                        </span>
                      ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 dark:bg-[#0a1e38] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:inline">
                All changes logged with tamper-evident audit ID
              </span>
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setConfiguringRole(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer transition text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSavePrivileges}
                  className="px-4 py-2 rounded-lg bg-[#183a65] hover:bg-[#122e52] text-white font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer transition active:scale-95 text-xs"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Role Privileges</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Save Toast Notification */}
      {privilegeSaveSuccess && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-emerald-600 text-white shadow-xl animate-in slide-in-from-bottom-5 duration-200">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-white" />
          <span className="text-xs font-semibold">{privilegeSaveSuccess}</span>
          <button
            onClick={() => setPrivilegeSaveSuccess(null)}
            className="ml-1 p-0.5 rounded hover:bg-white/20 transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5 text-white" />
          </button>
        </div>
      )}
    </div>
  );
};
