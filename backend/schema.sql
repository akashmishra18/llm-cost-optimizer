create table if not exists public.reports(id uuid primary key default gen_random_uuid(), current_cost double precision not null check(current_cost>=0), optimized double precision not null check(optimized>=0), created_at timestamptz default now());
create table if not exists public.leads(report_id uuid references public.reports, email text not null, created_at timestamptz default now(), primary key(report_id,email));
create table if not exists public.ai_usage(day date primary key, calls integer not null);
alter table public.reports enable row level security;
alter table public.leads enable row level security;
alter table public.ai_usage enable row level security;
revoke all on public.reports,public.leads,public.ai_usage from anon,authenticated;
grant select,insert,update on public.reports,public.leads,public.ai_usage to service_role;
create or replace function public.reserve_ai(cap integer) returns boolean language plpgsql as $$
begin
 if cap is null or cap<1 or cap>50 then return false; end if;
 insert into public.ai_usage values ((now() at time zone 'UTC')::date,1)
 on conflict(day) do update set calls=ai_usage.calls+1 where ai_usage.calls<cap;
 return found;
end $$;
revoke execute on function public.reserve_ai(integer) from public,anon,authenticated;
grant execute on function public.reserve_ai(integer) to service_role;
alter table public.reports add column if not exists lines jsonb not null default '[]';
alter table public.leads add column if not exists company text, add column if not exists role text, add column if not exists band text, add column if not exists interest text;
