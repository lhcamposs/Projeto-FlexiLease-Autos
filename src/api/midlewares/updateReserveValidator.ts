import { celebrate, Joi, Segments } from 'celebrate';

const updateReserveValidator = celebrate({
  [Segments.BODY]: {
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso(),
    finalValue: Joi.number(),
    carId: Joi.number().integer(),
  },
});

export default updateReserveValidator;
