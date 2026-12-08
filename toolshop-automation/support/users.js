export const users = {
  customer_login: {
    email: "customer@practicesoftwaretesting.com",
    fullName: "Jane Doe",
  },
  unregistered_user: {
    email: "not-registered-user@practicesoftwaretesting.com",
  },
  contact_sender: {
    firstName: "Test",
    lastName: "User",
    email: "contact-form-tester@example.com",
  },
};

export function get_user_password() {
  const password = process.env.USER_PASSWORD;
  if (!password) {
    throw new Error("USER_PASSWORD is not set. Copy .env to .env");
  }
  return password;
}
