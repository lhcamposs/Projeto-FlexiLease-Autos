import CarModel from '@/api/models/car.model';
import ReserveModel from '@/api/models/reserve.model';
import { AppDataSource } from '@/database/data-source';
import { differenceInCalendarDays } from 'date-fns';
import { LessThan, MoreThan, Not } from 'typeorm';

/** Valida o período e devolve o valor final (diárias x valor por dia). */
export function calculateFinalValue(
  car: CarModel,
  startDate: Date,
  endDate: Date,
): number {
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    throw new Error('Datas inválidas.');
  }
  const days = differenceInCalendarDays(endDate, startDate);
  if (days <= 0) {
    throw new Error('A data final deve ser posterior à data inicial.');
  }
  return Number((car.valuePerDay * days).toFixed(2));
}

/** Hoje à meia-noite (UTC), o mesmo formato das datas AAAA-MM-DD da API. */
function todayUtc(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

/** A retirada não pode ser em uma data que já passou. */
export function ensureNotInPast(startDate: Date): void {
  if (startDate.getTime() < todayUtc().getTime()) {
    throw new Error('A data de retirada não pode estar no passado.');
  }
}

/** Impede duas reservas do mesmo carro com períodos sobrepostos. */
export async function ensureCarIsAvailable(
  carId: number,
  startDate: Date,
  endDate: Date,
  ignoreReserveId?: number,
): Promise<void> {
  const repository = AppDataSource.getRepository(ReserveModel);
  const conflict = await repository.findOne({
    where: {
      carId,
      startDate: LessThan(endDate),
      endDate: MoreThan(startDate),
      ...(ignoreReserveId ? { id: Not(ignoreReserveId) } : {}),
    },
  });
  if (conflict) {
    throw new Error('Já existe uma reserva para este carro nesse período.');
  }
}
