import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('cars')
class CarModel {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  model: string;

  @Column('int')
  year: number;

  @Column('float')
  valuePerDay: number;

  @Column('simple-array')
  acessories: string[];

  @Column('int')
  numberOfPassengers: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

export default CarModel;
