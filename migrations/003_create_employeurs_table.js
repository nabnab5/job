exports.up = function(knex) {
    return knex.schema.createTable('employeurs', function(table) {
        table.increments('id').primary();
        table.integer('user_id').unsigned().notNullable();
        table.string('firstname', 100);
        table.string('lastname', 100);
        table.string('email', 255);
        table.string('phone', 20);
        table.string('photo', 255);
        table.string('company_name', 255);
        table.string('company_type', 255);
        table.text('company_description');
        table.timestamps(true, true);
        
        table.foreign('user_id').references('id').inTable('user').onDelete('CASCADE');
        table.index('user_id');
    });
};

exports.down = function(knex) {
    return knex.schema.dropTableIfExists('employeurs');
};

