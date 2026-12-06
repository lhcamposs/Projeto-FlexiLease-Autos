import { Joi, Segments } from 'celebrate';
import validate from './validate';

const updateReserveValidator = validate({
  [Segments.BODY]: {
    startDate: Joi.date().iso().label('Data de retirada'),
    endDate: Joi.date().iso().label('Data de devolução'),
    carId: Joi.number().integer().label('Carro'),
    finalValue: Joi.number(),
  },
});

export default updateReserveValidator;
