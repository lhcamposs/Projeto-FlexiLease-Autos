import sendError from '../utils/sendError';
import { Request, Response } from 'express';
import CreateReserveService from '../services/reserves/createReserveService';
import ListReserveService from '../services/reserves/listReserveService';
import ShowReserveService from '../services/reserves/showReserveService';
import UpdateReserveService from '../services/reserves/updateReserveService';
import DeleteReserveService from '../services/reserves/deleteReserveService';

class Reservecontroller {
  public async create(req: Request, res: Response): Promise<Response> {
    try {
      const { startDate, endDate, carId } = req.body;

      const { id: userId } = req.user;

      const createReserve = new CreateReserveService();
      const reserve = await createReserve.execute({
        startDate,
        endDate,
        carId,
        userId: Number(userId),
      });

      return res.status(201).json(reserve);
    } catch (error) {
      return sendError(res, error);
    }
  }

  public async list(req: Request, res: Response): Promise<Response> {
    try {
      const reserves = await new ListReserveService().execute(
        Number(req.user.id),
      );
      return res.status(200).json({
        reserves,
        // Mantido por compatibilidade com a versão anterior da API.
        filteredReserves: reserves,
        total: reserves.length,
      });
    } catch (error) {
      return sendError(res, error);
    }
  }

  public async show(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;
      if (!/^\d+$/.test(id)) {
        return res.status(400).json({ error: 'Id diferente do padrão' });
      }

      const reserve = await new ShowReserveService().execute(
        Number(id),
        Number(req.user.id),
      );
      return res.status(200).json(reserve);
    } catch (error) {
      return sendError(res, error);
    }
  }

  public async update(req: Request, res: Response): Promise<Response> {
    try {
      const { startDate, endDate, carId } = req.body;
      const { id } = req.params;
      const { id: userId } = req.user;

      if (!/^\d+$/.test(id)) {
        return res.status(400).json({ error: 'Id diferente do padrão' });
      }

      if (!id) {
        return res.status(404).json({ error: 'Reserva não encontrado' });
      }

      const updateReserve = new UpdateReserveService();
      const reserveId = Number(id);
      const reserve = await updateReserve.execute({
        id: reserveId,
        startDate,
        endDate,
        carId,
        userId: Number(userId),
      });

      return res.status(200).json(reserve);
    } catch (error) {
      return sendError(res, error);
    }
  }

  public async delete(req: Request, res: Response): Promise<Response> {
    try {
      const { id } = req.params;

      const userId = req.user.id;

      if (!/^\d+$/.test(id)) {
        return res.status(400).json({ error: 'Id diferente do padrão' });
      }

      if (!id) {
        return res.status(404).json({ error: 'Caro não encontrado' });
      }

      const deleteCar = new DeleteReserveService();

      await deleteCar.execute({ id: Number(id), userId: Number(userId) });

      return res.status(204).send();
    } catch (error) {
      return sendError(res, error);
    }
  }
}

export default Reservecontroller;
