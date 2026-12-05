-- Entrada somente com aprovação do dono do site.
create table public.aprovados (id uuid primary key references auth.users(id) on delete cascade, quando timestamptz not null default now());
alter table public.aprovados enable row level security; -- sem políticas: só as funções abaixo acessam

create function public.eh_dono() returns boolean language sql stable security definer set search_path='' as
$$ select coalesce(auth.uid() = '70a2fa55-7163-41d1-b439-1f3376ce199d'::uuid, false) $$;
create function public.eh_aprovado() returns boolean language sql stable security definer set search_path='' as
$$ select public.eh_dono() or exists(select 1 from public.aprovados where id = auth.uid()) $$;
create function public.meu_acesso() returns json language sql stable security definer set search_path='' as
$$ select json_build_object('aprovado', public.eh_aprovado(), 'dono', public.eh_dono()) $$;
create function public.listar_acessos() returns table(id uuid, email text, aprovado boolean) language plpgsql security definer set search_path='' as
$$ begin
  if not public.eh_dono() then raise exception 'somente o dono'; end if;
  return query select u.id, u.email::text, a.id is not null from auth.users u left join public.aprovados a on a.id=u.id where u.id<>auth.uid() order by u.created_at desc;
end $$;
create function public.definir_acesso(alvo uuid, liberar boolean) returns void language plpgsql security definer set search_path='' as
$$ begin
  if not public.eh_dono() then raise exception 'somente o dono'; end if;
  if liberar then insert into public.aprovados(id) values(alvo) on conflict do nothing;
  else delete from public.aprovados where id=alvo; end if;
end $$;

-- Trava os dados do Divino Reino. "dados" e "email_rate_limit" ficam de fora (Sacra Torre); "quedas" é só relatório de erro.
do $$ declare t text; begin
  foreach t in array array['acervo','amizades','capas_fix','contatos','convites','grupo_canais','grupo_membros','grupo_msgs','grupos','lista_membros','lista_obras','listas','livros','opinioes','perfis','push_subs'] loop
    execute format('create policy so_aprovados on public.%I as restrictive for all to anon, authenticated using (public.eh_aprovado()) with check (public.eh_aprovado())', t);
  end loop;
end $$;
create policy so_aprovados on storage.objects as restrictive for all to anon, authenticated using (public.eh_aprovado()) with check (public.eh_aprovado());
