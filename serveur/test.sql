\set ON_ERROR_STOP 1
insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b'), ('00000000-0000-0000-0000-00000000000c');
create function pg_temp.refuse(q text, attendu text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then
    if sqlerrm not like '%' || attendu || '%' then raise exception 'Mauvaise erreur pour % : %', q, sqlerrm; end if; return; end;
  raise exception 'Aurait dû être refusé : %', q;
end $$;
grant usage on schema public to authenticated;
update grand_prix set cloture = now() + interval '1 day' where manche = 0;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select pg_temp.refuse('select poser(''course'', ''{}'')', 'Reconnecte-toi');
select enregistrer_profil('Léa', null, 'leclerc', 'leclerc', 'ferrari');
select pg_temp.refuse('select * from profils', 'permission denied');
select pg_temp.refuse('select cloturer(0, ''{}'', ''[]'')', 'permission denied');
select pg_temp.refuse('select enregistrer_profil(''Léa'', ''javascript:x'', ''content'')', 'check constraint');
select creer_groupe('Dimanche', '🏁', null, '{"sprint":false}', 'Le dernier paie les croissants') as g \gset
select pg_temp.refuse('select poser(''course'', ''{"mode":"podium","ordre":["norris","norris","leclerc"]}'')', 'invalide');
select poser('course', '{"mode":"podium","ordre":["norris","leclerc","piastri"]}');
select poser('course', '{"mode":"podium","ordre":["leclerc","norris","piastri"]}');
select pg_temp.refuse('select poser(''bonus'', ''{}'')', 'invalide');
select pg_temp.refuse('select miser(''sc'', ''oui'', 51)', 'pas assez de points');
select miser('sc', 'oui', 50);
select pg_temp.refuse('select miser(''vsc'', ''oui'', 10)', 'pas assez de points');
select annuler_pari('sc');
select miser('sc', 'oui', 40);
select poser_saison('pilotes', '["norris"]');
do $$ declare e jsonb := etat(); begin if e->>'ecurie' <> 'ferrari' or e->'groupes'->0->>'enjeu' <> 'Le dernier paie les croissants' or e->'groupes'->0->'chat'->0->>'h' is null then raise exception 'Profil ou enjeu : %', e; end if; end $$;
select code as c from (select etat()->'groupes'->0->>'code' code) x \gset
-- Un deuxième joueur : il rejoint, écrit, mais ne voit pas les pronos de Léa
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select enregistrer_profil('Hugo', null, 'malin');
select pg_temp.refuse(format('select ecrire(%L, ''salut'')', :'g'), 'fais pas partie');
select rejoindre(:'c');
select ecrire(:'g', 'salut');
select pg_temp.refuse(format('select modifier_groupe(%L, ''x'', ''x'', null)', :'g'), 'créé le groupe');
select pg_temp.refuse('select classement(''pays'')', 'Choisis');
select choisir_zone('FR', 'Bretagne');
do $$ declare e jsonb := etat(); begin
  if e->'pronos' <> '{}' or e::text like '%piastri%' then raise exception 'Fuite de pronos'; end if;
  if jsonb_array_length(e->'groupes'->0->'membres') <> 2 or jsonb_array_length(e->'groupes'->0->'chat') <> 3 then raise exception 'Groupe : %', e->'groupes'; end if;
  if (classement('monde')->>'nb')::int <> 1 then raise exception 'Léa n''a pas choisi d''apparaître'; end if;
end $$;
-- Un troisième ne voit rien du groupe
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
select enregistrer_profil('Zoé', null, 'malin');
do $$ begin if etat()->'groupes' <> '[]' then raise exception 'Fuite de groupe'; end if; end $$;
-- Clôture : plus rien ne passe, puis le robot compte une seule fois
reset role;
select pg_temp.refuse('select cloturer(0, ''{}'', ''[]'')', 'pas encore fermé');
update grand_prix set cloture = now() - interval '1 hour' where manche = 0;
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
select pg_temp.refuse('select poser(''course'', ''{}'')', 'Trop tard');
select pg_temp.refuse('select annuler_pari(''sc'')', 'Trop tard');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
select ecrire(:'g', 'Espèce de C0NNARD, va dans la pédale ! Dispute réputée, putain de virage');
select pg_temp.refuse('select enregistrer_profil(''sale pute'', null, ''malin'')', 'blesser');
select pg_temp.refuse('select creer_groupe(''Les encul3s'', ''x'', null, ''{}'')', 'blesser');
do $$ declare t text := etat()->'groupes'->0->'chat'->-1->>'t'; begin if t <> 'Espèce de •••, va dans la pédale ! Dispute réputée, putain de virage' then raise exception 'Filtre : %', t; end if; end $$;
-- Hugo bloque Léa : ses messages et sa photo disparaissent pour Hugo seulement, puis reviennent
select pg_temp.refuse('select bloquer(''00000000-0000-0000-0000-00000000000c'', true)', 'introuvable');
select pg_temp.refuse('select bloquer(''00000000-0000-0000-0000-00000000000b'', true)', 'introuvable');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a'; select ecrire(:'g', 'coucou de Léa');
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
create function pg_temp.voit() returns boolean language sql as $$ select (etat()->'groupes'->0->'chat')::text like '%coucou de Léa%' $$;
do $$ begin
  if not pg_temp.voit() then raise exception 'Message absent avant blocage'; end if;
  perform bloquer('00000000-0000-0000-0000-00000000000a', true, true);
  if pg_temp.voit() or jsonb_array_length(etat()->'bloques') <> 1 then raise exception 'Blocage sans effet'; end if;
  perform bloquer('00000000-0000-0000-0000-00000000000a', false);
  if not pg_temp.voit() then raise exception 'Déblocage sans effet'; end if;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
set role service_role;
select cloturer(0, '{"course":[]}', '[{"joueur":"00000000-0000-0000-0000-00000000000a","total":40,"sprint":7,"credit":64,"data":{"total":40}}]');
select pg_temp.refuse('select cloturer(0, ''{}'', ''[]'')', 'déjà dépouillé');
set role authenticated;
do $$ declare e jsonb := etat(); begin
  if (e->>'solde')::int <> 64 or (e->>'manche')::int <> 1 or (e->>'points')::int <> 40 then raise exception 'Etat après GP : %', e; end if;
  if e->'groupes'->0->'membres'->0->'hist' <> '[33]' then raise exception 'La Sprint devait être retirée : %', e->'groupes'->0->'membres'; end if;
  if (e->'saison'->'pilotes'->>'mult')::numeric <> 3 then raise exception 'Multiplicateur'; end if;
end $$;
-- GP suivant annulé : les mises sont rendues, il disparaît des résultats, on passe au GP d'après
reset role; update grand_prix set cloture = now() + interval '1 day' where manche = 1; set role authenticated;
select miser('sc', 'oui', 50); select miser('pluie', 'non', 10);
select pg_temp.refuse('select annuler_gp(1)', 'permission denied'); select pg_temp.refuse('select robot_cle(null)', 'permission denied'); select pg_temp.refuse('select * from robot', 'permission denied');
set role service_role;
select pg_temp.refuse('select annuler_gp(2)', 'déjà réglé');
select regler_horaires('[{"manche":0,"cloture":"2030-01-01T00:00:00Z","course":"2030-01-02T00:00:00Z","annule":false},{"manche":1,"cloture":"2030-01-01T00:00:00Z","course":"2030-01-02T00:00:00Z","annule":true}]');
select annuler_gp(1);
set role authenticated;
do $$ declare e jsonb := etat(); begin
  if (e->>'solde')::int <> 64 or (e->>'manche')::int <> 2 or e->'annules' <> '[1]' or jsonb_array_length(e->'resultats') <> 1 or e->'paris' <> '[]' then raise exception 'GP annulé : %', e; end if;
  if e->'groupes'->0->'membres'->0->'hist' <> '[33]' or e->'groupes'->0->'chat'->-1->>'sys' not like 'Grand Prix annulé : Arabie saoudite%' then raise exception 'GP annulé, groupe : %', e->'groupes'; end if;
end $$;
select supprimer_compte();
reset role;
do $$ begin if (select course from grand_prix where manche = 0) is not null or (select cloture from grand_prix where manche = 1) <> '2030-01-01T00:00:00Z' or (select jsonb_array_length(a_depouiller(2)->'passes')) <> 1 then raise exception 'Horaires'; end if; end $$;
do $$ begin if exists (select 1 from profils where pseudo = 'Léa') or exists (select 1 from bilans) then raise exception 'Compte mal supprimé'; end if;  if exists (select 1 from groupes g where not exists (select 1 from membres where groupe = g.id)) then raise exception 'Groupe vide oublié'; end if; end $$;
truncate auth.users cascade; update grand_prix set resultat = null, cloture = '2027-03-12 00:00+00' where manche = 0; update grand_prix set resultat = null, cloture = '2027-03-19 00:00+00', course = null, annule_vu = null where manche = 1;
-- Saison d'essai : un faux GP joué, puis tout revient comme avant (les comptes et les groupes restent)
insert into auth.users values ('00000000-0000-0000-0000-00000000000d');
create temp table avant as select manche, cloture, course from grand_prix; 
set role service_role; select commencer_essai(array[now() + interval '3 days', now() + interval '10 days'], now() + interval '20 days');
select pg_temp.refuse('select commencer_essai(array[now()], now())', 'déjà commencée');
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
select enregistrer_profil('Zoé', null, 'malin'); select creer_groupe('Essai', '🏁', null, '{"sprint":true}', null);
select poser('course', '{"mode":"podium","ordre":["norris","leclerc","piastri"]}'); select miser('sc', 'oui', 20); select poser_saison('pilotes', '["norris"]');
select pg_temp.refuse('select finir_essai()', 'permission denied');
do $$ declare e jsonb := etat(); begin if jsonb_array_length(e->'essai'->'courses') <> 2 or e->'essai' ? 'vrai' then raise exception 'Essai : %', e->'essai'; end if; end $$;
reset role; update grand_prix set cloture = now() - interval '1 hour' where manche = 0; set role service_role;
select cloturer(0, '{"course":[]}', '[{"joueur":"00000000-0000-0000-0000-00000000000d","total":40,"sprint":7,"credit":64,"data":{}}]');
select finir_essai(); select pg_temp.refuse('select finir_essai()', 'Aucune saison');
set role authenticated;
do $$ declare e jsonb := etat(); begin
  if (e->>'solde')::int + (e->>'manche')::int + (e->>'points')::int <> 0 or e->'saison' <> '{}' or e->'pronos' <> '{}' or e->'resultats' <> '[]' or e->'essai' <> 'null' or jsonb_array_length(e->'groupes') <> 1 then raise exception 'Fin d''essai : %', e; end if;
end $$;
reset role;
do $$ begin if exists (select manche, cloture, course from grand_prix except select * from avant) then raise exception 'Vrais horaires perdus'; end if; end $$;
truncate auth.users cascade;
