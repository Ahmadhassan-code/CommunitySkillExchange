import { parse } from 'pg-connection-string';

export default ({ env }: { env: (key: string, fallback?: string) => string }) => {
  const dbUrl = env('DATABASE_URL', '');
  const { host, port, database, user, password } = dbUrl ? parse(dbUrl) : ({} as ReturnType<typeof parse>);

  return {
    connection: {
      client: 'postgres',
      connection: {
        host: host || env('DATABASE_HOST', '127.0.0.1'),
        port: Number(port) || Number(env('DATABASE_PORT', '5432')),
        database: database || env('DATABASE_NAME', 'skills_exchange'),
        user: user || env('DATABASE_USERNAME', 'postgres'),
        password: password || env('DATABASE_PASSWORD'),
        ssl: env('DATABASE_SSL', 'false') === 'true' ? { rejectUnauthorized: false } : false,
      },
    },
  };
};
