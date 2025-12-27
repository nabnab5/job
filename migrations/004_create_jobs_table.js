exports.up = function(knex) {
    return knex.schema.createTable('jobs', function(table) {
        table.increments('id').primary();
        table.integer('employeur_id').unsigned().notNullable();
        table.string('title', 255).notNullable();
        table.text('description');
        table.string('location', 255);
        table.string('type', 50); // full-time, part-time, contract, etc.
        table.string('salary_range', 100);
        table.text('requirements');
        table.text('skills');
        table.enum('status', ['draft', 'published', 'closed']).defaultTo('draft');
        table.date('deadline');
        table.timestamps(true, true);
        
        table.foreign('employeur_id').references('id').inTable('employeurs').onDelete('CASCADE');
        table.index('employeur_id');
        table.index('status');
    });
};

exports.down = function(knex) {
    return knex.schema.dropTableIfExists('jobs');
};

