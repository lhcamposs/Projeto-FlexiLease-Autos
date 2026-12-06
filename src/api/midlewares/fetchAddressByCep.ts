import axios from 'axios';

export interface IUserAddress {
  street: string | null;
  neighborhood: string | null;
  city: string | null;
  uf: string | null;
}

const emptyAddress: IUserAddress = {
  street: null,
  neighborhood: null,
  city: null,
  uf: null,
};

/**
 * Consulta o ViaCEP. CEP inexistente gera erro; falha de rede não bloqueia
 * o cadastro (o endereço fica vazio).
 */
async function fetchAddresByCep(cep: string): Promise<IUserAddress> {
  let data;
  try {
    const response = await axios.get(
      `https://viacep.com.br/ws/${cep.replace(/\D/g, '')}/json`,
      { timeout: 5000 },
    );
    data = response.data;
  } catch {
    return emptyAddress;
  }

  if (data?.erro) {
    throw new Error('CEP não encontrado.');
  }

  return {
    street: data.logradouro || null,
    neighborhood: data.bairro || null,
    city: data.localidade || null,
    uf: data.uf || null,
  };
}

export default fetchAddresByCep;
