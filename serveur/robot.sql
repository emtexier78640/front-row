-- Lance le robot des résultats toutes les 30 minutes. À exécuter une fois dans Supabase, après avoir déployé la fonction « resultats ».
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('resultats', '7,37 * * * *', $$
  select net.http_post(url := 'https://vvaldzeuamdwigvqrjzv.supabase.co/functions/v1/resultats', body := '{}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cle', (select cle from public.robot)), timeout_milliseconds := 90000) $$);
