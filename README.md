# Acácia — Plataforma de Grandes Lojas

Plataforma que hospeda **uma ou mais Grandes Lojas** (potências masculinas,
femininas ou mistas), cada uma com suas lojas filiadas: perfis de loja, membros,
fórum, agenda, acompanhamento de trabalhos (funil agendado → entregue →
apresentado), mapa das lojas e árvore genealógica de parentes maçons.

Stack: **React + Vite + TypeScript**, **Firebase** (Auth com Google + Firestore),
**Leaflet/OpenStreetMap** para o mapa, e deploy estático no **Cloudflare
Pages**. Não há backend próprio — toda a autorização é feita pelas Regras de
Segurança do Firestore (`firestore.rules`).

## Papéis

| Papel | Descrição |
|---|---|
| `admin` | Administração da plataforma. Acesso total a todas as Grandes Lojas e lojas, inclusive `/admin/settings` e `/admin/grand-lodges`. |
| `venerable` | Venerável Mestre de uma loja. Gerencia membros, fórum, agenda e trabalhos da própria loja. |
| `secretary` | Secretário de uma loja. Mesmos privilégios administrativos de `venerable` dentro da loja. |
| `member` | Membro comum. Vê seu perfil, sua loja e agenda seus próprios trabalhos. |

Todo novo login com Google cria automaticamente um documento em `users/{uid}`
com `role: 'member'` e `status: 'pendente'`, sem loja vinculada. Um admin (ou
secretário/venerável, para associar à própria loja) precisa aprovar o cadastro
em **Gerenciar membros**, escolhendo a loja e ativando o status.

## Site público

Antes de logar, qualquer visitante encontra um site institucional (fora do
login): **Início** (`/`), **Sobre Nós** (`/sobre`), **Dedicatória**
(`/dedicatoria`), **Serviços** (`/servicos`), **Membros** (`/membros`) e
**Contato** (`/contato`). Os textos de Sobre Nós, Dedicatória e os dados de
contato são editáveis pelo admin em `/admin/settings`. A página Membros lista
publicamente as lojas filiadas (nome, número, cidade, tipo) — dados pessoais
de membros continuam restritos à área logada.

A área interna (login necessário) fica a partir de `/painel`.

## Rede entre membros

- **Contrate um Irmão** (`/rede`) — cada membro pode anunciar seu serviço
  profissional (categoria, título, descrição, contato). Todos os membros
  logados veem os anúncios ativos e podem entrar em contato diretamente.
- **Obras de Caridade** (`/caridade`) — registro coletivo de doações,
  parcerias e campanhas: qual ONG ou centro foi apoiado, valor (opcional),
  data e responsável. Visível a todos os membros logados.

Ambas aparecem destacadas ("★") no menu lateral da área interna.

## Modelo de dados (Firestore)

- `grandLodges/{grandLodgeId}` — Grande Loja / potência: nome, sigla, tipo
  (`masculina` | `feminina` | `mista`), fundação, sede. Pode haver várias,
  cada uma com suas próprias lojas — masculinas, femininas e mistas convivem
  na mesma plataforma, sem se misturar administrativamente.
- `users/{uid}` — perfil do membro: nome, papel, loja, status, grau atual,
  data de entrada, data de nivelamento, data de exaltação, histórico de graus.
  - `users/{uid}/relatives/{relativeId}` — ficha de um parente maçom (árvore
    genealógica): parentesco, geração (ascendente/mesma geração/descendente),
    loja, grau, status (`ativo` | `inativo` | `falecido`). Pode ou não estar
    ligada a outro membro cadastrado (`linkedUserId`) — parentes falecidos ou
    sem conta na plataforma entram como registro histórico mesmo assim.
- `lodges/{lodgeId}` — loja: nome, número, oriente, tipo (`masculina` |
  `feminina` | `mista`), Grande Loja à qual pertence, fundação, venerável,
  secretário, status, latitude/longitude (para o mapa). Leitura pública
  (usada na página `/membros` do site institucional) — subcoleções de fórum
  e agenda continuam restritas aos membros da própria loja.
- `lodges/{lodgeId}/forumThreads/{threadId}/posts/{postId}` — fórum por loja.
- `lodges/{lodgeId}/events/{eventId}` — agenda por loja.
- `works/{workId}` — trabalhos, com `authorId` e `lodgeId`. A mesma coleção é
  consultada de três formas (funil): pelo autor (perfil do membro), pela loja
  (aba "Trabalhos" da loja) e pela Grande Loja (painel do admin, todas as lojas).
- `config/global` — configurações gerais da plataforma (nome, permitir
  auto-cadastro, textos do site público, contato), válidas para todas as
  Grandes Lojas hospedadas aqui.
- `services/{uid}` — anúncio de serviço de um membro na rede "Contrate um
  Irmão" (um anúncio por membro).
- `charityActions/{id}` — registro de uma ação de caridade (doação, parceria
  ou campanha): organização apoiada, valor, data, responsável.

## Mapa das lojas

`/map` mostra todas as lojas com latitude/longitude cadastradas em um mapa
(Leaflet + tiles do OpenStreetMap), com cor por tipo — azul (masculina),
magenta (feminina), verde (mista) — e o tamanho do marcador proporcional ao
número de membros. Cada marcador tem popup com nome, número, tipo, Grande
Loja, oriente, ano de fundação e total de membros. As cores seguem uma paleta
validada para daltonismo e contraste (o tipo também é sempre mostrado como
texto, nunca só pela cor).

## Árvore genealógica

Cada perfil de membro (`/members/:uid`) tem uma seção de árvore genealógica,
organizada em três faixas — ascendentes, mesma geração (irmãos, cônjuge) e
descendentes — em torno do próprio membro. Parentes podem ser vinculados a
outro cadastro da plataforma (o link nome→perfil aparece automaticamente) ou
existir apenas como ficha histórica, incluindo parentes falecidos ou inativos
sem conta na plataforma.

## Configuração do Firebase

1. Crie um projeto em https://console.firebase.google.com.
2. Em **Authentication → Sign-in method**, habilite o provedor **Google**.
3. Em **Firestore Database**, crie o banco (modo produção).
4. Em **Configurações do projeto → Geral → Seus apps**, adicione um app Web e
   copie as chaves para um arquivo `.env.local` na raiz do projeto (use
   `.env.example` como modelo). Nunca commite `.env.local`.
5. Publique as regras e índices deste repositório:

   ```bash
   npm install -g firebase-tools
   firebase login
   firebase deploy --only firestore:rules,firestore:indexes --project <seu-projeto>
   ```

### Acesso provisório sem Google (senha "sistema")

Enquanto o provedor Google não estiver configurado, a tela de login tem um
link "Ainda sem Google configurado? Acesso provisório por senha" que faz
login anônimo no Firebase (senha fixa: `sistema`). **Isso não é segurança
real** — é só uma barreira contra acesso casual; quem entra por aqui vira uma
conta comum (`role: 'member'`, `status: 'pendente'`), sujeita às mesmas
Regras de Segurança de qualquer membro. Ainda assim, só funciona depois que:

1. O projeto Firebase existir (passo 1 acima).
2. O Firestore estiver criado (passo 3 acima).
3. Em **Authentication → Sign-in method**, o provedor **Anônimo** estiver
   habilitado (é só ativar — não precisa de tela de consentimento OAuth como
   o Google, por isso é mais rápido para destravar um primeiro acesso).
4. As variáveis de ambiente estiverem configuradas (local ou Cloudflare Pages).

Sem um projeto Firebase real, a senha sozinha não faz nada aparecer — o app
carrega mas nenhuma tela com dados funciona. Remova o botão de
`src/pages/Login.tsx` (`DemoPasswordLogin`) assim que o login com Google
estiver configurado e não for mais necessário.

### Criando o primeiro administrador

Por segurança, ninguém pode se autopromover a `admin` pelo app (as regras do
Firestore bloqueiam isso). Após o primeiro login com Google:

1. Abra o Firestore no console do Firebase.
2. Encontre o documento em `users/{seu-uid}`.
3. Edite manualmente os campos `role` para `"admin"` e `status` para `"ativo"`.

Esse é o único passo manual de todo o fluxo — a partir daí, tudo é
gerenciado pela própria interface em `/admin`.

## Simulação (dados de exemplo)

`scripts/seed.ts` popula o Firestore com uma simulação completa: 3 Grandes
Lojas (uma masculina, uma feminina e uma mista), 9 lojas com números e
cidades diferentes (algumas filiadas à mesma Grande Loja, outras não), ~20
membros com graus e datas variadas, e uma árvore genealógica interligando
membros entre lojas e Grandes Lojas diferentes — incluindo parentes
falecidos/inativos sem conta própria na plataforma. Útil para testar o mapa,
os filtros por tipo de loja e a árvore genealógica com dados realistas.

```bash
# baixe uma chave de conta de serviço em
# Firebase Console → Configurações do projeto → Contas de serviço → Gerar nova chave privada
GOOGLE_APPLICATION_CREDENTIALS=/caminho/para/serviceAccountKey.json npm run seed
```

Os documentos criados usam ids prefixados com `sim-` (ex.: `sim-carlos-ferreira`)
para facilitar identificar e remover os dados de simulação depois, se quiser.
Esses membros não têm login real — servem apenas para visualização.

## Desenvolvimento local

```bash
npm install
cp .env.example .env.local   # preencha com as credenciais do seu projeto Firebase
npm run dev
```

## Build e deploy no Cloudflare Pages

- **Comando de build:** `npm run build`
- **Diretório de saída:** `dist`
- **Variáveis de ambiente:** configure as mesmas chaves de `.env.example` no
  painel do Cloudflare Pages (Settings → Environment variables).
- `public/_redirects` já garante que todas as rotas do React Router caiam em
  `index.html` (SPA), evitando 404 em `/lodges/:id`, `/members/:uid` etc.
- **Sem as variáveis de ambiente do Firebase configuradas, o site abre mas
  trava** (erro `auth/invalid-api-key`) assim que tenta carregar qualquer
  dado. É preciso ter um projeto Firebase real (mesmo que só com Firestore e
  o provedor Anônimo habilitados) antes do deploy fazer sentido.

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — typecheck (`tsc -b`) + build de produção (`vite build`)
- `npm run preview` — serve o build de produção localmente
- `npm run lint` — oxlint
