import fetchAddresByCep from '@/api/midlewares/fetchAddressByCep';
import UserModel from '@/api/models/user.model';
import { AppDataSource } from '@/database/data-source';
import { hash } from 'bcryptjs';
import { differenceInYears } from 'date-fns';

interface IRequestCreateUser {
  name: string;
  cpf: string;
  birth: Date | string;
  cep: string;
  email: string;
  password: string;
  /** Ignorado: calculado pela data de nascimento. */
  qualified?: boolean;
}

class CreateUserService {
  public async execute({
    name,
    cpf,
    birth,
    cep,
    email,
    password,
  }: IRequestCreateUser): Promise<UserModel> {
    email = email.trim().toLowerCase();
    const userRepository = AppDataSource.getRepository(UserModel);

    const existingCpf = await userRepository.findOneBy({ cpf });
    if (existingCpf) {
      throw new Error('CPF já cadastrado');
    }

    const existingEmail = await userRepository.findOneBy({ email });
    if (existingEmail) {
      throw new Error('E-mail já cadastrado');
    }

    const birthDate = new Date(birth);
    const hashedPassword = await hash(password, 8);
    // "qualified" é calculado pela idade, não confiamos no valor enviado.
    const qualified = differenceInYears(new Date(), birthDate) >= 18;
    const userAddress = await fetchAddresByCep(cep);

    const user = userRepository.create({
      name,
      cpf,
      birth: birthDate,
      cep,
      email,
      password: hashedPassword,
      qualified,
      ...userAddress,
    });

    await userRepository.save(user);
    return user;
  }
}

export default CreateUserService;
