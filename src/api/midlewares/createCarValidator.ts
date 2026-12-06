import { Joi, Segments } from 'celebrate';
import { RequestHandler } from 'express';
import validate from './validate';

// Aceita até o ano seguinte ao atual (modelos "ano que vem").
export const maxCarYear = (): number => new Date().getFullYear() + 1;

export const carFields = {
  model: Joi.string().trim().min(2).max(60).label('Modelo'),
  year: Joi.number().integer().min(1950).max(maxCarYear()).label('Ano'),
  valuePerDay: Joi.number().positive().max(100000).label('Valor da diária'),
  acessories: Joi.array()
    .items(Joi.string().trim().min(1).max(40).label('Acessório'))
    .min(1)
    .unique((a: string, b: string) => a.toLowerCase() === b.toLowerCase())
    .label('Acessórios'),
  numberOfPassengers: Joi.number()
    .integer()
    .min(1)
    .max(50)
    .label('Passageiros'),
};

const createCarValidator: RequestHandler = validate({
  [Segments.BODY]: Joi.object().keys({
    model: carFields.model.required(),
    year: carFields.year.required(),
    valuePerDay: carFields.valuePerDay.required(),
    acessories: carFields.acessories.required(),
    numberOfPassengers: carFields.numberOfPassengers.required(),
  }),
});

export default createCarValidator;
