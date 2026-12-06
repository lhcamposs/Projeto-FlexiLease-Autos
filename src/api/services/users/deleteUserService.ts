import ReserveModel from '@/api/models/reserve.model';
import UserModel from '@/api/models/user.model';
import { AppDataSource } from '@/database/data-source';

class DeleteUserService {
  public async execute(id: number): Promise<void> {
    const userRepository = AppDataSource.getRepository(UserModel);

    const user = await userRepository.findOneBy({ id });

    if (!user) {
      throw new Error('Usuário não encontrado.');
    }

    // Remove junto as reservas do usuário para não deixar registros órfãos.
    await AppDataSource.transaction(async manager => {
      await manager.delete(ReserveModel, { userId: id });
      await manager.remove(user);
    });
  }
}

export default DeleteUserService;
