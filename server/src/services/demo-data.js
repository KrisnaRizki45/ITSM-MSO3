const now = new Date();
const minutesAgo = (value) => new Date(now.getTime() - value * 60000).toISOString();

export const demoOverview = {
  summary: {
    totalTickets: 128,
    openTickets: 17,
    resolvedToday: 29,
    slaHitRate: 92,
    avgResponseMinutes: 8,
  },
  charts: {
    byProject: [
      { name: "MyTech", total: 38 },
      { name: "UT-Online", total: 44 },
      { name: "IDMT", total: 27 },
      { name: "MyStaff", total: 19 },
    ],
    bySolver: [
      { name: "Krisna", pickup: 34, resolved: 28, sla: 94 },
      { name: "Heri", pickup: 29, resolved: 23, sla: 91 },
      { name: "Raffi", pickup: 25, resolved: 20, sla: 88 },
      { name: "Andri", pickup: 18, resolved: 17, sla: 95 },
    ],
  },
};

export const demoTickets = [
  {
    id: "TCK-20260429-001",
    project_code: "UTO",
    project_name: "UT-Online",
    group_name: "MSO5 UTO",
    reporter_name: "rekan_user",
    subject: "Gagal submit order",
    status: "resolved",
    priority: "P2",
    created_at: minutesAgo(95),
    picked_up_at: minutesAgo(87),
    resolved_at: minutesAgo(50),
    response_minutes: 8,
    resolution_minutes: 45,
    sla_target_minutes: 15,
    sla_status: "hit",
    solver_name: "Krisna Rizki",
    solver_initial: "krd",
    app_initial: "UTO",
    pickup_phrase: "oncek rekan",
    resolve_phrase: "silahkan cek kembali rekan, UTO -krd",
  },
  {
    id: "TCK-20260429-002",
    project_code: "MIT",
    project_name: "MyTech",
    group_name: "MSO6 MyTech",
    reporter_name: "nina_ops",
    subject: "Approval teknisi pending",
    status: "picked_up",
    priority: "P3",
    created_at: minutesAgo(34),
    picked_up_at: minutesAgo(26),
    resolved_at: null,
    response_minutes: 8,
    resolution_minutes: null,
    sla_target_minutes: 10,
    sla_status: "hit",
    solver_name: "Heri Hermawan",
    solver_initial: "hh",
    app_initial: "MIT",
    pickup_phrase: "oncheck",
    resolve_phrase: null,
  },
  {
    id: "TCK-20260429-003",
    project_code: "IDMT",
    project_name: "Identity Management",
    group_name: "MSO5 IDMT",
    reporter_name: "fauzi_it",
    subject: "Redispatch stray ticket",
    status: "open",
    priority: "P2",
    created_at: minutesAgo(12),
    picked_up_at: null,
    resolved_at: null,
    response_minutes: null,
    resolution_minutes: null,
    sla_target_minutes: 15,
    sla_status: "breach-risk",
    solver_name: null,
    solver_initial: null,
    app_initial: "IDMT",
    pickup_phrase: null,
    resolve_phrase: null,
  },
];

export const demoGroups = [
  { id: 1, telegram_chat_id: "-100111111", name: "MSO5 UTO", project_code: "UTO", sla_minutes: 15 },
  { id: 2, telegram_chat_id: "-100222222", name: "MSO6 MyTech", project_code: "MIT", sla_minutes: 10 },
  { id: 3, telegram_chat_id: "-100333333", name: "MSO5 IDMT", project_code: "IDMT", sla_minutes: 15 },
];

export const demoUsers = [
  {
    id: "demo-user-1",
    email: "admin@itsm.local",
    username: "adminitsm",
    full_name: "Krisna Rizki",
    role: "admin",
  },
];
