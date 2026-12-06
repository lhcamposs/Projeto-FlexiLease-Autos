import CarModel from '@/api/models/car.model';
import ReserveModel from '@/api/models/reserve.model';
import UserModel from '@/api/models/user.model';
import 'reflect-metadata';
import 'dotenv/config';
import { DataSource, DataSourceOptions } from 'typeorm';

const entities = [CarModel, UserModel, ReserveModel];

// Com DATABASE_URL definida (ex.: Postgres do Neon ou do Render) os dados
// persistem entre reinícios. Sem ela, usa SQLite local (desenvolvimento).
const options: DataSourceOptions = process.env.DATABASE_URL
  ? {
      type: 'postgres',
      url: process.env.DATABASE_URL,
      ssl:
        process.env.DATABASE_SSL === 'false'
          ? false
          : { rejectUnauthorized: false },
      synchronize: true,
      logging: false,
      entities,
    }
  : {
      type: 'sqlite',
      database: process.env.SQLITE_PATH || './database.sqlite',
      synchronize: true,
      logging: false,
      entities,
    };

export const AppDataSource = new DataSource(options);
