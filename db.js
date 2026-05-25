const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./gym.db');

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      age INTEGER,
      weight REAL,
      height REAL,
      blood_group TEXT,
      gender TEXT,
      phone_number TEXT UNIQUE,
      cnic TEXT,
      address TEXT,
      membership_plan TEXT,
      join_date TEXT NOT NULL,
      expiry_date TEXT NOT NULL,
      paid INTEGER DEFAULT 1,
      fee REAL DEFAULT 0.0,
      photo_data TEXT
    )
  `);

  // Ensure new columns exist for legacy databases
  db.all('PRAGMA table_info(members)', (err, columns) => {
    if (err) return;
    const names = columns.map(col => col.name);
    if (!names.includes('photo_data')) {
      db.run('ALTER TABLE members ADD COLUMN photo_data TEXT');
    }
    if (!names.includes('cnic')) {
      db.run('ALTER TABLE members ADD COLUMN cnic TEXT');
    }
    if (!names.includes('weight')) {
      db.run('ALTER TABLE members ADD COLUMN weight REAL');
    }
    if (!names.includes('height')) {
      db.run('ALTER TABLE members ADD COLUMN height REAL');
    }
    if (!names.includes('blood_group')) {
      db.run('ALTER TABLE members ADD COLUMN blood_group TEXT');
    }
  });
});

function addMember(data, callback) {
  const planDays = {
    '1-month': 30,
    '3-month': 90,
    '6-month': 180,
    '12-month': 365
  }[data.membership_plan] || 30;

  const expiry = new Date(data.join_date);
  expiry.setDate(expiry.getDate() + planDays);
  const expiryStr = expiry.toISOString().split('T')[0];

  db.run(
    `INSERT INTO members (
      full_name, age, weight, height, blood_group, gender, phone_number, cnic, address,
      membership_plan, join_date, expiry_date, paid, fee, photo_data
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      data.full_name,
      data.age ?? null,
      data.weight ?? null,
      data.height ?? null,
      data.blood_group || null,
      data.gender,
      data.phone_number,
      data.cnic || null,
      data.address,
      data.membership_plan,
      data.join_date,
      expiryStr,
      data.paid ? 1 : 0,
      data.fee || 0,
      data.photo_data || null
    ],
    callback
  );
}

function updateMember(data, callback) {
  if (!data?.id) {
    callback(new Error('Member id required'));
    return;
  }

  const planDays = {
    '1-month': 30,
    '3-month': 90,
    '6-month': 180,
    '12-month': 365
  }[data.membership_plan] || 30;

  const expiry = new Date(data.join_date);
  expiry.setDate(expiry.getDate() + planDays);
  const expiryStr = expiry.toISOString().split('T')[0];

  db.run(
    `UPDATE members SET
      full_name = ?,
      age = ?,
      weight = ?,
      height = ?,
      blood_group = ?,
      gender = ?,
      phone_number = ?,
      cnic = ?,
      address = ?,
      membership_plan = ?,
      join_date = ?,
      expiry_date = ?,
      paid = ?,
      fee = ?,
      photo_data = ?
    WHERE id = ?`,
    [
      data.full_name,
      data.age ?? null,
      data.weight ?? null,
      data.height ?? null,
      data.blood_group || null,
      data.gender,
      data.phone_number,
      data.cnic || null,
      data.address,
      data.membership_plan,
      data.join_date,
      expiryStr,
      data.paid ? 1 : 0,
      data.fee || 0,
      data.photo_data || null,
      data.id
    ],
    callback
  );
}

function getAllMembers(callback) {
  db.all('SELECT * FROM members ORDER BY id DESC', callback);
}

function deleteMember(id, callback) {
  db.run('DELETE FROM members WHERE id = ?', [id], callback);
}

function resetMembers(callback) {
  db.serialize(() => {
    db.run('DELETE FROM members', (err) => {
      if (err) {
        callback(err);
        return;
      }

      db.run('DELETE FROM sqlite_sequence WHERE name = "members"', (seqErr) => {
        if (seqErr && !/no such table/i.test(seqErr.message)) {
          callback(seqErr);
          return;
        }
        callback(null);
      });
    });
  });
}

function searchMembers(query, field, callback) {
  let sql = 'SELECT * FROM members WHERE ';
  let param = query;

  if (field === 'name') {
    sql += 'full_name LIKE ?';
    param = `%${query}%`;
  } else if (field === 'phone') {
    sql += 'phone_number LIKE ?';
    param = `%${query}%`;
  } else if (field === 'id') {
    sql += 'id = ?';
  }

  db.all(sql, [param], callback);
}

function getDashboardStats(callback) {
  const today = new Date().toISOString().split('T')[0];
  const currentMonthStart = new Date();
  currentMonthStart.setDate(1);
  const monthStartStr = currentMonthStart.toISOString().split('T')[0];

  db.get('SELECT COUNT(*) as count FROM members', (err, total) => {
    db.get(`SELECT COUNT(*) as count FROM members WHERE paid = 1 AND expiry_date >= ?`, [today], (err, active) => {
      db.get(`SELECT COUNT(*) as count FROM members WHERE paid = 0 OR expiry_date < ?`, [today], (err, expired) => {
        db.get(
          `SELECT SUM(fee) as total FROM members 
           WHERE paid = 1 AND join_date >= ?`,
          [monthStartStr],
          (err, income) => {
            callback({
              total: total?.count || 0,
              active: active?.count || 0,
              expired: expired?.count || 0,
              monthlyIncome: income?.total || 0
            });
          }
        );
      });
    });
  });
}

module.exports = {
  addMember,
  updateMember,
  getAllMembers,
  deleteMember,
  resetMembers,
  searchMembers,
  getDashboardStats
};