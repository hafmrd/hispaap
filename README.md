# Hispaap — Sistema de Control de Flotilla

Aplicación web full-stack para la gestión de flotilla de equipos pesados y camiones de transporte de materiales (agregados/áridos) de **Hispanoamericano**.

## Stack

- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui
- **Backend/BD:** Supabase (PostgreSQL + Auth + RLS)
- **Gráficos:** Recharts
- **Reportes PDF:** Puppeteer (API Routes de Next.js)
- **Formato local:** Español (República Dominicana), moneda RD$, fechas `dd/mm/yyyy`

## Requisitos

- Node.js 20+
- Proyecto de Supabase (URL + anon key + service role key)
- (Opcional) Docker si deseas probar el contenedor de Coolify localmente

## Instalación

```bash
npm install
```

Copia las variables de entorno:

```bash
cp .env.local.example .env.local
```

Edita `.env.local` con los datos de tu proyecto Supabase.

## Base de datos

1. Abre el **SQL Editor** de tu proyecto Supabase.
2. Ejecuta el contenido de `supabase/migrations/0001_initial_schema.sql`.
3. (Opcional) Ejecuta `supabase/seed/seed.sql` para cargar datos de prueba.
4. Crea al menos un usuario en **Authentication > Users** de Supabase. Asigna el rol `admin` o `operador` mediante metadata:
   ```json
   { "role": "admin" }
   ```
   El trigger `handle_new_user` creará automáticamente el perfil en la tabla `profiles`.

## Desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Despliegue en Coolify

1. Sube el repositorio a GitHub.
2. En Coolify, crea un nuevo recurso tipo **Next.js** apuntando al repo.
3. Configura las variables de entorno (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
4. El `Dockerfile` se encargará de instalar Chromium para la generación de PDF.

## Estructura de roles

- **admin:** CRUD completo en todos los módulos.
- **operador:** Puede crear viajes y combustible, ver todo, pero no modificar maestros.

## Licencia

Privado — Hispanoamericano.
