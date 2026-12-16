-- Fotos zu den Objekten: Pfade relativ zu /public (z. B. objekte/esserweg-34/01.jpg).
-- Ausführen in Supabase: SQL Editor -> New query -> einfügen -> Run
-- Voraussetzung: 012 und 013 wurden ausgeführt. (Mehrfaches Ausführen ist unbedenklich.)

alter table public.objekte add column if not exists fotos text[] not null default '{}';
alter table public.vermittlungsobjekte add column if not exists fotos text[] not null default '{}';

update public.vermittlungsobjekte set fotos = array(
  select 'objekte/koroesistrasse-196/' || lpad(g::text, 2, '0') || '.jpg' from generate_series(1, 9) g order by g
) where strasse = 'Körösistraße 196/1';

update public.vermittlungsobjekte set fotos = array(
  select 'objekte/esserweg-34/' || lpad(g::text, 2, '0') || '.jpg' from generate_series(1, 17) g order by g
) where strasse = 'Esserweg 34/3';

update public.vermittlungsobjekte set fotos = array(
  select 'objekte/brockmanngasse-98/' || lpad(g::text, 2, '0') || '.jpg' from generate_series(1, 13) g order by g
) where strasse = 'Brockmanngasse 98/1';

update public.vermittlungsobjekte set fotos = array(
  select 'objekte/hackhergasse-20/' || lpad(g::text, 2, '0') || '.jpg' from generate_series(1, 6) g order by g
) where strasse = 'Hackhergasse 20/9';
