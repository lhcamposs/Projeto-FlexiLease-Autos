import { celebrate, Joi, Segments } from 'celebrate';

// userId vem do token JWT; finalValue é calculado pela API.
const createReserveValidator = celebrate({
  [Segments.BODY]: {
    startDate: Joi.date().iso().required(),
    endDate: Joi.date().iso().greater(Joi.ref('startDate')).required(),
    carId: Joi.number().integer().required(),
    userId: Joi.number().integer(),
    finalValue: Joi.number(),
  },
});

export default createReserveValidator;
