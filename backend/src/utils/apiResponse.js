// src/utils/apiResponse.js
// Consistent JSON envelope for every API response

class ApiResponse {
  static success(res, data = {}, message = 'Success', statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString(),
    });
  }

  static created(res, data = {}, message = 'Created successfully') {
    return ApiResponse.success(res, data, message, 201);
  }

  static error(res, message = 'Something went wrong', statusCode = 500, errors = null) {
    const body = { success: false, message, timestamp: new Date().toISOString() };
    if (errors) body.errors = errors;
    return res.status(statusCode).json(body);
  }

  static notFound(res, message = 'Resource not found') {
    return ApiResponse.error(res, message, 404);
  }

  static unauthorized(res, message = 'Unauthorized — please login') {
    return ApiResponse.error(res, message, 401);
  }

  static forbidden(res, message = 'Forbidden — insufficient permissions') {
    return ApiResponse.error(res, message, 403);
  }

  static validationError(res, errors) {
    return ApiResponse.error(res, 'Validation failed', 422, errors);
  }

  static paginated(res, data, page, limit, total, message = 'Success') {
    return res.status(200).json({
      success:   true,
      message,
      data,
      pagination: {
        page:       Number(page),
        limit:      Number(limit),
        total,
        totalPages: Math.ceil(total / limit),
        hasNext:    page * limit < total,
        hasPrev:    page > 1,
      },
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = ApiResponse;
