# API Documentation

## Authentication API (`/api/auth_api.php`)

### Register
- **Endpoint**: `POST /api/auth_api.php?action=register`
- **Description**: Register a new user account
- **Parameters**:
  ```json
  {
    "first_name": "string",
    "last_name": "string",
    "email": "string",
    "password": "string",
    "confirm_password": "string",
    "phone": "string (optional)",
    "date_of_birth": "string (optional, YYYY-MM-DD)",
    "gender": "string (optional)",
    "nationality": "string (optional)"
  }
  ```
- **Response**:
  ```json
  {
    "status": "success",
    "data": {
      "message": "Registration successful! Please check your email to verify your account.",
      "user_id": 123
    }
  }
  ```

### Login
- **Endpoint**: `POST /api/auth_api.php?action=login`
- **Description**: Log in to an existing account
- **Parameters**:
  ```json
  {
    "email": "string",
    "password": "string",
    "remember_me": "boolean (optional)"
  }
  ```
- **Response**:
  ```json
  {
    "status": "success",
    "data": {
      "message": "Login successful",
      "user": {
        "id": 123,
        "first_name": "string",
        "last_name": "string",
        "email": "string"
      }
    }
  }
  ```

### Forgot Password
- **Endpoint**: `POST /api/auth_api.php?action=forgot_password`
- **Description**: Request a password reset link
- **Parameters**:
  ```json
  {
    "email": "string"
  }
  ```
- **Response**:
  ```json
  {
    "status": "success",
    "message": "If the email exists, a reset link has been sent."
  }
  ```

### Reset Password
- **Endpoint**: `POST /api/auth_api.php?action=reset_password`
- **Description**: Reset password using token
- **Parameters**:
  ```json
  {
    "token": "string",
    "password": "string"
  }
  ```
- **Response**:
  ```json
  {
    "status": "success",
    "message": "Password reset successfully."
  }
  ```

### Verify Email
- **Endpoint**: `GET /api/auth_api.php?action=verify_email&token=<token>`
- **Description**: Verify email address using token
- **Parameters**: Token in query string
- **Response**:
  ```json
  {
    "status": "success",
    "message": "Email verified successfully."
  }
  ```

### Logout
- **Endpoint**: `POST /api/auth_api.php?action=logout`
- **Description**: Log out current user
- **Response**:
  ```json
  {
    "status": "success",
    "message": "Logged out successfully"
  }
  ```

## Applications API (`/api/applications.php`)

### Create Application
- **Endpoint**: `POST /api/applications.php?action=create`
- **Description**: Create a new university application
- **Authentication**: Required
- **Parameters**:
  ```json
  {
    "university": "string",
    "course": "string",
    "country": "string",
    "application_deadline": "string (YYYY-MM-DD)",
    "tuition_fee": "number",
    "notes": "string (optional)"
  }
  ```
- **Response**:
  ```json
  {
    "status": "success",
    "data": {
      "application_id": 123
    }
  }
  ```

### List Applications
- **Endpoint**: `GET /api/applications.php?action=list`
- **Description**: Get user's applications
- **Authentication**: Required
- **Response**:
  ```json
  {
    "status": "success",
    "data": {
      "applications": [
        {
          "id": 123,
          "university": "string",
          "course": "string",
          "status": "string",
          "created_at": "string"
        }
      ]
    }
  }
  ```

### Update Application
- **Endpoint**: `POST /api/applications.php?action=update`
- **Description**: Update application details
- **Authentication**: Required
- **Parameters**:
  ```json
  {
    "id": "number",
    "status": "string (optional)",
    "notes": "string (optional)",
    "submission_date": "string (optional)",
    "decision_date": "string (optional)"
  }
  ```
- **Response**:
  ```json
  {
    "status": "success",
    "message": "Application updated successfully"
  }
  ```

## Payment API (`/api/payment.php`)

### Process Payment
- **Endpoint**: `POST /api/payment.php?action=process`
- **Description**: Process a payment
- **Authentication**: Required
- **Parameters**:
  ```json
  {
    "course_id": "number",
    "course_name": "string",
    "method": "string (bkash|nagad|card|cash)",
    "amount": "number",
    "transaction_id": "string (optional)"
  }
  ```
- **Response**:
  ```json
  {
    "status": "success",
    "data": {
      "payment_id": 123,
      "status": "success|pending"
    }
  }
  ```

### Get Payment Status
- **Endpoint**: `GET /api/payment.php?action=status&id=<payment_id>`
- **Description**: Check payment status
- **Authentication**: Required
- **Response**:
  ```json
  {
    "status": "success",
    "data": {
      "payment_status": "pending|success|failed",
      "transaction_id": "string",
      "updated_at": "string"
    }
  }
  ```

## Profile API (`/api/profile.php`)

### Get Profile
- **Endpoint**: `GET /api/profile.php?action=get`
- **Description**: Get user profile details
- **Authentication**: Required
- **Response**:
  ```json
  {
    "status": "success",
    "data": {
      "user": {
        "id": 123,
        "first_name": "string",
        "last_name": "string",
        "email": "string",
        "phone": "string",
        "date_of_birth": "string",
        "gender": "string",
        "nationality": "string",
        "profile_image": "string"
      }
    }
  }
  ```

### Update Profile
- **Endpoint**: `POST /api/profile.php?action=update`
- **Description**: Update user profile
- **Authentication**: Required
- **Parameters**:
  ```json
  {
    "first_name": "string (optional)",
    "last_name": "string (optional)",
    "phone": "string (optional)",
    "date_of_birth": "string (optional)",
    "gender": "string (optional)",
    "nationality": "string (optional)"
  }
  ```
- **Response**:
  ```json
  {
    "status": "success",
    "message": "Profile updated successfully"
  }
  ```

### Upload Avatar
- **Endpoint**: `POST /api/profile.php?action=upload_avatar`
- **Description**: Upload profile picture
- **Authentication**: Required
- **Parameters**: Form data with 'avatar' file
- **Response**:
  ```json
  {
    "status": "success",
    "data": {
      "profile_image": "string (URL)"
    }
  }
  ```

## Error Responses
All API endpoints use consistent error response format:

```json
{
  "status": "error",
  "message": "Error description",
  "errors": {
    "field_name": "Error message"
  }
}
```

Common HTTP status codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 405: Method Not Allowed
- 500: Server Error