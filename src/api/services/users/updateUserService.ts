import fetchAddresByCep from '@/api/midlewares/fetchAddressByCep';
import UserModel from '@/api/models/user.model';
import { AppDataSource } from '@/database/data-source';
import { compare, hash } from 'bcryptjs';
import { differenceInYears } from 'date-fns';

interface IRequestUpdateUser {
  id: number;
  name?: string;
  cpf?: string;
  birth?: Date | string;
  cep?: string;
  email?: string;
  password?: string;
  old_password?: string;
}

class UpdateUserService {
  public async execute({
    id,
    name,
    cpf,
    birth,
    cep,
    email,
    password,
    old_password,
  }: IRequestUpdateUser): Promise<UserModel> {
    const userRepository = AppDataSource.getRepository(UserModel);

    const user = await userRepository.findOneBy({ id });
    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    if (email !== undefined) email = email.trim().toLowerCase();
    if (email !== undefined && email !== user.email) {
      const emailOwner = await userRepository.findOneBy({ email });
      if (emailOwner && emailOwner.id !== user.id) {
        throw new Error('Já existe alguém com esse e-mail.');
      }
      user.email = email;
    }

    if (cpf !== undefined && cpf !== user.cpf) {
      const cpfOwner = await userRepository.findOneBy({ cpf });
      if (cpfOwner && cpfOwner.id !== user.id) {
        throw new Error('CPF já cadastrado.');
      }
      user.cpf = cpf;
    }

    if (password) {
      if (!old_password) {
        throw new Error('É necessário informar a senha antiga');
      }
      const checkOldPassword = await compare(old_password, user.password);
      if (!checkOldPassword) {
        throw new Error('Senha antiga não está correta');
      }
      user.password = await hash(password, 8);
    }

    if (name !== undefined) user.name = name;

    if (birth !== undefined) {
      user.birth = new Date(birth);
      user.qualified = differenceInYears(new Date(), user.birth) >= 18;
    }

    if (cep !== undefined && cep !== user.cep) {
      Object.assign(user, await fetchAddresByCep(cep));
      user.cep = cep;
    }

    await userRepository.save(user);
    return user;
  }
}

export default UpdateUserService;
