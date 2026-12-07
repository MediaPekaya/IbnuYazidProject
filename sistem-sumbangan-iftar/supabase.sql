-- Skema Supabase untuk Sistem Tajaan & Sumbangan Iftar Permata Camar
-- Jalankan sekali di Supabase > SQL Editor.
-- Selepas itu: Authentication > Providers > Email > MATIKAN "Allow new users to sign up",
-- kemudian cipta akaun admin di Authentication > Users (semua pengguna "authenticated" = admin).

create table if not exists public.sumbangan (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  nama        text not null check (char_length(nama) between 2 and 100),
  telefon     text check (telefon is null or char_length(telefon) <= 20),
  pakej       text not null check (pakej in ('A','B','SAHUR','AM')),
  tarikh      date,
  pax         int  check (pax is null or pax between 1 and 150),
  jumlah      numeric(10,2) not null check (jumlah > 0 and jumlah <= 100000),
  catatan     text check (catatan is null or char_length(catatan) <= 300),
  status      text not null default 'baru' check (status in ('baru','sah','batal')),
  check ((pakej = 'AM') or tarikh is not null)
);

create table if not exists public.tarikh_kunci (
  id          bigint generated always as identity primary key,
  tarikh      date not null,
  pakej       text not null check (pakej in ('A','B','SAHUR','SEMUA')),
  catatan     text,
  pledge_id   uuid references public.sumbangan(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (tarikh, pakej)
);

alter table public.sumbangan   enable row level security;
alter table public.tarikh_kunci enable row level security;

-- Orang ramai (anon): hanya boleh MENGHANTAR sumbangan baru. Tidak boleh baca nama/telefon sesiapa.
drop policy if exists "anon hantar" on public.sumbangan;
create policy "anon hantar" on public.sumbangan
  for insert to anon, authenticated with check (status = 'baru');

-- Admin (authenticated): akses penuh.
drop policy if exists "admin sumbangan" on public.sumbangan;
create policy "admin sumbangan" on public.sumbangan
  for all to authenticated using (true) with check (true);
drop policy if exists "admin kunci" on public.tarikh_kunci;
create policy "admin kunci" on public.tarikh_kunci
  for all to authenticated using (true) with check (true);

-- Paparan awam: hanya tarikh + pakej + status (tiada nama/telefon).
create or replace view public.status_tarikh as
  select tarikh, pakej, 'kunci'::text as status from public.tarikh_kunci
  union all
  select tarikh, pakej, 'tunggu'::text from public.sumbangan
   where status = 'baru' and tarikh is not null and pakej <> 'AM';
grant select on public.status_tarikh to anon, authenticated;

-- Cegah tempahan berganda (tarikh + pakej yang sama).
create or replace function public.cegah_tempahan_ganda() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.pakej <> 'AM' and new.tarikh is not null then
    if exists (select 1 from tarikh_kunci k
                where k.tarikh = new.tarikh and k.pakej in (new.pakej, 'SEMUA'))
       or exists (select 1 from sumbangan s
                   where s.tarikh = new.tarikh and s.pakej = new.pakej
                     and s.status in ('baru','sah')) then
      raise exception 'TARIKH_DITEMPAH' using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_cegah_ganda on public.sumbangan;
create trigger trg_cegah_ganda before insert on public.sumbangan
  for each row execute function public.cegah_tempahan_ganda();

-- Bila admin SAHKAN -> tarikh dikunci automatik. Bila BATAL -> kunci dilepaskan.
create or replace function public.selaras_kunci() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.pakej <> 'AM' and new.tarikh is not null then
    if new.status = 'sah' and old.status is distinct from 'sah' then
      insert into tarikh_kunci (tarikh, pakej, catatan, pledge_id)
      values (new.tarikh, new.pakej, 'Ditaja: ' || new.nama, new.id)
      on conflict (tarikh, pakej) do nothing;
    elsif new.status <> 'sah' then
      delete from tarikh_kunci where pledge_id = new.id;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_selaras_kunci on public.sumbangan;
create trigger trg_selaras_kunci after update of status on public.sumbangan
  for each row execute function public.selaras_kunci();
