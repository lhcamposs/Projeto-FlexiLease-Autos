import CarModel from '@/api/models/car.model';
import { AppDataSource } from '@/database/data-source';
import { maxCarYear } from '@/api/midlewares/createCarValidator';

interface IRequestCreateCar {
  model: string;
  year: number;
  valuePerDay: number;
  acessories: string[];
  numberOfPassengers: number;
}

class CreateCarService {
  public async execute({
    model,
    year,
    valuePerDay,
    acessories,
    numberOfPassengers,
  }: IRequestCreateCar): Promise<CarModel> {
    const carRepository = AppDataSource.getRepository(CarModel);

    if (year < 1950 || year > maxCarYear()) {
      throw new Error('Ano do carro não compatível');
    }

    if (!acessories || acessories.length === 0) {
      throw new Error('É necessário ter pelo menos um acessório');
    }

    const uniqueAcessories = [...new Set(acessories)];
    if (uniqueAcessories.length !== acessories.length) {
      throw new Error('Não pode haver acessórios repetidos');
    }

    const car = carRepository.create({
      model,
      year,
      valuePerDay,
      acessories: uniqueAcessories,
      numberOfPassengers,
    });

    await carRepository.save(car);
    return car;
  }
}

export default CreateCarService;
