-- Front Row : base de données Supabase.
-- À coller une fois dans Supabase > SQL Editor > Run, puis faire pareil avec donnees.sql.
-- Principe : aucune table n'est lisible ni modifiable directement. L'appli passe par les fonctions ci-dessous, qui vérifient tout.

create table public.profils (
  id uuid primary key references auth.users on delete cascade,
  pseudo text not null check (char_length(pseudo) between 1 and 16),
  photo text check (photo is null or (char_length(photo) < 60000 and photo ~ '^data:image/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$')),
  casque text not null default 'content' check (casque ~ '^[a-z]{2,20}$'),
  prefere text check (prefere ~ '^[a-z]{2,20}$'),   -- pilote préféré
  ecurie text check (ecurie ~ '^[a-z]{2,20}$'),     -- écurie préférée
  pays text check (pays ~ '^[A-Z]{2}$'),
  region text check (char_length(region) between 1 and 60),
  solde int not null default 0 check (solde >= 0),
  cree timestamptz not null default now()
);
create table public.grand_prix (
  manche int primary key,               -- 0 = premier GP de la saison
  nom text not null,
  sprint boolean not null,
  cloture timestamptz not null,         -- fin des pronos : début des premières qualifs (réglé par le robot)
  course timestamptz,                   -- départ de la course (réglé par le robot)
  annule_vu timestamptz,                -- depuis quand la source publique annonce le GP annulé
  resultat jsonb
);
create table public.cotes (pari text, opt text, cote numeric not null check (cote >= 1), primary key (pari, opt));
create table public.pronos (
  joueur uuid references profils on delete cascade, manche int references grand_prix, type text check (type in ('qualifs','sprint','course')),
  data jsonb not null, maj timestamptz not null default now(), primary key (joueur, manche, type)
);
create table public.saison (
  joueur uuid references profils on delete cascade, type text check (type in ('pilotes','constructeurs','grille28')),
  data jsonb not null, mult numeric not null, maj timestamptz not null default now(), primary key (joueur, type)
);
create table public.mises (
  joueur uuid references profils on delete cascade, manche int references grand_prix, pari text, opt text, cote numeric not null,
  mise int not null check (mise >= 10), offert int not null check (offert between 0 and 50), primary key (joueur, manche, pari), foreign key (pari, opt) references cotes (pari, opt)
);
create table public.bilans (
  joueur uuid references profils on delete cascade, manche int references grand_prix,
  total int not null, sprint int not null default 0, data jsonb not null, primary key (joueur, manche)
);
create table public.groupes (
  id uuid primary key default gen_random_uuid(), nom text not null check (char_length(nom) between 1 and 28), emoji text not null check (char_length(emoji) between 1 and 12),
  image text check (image is null or (char_length(image) < 60000 and image ~ '^data:image/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$')),
  enjeu text check (char_length(enjeu) between 1 and 60),  -- facultatif, pour rire
  code text not null unique, regles jsonb not null, createur uuid references profils on delete set null, cree timestamptz not null default now()
);
create table public.membres (groupe uuid references groupes on delete cascade, joueur uuid references profils on delete cascade, cree timestamptz not null default now(), primary key (groupe, joueur));
create index on public.membres (joueur);
create table public.messages (
  id bigint generated always as identity primary key, groupe uuid not null references groupes on delete cascade, joueur uuid references profils on delete cascade,
  texte text check (char_length(texte) between 1 and 300), call jsonb, sys text, cree timestamptz not null default now()
);
create index on public.messages (groupe, id desc);
create table public.votes (message bigint references messages on delete cascade, joueur uuid references profils on delete cascade, choix text not null check (choix in ('ose','jamais')), primary key (message, joueur));
create table public.signalements (message bigint references messages on delete cascade, joueur uuid references profils on delete cascade, cree timestamptz not null default now(), primary key (message, joueur));

create table public.blocages (joueur uuid references profils on delete cascade, bloque uuid references profils on delete cascade, signale boolean not null default false, cree timestamptz not null default now(), primary key (joueur, bloque), check (joueur <> bloque));

-- Le robot des résultats : sa clé (seul Supabase la connaît) et son dernier passage.
create table public.robot (seul boolean primary key default true check (seul), cle uuid not null default gen_random_uuid(), vu timestamptz, message text, essai jsonb);
insert into public.robot default values;

do $$ declare t text; begin
  foreach t in array array['robot','blocages','profils','grand_prix','cotes','pronos','saison','mises','bilans','groupes','membres','messages','votes','signalements'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- ---------- Outils internes ----------
create function public.moi() returns uuid language plpgsql stable security definer set search_path = public as $$
begin
  if auth.uid() is null or not exists (select 1 from profils where id = auth.uid()) then raise exception 'Reconnecte-toi'; end if;
  return auth.uid();
end $$;
create function public.manche_en_cours() returns int language sql stable security definer set search_path = public as
  $$ select coalesce((select min(manche) from grand_prix where resultat is null), (select count(*)::int from grand_prix)) $$;
create function public.manche_ouverte() returns int language plpgsql stable security definer set search_path = public as $$
declare m int := manche_en_cours();
begin
  if not exists (select 1 from grand_prix where manche = m and now() < cloture) then raise exception 'Trop tard, les pronos sont fermés'; end if;
  return m;
end $$;
create function public.exiger_membre(p_groupe uuid) returns void language plpgsql stable security definer set search_path = public as $$
begin if not exists (select 1 from membres where groupe = p_groupe and joueur = moi()) then raise exception 'Tu ne fais pas partie de ce groupe'; end if; end $$;

-- ---------- Profil ----------

-- ---------- Filtre des mots blessants ----------
-- Insultes graves, haine et menaces : masquées dans le chat, refusées dans les pseudos et les noms de groupe. Les petits jurons passent.
create function public.motif_interdit() returns text language sql immutable set search_path = public as $$
  select '\m(' || string_agg(
      replace(replace(replace(replace(replace(replace(replace(regexp_replace(m, '([a-z])', '\1+', 'g'),
        'a+', '[aàâä4@]+'), 'e+', '[eéèêë3]+'), 'i+', '[iîï1!]+'), 'o+', '[oôö0]+'), 'u+', '[uùûü]+'), 's+', '[sz$5]+'), ' ', '[\s._-]*'), '|') || ')s?\M'
  from unnest(array['connard','conard','connasse','conasse','salope','salaud','pute','putes','encule','enculer','enculee','fdp','fils de pute','ntm','nique ta mere','nique ta race',
    'pd','pede','tapette','gouine','negre','negro','bougnoule','bicot','youpin','youpine','chinetoque','niakoue','bamboula','sale arabe','sale juif','sale juive','sale noir','sale noire','sale blanc',
    'mongol','mongolien','triso','tue toi','suicide toi','va te pendre','je vais te tuer','heil hitler','bitch','whore','cunt','nigger','nigga','faggot','fuck you','kill yourself','kys']) m $$;
create function public.masquer(p text) returns text language sql immutable set search_path = public as $$ select regexp_replace(p, motif_interdit(), '•••', 'gi') $$;
create function public.exiger_correct(variadic p text[]) returns void language plpgsql immutable set search_path = public as $$
begin if exists (select 1 from unnest(p) x where x ~* motif_interdit()) then raise exception 'Ce mot peut blesser, choisis-en un autre'; end if; end $$;

create function public.enregistrer_profil(p_pseudo text, p_photo text, p_casque text, p_prefere text default null, p_ecurie text default null) returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Reconnecte-toi'; end if;
  perform exiger_correct(p_pseudo);
  insert into profils (id, pseudo, photo, casque, prefere, ecurie) values (auth.uid(), trim(p_pseudo), p_photo, p_casque, p_prefere, p_ecurie)
  on conflict (id) do update set pseudo = excluded.pseudo, photo = excluded.photo, casque = excluded.casque, prefere = excluded.prefere, ecurie = excluded.ecurie;
end $$;
-- Classements publics : seulement si le joueur le demande. Deux valeurs nulles = se retirer.
create function public.choisir_zone(p_pays text, p_region text) returns void language sql security definer set search_path = public as
  $$ update profils set pays = p_pays, region = nullif(trim(p_region), '') where id = moi() $$;
create function public.supprimer_compte() returns void language plpgsql security definer set search_path = public as
$$
declare g uuid[] := array(select groupe from membres where joueur = auth.uid());
begin
  delete from auth.users where id = auth.uid();
  delete from groupes where id = any (g) and not exists (select 1 from membres where groupe = groupes.id); -- plus personne dedans
end $$;

-- ---------- Pronos ----------
create function public.poser(p_type text, p_data jsonb) returns void language plpgsql security definer set search_path = public as $$
declare j uuid := moi(); m int := manche_ouverte(); n int; d int; nouveau boolean;
begin
  if p_type in ('qualifs','sprint','course') then
    if p_type = 'sprint' and not (select sprint from grand_prix where manche = m) then raise exception 'Pas de Sprint ce week-end'; end if;
    select count(*), count(distinct x) into n, d from jsonb_array_elements_text(p_data->'ordre') x;
    if n <> d or char_length(p_data::text) > 600 or not ((p_data->>'mode' = 'grille' and n = 22) or (p_data->>'mode' = 'podium' and n = 3 and p_type <> 'qualifs')) then raise exception 'Prono invalide'; end if;
  else raise exception 'Prono invalide'; end if;
  nouveau := p_type = 'course' and not exists (select 1 from pronos where joueur = j and manche = m and type = 'course');
  insert into pronos values (j, m, p_type, p_data) on conflict (joueur, manche, type) do update set data = excluded.data, maj = now();
  if nouveau then
    insert into messages (groupe, joueur, sys) select groupe, j, (select pseudo from profils where id = j) || ' a fait ses pronos pour ' || (select nom from grand_prix where manche = m) from membres where joueur = j;
  end if;
end $$;
-- Plus c'est tôt, plus ça rapporte. Le multiplicateur est décidé ici, jamais par l'appli.
create function public.poser_saison(p_type text, p_data jsonb) returns void language plpgsql security definer set search_path = public as $$
declare j uuid := moi(); m int := manche_en_cours(); x numeric := case when m < 1 then 3 when m < 5 then 2 when m < 13 then 1.5 else 1 end;
begin
  if m >= (select count(*) from grand_prix) then raise exception 'La saison est finie'; end if;
  if char_length(p_data::text) > 2000 then raise exception 'Prono invalide'; end if;
  insert into saison values (j, p_type, p_data, x) on conflict (joueur, type) do update set data = excluded.data, mult = excluded.mult, maj = now();
end $$;
create function public.miser(p_pari text, p_opt text, p_mise int) returns void language plpgsql security definer set search_path = public as $$
declare j uuid := moi(); m int := manche_ouverte(); s int; reste int; o int; c numeric;
begin
  select solde into s from profils where id = j for update;
  reste := 50 - coalesce((select sum(offert) from mises where joueur = j and manche = m), 0);
  if p_mise < 10 or p_mise > greatest(floor(s * 0.3), reste) then raise exception 'Tu n''as pas assez de points'; end if;
  select cote into c from cotes where pari = p_pari and opt = p_opt;
  if c is null then raise exception 'Pari inconnu'; end if;
  if exists (select 1 from mises where joueur = j and manche = m and pari = p_pari) then raise exception 'Tu as déjà joué ce pari'; end if;
  o := least(reste, p_mise);
  insert into mises values (j, m, p_pari, p_opt, c, p_mise, o);
  update profils set solde = solde - (p_mise - o) where id = j;
end $$;
create function public.annuler_pari(p_pari text) returns void language plpgsql security definer set search_path = public as $$
declare j uuid := moi(); m int := manche_ouverte(); r int;
begin
  delete from mises where joueur = j and manche = m and pari = p_pari returning mise - offert into r;
  if r is not null then update profils set solde = solde + r where id = j; end if;
end $$;

-- ---------- Groupes et chat ----------
create function public.creer_groupe(p_nom text, p_emoji text, p_image text, p_regles jsonb, p_enjeu text default null) returns uuid language plpgsql security definer set search_path = public as $$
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
create function public.modifier_groupe(p_groupe uuid, p_nom text, p_emoji text, p_image text, p_enjeu text default null) returns void language plpgsql security definer set search_path = public as $$
begin
  perform exiger_correct(p_nom, p_enjeu);
  update groupes set nom = trim(p_nom), emoji = p_emoji, image = p_image, enjeu = nullif(trim(p_enjeu), '') where id = p_groupe and createur = moi();
  if not found then raise exception 'Seule la personne qui a créé le groupe peut le modifier'; end if;
end $$;
create function public.rejoindre(p_code text) returns uuid language plpgsql security definer set search_path = public as $$
declare g uuid; j uuid := moi();
begin
  select id into g from groupes where code = upper(trim(p_code));
  if g is null then raise exception 'Ce code ne correspond à aucun groupe'; end if;
  if not exists (select 1 from membres where groupe = g and joueur = j) then
    if (select count(*) from membres where groupe = g) >= 100 then raise exception 'Ce groupe est complet'; end if;
    insert into membres values (g, j);
    insert into messages (groupe, joueur, sys) select g, j, pseudo || ' a rejoint le groupe' from profils where id = j;
  end if;
  return g;
end $$;
create function public.quitter(p_groupe uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  delete from membres where groupe = p_groupe and joueur = moi();
  delete from groupes where id = p_groupe and not exists (select 1 from membres where groupe = p_groupe);
end $$;
create function public.ecrire(p_groupe uuid, p_texte text) returns void language plpgsql security definer set search_path = public as $$
begin
  perform exiger_membre(p_groupe);
  if (select count(*) from messages where joueur = moi() and cree > now() - interval '1 minute') >= 20 then raise exception 'Doucement, tu écris trop vite'; end if;
  insert into messages (groupe, joueur, texte) values (p_groupe, moi(), masquer(trim(p_texte)));
end $$;
create function public.partager_call(p_groupe uuid) returns void language plpgsql security definer set search_path = public as $$
declare o jsonb;
begin
  perform exiger_membre(p_groupe);
  select jsonb_path_query_array(data->'ordre', '$[0 to 2]') into o from pronos where joueur = moi() and manche = manche_en_cours() and type = 'course';
  if o is null then raise exception 'Fais ton prono de la course avant de le partager'; end if;
  insert into messages (groupe, joueur, call) values (p_groupe, moi(), o);
end $$;
create function public.voter(p_message bigint, p_choix text) returns void language plpgsql security definer set search_path = public as $$
begin
  perform exiger_membre((select groupe from messages where id = p_message and call is not null));
  if p_choix is null then delete from votes where message = p_message and joueur = moi();
  else insert into votes values (p_message, moi(), p_choix) on conflict (message, joueur) do update set choix = excluded.choix; end if;
end $$;
-- Un message signalé disparaît pour la personne qui le signale. À 3 signalements, il disparaît pour tout le groupe.
create function public.signaler(p_message bigint) returns void language plpgsql security definer set search_path = public as $$
begin
  perform exiger_membre((select groupe from messages where id = p_message));
  insert into signalements values (p_message, moi()) on conflict do nothing;
end $$;

-- ---------- Lecture ----------
-- Bloquer : ses messages et sa photo disparaissent pour moi, dans tous mes groupes. L'autre n'est pas prévenu.
create function public.bloquer(p_joueur uuid, p_oui boolean, p_signaler boolean default false) returns void language plpgsql security definer set search_path = public as $$
declare j uuid := moi();
begin
  if not p_oui then delete from blocages where joueur = j and bloque = p_joueur; return; end if;
  if p_joueur = j or not exists (select 1 from membres a join membres b on b.groupe = a.groupe where a.joueur = j and b.joueur = p_joueur) then raise exception 'Joueur introuvable dans tes groupes'; end if;
  insert into blocages (joueur, bloque, signale) values (j, p_joueur, p_signaler) on conflict (joueur, bloque) do update set signale = blocages.signale or excluded.signale;
end $$;
create function public.etat() returns jsonb language plpgsql stable security definer set search_path = public as $$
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

-- p_zone : region, pays ou monde. Seuls les joueurs qui ont choisi d'apparaître sont listés.
create function public.classement(p_zone text) returns jsonb language plpgsql stable security definer set search_path = public as $$
declare j uuid := moi(); mp text; mr text;
begin
  select pays, region into mp, mr from profils where id = j;
  if mp is null then raise exception 'Choisis d''abord ton pays'; end if;
  return (with t as (
      select p.id, p.pseudo, p.photo, p.casque, p.pays, coalesce(sum(b.total), 0) points, rank() over (order by coalesce(sum(b.total), 0) desc) place
      from profils p left join bilans b on b.joueur = p.id
      where p.pays is not null and (p_zone = 'monde' or p.pays = mp) and (p_zone <> 'region' or p.region is not distinct from mr) group by p.id)
    select jsonb_build_object('nb', (select count(*) from t), 'joueurs', (select jsonb_agg(jsonb_build_object('nom', pseudo, 'photo', photo, 'casque', casque, 'pays', pays, 'points', points, 'place', place, 'moi', id = j) order by place, pseudo)
      from (select * from t order by place, pseudo limit 100) u), 'moi', (select jsonb_build_object('nom', pseudo, 'photo', photo, 'casque', casque, 'pays', pays, 'points', points, 'place', place, 'moi', true) from t where id = j)));
end $$;

-- ---------- Réservé au robot des résultats (clé service_role) ----------
create function public.a_depouiller(p_manche int) returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('gp', (select to_jsonb(g) from grand_prix g where manche = p_manche),
    'passes', (select coalesce(jsonb_agg(resultat order by manche), '[]') from grand_prix where manche < p_manche and not resultat ? 'annule'),
    'pronos', (select coalesce(jsonb_agg(to_jsonb(p)), '[]') from pronos p where manche = p_manche),
    'mises', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from mises x where manche = p_manche),
    'saison', (select coalesce(jsonb_agg(to_jsonb(s)), '[]') from saison s)) $$;
create function public.cloturer(p_manche int, p_resultat jsonb, p_bilans jsonb) returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  perform 1 from grand_prix where manche = p_manche and resultat is null and cloture < now() for update;
  if not found or p_manche <> manche_en_cours() then raise exception 'GP % : déjà dépouillé, pas encore fermé, ou un GP précédent attend', p_manche; end if;
  insert into bilans select (b->>'joueur')::uuid, p_manche, (b->>'total')::int, (b->>'sprint')::int, b->'data' from jsonb_array_elements(p_bilans) b;
  get diagnostics n = row_count;
  update profils p set solde = greatest(0, solde + (b->>'credit')::int) from jsonb_array_elements(p_bilans) b where p.id = (b->>'joueur')::uuid;
  update grand_prix set resultat = p_resultat where manche = p_manche;
  return n;
end $$;

-- ---------- Robot des résultats (serveur/robot.mjs) ----------
create function public.robot_etat() returns jsonb language sql stable security definer set search_path = public as
  $$ select jsonb_build_object('gp', (select to_jsonb(g) from grand_prix g where resultat is null order by manche limit 1), 'essai', (select essai - 'vrai' from robot)) $$;
create function public.robot_note(p_message text) returns void language sql security definer set search_path = public as $$ update robot set vu = now(), message = left(p_message, 500) where seul $$;
create function public.robot_cle(p_cle uuid) returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from robot where cle = p_cle) $$;
-- Une clôture déjà passée ne bouge plus : on ne rouvre jamais des pronos.
create function public.regler_horaires(p_gps jsonb) returns void language sql security definer set search_path = public as $$
  update grand_prix g set course = x.course, cloture = case when g.cloture > now() then x.cloture else g.cloture end, annule_vu = case when x.annule then coalesce(g.annule_vu, now()) end
  from jsonb_to_recordset(p_gps) x(manche int, cloture timestamptz, course timestamptz, annule boolean) where g.manche = x.manche and g.resultat is null $$;
create function public.annuler_gp(p_manche int) returns void language plpgsql security definer set search_path = public as $$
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

-- ---------- Saison d'essai ----------
-- Les premiers GP sont joués à d'autres dates avec des résultats inventés. Les vrais horaires sont gardés dans robot.essai, puis remis par finir_essai.
create function public.commencer_essai(p_courses timestamptz[], p_fin timestamptz) returns void language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from robot where essai is not null) or exists (select 1 from grand_prix where resultat is not null) then raise exception 'Une saison est déjà commencée'; end if;
  update robot set essai = jsonb_build_object('fin', p_fin, 'courses', to_jsonb(p_courses), 'vrai', (select jsonb_agg(jsonb_build_object('manche', manche, 'cloture', cloture, 'course', course)) from grand_prix)) where seul;
  -- Course le dimanche ; fermeture la veille, ou le vendredi s'il y a une Sprint. Les GP suivants restent fermés.
  update grand_prix set annule_vu = null, course = p_courses[manche + 1],
    cloture = coalesce(p_courses[manche + 1] - case when sprint then interval '46 hours 30 minutes' else interval '24 hours' end, now()) where manche >= 0;
end $$;
-- Efface tout ce qui a été joué pendant l'essai. Les comptes, les groupes et les messages restent.
create function public.finir_essai() returns void language plpgsql security definer set search_path = public as $$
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

-- Droits : l'appli connectée n'a accès qu'à cette liste.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function enregistrer_profil, choisir_zone, supprimer_compte, poser, poser_saison, miser, annuler_pari, creer_groupe, modifier_groupe, rejoindre, quitter, ecrire, partager_call, voter, signaler, bloquer, etat, classement to authenticated;
grant execute on function a_depouiller, cloturer, robot_etat, robot_note, robot_cle, regler_horaires, annuler_gp, commencer_essai, finir_essai to service_role;
