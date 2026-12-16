-- Vermittlungsobjekte: Startdaten aus den Exposés (Graz).
-- Voraussetzung: 012_vermittlungsobjekte.sql wurde ausgeführt.
-- Ausführen in Supabase: SQL Editor -> New query -> einfügen -> Run
-- ACHTUNG: Nur einmal ausführen, sonst entstehen Dubletten.
-- "miete" = Nettomiete laut Exposé (null, wenn nicht angegeben).

insert into public.vermittlungsobjekte
  (titel, status, objekttyp, strasse, plz, ort, bezirk, preis, wohnflaeche, zimmer,
   freiflaechen, parken, ausstattung, zustand, miete, beschreibung)
values
  ('Vermietete 3-Zimmer-Wohnung mit Balkon in Graz-Geidorf', 'verfuegbar', 'erdgeschoss',
   'Körösistraße 196/1', '8010', 'Graz', 'Geidorf', 165000, 75, 3,
   array['balkon'], '{}', array['keller'], null, 491.31,
   'Vermietete 3-Zimmer-Wohnung im Hochparterre, Balkon zum Innenhof, Kellerabteil. Baujahr 1965. Nähe BRG Körösi.'),

  ('Sanierte 3-Zimmer-Dachgeschoßwohnung mit 158 m² Eigengarten', 'verfuegbar', 'dachgeschoss',
   'Esserweg 34/3', '8041', 'Graz', 'Liebenau', 210000, 77.81, 3,
   array['garten'], '{}', array['keller'], 'neuwertig', null,
   '2. Stock eines Dreiparteienhauses (kein Lift), freiliegende Holzträger, Tageslichtbad mit Badewanne und Dusche, Kellerraum und Dachbodenanteil, Wasch- und Trockenraum. Baujahr 1960, beziehbar ab 01.07.2026. Betriebskosten 105,49 € brutto.'),

  ('Sanierte Altbauwohnung mit Loggia und Fischgrätparkett', 'verfuegbar', 'erdgeschoss',
   'Brockmanngasse 98/1', '8010', 'Graz', null, 255000, 66.23, 2,
   array['balkon'], '{}', array['keller'], 'neuwertig', null,
   'Hochparterre, 2026 generalsaniert, hofseitige Loggia (4,45 m²), Kellerabteil, sofort beziehbar. Baujahr 1929. Betriebskosten 219,99 €, Reparaturrücklage 74,40 €. Zimmer laut Exposé 2,5.'),

  ('Anlegerwohnung, saniert und möbliert, in Graz-Lend', 'verfuegbar', 'sonstige',
   'Hackhergasse 20/9', '8020', 'Graz', 'Lend', 150000, 45, 2,
   array['balkon'], '{}', array['moebliert','keller'], 'saniert', 530,
   'Nur inklusive Möblierung, vermietungsfertig, 2. Stock ohne Lift, Kellerabteil, ab sofort. Baujahr 1955. Betriebskosten 158,40 €, Reparaturrücklage 64,00 €. Erzielbare Gesamtmiete 741,40 €, Mietgarantie für die Erstvermietung.');
