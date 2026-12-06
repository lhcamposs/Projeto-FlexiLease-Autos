import { Joi, Segments } from 'celebrate';
import validate from './validate';

export const userFields = {
  name: Joi.string().trim().min(3).max(80).label('Nome'),
  cpf: Joi.string()
    .pattern(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/)
    .label('CPF')
    .messages({
      'string.pattern.base': 'CPF deve estar no formato 000.000.000-00.',
    }),
  birth: Joi.date()
    .iso()
    .max('now')
    .label('Data de nascimento')
    .messages({ 'date.max': 'Data de nascimento não pode estar no futuro.' }),
  cep: Joi.string()
    .pattern(/^\d{5}-\d{3}$/)
    .label('CEP')
    .messages({
      'string.pattern.base': 'CEP deve estar no formato 00000-000.',
    }),
  email: Joi.string().trim().lowercase().email().label('E-mail'),
  password: Joi.string().min(6).label('Senha'),
};

const createUserValidator = validate({
  [Segments.BODY]: {
    name: userFields.name.required(),
    cpf: userFields.cpf.required(),
    birth: userFields.birth.required(),
    cep: userFields.cep.required(),
    email: userFields.email.required(),
    password: userFields.password.required(),
    // Opcional e ignorado: a API calcula pela data de nascimento.
    qualified: Joi.boolean(),
  },
});

export default createUserValidator;
