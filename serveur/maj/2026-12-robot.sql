-- Mise à jour d'une base installée avant le 25 décembre 2026 : robot des résultats automatique et GP annulés. À lancer une fois. Inutile sur une base neuve.
begin;
alter table public.grand_prix add column course timestamptz, add column annule_vu timestamptz;
create table public.robot (seul boolean primary key default true check (seul), cle uuid not null default gen_random_uuid(), vu timestamptz, message text);
insert into public.robot default values;
alter table public.robot enable row level security;
revoke all on public.robot from anon, authenticated;
create or replace function public.robot_etat() returns jsonb language sql stable security definer set search_path = public as
  $$ select jsonb_build_object('gp', (select to_jsonb(g) from grand_prix g where resultat is null order by manche limit 1)) $$;
create or replace function public.robot_note(p_message text) returns void language sql security definer set search_path = public as $$ update robot set vu = now(), message = left(p_message, 500) where seul $$;
create or replace function public.robot_cle(p_cle uuid) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from robot where cle = p_cle) $$;
create or replace function public.regler_horaires(p_gps jsonb) returns void language sql security definer set search_path = public as $$
  update grand_prix g set course = x.course, cloture = case when g.cloture > now() then x.cloture else g.cloture end, annule_vu = case when x.annule then coalesce(g.annule_vu, now()) end
  from jsonb_to_recordset(p_gps) x(manche int, cloture timestamptz, course timestamptz, annule boolean) where g.manche = x.manche and g.resultat is null $$;
create or replace function public.annuler_gp(p_manche int) returns void language plpgsql security definer set search_path = public as $$
declare g grand_prix;
begin
  select * into g from grand_prix where manche = p_manche and resultat is null for update;
  if not found or p_manche <> manche_en_cours() then raise exception 'GP % : déjà réglé, ou un GP précédent attend', p_manche; end if;
  if p_manche = (select max(manche) from grand_prix) then raise exception 'Dernier GP annulé : les championnats sont à compter à la main'; end if;
  update profils p set solde = solde + x.n from (select joueur, sum(mise - offert) n from mises where manche = p_manche group by joueur) x where p.id = x.joueur;
  delete from mises where manche = p_manche; delete from pronos where manche = p_manche;
  update grand_prix set resultat = '{"annule":true}' where manche = p_manche;
  insert into messages (groupe, sys) select id, 'Grand Prix annulé : ' || g.nom || '. Les mises sont rendues' from groupes;
end $$;
create or replace function public.a_depouiller(p_manche int) returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('gp', (select to_jsonb(g) from grand_prix g where manche = p_manche),
    'passes', (select coalesce(jsonb_agg(resultat order by manche), '[]') from grand_prix where manche < p_manche and not resultat ? 'annule'),
    'pronos', (select coalesce(jsonb_agg(to_jsonb(p)), '[]') from pronos p where manche = p_manche),
    'mises', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from mises x where manche = p_manche),
    'saison', (select coalesce(jsonb_agg(to_jsonb(s)), '[]') from saison s)) $$;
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
revoke execute on function robot_etat, robot_note, robot_cle, regler_horaires, annuler_gp from public, anon, authenticated;
grant execute on function robot_etat, robot_note, robot_cle, regler_horaires, annuler_gp to service_role;
commit;
