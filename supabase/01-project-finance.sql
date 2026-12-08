begin;

-- ==========================================
-- BUILDTRACK AI
-- MEMBER 1: PROJECT AND FINANCE DATABASE
-- ==========================================


-- 1. CREATE PROJECTS TABLE

create table public.projects (

    id uuid primary key
        default gen_random_uuid(),

    owner_id uuid not null
        default auth.uid()
        references auth.users(id)
        on delete restrict,

    name text not null
        check (char_length(trim(name)) > 0),

    location text not null
        check (char_length(trim(location)) > 0),

    budget numeric(14, 2) not null default 0
        check (budget >= 0),

    progress integer not null default 0
        check (progress between 0 and 100),

    start_date date not null,

    deadline date not null,

    status text not null default 'Planned'
        check (
            status in (
                'Planned',
                'In Progress',
                'On Hold',
                'Completed'
            )
        ),

    created_at timestamptz not null
        default now(),

    constraint valid_project_dates
        check (deadline >= start_date)
);


-- 2. CREATE EXPENSES TABLE

create table public.expenses (

    id uuid primary key
        default gen_random_uuid(),

    project_id uuid not null
        references public.projects(id)
        on delete restrict,

    category text not null
        check (
            category in (
                'Materials',
                'Labour',
                'Equipment',
                'Transport',
                'Other'
            )
        ),

    amount numeric(14, 2) not null
        check (amount > 0),

    description text not null default '',

    expense_date date not null
        default current_date,

    created_at timestamptz not null
        default now()
);


-- 3. CREATE DATABASE INDEXES

create index projects_owner_id_idx
    on public.projects(owner_id);

create index expenses_project_id_idx
    on public.expenses(project_id);

create index expenses_date_idx
    on public.expenses(expense_date);


-- 4. CONFIGURE DATABASE PERMISSIONS

revoke all on public.projects
    from anon, authenticated;

revoke all on public.expenses
    from anon, authenticated;

grant select, insert, update, delete
    on public.projects
    to authenticated;

grant select, insert, update, delete
    on public.expenses
    to authenticated;


-- 5. ENABLE ROW LEVEL SECURITY

alter table public.projects
    enable row level security;

alter table public.expenses
    enable row level security;


-- ==========================================
-- 6. PROJECT SECURITY POLICIES
-- ==========================================


-- SELECT: View own projects

create policy "Users can view their own projects"
on public.projects
for select
to authenticated
using (
    owner_id = (select auth.uid())
);


-- INSERT: Create own projects

create policy "Users can create their own projects"
on public.projects
for insert
to authenticated
with check (
    owner_id = (select auth.uid())
);


-- UPDATE: Edit own projects

create policy "Users can update their own projects"
on public.projects
for update
to authenticated
using (
    owner_id = (select auth.uid())
)
with check (
    owner_id = (select auth.uid())
);


-- DELETE: Delete own projects

create policy "Users can delete their own projects"
on public.projects
for delete
to authenticated
using (
    owner_id = (select auth.uid())
);


-- ==========================================
-- 7. EXPENSE SECURITY POLICIES
-- ==========================================


-- SELECT: View expenses of own projects

create policy "Users can view their project expenses"
on public.expenses
for select
to authenticated
using (
    exists (
        select 1
        from public.projects p
        where p.id = expenses.project_id
        and p.owner_id = (select auth.uid())
    )
);


-- INSERT: Add expenses to own projects

create policy "Users can create their project expenses"
on public.expenses
for insert
to authenticated
with check (
    exists (
        select 1
        from public.projects p
        where p.id = expenses.project_id
        and p.owner_id = (select auth.uid())
    )
);


-- UPDATE: Edit expenses of own projects

create policy "Users can update their project expenses"
on public.expenses
for update
to authenticated
using (
    exists (
        select 1
        from public.projects p
        where p.id = expenses.project_id
        and p.owner_id = (select auth.uid())
    )
)
with check (
    exists (
        select 1
        from public.projects p
        where p.id = expenses.project_id
        and p.owner_id = (select auth.uid())
    )
);


-- DELETE: Delete expenses of own projects

create policy "Users can delete their project expenses"
on public.expenses
for delete
to authenticated
using (
    exists (
        select 1
        from public.projects p
        where p.id = expenses.project_id
        and p.owner_id = (select auth.uid())
    )
);

commit;