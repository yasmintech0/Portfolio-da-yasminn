# Portfólio escolar — Yasmin Silva

Aplicação de portfólio escolar com visualização pública e painel administrativo. O projeto usa React + Vite no frontend e Node.js + Express no backend. As atividades são guardadas em JSON e as imagens ficam em `server/uploads`.

## Requisitos

- Node.js 20 ou superior
- npm

## Instalação

Na pasta raiz do projeto:

```bash
npm install
```

Crie seu arquivo de ambiente copiando o exemplo:

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

**Linux/macOS:**
```bash
cp .env.example .env
```

Edite o `.env` e defina `ADMIN_EMAIL`, `ADMIN_PASSWORD` e `SESSION_SECRET` (chave aleatória exclusiva com pelo menos 32 caracteres). Mantenha `NODE_ENV=development` durante o uso local. Nunca compartilhe o `.env`; o `.gitignore` já o exclui.

## Executar

```bash
npm run dev
```

Frontend: http://localhost:5173  
API: http://localhost:3000

Para gerar o frontend: `npm run build`. Para iniciar o backend: `npm start`.

## Como usar

- Qualquer visitante pode visualizar, pesquisar e filtrar as atividades por SESI ou SENAI.
- Clique em **Administração** e entre com as credenciais configuradas no `.env`.
- O painel permite cadastrar, editar e excluir atividades.
- Imagens JPG, PNG, WEBP e GIF de até 5 MB são salvas em `server/uploads`.
- A data e o horário de criação são registrados automaticamente em `criadaEm`. Data e horário da atividade são informados no formulário.
- `server/data/atividades.json` é criado automaticamente se não existir.

## Estrutura

```text
portfolio-yasmin/
├── client/src/{componentes,paginas,servicos}/
├── client/src/App.jsx
├── client/src/main.jsx
├── client/src/estilos.css
├── server/{controllers,middlewares,models,routes}/
├── server/data/atividades.json
├── server/uploads/
├── .env.example
├── .gitignore
└── package.json
```

Os arquivos antigos do portfólio foram mantidos sem alterações; a nova aplicação está isolada em `client/` e `server/`.

## API

- `GET /api/atividades` — lista pública.
- `GET /api/auth/status` — estado da sessão.
- `POST /api/auth/login` e `POST /api/auth/logout` — login e saída.
- `POST /api/atividades`, `PUT /api/atividades/:id`, `DELETE /api/atividades/:id` — operações protegidas por sessão.

## Segurança e implantação

As rotas de escrita exigem sessão no servidor. O cookie é `HttpOnly`, `SameSite=Strict`, expira em oito horas e usa `Secure` quando `NODE_ENV=production`. O login regenera o identificador da sessão. O Helmet adiciona cabeçalhos de segurança e os uploads têm limite de tamanho e tipos permitidos.

**Importante:** o Express usa o armazenamento de sessão em memória padrão para manter a instalação local simples. Ele é adequado apenas para desenvolvimento e testes: as sessões terminam ao reiniciar o servidor e esse armazenamento não é indicado para produção com vários processos. Antes de publicar, configure armazenamento persistente de sessões (por exemplo Redis), HTTPS, backups do JSON e da pasta de imagens, e proteção contra tentativas repetidas de login. O repositório não contém credenciais, atividades ou fotos fictícias.
