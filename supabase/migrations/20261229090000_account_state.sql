-- Üyelik: hesabın sepeti ve planı. Yeni bir projede yalnızca bu dosya yeterlidir.
-- Alerjen seçimi sağlık verisidir ve cihazda kalır; aşağıdaki kural sunucuda da reddeder.

create table public.account_state (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  -- Her yazmada bir artar: iki cihaz birbirinin değişikliğini fark etmeden silemez
  rev integer not null default 1 check (rev > 0),
  updated_at timestamptz not null default now(),
  constraint account_state_object check (jsonb_typeof(data) = 'object'),
  constraint account_state_size check (octet_length(data::text) <= 65536),
  constraint account_state_no_allergens check (not data ? 'allergens')
);

alter table public.account_state enable row level security;

create policy "Kendi kaydını okur" on public.account_state
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Kendi kaydını açar" on public.account_state
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Kendi kaydını değiştirir" on public.account_state
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.account_state from anon, authenticated;
grant select, insert, update on public.account_state to authenticated;

create function public.account_state_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger account_state_touch before insert or update on public.account_state
  for each row execute function public.account_state_touch();

-- Kişi hesabını kendisi siler. Kaydı da birlikte silinir.
create function public.delete_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Giriş gerekli' using errcode = '42501';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;

-- Eski şema ad ve e-postayı ayrıca profiles tablosuna kopyalıyordu, artık gerek yok
drop trigger if exists on_auth_user_created on auth.users;
