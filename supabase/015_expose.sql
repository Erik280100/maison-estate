-- Exposé-PDF zum Download: Pfad relativ zu /public.
-- Ausführen in Supabase: SQL Editor -> New query -> einfügen -> Run
-- Voraussetzung: 012 und 013 wurden ausgeführt. (Mehrfaches Ausführen ist unbedenklich.)

alter table public.objekte add column if not exists expose text;
alter table public.vermittlungsobjekte add column if not exists expose text;

update public.vermittlungsobjekte set expose = 'objekte/koroesistrasse-196/expose.pdf' where strasse = 'Körösistraße 196/1';
update public.vermittlungsobjekte set expose = 'objekte/esserweg-34/expose.pdf'        where strasse = 'Esserweg 34/3';
update public.vermittlungsobjekte set expose = 'objekte/brockmanngasse-98/expose.pdf'  where strasse = 'Brockmanngasse 98/1';
update public.vermittlungsobjekte set expose = 'objekte/hackhergasse-20/expose.pdf'    where strasse = 'Hackhergasse 20/9';
