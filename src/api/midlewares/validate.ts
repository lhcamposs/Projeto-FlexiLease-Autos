import { celebrate, SchemaOptions } from 'celebrate';
import { LanguageMessages } from 'joi';

/**
 * Mensagens de validação em português. Os rótulos ({{#label}}) vêm do
 * `.label()` de cada campo nos validadores.
 */
export const messagesPtBr: LanguageMessages = {
  'any.required': '{{#label}}: preenchimento obrigatório.',
  'any.only': '{{#label}} tem um valor inválido.',
  'any.unknown': 'O campo {{#label}} não é permitido.',
  'object.unknown': 'O campo {{#label}} não é permitido.',
  'string.base': '{{#label}} deve ser um texto.',
  'string.empty': '{{#label}} não pode ficar vazio.',
  'string.min': '{{#label}} deve ter pelo menos {{#limit}} caracteres.',
  'string.max': '{{#label}} deve ter no máximo {{#limit}} caracteres.',
  'string.email': '{{#label}} deve ser um e-mail válido.',
  'string.pattern.base': '{{#label}} está em um formato inválido.',
  'number.base': '{{#label}} deve ser um número.',
  'number.integer': '{{#label}} deve ser um número inteiro.',
  'number.positive': '{{#label}} deve ser maior que zero.',
  'number.min': '{{#label}} deve ser maior ou igual a {{#limit}}.',
  'number.max': '{{#label}} deve ser menor ou igual a {{#limit}}.',
  'array.base': '{{#label}} deve ser uma lista.',
  'array.min': '{{#label}} deve ter pelo menos {{#limit}} item.',
  'array.unique': '{{#label}} não pode ter itens repetidos.',
  'array.includesRequiredUnknowns': '{{#label}} deve ter pelo menos um item.',
  'boolean.base': '{{#label}} deve ser verdadeiro ou falso.',
  'date.base': '{{#label}} deve ser uma data válida.',
  'date.format': '{{#label}} deve estar no formato AAAA-MM-DD.',
  'date.greater': '{{#label}} deve ser posterior à data de retirada.',
};

const joiOptions = {
  messages: messagesPtBr,
  errors: { wrap: { label: false as const } },
};

/** `celebrate` com as mensagens em português. */
export default function validate(schema: SchemaOptions) {
  return celebrate(schema, joiOptions);
}
