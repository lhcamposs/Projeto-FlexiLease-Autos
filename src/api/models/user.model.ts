import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('users')
class UserModel {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  cpf: string;

  @Column({ type: Date })
  birth: Date;

  @Column()
  cep: string;

  @Column({ type: String, nullable: true })
  street: string | null;

  @Column({ type: String, nullable: true })
  neighborhood: string | null;

  @Column({ type: String, nullable: true })
  city: string | null;

  @Column({ type: String, nullable: true })
  uf: string | null;

  @Column()
  email: string;

  @Column()
  password: string;

  @Column()
  qualified: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

export default UserModel;

/** Remove a senha (hash) antes de devolver o usuário na resposta. */
export function toPublicUser(user: UserModel): Omit<UserModel, 'password'> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...publicUser } = user;
  return publicUser;
}
