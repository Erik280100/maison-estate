-- Subverwaltung: weitergegebene Wohnungen (eigene Objekte oder Vermittlungsobjekte) mit Käufer-Daten,
-- Key Facts und Kommunikationsprotokoll. Anhänge liegen im privaten Bucket "objekte" (siehe 016).
-- Ausführen in Supabase: SQL Editor -> New query -> einfügen -> Run
-- (Mehrfaches Ausführen ist unbedenklich.)

create table if not exists public.subverwaltungen (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  created_by   uuid default auth.uid() references auth.users(id) on delete set null,

  -- Quelle: "objekte" (eigen) oder "vermittlungsobjekte" (vermittlung); daher keine Fremdschlüssel
  objekt_art   text not null check (objekt_art in ('eigen','vermittlung')),
  objekt_id    uuid not null,

  -- Käufer / Auftraggeber
  kunde_name    text not null check (length(trim(kunde_name)) > 0),
  kunde_telefon text,
  kunde_email   text,
  preis_monat   numeric(10,2) not null check (preis_monat >= 0),
  beginn        date not null default current_date,
  status        text not null default 'aktiv' check (status in ('aktiv','beendet')),

  -- Key Facts der Subverwaltung
  hausverwaltung         text,
  hausverwaltung_kontakt text,
  baujahr                smallint check (baujahr is null or baujahr between 1000 and 2200),
  top                    text,
  betriebskosten         numeric check (betriebskosten is null or betriebskosten >= 0),
  ruecklage              numeric check (ruecklage is null or ruecklage >= 0),
  mieter                 text,
  notiz                  text,

  unique (objekt_art, objekt_id)
);

drop trigger if exists subverwaltungen_updated_at on public.subverwaltungen;
create trigger subverwaltungen_updated_at before update on public.subverwaltungen
  for each row execute function public.set_updated_at();

create table if not exists public.subverwaltung_eintraege (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz not null default now(),
  created_by        uuid default auth.uid() references auth.users(id) on delete set null,

  subverwaltung_id  uuid not null references public.subverwaltungen(id) on delete cascade,
  datum             timestamptz not null default now(),
  art               text not null default 'sonstiges'
                    check (art in ('anruf','email','termin','schaden','sonstiges')),
  titel             text not null check (length(trim(titel)) > 0),
  text              text,
  erledigt          boolean not null default false,
  -- Storage-Pfade "objekte/subverwaltung/<subverwaltung_id>/<eintrag_id>/<datei>"
  anhaenge          text[] not null default '{}'
);

create index if not exists subverwaltung_eintraege_sv_idx
  on public.subverwaltung_eintraege (subverwaltung_id, datum desc);

-- Zugriff: nur eingeloggte Teammitglieder
alter table public.subverwaltungen enable row level security;
alter table public.subverwaltung_eintraege enable row level security;

drop policy if exists "team liest sv"       on public.subverwaltungen;
drop policy if exists "team legt an sv"     on public.subverwaltungen;
drop policy if exists "team aendert sv"     on public.subverwaltungen;
drop policy if exists "team loescht sv"     on public.subverwaltungen;
create policy "team liest sv"   on public.subverwaltungen for select to authenticated using (true);
create policy "team legt an sv" on public.subverwaltungen for insert to authenticated with check (true);
create policy "team aendert sv" on public.subverwaltungen for update to authenticated using (true) with check (true);
create policy "team loescht sv" on public.subverwaltungen for delete to authenticated using (true);

drop policy if exists "team liest sve"      on public.subverwaltung_eintraege;
drop policy if exists "team legt an sve"    on public.subverwaltung_eintraege;
drop policy if exists "team aendert sve"    on public.subverwaltung_eintraege;
drop policy if exists "team loescht sve"    on public.subverwaltung_eintraege;
create policy "team liest sve"   on public.subverwaltung_eintraege for select to authenticated using (true);
create policy "team legt an sve" on public.subverwaltung_eintraege for insert to authenticated with check (true);
create policy "team aendert sve" on public.subverwaltung_eintraege for update to authenticated using (true) with check (true);
create policy "team loescht sve" on public.subverwaltung_eintraege for delete to authenticated using (true);
