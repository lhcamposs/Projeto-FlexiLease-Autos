import ReserveModel from '@/api/models/reserve.model';
import { AppDataSource } from '@/database/data-source';
import { attachCars, ReserveWithCar } from './listReserveService';

class ShowReserveService {
  public async execute(id: number, userId: number): Promise<ReserveWithCar> {
    const reserve = await AppDataSource.getRepository(ReserveModel).findOne({
      where: { id },
    });

    if (!reserve) {
      throw new Error('Reserva não encontrada.');
    }

    if (reserve.userId !== userId) {
      throw new Error('Você só pode ver as suas próprias reservas.');
    }

    const [withCar] = await attachCars([reserve]);
    return withCar;
  }
}

export default ShowReserveService;
