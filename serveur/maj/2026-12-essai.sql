-- Mise à jour d'une base installée avant le 26 décembre 2026 : saison d'essai. À lancer une fois. Inutile sur une base neuve.
begin;
alter table public.robot add column essai jsonb;
create or replace function public.commencer_essai(p_courses timestamptz[], p_fin timestamptz) returns void language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from robot where essai is not null) or exists (select 1 from grand_prix where resultat is not null) then raise exception 'Une saison est déjà commencée'; end if;
  update robot set essai = jsonb_build_object('fin', p_fin, 'courses', to_jsonb(p_courses), 'vrai', (select jsonb_agg(jsonb_build_object('manche', manche, 'cloture', cloture, 'course', course)) from grand_prix)) where seul;
  -- Course le dimanche ; fermeture la veille, ou le vendredi s'il y a une Sprint. Les GP suivants restent fermés.
  update grand_prix set annule_vu = null, course = p_courses[manche + 1],
    cloture = coalesce(p_courses[manche + 1] - case when sprint then interval '46 hours 30 minutes' else interval '24 hours' end, now()) where manche >= 0;
end $$;
create or replace function public.finir_essai() returns void language plpgsql security definer set search_path = public as $$
declare e jsonb;
begin
  select essai into e from robot where seul for update;
  if e is null then raise exception 'Aucune saison d''essai en cours'; end if;
  delete from bilans where manche >= 0; delete from mises where manche >= 0; delete from pronos where manche >= 0; delete from saison where type is not null;
  update profils set solde = 0 where solde <> 0;
  update grand_prix g set resultat = null, annule_vu = null, cloture = x.cloture, course = x.course from jsonb_to_recordset(e->'vrai') x(manche int, cloture timestamptz, course timestamptz) where g.manche = x.manche;
  update robot set essai = null where seul;
  insert into messages (groupe, sys) select id, 'La saison d''essai est finie : tout le monde repart à zéro' from groupes;
end $$;
create or replace function public.robot_etat() returns jsonb language sql stable security definer set search_path = public as
  $$ select jsonb_build_object('gp', (select to_jsonb(g) from grand_prix g where resultat is null order by manche limit 1), 'essai', (select essai - 'vrai' from robot)) $$;
create or replace function public.etat() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare j uuid := moi(); m int := manche_en_cours();
begin return (select jsonb_build_object(
  'pseudo', p.pseudo, 'photo', p.photo, 'casque', p.casque, 'prefere', p.prefere, 'ecurie', p.ecurie, 'solde', p.solde, 'manche', m,
  'zone', case when p.pays is null then null else jsonb_build_object('pays', p.pays, 'region', p.region) end,
  'cloture', (select cloture from grand_prix where manche = m),
  'points', (select coalesce(sum(total), 0) from bilans where joueur = j),
  'pronos', (select coalesce(jsonb_object_agg(type, data), '{}') from pronos where joueur = j and manche = m),
  'paris', (select coalesce(jsonb_agg(jsonb_build_object('id', pari, 'opt', opt, 'cote', cote, 'mise', mise, 'offert', offert)), '[]') from mises where joueur = j and manche = m),
  'saison', (select coalesce(jsonb_object_agg(type, jsonb_build_object('data', data, 'mult', mult)), '{}') from saison where joueur = j),
  'bloques', (select coalesce(jsonb_agg(jsonb_build_object('id', b.bloque, 'nom', q.pseudo) order by q.pseudo), '[]') from blocages b join profils q on q.id = b.bloque where b.joueur = j),
  'resultats', (select coalesce(jsonb_agg(jsonb_build_object('manche', g.manche, 'resultat', g.resultat, 'bilan', b.data) order by g.manche), '[]') from grand_prix g left join bilans b on b.manche = g.manche and b.joueur = j where g.resultat is not null and not g.resultat ? 'annule'),
  'essai', (select essai - 'vrai' from robot),
  'annules', (select coalesce(jsonb_agg(manche order by manche), '[]') from grand_prix where annule_vu is not null or resultat ? 'annule'),
  'groupes', (select coalesce(jsonb_agg(jsonb_build_object(
      'id', g.id, 'nom', g.nom, 'emoji', g.emoji, 'image', g.image, 'enjeu', coalesce(g.enjeu, ''), 'code', g.code, 'regles', g.regles, 'mien', g.createur is not distinct from j,
      'membres', (select jsonb_agg(jsonb_build_object('id', case when q.id = j then 'moi' else q.id::text end, 'nom', q.pseudo, 'photo', case when exists (select 1 from blocages x where x.joueur = j and x.bloque = q.id) then null else q.photo end, 'casque', q.casque,
          'hist', (select coalesce(jsonb_agg(coalesce(b.total - case when (g.regles->>'sprint')::boolean then 0 else b.sprint end, 0) order by x.manche), '[]')
                   from grand_prix x left join bilans b on b.manche = x.manche and b.joueur = q.id where x.resultat is not null and not x.resultat ? 'annule')) order by mm.cree)
        from membres mm join profils q on q.id = mm.joueur where mm.groupe = g.id),
      'messages', (select count(*) from messages c where c.groupe = g.id and not exists (select 1 from blocages x where x.joueur = j and x.bloque = c.joueur)),
      'chat', (select coalesce(jsonb_agg(t.o order by t.id), '[]') from (
          select c.id, jsonb_build_object('id', c.id, 'h', c.cree, 'sys', c.sys, 't', c.texte, 'call', c.call, 'auteur', c.joueur, 'moi', c.joueur = j, 'de', (select pseudo from profils where id = c.joueur),
            'ose', (select count(*) from votes where message = c.id and choix = 'ose'), 'jamais', (select count(*) from votes where message = c.id and choix = 'jamais'), 'vote', (select choix from votes where message = c.id and joueur = j)) o
          from messages c where c.groupe = g.id and not exists (select 1 from signalements s where s.message = c.id and s.joueur = j) and (select count(*) from signalements s where s.message = c.id) < 3
            and not exists (select 1 from blocages x where x.joueur = j and x.bloque = c.joueur)
          order by c.id desc limit 80) t)) order by k.cree), '[]')
    from membres k join groupes g on g.id = k.groupe where k.joueur = j)
) from profils p where p.id = j); end $$;
revoke execute on function commencer_essai, finir_essai from public, anon, authenticated;
grant execute on function commencer_essai, finir_essai to service_role;
commit;
