create extension if not exists "uuid-ossp";

do $$ begin
  create type public.app_role as enum ('siswa', 'guru', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.loan_status as enum ('pending_guru','approved','rejected','borrowed','returned','overdue','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.notification_type as enum ('loan_submitted','loan_approved','loan_rejected','loan_borrowed','loan_returned','loan_cancelled');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role public.app_role not null default 'siswa',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.item_categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.items (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  category_id uuid references public.item_categories(id) on delete set null,
  photo_url text,
  location text,
  max_borrow_days int not null default 3 check (max_borrow_days >= 1 and max_borrow_days <= 30),
  stock_total int not null default 1 check (stock_total >= 0),
  stock_available int not null default 1 check (stock_available >= 0),
  is_active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stock_available_le_total check (stock_available <= stock_total)
);

create table if not exists public.item_assignments (
  id uuid primary key default uuid_generate_v4(),
  item_id uuid not null references public.items(id) on delete cascade,
  guru_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (item_id)
);

create table if not exists public.loan_requests (
  id uuid primary key default uuid_generate_v4(),
  item_id uuid not null references public.items(id) on delete restrict,
  student_id uuid not null references public.profiles(id) on delete restrict,
  assigned_guru_id uuid references public.profiles(id) on delete set null,
  start_date date not null,
  due_date date not null,
  note text,
  status public.loan_status not null default 'pending_guru',
  decided_at timestamptz,
  decided_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint loan_dates_ok check (due_date >= start_date)
);

create table if not exists public.loan_status_logs (
  id uuid primary key default uuid_generate_v4(),
  loan_request_id uuid not null references public.loan_requests(id) on delete cascade,
  old_status public.loan_status,
  new_status public.loan_status not null,
  changed_by uuid references public.profiles(id) on delete set null,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default uuid_generate_v4(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  type public.notification_type not null,
  title text not null,
  body text,
  loan_request_id uuid references public.loan_requests(id) on delete set null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists trg_items_updated_at on public.items;
create trigger trg_items_updated_at before update on public.items for each row execute function public.set_updated_at();
drop trigger if exists trg_loan_requests_updated_at on public.loan_requests;
create trigger trg_loan_requests_updated_at before update on public.loan_requests for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), 'siswa')
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.current_role()
returns public.app_role language sql stable as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_admin()
returns boolean language sql stable as $$ select public.current_role() = 'admin' $$;

create or replace function public.is_guru()
returns boolean language sql stable as $$ select public.current_role() = 'guru' $$;

create or replace function public.assign_guru_for_item(p_item_id uuid)
returns uuid language sql stable as $$
  select guru_id from public.item_assignments where item_id = p_item_id
$$;

create or replace function public.rpc_submit_loan(
  p_item_id uuid,
  p_start_date date,
  p_due_date date,
  p_note text default null
) returns uuid
language plpgsql security definer set search_path=public as $$
declare
  v_student uuid := auth.uid();
  v_guru uuid;
  v_item public.items;
  v_loan_id uuid;
begin
  if v_student is null then raise exception 'Unauthenticated'; end if;

  select * into v_item from public.items where id = p_item_id for update;
  if not found or v_item.is_active = false then raise exception 'Item not found or inactive'; end if;

  v_guru := public.assign_guru_for_item(p_item_id);

  insert into public.loan_requests(item_id, student_id, assigned_guru_id, start_date, due_date, note, status)
  values (p_item_id, v_student, v_guru, p_start_date, p_due_date, p_note, 'pending_guru')
  returning id into v_loan_id;

  insert into public.loan_status_logs(loan_request_id, old_status, new_status, changed_by, note)
  values (v_loan_id, null, 'pending_guru', v_student, 'Pengajuan dibuat oleh siswa');

  if v_guru is not null then
    insert into public.notifications(recipient_id, type, title, body, loan_request_id)
    values (v_guru, 'loan_submitted', 'Permintaan peminjaman baru', 'Ada permintaan peminjaman untuk ditinjau.', v_loan_id);
  end if;

  return v_loan_id;
end $$;

create or replace function public.rpc_decide_loan(p_loan_id uuid, p_decision text, p_note text default null)
returns void language plpgsql security definer set search_path=public as $$
declare
  v_user uuid := auth.uid();
  v_role public.app_role := public.current_role();
  v_loan public.loan_requests;
  v_item public.items;
begin
  if v_user is null then raise exception 'Unauthenticated'; end if;
  if v_role not in ('guru','admin') then raise exception 'Forbidden'; end if;

  select * into v_loan from public.loan_requests where id = p_loan_id for update;
  if not found then raise exception 'Loan not found'; end if;
  if v_role = 'guru' and v_loan.assigned_guru_id <> v_user then raise exception 'Forbidden'; end if;
  if v_loan.status <> 'pending_guru' then raise exception 'Invalid state'; end if;

  if p_decision = 'approve' then
    select * into v_item from public.items where id = v_loan.item_id for update;
    if v_item.stock_available <= 0 then raise exception 'Stok habis'; end if;

    update public.items set stock_available = stock_available - 1 where id = v_item.id;
    update public.loan_requests set status='approved', decided_at=now(), decided_by=v_user where id = p_loan_id;

    insert into public.loan_status_logs(loan_request_id, old_status, new_status, changed_by, note)
    values (p_loan_id, 'pending_guru', 'approved', v_user, coalesce(p_note,'Disetujui'));

    insert into public.notifications(recipient_id, type, title, body, loan_request_id)
    values (v_loan.student_id, 'loan_approved', 'Peminjaman disetujui', 'Permintaan kamu disetujui.', p_loan_id);

  elsif p_decision = 'reject' then
    update public.loan_requests set status='rejected', decided_at=now(), decided_by=v_user where id = p_loan_id;

    insert into public.loan_status_logs(loan_request_id, old_status, new_status, changed_by, note)
    values (p_loan_id, 'pending_guru', 'rejected', v_user, coalesce(p_note,'Ditolak'));

    insert into public.notifications(recipient_id, type, title, body, loan_request_id)
    values (v_loan.student_id, 'loan_rejected', 'Peminjaman ditolak', 'Permintaan kamu ditolak.', p_loan_id);
  else
    raise exception 'Decision must be approve/reject';
  end if;
end $$;

create or replace function public.rpc_mark_borrowed(p_loan_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare
  v_user uuid := auth.uid();
  v_role public.app_role := public.current_role();
  v_loan public.loan_requests;
begin
  if v_user is null then raise exception 'Unauthenticated'; end if;
  if v_role not in ('guru','admin') then raise exception 'Forbidden'; end if;

  select * into v_loan from public.loan_requests where id=p_loan_id for update;
  if not found then raise exception 'Loan not found'; end if;
  if v_role='guru' and v_loan.assigned_guru_id <> v_user then raise exception 'Forbidden'; end if;
  if v_loan.status <> 'approved' then raise exception 'Invalid state'; end if;

  update public.loan_requests set status='borrowed' where id=p_loan_id;

  insert into public.loan_status_logs(loan_request_id, old_status, new_status, changed_by, note)
  values (p_loan_id, 'approved', 'borrowed', v_user, 'Barang diambil');

  insert into public.notifications(recipient_id, type, title, body, loan_request_id)
  values (v_loan.student_id, 'loan_borrowed', 'Barang sudah dipinjam', 'Status berubah menjadi dipinjam.', p_loan_id);
end $$;

create or replace function public.rpc_mark_returned(p_loan_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare
  v_user uuid := auth.uid();
  v_role public.app_role := public.current_role();
  v_loan public.loan_requests;
begin
  if v_user is null then raise exception 'Unauthenticated'; end if;
  if v_role not in ('guru','admin') then raise exception 'Forbidden'; end if;

  select * into v_loan from public.loan_requests where id=p_loan_id for update;
  if not found then raise exception 'Loan not found'; end if;
  if v_role='guru' and v_loan.assigned_guru_id <> v_user then raise exception 'Forbidden'; end if;
  if v_loan.status not in ('borrowed','overdue') then raise exception 'Invalid state'; end if;

  update public.loan_requests set status='returned' where id=p_loan_id;
  update public.items set stock_available = stock_available + 1 where id=v_loan.item_id;

  insert into public.loan_status_logs(loan_request_id, old_status, new_status, changed_by, note)
  values (p_loan_id, v_loan.status, 'returned', v_user, 'Barang dikembalikan');

  insert into public.notifications(recipient_id, type, title, body, loan_request_id)
  values (v_loan.student_id, 'loan_returned', 'Barang dikembalikan', 'Terima kasih sudah mengembalikan.', p_loan_id);
end $$;

create or replace function public.rpc_cancel_loan(p_loan_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare
  v_user uuid := auth.uid();
  v_loan public.loan_requests;
begin
  if v_user is null then raise exception 'Unauthenticated'; end if;

  select * into v_loan from public.loan_requests where id=p_loan_id for update;
  if not found then raise exception 'Loan not found'; end if;
  if v_loan.student_id <> v_user then raise exception 'Forbidden'; end if;
  if v_loan.status <> 'pending_guru' then raise exception 'Invalid state'; end if;

  update public.loan_requests set status='cancelled' where id=p_loan_id;

  insert into public.loan_status_logs(loan_request_id, old_status, new_status, changed_by, note)
  values (p_loan_id, 'pending_guru', 'cancelled', v_user, 'Dibatalkan oleh siswa');

  if v_loan.assigned_guru_id is not null then
    insert into public.notifications(recipient_id, type, title, body, loan_request_id)
    values (v_loan.assigned_guru_id, 'loan_cancelled', 'Pengajuan dibatalkan', 'Siswa membatalkan pengajuan.', p_loan_id);
  end if;
end $$;

create index if not exists idx_items_active on public.items(is_active);
create index if not exists idx_loan_status on public.loan_requests(status, created_at desc);
create index if not exists idx_notif_recipient on public.notifications(recipient_id, is_read, created_at desc);

alter table public.profiles enable row level security;
alter table public.item_categories enable row level security;
alter table public.items enable row level security;
alter table public.item_assignments enable row level security;
alter table public.loan_requests enable row level security;
alter table public.loan_status_logs enable row level security;
alter table public.notifications enable row level security;

-- PROFILES
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles for select
using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update
using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update" on public.profiles for update
using (public.is_admin()) with check (public.is_admin());

-- CATEGORIES
drop policy if exists "categories_read" on public.item_categories;
create policy "categories_read" on public.item_categories for select using (auth.uid() is not null);

drop policy if exists "categories_admin_write" on public.item_categories;
create policy "categories_admin_write" on public.item_categories for all
using (public.is_admin()) with check (public.is_admin());

-- ITEMS
drop policy if exists "items_read_active" on public.items;
create policy "items_read_active" on public.items for select
using (auth.uid() is not null and is_active = true);

drop policy if exists "items_admin_all" on public.items;
create policy "items_admin_all" on public.items for all
using (public.is_admin()) with check (public.is_admin());

-- ASSIGNMENTS
drop policy if exists "assignments_admin_all" on public.item_assignments;
create policy "assignments_admin_all" on public.item_assignments for all
using (public.is_admin()) with check (public.is_admin());

drop policy if exists "assignments_read_auth" on public.item_assignments;
create policy "assignments_read_auth" on public.item_assignments for select using (auth.uid() is not null);

-- LOANS
drop policy if exists "loan_select_student_guru_admin" on public.loan_requests;
create policy "loan_select_student_guru_admin" on public.loan_requests for select
using (
  public.is_admin()
  or student_id = auth.uid()
  or (public.is_guru() and assigned_guru_id = auth.uid())
);

drop policy if exists "loan_insert_student" on public.loan_requests;
create policy "loan_insert_student" on public.loan_requests for insert
with check (auth.uid() is not null and student_id = auth.uid());

drop policy if exists "loan_update_admin_only" on public.loan_requests;
create policy "loan_update_admin_only" on public.loan_requests for update
using (public.is_admin()) with check (public.is_admin());

-- LOGS
drop policy if exists "logs_select_related" on public.loan_status_logs;
create policy "logs_select_related" on public.loan_status_logs for select
using (
  public.is_admin()
  or exists (
    select 1 from public.loan_requests lr
    where lr.id = loan_request_id
      and (lr.student_id = auth.uid() or (public.is_guru() and lr.assigned_guru_id = auth.uid()))
  )
);

drop policy if exists "logs_insert_auth" on public.loan_status_logs;
create policy "logs_insert_auth" on public.loan_status_logs for insert
with check (auth.uid() is not null);

-- NOTIFICATIONS
drop policy if exists "notif_select_recipient_or_admin" on public.notifications;
create policy "notif_select_recipient_or_admin" on public.notifications for select
using (recipient_id = auth.uid() or public.is_admin());

drop policy if exists "notif_update_recipient" on public.notifications;
create policy "notif_update_recipient" on public.notifications for update
using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());

drop policy if exists "notif_insert_auth" on public.notifications;
create policy "notif_insert_auth" on public.notifications for insert
with check (auth.uid() is not null);

-- Seed kategori + 6 barang
insert into public.item_categories(name) values ('Elektronik'), ('Olahraga'), ('Kesenian')
on conflict (name) do nothing;

insert into public.items(name, category_id, location, max_borrow_days, stock_total, stock_available, is_active)
select 'Proyektor Epson', c.id, 'Ruang TU', 3, 2, 2, true from public.item_categories c where c.name='Elektronik';

insert into public.items(name, category_id, location, max_borrow_days, stock_total, stock_available, is_active)
select 'Kamera DSLR', c.id, 'Lab Multimedia', 2, 1, 1, true from public.item_categories c where c.name='Elektronik';

insert into public.items(name, category_id, location, max_borrow_days, stock_total, stock_available, is_active)
select 'Bola Futsal', c.id, 'Gudang Olahraga', 5, 5, 5, true from public.item_categories c where c.name='Olahraga';

insert into public.items(name, category_id, location, max_borrow_days, stock_total, stock_available, is_active)
select 'Net Badminton', c.id, 'Gudang Olahraga', 5, 2, 2, true from public.item_categories c where c.name='Olahraga';

insert into public.items(name, category_id, location, max_borrow_days, stock_total, stock_available, is_active)
select 'Gitar Akustik', c.id, 'Ruang Seni', 7, 2, 2, true from public.item_categories c where c.name='Kesenian';

insert into public.items(name, category_id, location, max_borrow_days, stock_total, stock_available, is_active)
select 'Kostum Tari', c.id, 'Ruang Seni', 7, 6, 6, true from public.item_categories c where c.name='Kesenian';
