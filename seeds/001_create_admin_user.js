const bcrypt = require('bcryptjs');

exports.seed = async function(knex) {
    // Deletes ALL existing entries
    await knex('user').del();
    
    // Hash password for admin user
    const hashedPassword = await bcrypt.hash('admin123', 8);
    
    // Insert seed entries
    await knex('user').insert([
        {
            id: 1,
            email: 'admin@jobpredict.com',
            password: hashedPassword,
            role: 'admin',
            created_at: knex.fn.now(),
            updated_at: knex.fn.now()
        }
    ]);
};

