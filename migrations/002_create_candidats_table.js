exports.up = function(knex) {
    return knex.schema.createTable('candidats', function(table) {
        table.increments('id').primary();
        table.integer('user_id').unsigned().notNullable();
        table.string('firstname', 100);
        table.string('lastname', 100);
        table.string('email', 255);
        table.string('phone', 20);
        table.string('photo', 255);
        table.string('cv', 255);
        table.string('adresse', 255);
        table.string('poste', 255);
        table.text('bio');
        table.timestamps(true, true);
        
        table.foreign('user_id').references('id').inTable('user').onDelete('CASCADE');
        table.index('user_id');
    });
};

exports.down = function(knex) {
    return knex.schema.dropTableIfExists('candidats');
};

