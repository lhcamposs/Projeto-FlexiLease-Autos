import { celebrate, Joi, Segments } from 'celebrate';
import { RequestHandler } from 'express';

// Aceita até o ano seguinte ao atual (modelos "ano que vem").
export const maxCarYear = (): number => new Date().getFullYear() + 1;

const createCarValidator: RequestHandler = celebrate({
  [Segments.BODY]: Joi.object().keys({
    model: Joi.string().trim().min(2).required(),
    year: Joi.number().integer().min(1950).max(maxCarYear()).required(),
    valuePerDay: Joi.number().positive().required(),
    acessories: Joi.array()
      .items(Joi.string().trim().min(1))
      .min(1)
      .unique()
      .required(),
    numberOfPassengers: Joi.number().integer().min(1).max(50).required(),
  }),
});

export default createCarValidator;
