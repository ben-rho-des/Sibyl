import { createServerSupabaseClient } from '@sibyl/lib/server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');

  if (code) {
    const supabase = await createServerSupabaseClient();
    
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (!error) {
      // Redirect to dashboard on successful authentication
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  // Redirect to sign-in page on error
  return NextResponse.redirect(new URL('/auth/signin', request.url));
}
