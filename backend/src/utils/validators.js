const EMAIL_REGEX = /^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$/;

const validateEmail = (email) => {
  if (!email) return false;
  return EMAIL_REGEX.test(email);
};

const validatePassword = (password) => {
  return password && password.length >= 6;
};

const validateName = (name) => {
  return name && name.length >= 2 && name.length <= 100;
};

module.exports = {
  validateEmail,
  validatePassword,
  validateName,
  EMAIL_REGEX
};
