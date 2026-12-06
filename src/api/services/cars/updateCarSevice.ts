import CarModel from '@/api/models/car.model';
import { AppDataSource } from '@/database/data-source';
import { maxCarYear } from '@/api/midlewares/createCarValidator';

interface IRequestUpdateCar {
  id: number;
  model?: string;
  year?: number;
  valuePerDay?: number;
  acessories?: string[];
  numberOfPassengers?: number;
}

class UpdateCarService {
  public async execute({
    id,
    model,
    year,
    valuePerDay,
    acessories,
    numberOfPassengers,
  }: IRequestUpdateCar): Promise<CarModel> {
    const carRepository = AppDataSource.getRepository(CarModel);

    const car = await carRepository.findOneBy({ id });
    if (!car) {
      throw new Error('Carro não encontrado');
    }

    if (year !== undefined && (year < 1950 || year > maxCarYear())) {
      throw new Error('Ano do carro não compatível');
    }

    if (acessories !== undefined) {
      if (acessories.length === 0) {
        throw new Error('É necessário ter pelo menos um acessório');
      }
      if (new Set(acessories).size !== acessories.length) {
        throw new Error('Não pode haver acessórios repetidos');
      }
      car.acessories = acessories;
    }

    if (model !== undefined) car.model = model;
    if (year !== undefined) car.year = year;
    if (valuePerDay !== undefined) car.valuePerDay = valuePerDay;
    if (numberOfPassengers !== undefined)
      car.numberOfPassengers = numberOfPassengers;

    await carRepository.save(car);
    return car;
  }
}

export default UpdateCarService;
