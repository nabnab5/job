exports.up = function(knex) {
    return knex.schema.createTable('applications', function(table) {
        table.increments('id').primary();
        table.integer('candidat_id').unsigned().notNullable();
        table.integer('job_id').unsigned().notNullable();
        table.text('cover_letter');
        table.enum('status', ['pending', 'reviewed', 'accepted', 'rejected', 'interviewed']).defaultTo('pending');
        table.timestamp('applied_at').defaultTo(knex.fn.now());
        table.timestamps(true, true);
        
        table.foreign('candidat_id').references('id').inTable('candidats').onDelete('CASCADE');
        table.foreign('job_id').references('id').inTable('jobs').onDelete('CASCADE');
        table.unique(['candidat_id', 'job_id']); // Prevent duplicate applications
        table.index('candidat_id');
        table.index('job_id');
        table.index('status');
    });
};

exports.down = function(knex) {
    return knex.schema.dropTableIfExists('applications');
};

