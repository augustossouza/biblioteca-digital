export function getErrorMessage(error, fallback = 'Não foi possível concluir a operação.') {
  const data = error.response?.data;
  if (data?.fieldErrors && Object.keys(data.fieldErrors).length > 0) {
    return Object.values(data.fieldErrors).join(' ');
  }
  return data?.message || error.message || fallback;
}
