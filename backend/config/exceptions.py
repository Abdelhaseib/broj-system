"""Consistent Arabic-friendly DRF exception handling."""

from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is not None:
        if isinstance(response.data, dict) and "detail" in response.data:
            response.data = {
                "message": str(response.data["detail"]),
                "errors": response.data,
            }
        elif isinstance(response.data, dict):
            first_error = next(iter(response.data.values()), "حدث خطأ في البيانات المدخلة.")
            if isinstance(first_error, list) and first_error:
                msg = str(first_error[0])
            else:
                msg = str(first_error)
            response.data = {
                "message": msg,
                "errors": response.data,
            }
    return response
