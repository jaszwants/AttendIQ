const db = require('../config/db');

// List all employees
exports.getAllEmployees = async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM employees ORDER BY name ASC');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create a new employee
exports.createEmployee = async (req, res) => {
  const { name, email, phone, department, role, age, joining_date } = req.body;
  if (!name || !email || !joining_date) {
    return res.status(400).json({ error: 'Name, email, and joining date are required' });
  }
  try {
    // Check if email already exists
    const checkEmail = await db.query('SELECT id FROM employees WHERE email = $1', [email]);
    if (checkEmail.rows.length > 0) {
      return res.status(400).json({ error: 'Employee with this email already exists' });
    }

    await db.query(
      `INSERT INTO employees (name, email, phone, department, role, age, joining_date) 
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [name, email, phone || null, department || null, role || null, age ? parseInt(age) : null, joining_date]
    );

    // Retrieve the newly created employee
    const newEmp = await db.query('SELECT * FROM employees WHERE email = $1', [email]);
    res.status(201).json(newEmp.rows[0]);
  } catch (error) {
    console.error('Error creating employee:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update an employee
exports.updateEmployee = async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, department, role, age, joining_date } = req.body;

  if (!name || !email || !joining_date) {
    return res.status(400).json({ error: 'Name, email, and joining date are required' });
  }

  try {
    // Check if email is used by another employee
    const checkEmail = await db.query('SELECT id FROM employees WHERE email = $1 AND id != $2', [email, id]);
    if (checkEmail.rows.length > 0) {
      return res.status(400).json({ error: 'Another employee with this email already exists' });
    }

    await db.query(
      `UPDATE employees 
       SET name = $1, email = $2, phone = $3, department = $4, role = $5, age = $6, joining_date = $7, updated_at = CURRENT_TIMESTAMP
       WHERE id = $8`,
      [name, email, phone || null, department || null, role || null, age ? parseInt(age) : null, joining_date, id]
    );

    // Check if updated successfully
    const updatedEmp = await db.query('SELECT * FROM employees WHERE id = $1', [id]);
    if (updatedEmp.rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json(updatedEmp.rows[0]);
  } catch (error) {
    console.error('Error updating employee:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete an employee
exports.deleteEmployee = async (req, res) => {
  const { id } = req.params;
  try {
    // Check if employee exists
    const checkEmp = await db.query('SELECT id FROM employees WHERE id = $1', [id]);
    if (checkEmp.rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    await db.query('DELETE FROM employees WHERE id = $1', [id]);
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    console.error('Error deleting employee:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
