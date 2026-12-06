import CarModel from '@/api/models/car.model';
import ReserveModel from '@/api/models/reserve.model';
import { AppDataSource } from '@/database/data-source';
import { In } from 'typeorm';

export interface ICarSummary {
  id: number;
  model: string;
  year: number;
  valuePerDay: number;
}

export type ReserveWithCar = ReserveModel & { car: ICarSummary | null };

/** Junta um resumo do carro a cada reserva (null se o carro foi excluído). */
export async function attachCars(
  reserves: ReserveModel[],
): Promise<ReserveWithCar[]> {
  const carIds = [...new Set(reserves.map(r => r.carId))];
  const cars = carIds.length
    ? await AppDataSource.getRepository(CarModel).findBy({ id: In(carIds) })
    : [];
  const byId = new Map(cars.map(c => [c.id, c]));

  return reserves.map(reserve => {
    const car = byId.get(reserve.carId);
    return {
      ...reserve,
      car: car
        ? {
            id: car.id,
            model: car.model,
            year: car.year,
            valuePerDay: car.valuePerDay,
          }
        : null,
    };
  });
}

/** Lista somente as reservas do usuário autenticado, por data de retirada. */
class ListReserveService {
  public async execute(userId: number): Promise<ReserveWithCar[]> {
    const reserves = await AppDataSource.getRepository(ReserveModel).find({
      where: { userId },
      order: { startDate: 'ASC' },
    });
    return attachCars(reserves);
  }
}

export default ListReserveService;
