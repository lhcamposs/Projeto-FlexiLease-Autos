export default {
  jwt: {
    // Em produção defina APP_SECRET; o valor padrão serve só para desenvolvimento.
    secret: process.env.APP_SECRET || 'flexilease-dev-secret',
    expiresIn: '12h',
  },
};
