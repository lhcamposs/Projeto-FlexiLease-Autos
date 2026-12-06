import { Joi, Segments } from 'celebrate';
import validate from './validate';

const authValidator = validate({
  [Segments.BODY]: {
    email: Joi.string().trim().lowercase().email().required().label('E-mail'),
    password: Joi.string().required().label('Senha'),
  },
});

export default authValidator;
