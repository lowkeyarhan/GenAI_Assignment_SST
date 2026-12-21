// View: the JSON shapes every endpoint sends back. No business logic here.

export function validationError(message) {
  return { error: { code: 'VALIDATION_ERROR', message } };
}

export function successResponse(answer) {
  return { response: answer };
}

export function upstreamErrorResponse() {
  return {
    error: {
      code: 'UPSTREAM_AI_ERROR',
      message: 'The AI service could not complete the request. Please try again.'
    }
  };
}

export function internalErrorResponse() {
  return {
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected server error occurred.'
    }
  };
}

export function payloadTooLargeResponse() {
  return {
    error: {
      code: 'PAYLOAD_TOO_LARGE',
      message: 'Request body exceeds 100kb.'
    }
  };
}

// Send errors from async handlers to the Express error handler in app.js.
export function asyncRoute(handler) {
  return (request, response, next) => Promise.resolve(handler(request, response, next)).catch(next);
}
