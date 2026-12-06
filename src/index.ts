import 'reflect-metadata';
import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import { errors } from 'celebrate';
import { AppDataSource } from './database/data-source';
import routes from './index.routes';

const app = express();

// No Render a API fica atrás de um proxy; isso permite identificar o IP real
// do cliente (usado pelo limite de tentativas de login).
app.set('trust proxy', 1);

// Permite que o app Flutter (mobile ou web) consuma a API de outra origem.
app.use(cors());
app.use(express.json());

// Rota de saúde: usada pelo Render e pelo app para "acordar" o servidor.
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', name: 'FlexiLease Autos API' });
});

app.use(routes);

// Erros de validação do celebrate/Joi retornam 400 em JSON.
app.use(errors());

// Qualquer outro erro não tratado retorna JSON, nunca HTML.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

const port = Number(process.env.PORT) || 3000;

if (process.env.NODE_ENV !== 'test') {
  AppDataSource.initialize()
    .then(() => {
      // eslint-disable-next-line no-console
      console.log('Database inicializada');
      app.listen(port, () => {
        // eslint-disable-next-line no-console
        console.log(`Servidor rodando na porta ${port}`);
      });
    })
    .catch(error => {
      // eslint-disable-next-line no-console
      console.error(error);
      process.exit(1);
    });
}

export default app;
