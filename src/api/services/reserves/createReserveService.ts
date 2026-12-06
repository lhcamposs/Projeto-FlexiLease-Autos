import CarModel from '@/api/models/car.model';
import ReserveModel from '@/api/models/reserve.model';
import UserModel from '@/api/models/user.model';
import { AppDataSource } from '@/database/data-source';
import { attachCars, ReserveWithCar } from './listReserveService';
import {
  calculateFinalValue,
  ensureCarIsAvailable,
  ensureNotInPast,
} from './reserveRules';

interface IRequestCreateReserve {
  startDate: Date | string;
  endDate: Date | string;
  carId: number;
  userId: number;
}

class CreateReserveService {
  public async execute({
    startDate,
    endDate,
    carId,
    userId,
  }: IRequestCreateReserve): Promise<ReserveWithCar> {
    const reserveRepository = AppDataSource.getRepository(ReserveModel);
    const userRepository = AppDataSource.getRepository(UserModel);
    const carRepository = AppDataSource.getRepository(CarModel);

    const car = await carRepository.findOneBy({ id: carId });
    if (!car) {
      throw new Error('Carro não encontrado.');
    }

    const user = await userRepository.findOneBy({ id: userId });
    if (!user) {
      throw new Error('Usuário não encontrado.');
    }

    if (!user.qualified) {
      throw new Error(
        'Usuário deve ter mais de 18 anos para efetuar a reserva',
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    ensureNotInPast(start);
    const finalValue = calculateFinalValue(car, start, end);
    await ensureCarIsAvailable(carId, start, end);

    const reserve = reserveRepository.create({
      startDate: start,
      endDate: end,
      carId,
      finalValue,
      userId,
    });

    await reserveRepository.save(reserve);
    const [withCar] = await attachCars([reserve]);
    return withCar;
  }
}

export default CreateReserveService;
