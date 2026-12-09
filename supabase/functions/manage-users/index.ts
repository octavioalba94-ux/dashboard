import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const authEmailForUsername = (username: string) => `${username}@accounts.devhub.invalid`;

const jsonResponse = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const normalizeUsername = (value: unknown) =>
  typeof value === 'string' ? value.trim().toLowerCase().replace(/\s+/g, '') : '';

Deno.serve(async request => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Método no permitido' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const authorization = request.headers.get('Authorization');
  const accessToken = authorization?.replace(/^Bearer\s+/i, '');

  if (!supabaseUrl || !anonKey || !serviceRoleKey || !accessToken) {
    return jsonResponse({ error: 'Falta configuración de autenticación en Supabase' }, 500);
  }

  const callerClient = createClient(supabaseUrl, anonKey);
  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  try {
    const { data: authData, error: authError } = await callerClient.auth.getUser(accessToken);
    if (authError || !authData.user) {
      return jsonResponse({ error: 'Sesión inválida o vencida' }, 401);
    }

    const { data: callerProfile, error: callerProfileError } = await adminClient
      .from('profiles')
      .select('role, active')
      .eq('id', authData.user.id)
      .maybeSingle();

    if (callerProfileError) throw callerProfileError;
    if (!callerProfile || callerProfile.role !== 'admin' || !callerProfile.active) {
      return jsonResponse({ error: 'Se requiere una cuenta administradora activa' }, 403);
    }

    const body = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return jsonResponse({ error: 'Solicitud inválida' }, 400);
    }

    const { action } = body;
    if (action === 'create') {
      const username = normalizeUsername(body.username);
      const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      const role = body.role === 'admin' ? 'admin' : body.role === 'member' ? 'member' : null;
      const areaId = typeof body.areaId === 'string' ? body.areaId : null;

      if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
        return jsonResponse({ error: 'El usuario debe tener entre 3 y 30 caracteres válidos' }, 400);
      }
      if (!fullName || !role || password.length < 8) {
        return jsonResponse({ error: 'Nombre, rol y una contraseña de al menos 8 caracteres son obligatorios' }, 400);
      }

      const { data: createdAuthUser, error: createAuthError } = await adminClient.auth.admin.createUser({
        email: authEmailForUsername(username),
        password,
        email_confirm: true,
      });
      if (createAuthError) {
        return jsonResponse({ error: createAuthError.message }, 400);
      }

      const { data: profile, error: createProfileError } = await adminClient
        .from('profiles')
        .insert({
          id: createdAuthUser.user.id,
          username,
          full_name: fullName,
          role,
          area_id: areaId,
        })
        .select('*')
        .single();

      if (createProfileError) {
        await adminClient.auth.admin.deleteUser(createdAuthUser.user.id);
        return jsonResponse({ error: createProfileError.message }, 400);
      }

      return jsonResponse({ profile });
    }

    const id = typeof body.id === 'string' ? body.id : '';
    if (!id) return jsonResponse({ error: 'Falta el identificador de usuario' }, 400);

    const { data: target, error: targetError } = await adminClient
      .from('profiles')
      .select('id, username, full_name, role, area_id, active, created_at')
      .eq('id', id)
      .maybeSingle();

    if (targetError) throw targetError;
    if (!target) return jsonResponse({ error: 'Usuario no encontrado' }, 404);
    if (action === 'delete' && id === authData.user.id) {
      return jsonResponse({ error: 'No puedes eliminar tu propia cuenta activa' }, 400);
    }

    const updates = body.updates && typeof body.updates === 'object' ? body.updates : {};
    const username = updates.username === undefined ? target.username : normalizeUsername(updates.username);
    const fullName =
      updates.fullName === undefined
        ? target.full_name
        : typeof updates.fullName === 'string'
          ? updates.fullName.trim()
          : '';
    const role =
      updates.role === undefined
        ? target.role
        : updates.role === 'admin' || updates.role === 'member'
          ? updates.role
          : null;
    const active = updates.active === undefined ? target.active : updates.active;
    const areaId = updates.areaId === undefined ? target.area_id : updates.areaId;
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (action === 'delete') {
      if (target.role === 'admin' && target.active) {
        const { count, error: adminCountError } = await adminClient
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'admin')
          .eq('active', true);
        if (adminCountError) throw adminCountError;
        if ((count ?? 0) <= 1) {
          return jsonResponse({ error: 'No puedes eliminar al último administrador activo' }, 400);
        }
      }

      const { error: deleteError } = await adminClient.auth.admin.deleteUser(id);
      if (deleteError) return jsonResponse({ error: deleteError.message }, 400);
      return jsonResponse({ ok: true });
    }

    if (action !== 'update') return jsonResponse({ error: 'Acción desconocida' }, 400);
    if (!/^[a-z0-9._-]{3,30}$/.test(username) || !fullName || !role || typeof active !== 'boolean') {
      return jsonResponse({ error: 'Los datos del usuario no son válidos' }, 400);
    }
    if (newPassword && newPassword.length < 8) {
      return jsonResponse({ error: 'La contraseña debe tener al menos 8 caracteres' }, 400);
    }
    if (target.role === 'admin' && target.active && (role !== 'admin' || !active)) {
      const { count, error: adminCountError } = await adminClient
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('role', 'admin')
        .eq('active', true);
      if (adminCountError) throw adminCountError;
      if ((count ?? 0) <= 1) {
        return jsonResponse({ error: 'No puedes desactivar o degradar al último administrador activo' }, 400);
      }
    }

    const authUpdates: {
      email?: string;
      email_confirm?: boolean;
      password?: string;
      ban_duration?: string;
    } = {};
    if (username !== target.username) {
      authUpdates.email = authEmailForUsername(username);
      authUpdates.email_confirm = true;
    }
    if (newPassword) authUpdates.password = newPassword;
    if (active !== target.active) authUpdates.ban_duration = active ? 'none' : '876000h';

    if (Object.keys(authUpdates).length > 0) {
      const { error: authUpdateError } = await adminClient.auth.admin.updateUserById(id, authUpdates);
      if (authUpdateError) return jsonResponse({ error: authUpdateError.message }, 400);
    }

    const { data: profile, error: updateProfileError } = await adminClient
      .from('profiles')
      .update({
        username,
        full_name: fullName,
        role,
        area_id: typeof areaId === 'string' ? areaId : null,
        active,
      })
      .eq('id', id)
      .select('*')
      .single();

    if (updateProfileError) throw updateProfileError;
    return jsonResponse({ profile });
  } catch (error) {
    console.error('manage-users failed:', error);
    return jsonResponse({ error: error instanceof Error ? error.message : 'Error interno' }, 500);
  }
});
