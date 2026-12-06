import ReserveModel from '@/api/models/reserve.model';
import { MoreThan } from 'typeorm';
import CarModel from '@/api/models/car.model';
import { AppDataSource } from '@/database/data-source';

class DeleteCarService {
  public async execute(id: number): Promise<void> {
    const carRepository = AppDataSource.getRepository(CarModel);

    const car = await carRepository.findOneBy({ id });

    if (!car) {
      throw new Error('Carro não encontrado.');
    }

    // Não deixa reservas em andamento ou futuras sem carro.
    const activeReserves = await AppDataSource.getRepository(
      ReserveModel,
    ).count({
      where: { carId: id, endDate: MoreThan(new Date()) },
    });
    if (activeReserves > 0) {
      throw new Error(
        'Este carro tem reservas em andamento ou futuras. Cancele-as antes de excluir.',
      );
    }

    await carRepository.remove(car);
  }
}

export default DeleteCarService;
