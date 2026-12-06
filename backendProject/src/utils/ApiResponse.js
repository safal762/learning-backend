class apiResponse {
  constructor(data, statusCode, success = "true", message) {
    this.statusCode = statusCode > 400; // all the client side error is above 400 which can we written in apiError
    this.data = data;
    this.message = message;
    this.success = success;
  }
}

export { apiResponse };
