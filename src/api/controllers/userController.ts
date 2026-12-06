import { Request, Response } from 'express';
import CreateUserService from '../services/users/createUserService';
import ShowUserService from '../services/users/showUserService';
import UpdateUserService from '../services/users/updateUserService';
import DeleteUserService from '../services/users/deleteUserService';
import { toPublicUser } from '../models/user.model';
import sendError from '../utils/sendError';

/** Garante que o id da rota é numérico e pertence ao usuário do token. */
function resolveOwnId(req: Request, res: Response): number | null {
  const { id } = req.params;
  if (!/^\d+$/.test(id)) {
    res.status(400).json({ error: 'Id diferente do padrão' });
    return null;
  }
  if (Number(id) !== Number(req.user.id)) {
    res
      .status(403)
      .json({ error: 'Você só pode acessar o seu próprio usuário.' });
    return null;
  }
  return Number(id);
}

class UserController {
  public async create(req: Request, res: Response): Promise<Response> {
    try {
      const { name, cpf, birth, cep, email, password } = req.body;

      const createUser = new CreateUserService();
      const user = await createUser.execute({
        name,
        cpf,
        birth,
        cep,
        email,
        password,
      });
      return res.status(201).json(toPublicUser(user));
    } catch (error) {
      return sendError(res, error);
    }
  }

  public async show(req: Request, res: Response): Promise<Response> {
    try {
      const id = resolveOwnId(req, res);
      if (id === null) return res;

      const user = await new ShowUserService().execute(id);
      return res.status(200).json(toPublicUser(user));
    } catch (error) {
      return sendError(res, error);
    }
  }

  public async me(req: Request, res: Response): Promise<Response> {
    try {
      const user = await new ShowUserService().execute(Number(req.user.id));
      return res.status(200).json(toPublicUser(user));
    } catch (error) {
      return sendError(res, error);
    }
  }

  public async update(req: Request, res: Response): Promise<Response> {
    try {
      const id = resolveOwnId(req, res);
      if (id === null) return res;

      const { name, cpf, birth, cep, email, password, old_password } = req.body;

      const user = await new UpdateUserService().execute({
        id,
        name,
        cpf,
        birth,
        cep,
        email,
        password,
        old_password,
      });

      return res.status(200).json(toPublicUser(user));
    } catch (error) {
      return sendError(res, error);
    }
  }

  public async delete(req: Request, res: Response): Promise<Response> {
    try {
      const id = resolveOwnId(req, res);
      if (id === null) return res;

      await new DeleteUserService().execute(id);
      return res.status(204).send();
    } catch (error) {
      return sendError(res, error);
    }
  }
}

export default UserController;
