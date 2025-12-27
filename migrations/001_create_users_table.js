exports.up = function(knex) {
    return knex.schema.createTable('user', function(table) {
        table.increments('id').primary();
        table.string('email', 255).notNullable().unique();
        table.string('password', 255).notNullable();
        table.enum('role', ['admin', 'recruteur', 'employeur', 'candidat']).notNullable().defaultTo('candidat');
        table.timestamps(true, true);
        
        table.index('email');
        table.index('role');
    });
};

exports.down = function(knex) {
    return knex.schema.dropTableIfExists('user');
};

