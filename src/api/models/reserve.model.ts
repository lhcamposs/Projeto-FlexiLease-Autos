import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('reserve')
class ReserveModel {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: Date })
  startDate: Date;

  @Column({ type: Date })
  endDate: Date;

  @Column('int')
  carId: number;

  @Column('float')
  finalValue: number;

  @Column('int')
  userId: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

export default ReserveModel;
