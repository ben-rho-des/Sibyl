import { type NextRequest } from 'next/server';
import { createTRPCContext as createBaseContext } from '@sibyl/trpc/server';

export async function createTRPCContext({ req }: { req: NextRequest }) {
  return createBaseContext({
    req,
    res: undefined,
  });
}
