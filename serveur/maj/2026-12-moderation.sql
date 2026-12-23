-- Mise à jour d'une base installée avant le 24 décembre 2026 : blocage de joueurs et filtre des mots blessants. À lancer une fois. Inutile sur une base neuve (déjà dans schema.sql).
begin;
create table public.blocages (joueur uuid references profils on delete cascade, bloque uuid references profils on delete cascade, signale boolean not null default false, cree timestamptz not null default now(), primary key (joueur, bloque), check (joueur <> bloque));
alter table public.blocages enable row level security;
revoke all on public.blocages from anon, authenticated;
create or replace function public.motif_interdit() returns text language sql immutable set search_path = public as $$
  select '\m(' || string_agg(
      replace(replace(replace(replace(replace(replace(replace(regexp_replace(m, '([a-z])', '\1+', 'g'),
        'a+', '[aàâä4@]+'), 'e+', '[eéèêë3]+'), 'i+', '[iîï1!]+'), 'o+', '[oôö0]+'), 'u+', '[uùûü]+'), 's+', '[sz$5]+'), ' ', '[\s._-]*'), '|') || ')s?\M'
  from unnest(array['connard','conard','connasse','conasse','salope','salaud','pute','putes','encule','enculer','enculee','fdp','fils de pute','ntm','nique ta mere','nique ta race',
    'pd','pede','tapette','gouine','negre','negro','bougnoule','bicot','youpin','youpine','chinetoque','niakoue','bamboula','sale arabe','sale juif','sale juive','sale noir','sale noire','sale blanc',
    'mongol','mongolien','triso','tue toi','suicide toi','va te pendre','je vais te tuer','heil hitler','bitch','whore','cunt','nigger','nigga','faggot','fuck you','kill yourself','kys']) m $$;
create or replace function public.masquer(p text) returns text language sql immutable set search_path = public as $$ select regexp_replace(p, motif_interdit(), '•••', 'gi') $$;
create or replace function public.exiger_correct(variadic p text[]) returns void language plpgsql immutable set search_path = public as $$
begin if exists (select 1 from unnest(p) x where x ~* motif_interdit()) then raise exception 'Ce mot peut blesser, choisis-en un autre'; end if; end $$;
create or replace function public.enregistrer_profil(p_pseudo text, p_photo text, p_casque text, p_prefere text default null, p_ecurie text default null) returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Reconnecte-toi'; end if;
  perform exiger_correct(p_pseudo);
  insert into profils (id, pseudo, photo, casque, prefere, ecurie) values (auth.uid(), trim(p_pseudo), p_photo, p_casque, p_prefere, p_ecurie)
  on conflict (id) do update set pseudo = excluded.pseudo, photo = excluded.photo, casque = excluded.casque, prefere = excluded.prefere, ecurie = excluded.ecurie;
end $$;
create or replace function public.creer_groupe(p_nom text, p_emoji text, p_image text, p_regles jsonb, p_enjeu text default null) returns uuid language plpgsql security definer set search_path = public as $$
declare j uuid := moi(); g uuid; c text; abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  perform exiger_correct(p_nom, p_enjeu);
  if (select count(*) from membres where joueur = j) >= 30 then raise exception 'Tu as déjà 30 groupes'; end if;
  loop
    select 'FR-' || string_agg(substr(abc, 1 + floor(random() * 32)::int, 1), '') into c from generate_series(1, 6);
    exit when not exists (select 1 from groupes where code = c);
  end loop;
  insert into groupes (nom, emoji, image, enjeu, code, regles, createur) values (trim(p_nom), p_emoji, p_image, nullif(trim(p_enjeu), ''), c, jsonb_build_object('sprint', coalesce((p_regles->>'sprint')::boolean, true)), j) returning id into g;
  insert into membres values (g, j);
  return g;
end $$;
create or replace function public.modifier_groupe(p_groupe uuid, p_nom text, p_emoji text, p_image text, p_enjeu text default null) returns void language plpgsql security definer set search_path = public as $$
begin
  perform exiger_correct(p_nom, p_enjeu);
  update groupes set nom = trim(p_nom), emoji = p_emoji, image = p_image, enjeu = nullif(trim(p_enjeu), '') where id = p_groupe and createur = moi();
  if not found then raise exception 'Seule la personne qui a créé le groupe peut le modifier'; end if;
end $$;
create or replace function public.ecrire(p_groupe uuid, p_texte text) returns void language plpgsql security definer set search_path = public as $$
begin
  perform exiger_membre(p_groupe);
  if (select count(*) from messages where joueur = moi() and cree > now() - interval '1 minute') >= 20 then raise exception 'Doucement, tu écris trop vite'; end if;
  insert into messages (groupe, joueur, texte) values (p_groupe, moi(), masquer(trim(p_texte)));
end $$;
create or replace function public.bloquer(p_joueur uuid, p_oui boolean, p_signaler boolean default false) returns void language plpgsql security definer set search_path = public as $$
declare j uuid := moi();
begin
  if not p_oui then delete from blocages where joueur = j and bloque = p_joueur; return; end if;
  if p_joueur = j or not exists (select 1 from membres a join membres b on b.groupe = a.groupe where a.joueur = j and b.joueur = p_joueur) then raise exception 'Joueur introuvable dans tes groupes'; end if;
  insert into blocages (joueur, bloque, signale) values (j, p_joueur, p_signaler) on conflict (joueur, bloque) do update set signale = blocages.signale or excluded.signale;
end $$;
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
  'resultats', (select coalesce(jsonb_agg(jsonb_build_object('manche', g.manche, 'resultat', g.resultat, 'bilan', b.data) order by g.manche), '[]') from grand_prix g left join bilans b on b.manche = g.manche and b.joueur = j where g.resultat is not null),
  'groupes', (select coalesce(jsonb_agg(jsonb_build_object(
      'id', g.id, 'nom', g.nom, 'emoji', g.emoji, 'image', g.image, 'enjeu', coalesce(g.enjeu, ''), 'code', g.code, 'regles', g.regles, 'mien', g.createur is not distinct from j,
      'membres', (select jsonb_agg(jsonb_build_object('id', case when q.id = j then 'moi' else q.id::text end, 'nom', q.pseudo, 'photo', case when exists (select 1 from blocages x where x.joueur = j and x.bloque = q.id) then null else q.photo end, 'casque', q.casque,
          'hist', (select coalesce(jsonb_agg(coalesce(b.total - case when (g.regles->>'sprint')::boolean then 0 else b.sprint end, 0) order by x.manche), '[]')
                   from grand_prix x left join bilans b on b.manche = x.manche and b.joueur = q.id where x.resultat is not null)) order by mm.cree)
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
revoke execute on function motif_interdit, masquer, exiger_correct, bloquer from public, anon, authenticated;
grant execute on function bloquer to authenticated;
commit;
