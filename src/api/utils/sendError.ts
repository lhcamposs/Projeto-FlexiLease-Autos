import { Response } from 'express';

/** Converte erros de regra de negócio em respostas HTTP com status adequado. */
export default function sendError(res: Response, error: Error): Response {
  const message = error?.message || 'Erro inesperado';
  const lower = message.toLowerCase();

  let status = 400;
  if (lower.includes('não encontrad')) status = 404;
  else if (lower.includes('só pode') || lower.includes('permissão'))
    status = 403;
  else if (lower.includes('senha incorretos')) status = 401;

  return res.status(status).json({ error: message });
}
