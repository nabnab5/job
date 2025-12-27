const bcrypt = require('bcryptjs');

exports.seed = async function(knex) {
  // 1. Clear tables in FK order
  await knex('applications').del();
  await knex('jobs').del();
  await knex('candidats').del();
  await knex('employeurs').del();
  await knex('user').where('email', '!=', 'admin@jobpredict.com').del(); // Keep admin seed!

  // 2. Password hash
  const password = await bcrypt.hash('test123', 8);

  // 3. Insert users: employeur, candidat
  const [empUserId] = await knex('user').insert({
    email: 'recruteur@jobpredict.com',
    password,
    role: 'employeur'
  }).returning('id');
  const [candUserId] = await knex('user').insert({
    email: 'candidat@jobpredict.com',
    password,
    role: 'candidat'
  }).returning('id');

  // 4. Insert one employeur
  const [employeurId] = await knex('employeurs').insert({
    user_id: empUserId,
    firstname: 'Rania',
    lastname: 'RH',
    email: 'recruteur@jobpredict.com',
    phone: '0600111222',
    photo: 'employer.png',
    company_name: 'TechCorp',
    company_type: 'Société Tech',
    company_description: 'Entreprise innovante'
  }).returning('id');

  // 5. Insert one candidat
  const [candidatId] = await knex('candidats').insert({
    user_id: candUserId,
    firstname: 'Sami',
    lastname: 'Dev',
    email: 'candidat@jobpredict.com',
    phone: '0655123456',
    photo: 'candidat.png',
    cv: 'sami_cv.pdf',
    adresse: 'Casablanca',
    poste: 'Développeur'
  }).returning('id');

  // 6. Insert jobs
  const [job1Id] = await knex('jobs').insert({
    employeur_id: employeurId,
    title: "Développeur Node.js",
    description: "Développement API REST",
    location: "Casablanca",
    type: "CDI",
    salary_range: "10k-15k MAD",
    requirements: "Node.js, Express, MySQL",
    skills: "Node.js,Express,MySQL",
    status: "published"
  }).returning('id');
  const [job2Id] = await knex('jobs').insert({
    employeur_id: employeurId,
    title: "Data Analyst",
    description: "Analyse et visualisation de données",
    location: "Rabat",
    type: "CDD",
    salary_range: "8k-12k MAD",
    requirements: "Python, SQL, PowerBI",
    skills: "Python,SQL,PowerBI",
    status: "published"
  }).returning('id');

  // 7. Insert applications from candidat to jobs
  await knex('applications').insert([
    {
      candidat_id: candidatId,
      job_id: job1Id,
      cover_letter: "Passionné par le backend et Node.js !",
      status: "pending"
    },
    {
      candidat_id: candidatId,
      job_id: job2Id,
      cover_letter: "Expérience sur des projets de data analyse",
      status: "pending"
    }
  ]);
};