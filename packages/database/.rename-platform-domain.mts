import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL?.trim();

if (!connectionString) {
  throw new Error('Set DATABASE_URL in this terminal before running this script.');
}

const oldHostname = 'go.linkforge-shortner.com';
const newHostname = 'go.linkforge-shortner.website';
const pool = new Pool({ connectionString });

try {
  const before = await pool.query(
    'select id, hostname, is_platform, is_default, is_active from domains where is_platform = true',
  );
  console.log('before:', before.rows);

  if (before.rows.length !== 1) {
    throw new Error(`Expected one platform domain row, found ${before.rows.length}.`);
  }

  if (before.rows[0].hostname === newHostname) {
    console.log('Platform domain is already set to', newHostname);
  } else if (before.rows[0].hostname !== oldHostname) {
    throw new Error(`Unexpected platform hostname: ${before.rows[0].hostname}`);
  } else {
    const links = await pool.query(
      'select count(*)::int as count from links l join domains d on d.id = l.domain_id where d.is_platform = true and l.deleted_at is null',
    );
    console.log('platform links:', links.rows[0].count);

    if (links.rows[0].count > 0) {
      throw new Error('Platform links exist; review before renaming the domain.');
    }

    const conflict = await pool.query(
      'select id, hostname from domains where lower(hostname) = lower($1)',
      [newHostname],
    );

    if (conflict.rows.length > 0) {
      throw new Error(`Hostname ${newHostname} is already present in domains.`);
    }

    const result = await pool.query(
      'update domains set hostname = $1, updated_at = now() where is_platform = true and hostname = $2 returning id, hostname',
      [newHostname, oldHostname],
    );
    console.log('updated:', result.rows);
  }
} finally {
  await pool.end();
}
