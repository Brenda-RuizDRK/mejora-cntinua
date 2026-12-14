<?php

namespace Tests\Feature;

use App\Models\Rol;
use App\Models\Usuario;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class CrearUsuarioTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Schema::create('rols', function (Blueprint $table) {
            $table->id(); $table->string('name'); $table->text('permissions')->nullable(); $table->timestamps();
        });
        Schema::create('usuarios', function (Blueprint $table) {
            $table->id(); $table->string('nombre'); $table->string('apellido'); $table->string('username')->unique();
            $table->string('password'); $table->foreignId('rol_id'); $table->unsignedBigInteger('area_id')->nullable(); $table->timestamps();
        });
    }

    private function userWithRole(string $roleName): Usuario
    {
        $role = Rol::create(['name' => $roleName]);
        return Usuario::create(['nombre' => 'Prueba', 'apellido' => 'Persona', 'username' => 'admin_'.$role->id, 'password' => Hash::make('password123'), 'rol_id' => $role->id]);
    }

    public function test_admin_puede_editar_usuario_y_restablecer_contrasena(): void
    {
        $admin = $this->userWithRole('Super Admin');
        $user = $this->userWithRole('extrusion');
        $this->actingAs($admin)->patch(route('usuarios.update', $user->id), ['nombre' => 'Ana', 'apellido' => 'Perez', 'username' => 'ana', 'password' => 'nuevaclave123', 'password_confirmation' => 'nuevaclave123'])->assertRedirect(route('usuarios.index'));
        $user->refresh();
        $this->assertSame('ana', $user->username);
        $this->assertTrue(Hash::check('nuevaclave123', $user->password));
        $this->actingAs($admin)->patch(route('usuarios.update', $user->id), ['nombre' => 'Ana', 'apellido' => 'Perez', 'username' => 'ana', 'password' => '', 'password_confirmation' => ''])->assertRedirect();
        $this->assertTrue(Hash::check('nuevaclave123', $user->fresh()->password));
    }

    public function test_edicion_requiere_admin_y_valida_datos(): void
    {
        $admin = $this->userWithRole('Super Admin');
        $user = $this->userWithRole('extrusion');
        $data = ['nombre' => 'Ana', 'apellido' => 'Perez', 'username' => $admin->username, 'password' => 'segura123', 'password_confirmation' => 'distinta123'];
        $this->actingAs($user)->patch(route('usuarios.update', $user->id), $data)->assertForbidden();
        $this->actingAs($admin)->patch(route('usuarios.update', $user->id), $data)->assertSessionHasErrors(['username', 'password']);
        $this->assertTrue(Hash::check('password123', $user->fresh()->password));
    }

    public function test_super_admin_crea_usuario_con_contrasena_cifrada(): void
    {
        $admin = $this->userWithRole('Super Admin');
        $role = Rol::create(['name' => 'extrusion']);
        $this->actingAs($admin)->post(route('usuarios.store'), ['nombre' => 'Ana', 'apellido' => 'Pérez', 'username' => 'ana.perez', 'rol_id' => $role->id, 'password' => 'segura123', 'password_confirmation' => 'segura123'])->assertRedirect(route('usuarios.index'));
        $user = Usuario::where('username', 'ana.perez')->firstOrFail();
        $this->assertSame($role->id, $user->rol_id);
        $this->assertTrue(Hash::check('segura123', $user->password));
    }

    public function test_otro_rol_no_puede_crear_usuarios(): void
    {
        $user = $this->userWithRole('extrusion');
        $this->actingAs($user)->post(route('usuarios.store'), ['nombre' => 'Ana', 'apellido' => 'Pérez', 'username' => 'ana.perez', 'rol_id' => $user->rol_id, 'password' => 'segura123', 'password_confirmation' => 'segura123'])->assertForbidden();
        $this->assertDatabaseMissing('usuarios', ['username' => 'ana.perez']);
    }

    public function test_rechaza_usuario_repetido_y_contrasenas_distintas(): void
    {
        $admin = $this->userWithRole('Super Admin');
        $this->actingAs($admin)->post(route('usuarios.store'), ['nombre' => 'Ana', 'apellido' => 'Pérez', 'username' => $admin->username, 'rol_id' => $admin->rol_id, 'password' => 'segura123', 'password_confirmation' => 'distinta123'])->assertSessionHasErrors(['username', 'password']);
    }
    public function test_super_admin_puede_actualizar_el_rol(): void
    {
        $admin = $this->userWithRole('Super Admin');
        $user = $this->userWithRole('extrusion');
        $role = Rol::create(['name' => 'supervisor']);
        $this->actingAs($admin)->patch(route('usuarios.rol.update', $user->id), ['rol_id' => $role->id])->assertRedirect(route('usuarios.index'));
        $this->assertDatabaseHas('usuarios', ['id' => $user->id, 'rol_id' => $role->id]);
    }

    public function test_usuario_sin_permiso_no_puede_cambiar_roles(): void
    {
        $user = $this->userWithRole('extrusion');
        $admin = $this->userWithRole('Super Admin');
        $this->actingAs($user)->patch(route('usuarios.rol.update', $user->id), ['rol_id' => $admin->rol_id])->assertForbidden();
        $this->assertDatabaseHas('usuarios', ['id' => $user->id, 'rol_id' => $user->rol_id]);
    }

    public function test_rechaza_un_rol_inexistente(): void
    {
        $admin = $this->userWithRole('Super Admin');
        $user = $this->userWithRole('extrusion');
        $this->actingAs($admin)->patch(route('usuarios.rol.update', $user->id), ['rol_id' => 999999])->assertSessionHasErrors('rol_id');
        $this->assertDatabaseHas('usuarios', ['id' => $user->id, 'rol_id' => $user->rol_id]);
    }

}
