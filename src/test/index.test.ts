import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.SQLITE_PATH = ':memory:';
delete process.env.DATABASE_URL;

// Evita depender da internet (ViaCEP) durante os testes.
jest.mock('@/api/midlewares/fetchAddressByCep', () => ({
  __esModule: true,
  default: jest.fn(async () => ({
    street: 'Rua Teste',
    neighborhood: 'Centro',
    city: 'Pires do Rio',
    uf: 'GO',
  })),
}));

/* eslint-disable @typescript-eslint/no-require-imports */
const app = require('@/index').default;
const { AppDataSource } = require('@/database/data-source');
/* eslint-enable @typescript-eslint/no-require-imports */

const adult = {
  name: 'Luan',
  cpf: '123.456.789-00',
  birth: '2000-05-10',
  cep: '75200-000',
  email: 'luan@teste.com',
  password: '123456',
  qualified: true,
};

const car = {
  model: 'Onix',
  year: new Date().getFullYear(),
  valuePerDay: 150,
  acessories: ['Ar-condicionado', 'Som'],
  numberOfPassengers: 5,
};

let token: string;
let userId: number;
let carId: number;
let reserveId: number;
const auth = () => ({ Authorization: `Bearer ${token}` });

beforeAll(async () => {
  await AppDataSource.initialize();
});

afterAll(async () => {
  await AppDataSource.destroy();
});

describe('Saúde e autenticação', () => {
  it('GET / responde 200', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
  });

  it('cadastra usuário sem devolver a senha', async () => {
    const res = await request(app).post('/v1/user').send(adult);
    expect(res.status).toBe(201);
    expect(res.body.password).toBeUndefined();
    expect(res.body.city).toBe('Pires do Rio');
    userId = res.body.id;
  });

  it('rejeita CPF em formato inválido com 400 em JSON', async () => {
    const res = await request(app)
      .post('/v1/user')
      .send({ ...adult, cpf: '123', email: 'outro@teste.com' });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Validation failed');
  });

  it('faz login e devolve o token no primeiro nível', async () => {
    const res = await request(app)
      .post('/v1/auth')
      .send({ email: adult.email, password: adult.password });
    expect(res.status).toBe(200);
    expect(typeof res.body.accessToken).toBe('string');
    token = res.body.accessToken;
  });

  it('recusa senha errada com 401', async () => {
    const res = await request(app)
      .post('/v1/auth')
      .send({ email: adult.email, password: 'errada' });
    expect(res.status).toBe(401);
  });

  it('exige token nas rotas protegidas', async () => {
    const res = await request(app).get('/v1/car');
    expect(res.status).toBe(401);
  });

  it('GET /v1/user/me devolve o usuário logado', async () => {
    const res = await request(app).get('/v1/user/me').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(userId);
  });
});

describe('CRUD de carros', () => {
  it('cria carro do ano atual', async () => {
    const res = await request(app).post('/v1/car').set(auth()).send(car);
    expect(res.status).toBe(201);
    carId = res.body.id;
  });

  it('rejeita ano anterior a 1950', async () => {
    const res = await request(app)
      .post('/v1/car')
      .set(auth())
      .send({ ...car, year: 1900 });
    expect(res.status).toBe(400);
  });

  it('atualiza o carro', async () => {
    const res = await request(app)
      .put(`/v1/car/${carId}`)
      .set(auth())
      .send({ ...car, model: 'Onix Plus', year: 2020 });
    expect(res.status).toBe(200);
    expect(res.body.model).toBe('Onix Plus');
  });

  it('lista os carros', async () => {
    const res = await request(app).get('/v1/car').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.cars).toHaveLength(1);
  });
});

describe('CRUD de reservas', () => {
  it('cria reserva e calcula o valor final', async () => {
    const res = await request(app)
      .post('/v1/reserve')
      .set(auth())
      .send({ startDate: '2030-01-10', endDate: '2030-01-13', carId });
    expect(res.status).toBe(201);
    expect(res.body.finalValue).toBe(450);
    reserveId = res.body.id;
  });

  it('impede reserva sobreposta do mesmo carro', async () => {
    const res = await request(app)
      .post('/v1/reserve')
      .set(auth())
      .send({ startDate: '2030-01-12', endDate: '2030-01-15', carId });
    expect(res.status).toBe(400);
  });

  it('atualiza a reserva recalculando o valor', async () => {
    const res = await request(app)
      .put(`/v1/reserve/${reserveId}`)
      .set(auth())
      .send({ startDate: '2030-01-10', endDate: '2030-01-15', carId });
    expect(res.status).toBe(200);
    expect(res.body.finalValue).toBe(750);
  });

  it('exclui a reserva', async () => {
    const res = await request(app)
      .delete(`/v1/reserve/${reserveId}`)
      .set(auth());
    expect(res.status).toBe(204);
  });
});

describe('Melhorias para o app', () => {
  const other = {
    ...adult,
    name: 'Maria Souza',
    cpf: '390.533.447-05',
    email: 'Maria@Teste.com ',
  };
  let otherToken: string;
  let futureReserveId: number;

  it('mensagens de validação em português', async () => {
    const res = await request(app)
      .post('/v1/car')
      .set(auth())
      .send({ ...car, year: 1900 });
    expect(res.status).toBe(400);
    expect(res.body.validation.body.message).toBe(
      'Ano deve ser maior ou igual a 1950.',
    );

    const cpf = await request(app)
      .post('/v1/user')
      .send({ ...other, cpf: '39053344705' });
    expect(cpf.body.validation.body.message).toBe(
      'CPF deve estar no formato 000.000.000-00.',
    );
  });

  it('login exige e-mail e senha', async () => {
    const res = await request(app)
      .post('/v1/auth')
      .send({ email: adult.email });
    expect(res.status).toBe(400);
    expect(res.body.validation.body.message).toBe(
      'Senha: preenchimento obrigatório.',
    );
  });

  it('e-mail não diferencia maiúsculas', async () => {
    const created = await request(app).post('/v1/user').send(other);
    expect(created.status).toBe(201);
    expect(created.body.email).toBe('maria@teste.com');

    const dup = await request(app)
      .post('/v1/user')
      .send({ ...other, cpf: '529.982.247-25', email: 'MARIA@teste.com' });
    expect(dup.status).toBe(400);

    const login = await request(app)
      .post('/v1/auth')
      .send({ email: 'MARIA@TESTE.COM', password: other.password });
    expect(login.status).toBe(200);
    otherToken = login.body.accessToken;
  });

  it('recusa reserva com retirada no passado', async () => {
    const res = await request(app)
      .post('/v1/reserve')
      .set(auth())
      .send({ startDate: '2020-01-10', endDate: '2020-01-12', carId });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe(
      'A data de retirada não pode estar no passado.',
    );
  });

  it('lista só as reservas do usuário e inclui o carro', async () => {
    const mine = await request(app)
      .post('/v1/reserve')
      .set(auth())
      .send({ startDate: '2031-03-01', endDate: '2031-03-03', carId });
    expect(mine.status).toBe(201);
    expect(mine.body.car.model).toBe('Onix Plus');
    futureReserveId = mine.body.id;

    const otherList = await request(app)
      .get('/v1/reserve')
      .set({ Authorization: `Bearer ${otherToken}` });
    expect(otherList.body.reserves).toHaveLength(0);

    const myList = await request(app).get('/v1/reserve').set(auth());
    expect(myList.body.reserves).toHaveLength(1);
    expect(myList.body.reserves[0].car.id).toBe(carId);
  });

  it('não mostra a reserva de outro usuário', async () => {
    const res = await request(app)
      .get(`/v1/reserve/${futureReserveId}`)
      .set({ Authorization: `Bearer ${otherToken}` });
    expect(res.status).toBe(403);
  });

  it('não exclui carro com reserva futura', async () => {
    const res = await request(app).delete(`/v1/car/${carId}`).set(auth());
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/reservas em andamento ou futuras/);
    await request(app).delete(`/v1/reserve/${futureReserveId}`).set(auth());
  });

  it('excluir a conta remove as reservas do usuário', async () => {
    const reserve = await request(app)
      .post('/v1/reserve')
      .set({ Authorization: `Bearer ${otherToken}` })
      .send({ startDate: '2032-05-01', endDate: '2032-05-02', carId });
    expect(reserve.status).toBe(201);

    const me = await request(app)
      .get('/v1/user/me')
      .set({ Authorization: `Bearer ${otherToken}` });
    const del = await request(app)
      .delete(`/v1/user/${me.body.id}`)
      .set({ Authorization: `Bearer ${otherToken}` });
    expect(del.status).toBe(204);

    // Sem a reserva órfã, o carro pode ser excluído depois.
    const repo = AppDataSource.getRepository('reserve');
    expect(await repo.countBy({ userId: me.body.id })).toBe(0);
  });
});

describe('Exclusões', () => {
  it('exclui o carro e depois responde 404', async () => {
    expect(
      (await request(app).delete(`/v1/car/${carId}`).set(auth())).status,
    ).toBe(204);
    expect(
      (await request(app).get(`/v1/car/${carId}`).set(auth())).status,
    ).toBe(404);
  });

  it('não permite acessar outro usuário', async () => {
    const res = await request(app)
      .get(`/v1/user/${userId + 1}`)
      .set(auth());
    expect(res.status).toBe(403);
  });

  it('exclui a própria conta', async () => {
    const res = await request(app).delete(`/v1/user/${userId}`).set(auth());
    expect(res.status).toBe(204);
  });
});
