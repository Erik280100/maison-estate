-- Vermittlungsobjekte: eigene Tabelle neben "objekte" (= eigene Objekte).
-- Gleiches Schema wie "objekte" nach den Migrationen 001, 003, 005 und 009.
-- Ausführen in Supabase: SQL Editor -> New query -> einfügen -> Run
-- (Mehrfaches Ausführen ist unbedenklich.)

create table if not exists public.vermittlungsobjekte (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  created_by   uuid default auth.uid() references auth.users(id) on delete set null,

  titel        text not null,
  status       text not null default 'verfuegbar'
               check (status in ('verfuegbar','reserviert','verkauft')),
  objekttyp    text not null
               check (objekttyp in ('erdgeschoss','dachgeschoss','garconniere','sonstige')),

  strasse      text,
  plz          text not null check (plz ~ '^[0-9]{4}$'),
  ort          text not null,
  bezirk       text,

  preis        numeric(12,2) not null check (preis >= 0),
  wohnflaeche  numeric(7,2)  not null check (wohnflaeche > 0),
  zimmer       smallint      not null check (zimmer between 1 and 20),

  freiflaechen text[] not null default '{}'
               check (freiflaechen <@ array['terrasse','garten','balkon']),
  parken       text[] not null default '{}'
               check (parken <@ array['freistellplatz','carport','garage']),

  ausstattung  text[] not null default '{}'
               check (ausstattung <@ array[
                 'lift','klimaanlage','badewanne','regendusche',
                 'rollstuhlgerecht','keller','moebliert'
               ]),
  zustand      text
               check (zustand is null or zustand in (
                 'erstbezug','neuwertig','saniert','modernisiert',
                 'vollstaendig_renoviert','renovierungsbeduerftig'
               )),
  miete        numeric check (miete is null or miete >= 0),

  beschreibung text
);

create index if not exists vermittlungsobjekte_plz_idx   on public.vermittlungsobjekte (plz);
create index if not exists vermittlungsobjekte_preis_idx on public.vermittlungsobjekte (preis);

drop trigger if exists vermittlungsobjekte_updated_at on public.vermittlungsobjekte;
create trigger vermittlungsobjekte_updated_at before update on public.vermittlungsobjekte
  for each row execute function public.set_updated_at();

-- Zugriff: nur eingeloggte Teammitglieder. Ohne Login (anon) ist nichts lesbar.
alter table public.vermittlungsobjekte enable row level security;

drop policy if exists "team liest"       on public.vermittlungsobjekte;
drop policy if exists "team legt an"     on public.vermittlungsobjekte;
drop policy if exists "team aendert"     on public.vermittlungsobjekte;
drop policy if exists "team loescht"     on public.vermittlungsobjekte;

create policy "team liest"   on public.vermittlungsobjekte for select to authenticated using (true);
create policy "team legt an" on public.vermittlungsobjekte for insert to authenticated with check (true);
create policy "team aendert" on public.vermittlungsobjekte for update to authenticated using (true) with check (true);
create policy "team loescht" on public.vermittlungsobjekte for delete to authenticated using (true);
