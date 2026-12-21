export function validationError(message) {
  return { error: { code: 'VALIDATION_ERROR', message } };
}

export function successResponse(answer) {
  return { response: answer };
}
