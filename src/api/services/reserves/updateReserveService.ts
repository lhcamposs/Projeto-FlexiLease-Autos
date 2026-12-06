import CarModel from '@/api/models/car.model';
import ReserveModel from '@/api/models/reserve.model';
import { AppDataSource } from '@/database/data-source';
import { attachCars, ReserveWithCar } from './listReserveService';
import {
  calculateFinalValue,
  ensureCarIsAvailable,
  ensureNotInPast,
} from './reserveRules';

interface IRequestUpdateReserve {
  id: number;
  startDate?: Date | string;
  endDate?: Date | string;
  carId?: number;
  userId: number;
}

class UpdateReserveService {
  public async execute({
    id,
    startDate,
    endDate,
    carId,
    userId,
  }: IRequestUpdateReserve): Promise<ReserveWithCar> {
    const reserveRepository = AppDataSource.getRepository(ReserveModel);
    const carRepository = AppDataSource.getRepository(CarModel);

    const reserve = await reserveRepository.findOneBy({ id });
    if (!reserve) {
      throw new Error('Reserva não encontrada.');
    }

    if (reserve.userId !== userId) {
      throw new Error('Você só pode alterar as suas próprias reservas.');
    }

    const newCarId = carId ?? reserve.carId;
    const car = await carRepository.findOneBy({ id: newCarId });
    if (!car) {
      throw new Error('Carro não encontrado.');
    }

    const start = startDate ? new Date(startDate) : new Date(reserve.startDate);
    const end = endDate ? new Date(endDate) : new Date(reserve.endDate);
    // Ao editar, só valida o passado se a data de retirada mudou.
    if (start.getTime() !== new Date(reserve.startDate).getTime()) {
      ensureNotInPast(start);
    }
    const finalValue = calculateFinalValue(car, start, end);
    await ensureCarIsAvailable(newCarId, start, end, reserve.id);

    reserve.startDate = start;
    reserve.endDate = end;
    reserve.carId = newCarId;
    reserve.finalValue = finalValue;

    await reserveRepository.save(reserve);
    const [withCar] = await attachCars([reserve]);
    return withCar;
  }
}

export default UpdateReserveService;
