# FlexiLease Autos — API

API REST para uma locadora de carros: cadastro e autenticação de usuários (JWT), CRUD de carros e CRUD de reservas com cálculo automático do valor e bloqueio de períodos sobrepostos.

É a API consumida pelo app Flutter **FlexiLease App** (projeto final da disciplina de Flutter).

## Tecnologias

- **Linguagem:** TypeScript
- **Ambiente de execução:** Node.js (18 ou superior)
- **Framework:** Express
- **ORM:** TypeORM
- **Banco de dados:** SQLite (desenvolvimento) ou PostgreSQL (produção, via `DATABASE_URL`)
- **Validação:** celebrate/Joi
- **Autenticação:** JSON Web Token (jsonwebtoken + bcryptjs)
- **Documentação:** Swagger (OpenAPI 3)
- **Testes:** Jest + Supertest

## Como rodar localmente

```bash
git clone https://github.com/lhcamposs/Projeto-FlexiLease-Autos
cd Projeto-FlexiLease-Autos
npm install
cp .env.example .env
npm run dev
```

A API fica em `http://localhost:3000` e a documentação em `http://localhost:3000/v1/docs`.

Outros comandos:

| Comando | O que faz |
|---|---|
| `npm run build` | Compila para `dist/` (resolve os aliases `@/`) |
| `npm start` | Executa a versão compilada |
| `npm test` | Roda os testes de integração (SQLite em memória) |
| `npm run lint` | Verifica o estilo do código |

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `APP_SECRET` | Em produção | Chave para assinar os tokens JWT |
| `PORT` | Não | Porta HTTP (padrão 3000; o Render define sozinho) |
| `DATABASE_URL` | Não | Connection string do Postgres. Sem ela, usa SQLite |
| `DATABASE_SSL` | Não | `false` para Postgres local sem SSL |
| `SQLITE_PATH` | Não | Caminho do arquivo SQLite (padrão `./database.sqlite`) |

## Endpoints

Todas as rotas, exceto `POST /v1/user` e `POST /v1/auth`, exigem o cabeçalho `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
|---|---|---|
| GET | `/` | Saúde da API |
| POST | `/v1/user` | Cadastra usuário (`qualified` é calculado pela idade) |
| POST | `/v1/auth` | Login. Retorna `{ "accessToken": "..." }` (máx. 20 tentativas a cada 15 min por IP) |
| GET | `/v1/user/me` | Usuário autenticado |
| GET / PUT / DELETE | `/v1/user/:id` | Somente o próprio usuário |
| GET / POST | `/v1/car` | Lista (`{ cars, total }`) / cadastra carro |
| GET / PUT / PATCH / DELETE | `/v1/car/:id` | Detalha / atualiza / atualiza acessórios / exclui |
| GET / POST | `/v1/reserve` | Lista as reservas **do usuário logado** (`{ reserves, total }`, cada uma com o resumo do `car`) / cria reserva |
| GET / PUT / DELETE | `/v1/reserve/:id` | Detalha / altera / exclui (somente o dono) |

Regras principais:

- **Carro:** ano entre 1950 e o ano seguinte ao atual; pelo menos um acessório, sem repetição.
- **Usuário:** CPF no formato `000.000.000-00`, CEP `00000-000`, senha com 6 ou mais caracteres. O e-mail é salvo em minúsculas (o login não diferencia maiúsculas). O endereço é preenchido pelo ViaCEP. Excluir a conta remove também as reservas do usuário.
- **Reserva:** só para maiores de 18 anos; retirada a partir de hoje; data final depois da inicial; `finalValue = diárias × valorPorDia`, calculado pela API; não pode haver duas reservas do mesmo carro no mesmo período.
- **Exclusão de carro:** bloqueada enquanto houver reservas em andamento ou futuras para ele.
- Erros de validação retornam **400** com mensagens em português, falta de token **401**, acesso a recurso de outro usuário **403**, recurso inexistente **404** e excesso de tentativas de login **429**, sempre em JSON.

## Deploy gratuito no Render

1. **Banco persistente (recomendado).** O disco do plano gratuito do Render é apagado quando o serviço reinicia ou "dorme", e com ele o SQLite. Crie um Postgres gratuito (por exemplo no [Neon](https://neon.tech) ou no próprio Render) e copie a connection string.
2. No [Render](https://render.com), clique em **New + → Blueprint** e selecione este repositório. O arquivo `render.yaml` já define build, start, health check e uma `APP_SECRET` aleatória.
3. Quando pedir, cole a connection string em `DATABASE_URL`. Se deixar em branco, a API funciona com SQLite, mas os dados somem a cada reinício.
4. Ao terminar o deploy, teste `https://<seu-servico>.onrender.com/` e `.../v1/docs`.

No plano gratuito o serviço "dorme" após 15 minutos sem acesso, e a primeira requisição depois disso leva cerca de um minuto. Abra a URL no navegador alguns minutos antes de apresentar.

## Licença

Este projeto está licenciado sob a licença [MIT](https://choosealicense.com/licenses/mit/).
