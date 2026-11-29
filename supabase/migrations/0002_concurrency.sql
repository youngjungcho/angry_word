-- 동시성 보완: 같은 글에 대한 공감 토글·신고를 글 행 잠금으로 순서대로 처리한다.
-- 함수 권한은 public에서 회수하고 search_path를 고정한다.

create or replace function public.toggle_reaction(p_post uuid, p_actor text, p_type text)
returns table (same int, cider int, active boolean)
language plpgsql
set search_path = public
as $$
declare v_active boolean;
begin
  perform 1 from public.rants where id = p_post for update;
  delete from public.reactions where post_id = p_post and actor_key = p_actor and type = p_type;
  if found then
    v_active := false;
  else
    insert into public.reactions (post_id, actor_key, type) values (p_post, p_actor, p_type)
    on conflict do nothing;
    v_active := true;
  end if;
  update public.rants set
    same_count = greatest(0, same_count + case when p_type = 'same' then (case when v_active then 1 else -1 end) else 0 end),
    cider_count = greatest(0, cider_count + case when p_type = 'cider' then (case when v_active then 1 else -1 end) else 0 end)
  where id = p_post;
  return query select r.same_count, r.cider_count, v_active from public.rants r where r.id = p_post;
end $$;

create or replace function public.add_report(p_post uuid, p_actor text, p_reason text)
returns boolean
language plpgsql
set search_path = public
as $$
declare v_count int; v_hidden boolean;
begin
  perform 1 from public.rants where id = p_post for update;
  insert into public.reports (post_id, actor_key, reason) values (p_post, p_actor, p_reason)
  on conflict do nothing;
  select count(*) into v_count from public.reports where post_id = p_post;
  update public.rants set hidden = (hidden or v_count >= 3) where id = p_post returning hidden into v_hidden;
  return coalesce(v_hidden, false);
end $$;

alter function public.inc_usage(text, date) set search_path = public;
alter function public.dec_usage(text, date) set search_path = public;

revoke all on function public.toggle_reaction(uuid, text, text) from public, anon, authenticated;
revoke all on function public.add_report(uuid, text, text) from public, anon, authenticated;
revoke all on function public.inc_usage(text, date) from public, anon, authenticated;
revoke all on function public.dec_usage(text, date) from public, anon, authenticated;

grant execute on function public.toggle_reaction(uuid, text, text) to service_role;
grant execute on function public.add_report(uuid, text, text) to service_role;
grant execute on function public.inc_usage(text, date) to service_role;
grant execute on function public.dec_usage(text, date) to service_role;
