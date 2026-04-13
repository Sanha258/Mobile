const { Password } = require('../models');

const savePassword = async (req, res) => {
  try {
    const { app_name, password } = req.body;
    const user_id = req.userId;

    if (!app_name || !password) {
      return res.status(400).json({ error: 'App name and password are required' });
    }

    const newPassword = await Password.create({
      user_id,
      app_name,
      password
    });

    res.status(201).json({
      message: 'Password saved successfully',
      password: {
        id: newPassword.id,
        app_name: newPassword.app_name,
        password: newPassword.password,
        created_at: newPassword.created_at
      }
    });
  } catch (error) {
    console.error('Error saving password:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getPasswords = async (req, res) => {
  try {
    const user_id = req.userId;
    const passwords = await Password.findAll({
      where: { user_id },
      order: [['created_at', 'DESC']]
    });
    res.json(passwords);
  } catch (error) {
    console.error('Error fetching passwords:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const deletePassword = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.userId;

    const password = await Password.findOne({ where: { id, user_id } });
    if (!password) {
      return res.status(404).json({ error: 'Password not found' });
    }

    await password.destroy();
    res.json({ message: 'Password deleted successfully' });
  } catch (error) {
    console.error('Error deleting password:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { savePassword, getPasswords, deletePassword };