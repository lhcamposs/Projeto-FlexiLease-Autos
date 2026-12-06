import { celebrate, Joi, Segments } from 'celebrate';
import { maxCarYear } from './createCarValidator';

const updateCarValidator = celebrate({
  [Segments.BODY]: {
    model: Joi.string().trim().min(2),
    year: Joi.number().integer().min(1950).max(maxCarYear()),
    valuePerDay: Joi.number().positive(),
    acessories: Joi.array().items(Joi.string().trim().min(1)).min(1).unique(),
    numberOfPassengers: Joi.number().integer().min(1).max(50),
  },
});

export default updateCarValidator;
