-- Fotos und Exposés liegen im privaten Storage-Bucket "objekte" (nur für eingeloggte Teammitglieder).
-- Ausführen in Supabase: SQL Editor -> New query -> einfügen -> Run
-- (Mehrfaches Ausführen ist unbedenklich.)
--
-- Danach: Storage -> objekte -> die Objektordner hochladen (z. B. esserweg-34/01.jpg, esserweg-34/expose.pdf).
-- Die Spalten "fotos" und "expose" enthalten "objekte/<ordner>/<datei>" (= Bucket + Pfad).

insert into storage.buckets (id, name, public)
values ('objekte', 'objekte', false)
on conflict (id) do update set public = false;

drop policy if exists "objekte team liest"   on storage.objects;
drop policy if exists "objekte team legt an" on storage.objects;
drop policy if exists "objekte team aendert" on storage.objects;
drop policy if exists "objekte team loescht" on storage.objects;

create policy "objekte team liest"   on storage.objects for select to authenticated using (bucket_id = 'objekte');
create policy "objekte team legt an" on storage.objects for insert to authenticated with check (bucket_id = 'objekte');
create policy "objekte team aendert" on storage.objects for update to authenticated using (bucket_id = 'objekte') with check (bucket_id = 'objekte');
create policy "objekte team loescht" on storage.objects for delete to authenticated using (bucket_id = 'objekte');
