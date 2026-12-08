// TEMPORARY MOCK DATA
// Replace with real API data during database integration.

export const mockProjects = [
  {
    id: "10000000-0000-4000-8000-000000000001",
    owner_id: "20000000-0000-4000-8000-000000000001",
    name: "Residential Building",
    location: "Kochi",
    budget: 1200000,
    progress: 75,
    start_date: "2026-08-01",
    deadline: "2027-02-28",
    status: "In Progress",
    created_at: "2026-08-01T00:00:00Z",
  },
  {
    id: "10000000-0000-4000-8000-000000000002",
    owner_id: "20000000-0000-4000-8000-000000000001",
    name: "Commercial Complex",
    location: "Ernakulam",
    budget: 900000,
    progress: 45,
    start_date: "2026-09-01",
    deadline: "2027-04-30",
    status: "In Progress",
    created_at: "2026-09-01T00:00:00Z",
  },
  {
    id: "10000000-0000-4000-8000-000000000003",
    owner_id: "20000000-0000-4000-8000-000000000001",
    name: "Office Renovation",
    location: "Aluva",
    budget: 700000,
    progress: 30,
    start_date: "2026-10-01",
    deadline: "2027-03-31",
    status: "On Hold",
    created_at: "2026-10-01T00:00:00Z",
  },
  {
    id: "10000000-0000-4000-8000-000000000004",
    owner_id: "20000000-0000-4000-8000-000000000001",
    name: "Warehouse Construction",
    location: "Kalamassery",
    budget: 500000,
    progress: 0,
    start_date: "2027-01-01",
    deadline: "2027-06-30",
    status: "Planned",
    created_at: "2026-11-01T00:00:00Z",
  },
];

export const mockExpenses = [
  {
    id: "30000000-0000-4000-8000-000000000001",
    project_id: mockProjects[0].id,
    category: "Materials",
    amount: 400000,
    description: "Cement, steel and bricks",
    expense_date: "2026-12-01",
    created_at: "2026-12-01T00:00:00Z",
  },
  {
    id: "30000000-0000-4000-8000-000000000002",
    project_id: mockProjects[0].id,
    category: "Labour",
    amount: 250000,
    description: "Worker wages",
    expense_date: "2026-12-02",
    created_at: "2026-12-02T00:00:00Z",
  },
  {
    id: "30000000-0000-4000-8000-000000000003",
    project_id: mockProjects[1].id,
    category: "Materials",
    amount: 300000,
    description: "Construction materials",
    expense_date: "2026-12-03",
    created_at: "2026-12-03T00:00:00Z",
  },
  {
    id: "30000000-0000-4000-8000-000000000004",
    project_id: mockProjects[1].id,
    category: "Equipment",
    amount: 120000,
    description: "Equipment rental",
    expense_date: "2026-12-04",
    created_at: "2026-12-04T00:00:00Z",
  },
  {
    id: "30000000-0000-4000-8000-000000000005",
    project_id: mockProjects[2].id,
    category: "Labour",
    amount: 150000,
    description: "Renovation worker wages",
    expense_date: "2026-12-05",
    created_at: "2026-12-05T00:00:00Z",
  },
  {
    id: "30000000-0000-4000-8000-000000000006",
    project_id: mockProjects[2].id,
    category: "Transport",
    amount: 100000,
    description: "Material transportation",
    expense_date: "2026-12-06",
    created_at: "2026-12-06T00:00:00Z",
  },
  {
    id: "30000000-0000-4000-8000-000000000007",
    project_id: mockProjects[3].id,
    category: "Other",
    amount: 150000,
    description: "Site preparation advance",
    expense_date: "2026-12-07",
    created_at: "2026-12-07T00:00:00Z",
  },
];

// Temporary values for Member 2 integration.
// These are not connected to labour or material APIs.

export const mockResourceSummary = {
  totalWorkers: 28,
  lowStockMaterials: 3,
};