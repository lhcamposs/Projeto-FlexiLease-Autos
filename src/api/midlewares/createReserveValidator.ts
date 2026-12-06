import { Joi, Segments } from 'celebrate';
import validate from './validate';

// userId vem do token JWT; finalValue é calculado pela API.
const createReserveValidator = validate({
  [Segments.BODY]: {
    startDate: Joi.date().iso().required().label('Data de retirada'),
    endDate: Joi.date()
      .iso()
      .greater(Joi.ref('startDate'))
      .required()
      .label('Data de devolução'),
    carId: Joi.number().integer().required().label('Carro'),
    userId: Joi.number().integer(),
    finalValue: Joi.number(),
  },
});

export default createReserveValidator;
