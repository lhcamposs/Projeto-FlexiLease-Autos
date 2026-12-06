import { Joi, Segments } from 'celebrate';
import { carFields } from './createCarValidator';
import validate from './validate';

const updateCarValidator = validate({
  [Segments.BODY]: Joi.object().keys(carFields),
});

export default updateCarValidator;
