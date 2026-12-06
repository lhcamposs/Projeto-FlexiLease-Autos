import { Joi, Segments } from 'celebrate';
import { userFields } from './createUserValidator';
import validate from './validate';

const updateUserValidator = validate({
  [Segments.BODY]: {
    ...userFields,
    old_password: Joi.string()
      .label('Senha atual')
      .when('password', { is: Joi.exist(), then: Joi.required() }),
    qualified: Joi.boolean(),
  },
});

export default updateUserValidator;
