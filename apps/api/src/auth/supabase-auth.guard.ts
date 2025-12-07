import { CanActivate, ExecutionContext, Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
    private supabase: SupabaseClient;
    private readonly logger = new Logger(SupabaseAuthGuard.name);

    constructor() {
        // Enforce server-side Supabase service role key for admin privileges and token validation
        const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

        if (!supabaseUrl || !supabaseKey) {
            this.logger.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. AuthGuard will fail.');
        }

        if (supabaseKey && supabaseKey.startsWith('sb_publishable')) {
            this.logger.error('CRITICAL: SUPABASE_SERVICE_ROLE_KEY appears to be a publishable key. AuthGuard requires the SECRET SERVICE ROLE KEY (starts with "ey...") to validate tokens.');
        }

        this.supabase = createClient(supabaseUrl || '', supabaseKey || '', {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        });

        this.logger.log(`Supabase Admin Client initialized (URL present: ${!!supabaseUrl}, Key present: ${!!supabaseKey})`);
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const token = this.extractTokenFromHeader(request);

        if (!token) {
            this.logger.warn('Request rejected: Missing Authorization header');
            throw new UnauthorizedException('Missing access token');
        }

        try {
            // Validate the token using the admin client
            const { data: { user }, error } = await this.supabase.auth.getUser(token);

            if (error || !user) {
                this.logger.warn(`Token validation failed: ${error?.message ?? 'No user found'}`);
                throw new UnauthorizedException('Invalid access token');
            }

            // Attach user to request object
            request['user'] = user;
            return true;
        } catch (err: any) {
            this.logger.error(`Auth Guard System Error: ${err?.message ?? err}`);
            throw new UnauthorizedException('Authentication failed');
        }
    }

    private extractTokenFromHeader(request: any): string | undefined {
        const [type, token] = request.headers.authorization?.split(' ') ?? [];
        return type === 'Bearer' ? token : undefined;
    }
}
