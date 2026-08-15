import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { neon } from '@neondatabase/serverless';
import { NEON_CLIENT } from './database.constants';

/**
 * Global module exposing a single Neon serverless SQL client (`sql`)
 * to the rest of the app via dependency injection.
 *
 * Usage in any service:
 *   constructor(@Inject(NEON_CLIENT) private readonly sql: NeonQueryFunction) {}
 *   const rows = await this.sql`SELECT * FROM users WHERE id = ${id}`;
 */
@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: NEON_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const databaseUrl = config.get<string>('database.url');
        if (!databaseUrl) {
          throw new Error('DATABASE_URL is not set in the environment');
        }
        return neon(databaseUrl);
      },
    },
  ],
  exports: [NEON_CLIENT],
})
export class DatabaseModule {}
