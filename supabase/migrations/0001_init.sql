-- 앵그리워드 1차 스키마
-- 모든 읽기/쓰기는 서버(service role)를 통해서만 한다. anon 정책은 두지 않는다
-- (행 단위 RLS로는 원문 content 컬럼 노출을 막을 수 없기 때문).

create table public.rants (
  id uuid primary key,
  device_id text not null,
  target_type text not null,
  target_label text,
  content text not null,
  style text not null,
  ai_response text not null,
  safety text not null check (safety in ('ok', 'private_only', 'crisis')),
  is_public boolean not null default false,
  hidden boolean not null default false,
  masked_content text,
  masked_ai_response text,
  masked_label text,
  same_count int not null default 0,
  cider_count int not null default 0,
  score int generated always as (same_count + cider_count) stored,
  created_at timestamptz not null default now(),
  published_at timestamptz
);
create index rants_device_idx on public.rants (device_id, created_at desc);
create index rants_new_idx on public.rants (published_at desc) where is_public and not hidden;
create index rants_hot_idx on public.rants (score desc, published_at desc) where is_public and not hidden;

create table public.reactions (
  post_id uuid not null references public.rants (id) on delete cascade,
  actor_key text not null,
  type text not null check (type in ('same', 'cider')),
  created_at timestamptz not null default now(),
  primary key (post_id, actor_key, type)
);

create table public.reports (
  post_id uuid not null references public.rants (id) on delete cascade,
  actor_key text not null,
  reason text,
  created_at timestamptz not null default now(),
  primary key (post_id, actor_key)
);

create table public.usage_daily (
  actor_key text not null,
  date date not null,
  count int not null default 0,
  primary key (actor_key, date)
);

create table public.events (
  id bigserial primary key,
  name text not null,
  actor_key text not null,
  created_at timestamptz not null default now()
);

alter table public.rants enable row level security;
alter table public.reactions enable row level security;
alter table public.reports enable row level security;
alter table public.usage_daily enable row level security;
alter table public.events enable row level security;

-- 공감 토글: 원자적으로 반응 추가/삭제 후 카운트 반환
create or replace function public.toggle_reaction(p_post uuid, p_actor text, p_type text)
returns table (same int, cider int, active boolean)
language plpgsql as $$
declare v_active boolean;
begin
  delete from public.reactions where post_id = p_post and actor_key = p_actor and type = p_type;
  if found then
    v_active := false;
  else
    insert into public.reactions (post_id, actor_key, type) values (p_post, p_actor, p_type);
    v_active := true;
  end if;
  update public.rants set
    same_count = same_count + case when p_type = 'same' then (case when v_active then 1 else -1 end) else 0 end,
    cider_count = cider_count + case when p_type = 'cider' then (case when v_active then 1 else -1 end) else 0 end
  where id = p_post;
  return query select r.same_count, r.cider_count, v_active from public.rants r where r.id = p_post;
end $$;

-- 신고: 중복 무시, 임계값(3) 이상이면 숨김
create or replace function public.add_report(p_post uuid, p_actor text, p_reason text)
returns boolean
language plpgsql as $$
declare v_count int; v_hidden boolean;
begin
  insert into public.reports (post_id, actor_key, reason) values (p_post, p_actor, p_reason)
  on conflict do nothing;
  select count(*) into v_count from public.reports where post_id = p_post;
  update public.rants set hidden = (hidden or v_count >= 3) where id = p_post returning hidden into v_hidden;
  return coalesce(v_hidden, false);
end $$;

-- 무료 횟수: 원자적으로 증가시키고 증가 후 값을 반환 (동시 요청 선점용)
create or replace function public.inc_usage(p_key text, p_date date)
returns int
language sql as $$
  insert into public.usage_daily (actor_key, date, count) values (p_key, p_date, 1)
  on conflict (actor_key, date) do update set count = public.usage_daily.count + 1
  returning count;
$$;

-- 선점 반납 (AI 실패, 한도 초과 시)
create or replace function public.dec_usage(p_key text, p_date date)
returns void
language sql as $$
  update public.usage_daily set count = greatest(0, count - 1) where actor_key = p_key and date = p_date;
$$;

revoke all on function public.toggle_reaction(uuid, text, text) from anon, authenticated;
revoke all on function public.add_report(uuid, text, text) from anon, authenticated;
revoke all on function public.inc_usage(text, date) from anon, authenticated;
revoke all on function public.dec_usage(text, date) from anon, authenticated;
