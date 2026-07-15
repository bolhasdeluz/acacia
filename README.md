# Acácia — Plataforma da Grande Loja

Área interna da Grande Loja: lojas (oficinas), membros, fórum, agenda e
acompanhamento de trabalhos (funil agendado → entregue → apresentado).

Stack: **React + Vite + TypeScript**, **Firebase** (Auth com Google + Firestore)
e deploy estático no **Cloudflare Pages**. Não há backend próprio — toda a
autorização é feita pelas Regras de Segurança do Firestore (`firestore.rules`).

## Papéis

| Papel | Descrição |
|---|---|
| `admin` | Administração da Grande Loja. Acesso total, inclusive à página `/admin/settings`. |
| `venerable` | Venerável Mestre de uma loja. Gerencia membros, fórum, agenda e trabalhos da própria loja. |
| `secretary` | Secretário de uma loja. Mesmos privilégios administrativos de `venerable` dentro da loja. |
| `member` | Membro comum. Vê seu perfil, sua loja e agenda seus próprios trabalhos. |

Todo novo login com Google cria automaticamente um documento em `users/{uid}`
com `role: 'member'` e `status: 'pendente'`, sem loja vinculada. Um admin (ou
secretário/venerável, para associar à própria loja) precisa aprovar o cadastro
em **Gerenciar membros**, escolhendo a loja e ativando o status.

## Modelo de dados (Firestore)

- `users/{uid}` — perfil do membro: nome, papel, loja, status, grau atual,
  data de entrada, data de nivelamento, data de exaltação, histórico de graus.
- `lodges/{lodgeId}` — loja: nome, número, oriente, fundação, venerável,
  secretário, status.
- `lodges/{lodgeId}/forumThreads/{threadId}/posts/{postId}` — fórum por loja.
- `lodges/{lodgeId}/events/{eventId}` — agenda por loja.
- `works/{workId}` — trabalhos, com `authorId` e `lodgeId`. A mesma coleção é
  consultada de três formas (funil): pelo autor (perfil do membro), pela loja
  (aba "Trabalhos" da loja) e pela Grande Loja (painel do admin, todas as lojas).
- `config/global` — configurações centralizadas da plataforma (nome da Grande
  Loja, Grão-Mestre, ano de fundação, etc.), editadas em `/admin/settings`.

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

### Criando o primeiro administrador

Por segurança, ninguém pode se autopromover a `admin` pelo app (as regras do
Firestore bloqueiam isso). Após o primeiro login com Google:

1. Abra o Firestore no console do Firebase.
2. Encontre o documento em `users/{seu-uid}`.
3. Edite manualmente os campos `role` para `"admin"` e `status` para `"ativo"`.

Esse é o único passo manual de todo o fluxo — a partir daí, tudo é
gerenciado pela própria interface em `/admin`.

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

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — typecheck (`tsc -b`) + build de produção (`vite build`)
- `npm run preview` — serve o build de produção localmente
- `npm run lint` — oxlint
