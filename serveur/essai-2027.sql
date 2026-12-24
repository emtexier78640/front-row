-- Saison d'essai : 8 faux GP, un par week-end, course le dimanche à 15 h (Paris). Remise à zéro automatique le 1er mars à 9 h.
-- Pour l'arrêter avant : select public.finir_essai();
select public.commencer_essai(array['2027-01-10 14:00+00', '2027-01-17 14:00+00', '2027-01-24 14:00+00', '2027-01-31 14:00+00', '2027-02-07 14:00+00', '2027-02-14 14:00+00', '2027-02-21 14:00+00', '2027-02-28 14:00+00']::timestamptz[], '2027-03-01 08:00+00');
