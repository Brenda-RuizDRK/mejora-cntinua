<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Rol;
use App\Models\Usuario;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class UsuarioController extends Controller
{
    public function index(Request $request)
    {
        $canCreate = $this->canCreateUsers($request);

        return Inertia::render('Admin/Usuarios/Usuarios', [
            'usuarios' => Usuario::with('rol')->get(),
            'roles' => $canCreate ? Rol::query()->orderBy('name')->get(['id', 'name']) : [],
            'canCreate' => $canCreate,
        ]);
    }

    public function store(Request $request)
    {
        abort_unless($this->canCreateUsers($request), 403);

        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:255'],
            'apellido' => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:255', 'regex:/\A[A-Za-z0-9_.-]+\z/', Rule::unique((new Usuario)->getTable(), 'username')],
            'rol_id' => ['required', 'integer', Rule::exists((new Rol)->getTable(), 'id')],
            'password' => ['required', 'string', 'min:8', 'max:255', 'confirmed'],
        ], [
            'username.alpha_dash' => 'El usuario solo puede contener letras, números, guiones y guiones bajos.',
            'username.unique' => 'Este nombre de usuario ya está registrado.',
            'password.confirmed' => 'Las contraseñas no coinciden.',
            'password.min' => 'La contraseña debe tener al menos 8 caracteres.',
        ]);

        $validated['password'] = Hash::make($validated['password']);
        Usuario::create($validated);

        return redirect()->route('usuarios.index');
    }

    public function update(Request $request, Usuario $usuario)
    {
        abort_unless($this->canCreateUsers($request), 403);

        $validated = $request->validate([
            'nombre' => ['required', 'string', 'max:255'],
            'apellido' => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:255', 'regex:/\A[A-Za-z0-9_.-]+\z/', Rule::unique((new Usuario)->getTable(), 'username')->ignore($usuario->getKey(), $usuario->getKeyName())],
            'password' => ['nullable', 'string', 'min:8', 'max:255', 'confirmed'],
        ]);

        if (!empty($validated['password'])) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }
        $usuario->update($validated);

        return redirect()->route('usuarios.index');
    }

    public function updateRole(Request $request, Usuario $usuario)
    {
        abort_unless($this->canCreateUsers($request), 403);

        $validated = $request->validate([
            'rol_id' => ['required', 'integer', Rule::exists((new Rol)->getTable(), 'id')],
        ]);

        $usuario->update(['rol_id' => $validated['rol_id']]);

        return redirect()->route('usuarios.index');
    }

    private function canCreateUsers(Request $request): bool
    {
        return mb_strtolower(trim((string) $request->user()?->rol?->name)) === 'super admin';
    }
}
