from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is not None and isinstance(response.data, dict):
        if 'detail' not in response.data and 'non_field_errors' in response.data:
            errors = response.data['non_field_errors']
            response.data['detail'] = errors[0] if isinstance(errors, list) and errors else str(errors)
    return response