-- Entrada somente com aprovação do dono do site.
create table public.aprovados (id uuid primary key references auth.users(id) on delete cascade, quando timestamptz not null default now());
alter table public.aprovados enable row level security; -- sem políticas: só as funções abaixo acessam

create table public.pedidos_acesso (id uuid primary key references auth.users(id) on delete cascade, recado text not null, quando timestamptz not null default now());
alter table public.pedidos_acesso enable row level security;
-- contas já liberadas pelo dono
insert into public.aprovados(id) values ('914d189a-0b71-4867-bc0b-b3047ea33cb3'), ('352cf9dc-0d9b-45ee-af48-30833dfcfda6');

create function public.eh_dono() returns boolean language sql stable security definer set search_path='' as
$$ select coalesce(auth.uid() = '70a2fa55-7163-41d1-b439-1f3376ce199d'::uuid, false) $$;
create function public.eh_aprovado() returns boolean language sql stable security definer set search_path='' as
$$ select public.eh_dono() or exists(select 1 from public.aprovados where id = auth.uid()) $$;
create function public.meu_acesso() returns json language sql stable security definer set search_path='' as
$$ select json_build_object('aprovado', public.eh_aprovado(), 'dono', public.eh_dono()) $$;
create function public.listar_acessos() returns table(id uuid, email text, aprovado boolean, recado text) language plpgsql security definer set search_path='' as
$$ begin
  if not public.eh_dono() then raise exception 'somente o dono'; end if;
  return query select u.id, u.email::text, a.id is not null, p.recado from auth.users u left join public.aprovados a on a.id=u.id left join public.pedidos_acesso p on p.id=u.id where u.id<>auth.uid() order by p.quando desc nulls last;
end $$;
create function public.definir_acesso(alvo uuid, liberar boolean) returns void language plpgsql security definer set search_path='' as
$$ begin
  if not public.eh_dono() then raise exception 'somente o dono'; end if;
  if liberar then insert into public.aprovados(id) values(alvo) on conflict do nothing;
  else delete from public.aprovados where id=alvo; end if;
end $$;

create function public.pedir_acesso(recado text) returns void language plpgsql security definer set search_path='' as
$$ begin
  if auth.uid() is null then raise exception 'entre na conta'; end if;
  insert into public.pedidos_acesso(id,recado) values(auth.uid(), left(pedir_acesso.recado,200))
  on conflict (id) do update set recado=excluded.recado, quando=now();
end $$;
revoke execute on function public.listar_acessos(), public.definir_acesso(uuid,boolean), public.pedir_acesso(text) from public, anon;
grant execute on function public.listar_acessos(), public.definir_acesso(uuid,boolean), public.pedir_acesso(text) to authenticated;

-- Trava os dados do Divino Reino. "dados" e "email_rate_limit" ficam de fora (Sacra Torre); "quedas" é só relatório de erro.
do $$ declare t text; begin
  foreach t in array array['acervo','amizades','capas_fix','contatos','convites','grupo_canais','grupo_membros','grupo_msgs','grupos','lista_membros','lista_obras','listas','livros','opinioes','perfis','push_subs'] loop
    execute format('create policy so_aprovados on public.%I as restrictive for all to anon, authenticated using (public.eh_aprovado()) with check (public.eh_aprovado())', t);
  end loop;
end $$;
create policy so_aprovados on storage.objects as restrictive for all to anon, authenticated using (public.eh_aprovado()) with check (public.eh_aprovado());
