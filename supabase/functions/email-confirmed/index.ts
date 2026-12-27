const message = `Social One

Return to the app and sign in. If the link had expired, request a new one.

Ilovaga qaytib, tizimga kiring.
Вернитесь в приложение и войдите.`;
Deno.serve(() => new Response(message, { headers: { "Content-Type": "text/plain; charset=utf-8" } }));
