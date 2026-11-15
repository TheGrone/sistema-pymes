# Configuración Supabase

## 1. Crear proyecto y aplicar esquema
1. Crea un proyecto en Supabase.
2. En SQL Editor ejecuta el contenido de `supabase/migrations/20261115000000_pymes.sql`.
3. En **Authentication → URL Configuration**, configura el sitio y las URLs de redirección para desarrollo/producción. Activa confirmación de correo para las cuentas.
4. En **Project Settings → API** copia el Project URL y la clave `anon`/publishable. Nunca uses `service_role` en el frontend.

## 2. Variables y dependencia
Copia `.env.example` a `.env.local` y completa ambas variables. Luego ejecuta `npm install` y `npm run dev`.

## 3. Funcionamiento de registro
El alta utiliza Supabase Auth. El trigger SQL crea una PyME, un administrador asociado, una categoría `General` y un medio de pago inicial. Supabase almacena y verifica las contraseñas; esta app no almacena hashes ni contraseñas en tablas de la aplicación. La contraseña debe tener al menos 10 caracteres, mayúscula, minúscula, número y símbolo.

## 4. Importante antes de producción
- No habilites la clave `service_role` en variables `VITE_*`.
- Revisa las políticas RLS después de aplicar el SQL.
- El administrador global/demostración anterior no se migra: no existe acceso superadmin por defecto, deliberadamente. Para administración global agrega un flujo server-side controlado, nunca un email/contraseña hardcodeado en React.
- Los productos/empresas de demostración existentes en `localStorage` no se migran automáticamente; crea cuentas y productos en la nueva base.
- Las imágenes actuales se guardan en la app; para producción usa Supabase Storage con políticas de buckets.
- El checkout actual solo descuenta stock y no crea pedidos ni procesa pagos reales.
