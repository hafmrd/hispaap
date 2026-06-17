-- Migración inicial: Hispaap - Control de Flotilla
-- Aplicar en el SQL Editor de Supabase (new query → run)

-- ============================================================
-- 1. Extensiones
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 2. Tipos ENUM
-- ============================================================
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tipo_propiedad') THEN
        CREATE TYPE tipo_propiedad AS ENUM ('propio', 'tercero');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('admin', 'operador');
    END IF;
END$$;

-- ============================================================
-- 3. Tablas maestras
-- ============================================================

CREATE TABLE IF NOT EXISTS suplidores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre TEXT NOT NULL,
    rnc TEXT,
    contacto TEXT,
    telefono TEXT,
    direccion TEXT,
    notas TEXT,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clientes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre TEXT NOT NULL,
    rnc TEXT,
    contacto TEXT,
    telefono TEXT,
    direccion TEXT,
    notas TEXT,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS camiones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ficha TEXT UNIQUE NOT NULL,
    marca TEXT,
    modelo TEXT,
    chasis TEXT,
    placa TEXT,
    tipo_propiedad tipo_propiedad DEFAULT 'propio',
    cama_largo NUMERIC(10,2),
    cama_ancho NUMERIC(10,2),
    cama_profundidad NUMERIC(10,2),
    volumen_m3 NUMERIC(12,4) GENERATED ALWAYS AS (
        COALESCE(cama_largo,0) * COALESCE(cama_ancho,0) * COALESCE(cama_profundidad,0)
    ) STORED,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS choferes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre TEXT NOT NULL,
    apellido TEXT,
    cedula TEXT UNIQUE,
    licencia_numero TEXT,
    licencia_categoria TEXT,
    licencia_vencimiento DATE,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rutas_distancia (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    suplidor_id UUID NOT NULL REFERENCES suplidores(id) ON DELETE RESTRICT,
    cliente_id UUID NOT NULL REFERENCES clientes(id) ON DELETE RESTRICT,
    distancia_km NUMERIC(10,2) NOT NULL CHECK (distancia_km > 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (suplidor_id, cliente_id)
);

-- ============================================================
-- 4. Viajes y conduce secuencial
-- ============================================================

CREATE SEQUENCE IF NOT EXISTS conduce_seq START 1;

CREATE TABLE IF NOT EXISTS viajes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    numero_conduce TEXT UNIQUE NOT NULL,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    suplidor_id UUID NOT NULL REFERENCES suplidores(id),
    cliente_id UUID NOT NULL REFERENCES clientes(id),
    camion_id UUID NOT NULL REFERENCES camiones(id),
    chofer_id UUID NOT NULL REFERENCES choferes(id),
    distancia_km NUMERIC(10,2),
    volumen_despachado_m3 NUMERIC(10,2),
    tarifa_chofer NUMERIC(12,2) DEFAULT 0,
    tarifa_cliente NUMERIC(12,2) DEFAULT 0,
    notas TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Función: autocompletar distancia_km desde rutas_distancia
CREATE OR REPLACE FUNCTION viaje_autocompletar_distancia()
RETURNS TRIGGER AS $$
BEGIN
    SELECT distancia_km INTO NEW.distancia_km
    FROM rutas_distancia
    WHERE suplidor_id = NEW.suplidor_id
      AND cliente_id = NEW.cliente_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_viaje_autocompletar_distancia ON viajes;
CREATE TRIGGER trg_viaje_autocompletar_distancia
BEFORE INSERT OR UPDATE OF suplidor_id, cliente_id ON viajes
FOR EACH ROW
EXECUTE FUNCTION viaje_autocompletar_distancia();

-- Función: generar número de conduce secuencial
CREATE OR REPLACE FUNCTION viaje_generar_conduce()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.numero_conduce IS NULL OR NEW.numero_conduce = '' THEN
        NEW.numero_conduce := 'C-' || LPAD(NEXTVAL('conduce_seq')::TEXT, 6, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_viaje_generar_conduce ON viajes;
CREATE TRIGGER trg_viaje_generar_conduce
BEFORE INSERT ON viajes
FOR EACH ROW
EXECUTE FUNCTION viaje_generar_conduce();

-- ============================================================
-- 5. Combustible
-- ============================================================

CREATE TABLE IF NOT EXISTS combustible (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    camion_id UUID NOT NULL REFERENCES camiones(id),
    galones NUMERIC(12,2) NOT NULL CHECK (galones > 0),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 6. Perfiles y roles
-- ============================================================

CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT,
    role user_role DEFAULT 'operador',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'operador')
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- 7. Índices
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_suplidores_nombre ON suplidores(nombre);
CREATE INDEX IF NOT EXISTS idx_clientes_nombre ON clientes(nombre);
CREATE INDEX IF NOT EXISTS idx_camiones_ficha ON camiones(ficha);
CREATE INDEX IF NOT EXISTS idx_choferes_nombre ON choferes(nombre, apellido);
CREATE INDEX IF NOT EXISTS idx_rutas_combo ON rutas_distancia(suplidor_id, cliente_id);

CREATE INDEX IF NOT EXISTS idx_viajes_fecha ON viajes(fecha);
CREATE INDEX IF NOT EXISTS idx_viajes_numero ON viajes(numero_conduce);
CREATE INDEX IF NOT EXISTS idx_viajes_camion ON viajes(camion_id);
CREATE INDEX IF NOT EXISTS idx_viajes_chofer ON viajes(chofer_id);
CREATE INDEX IF NOT EXISTS idx_viajes_cliente ON viajes(cliente_id);
CREATE INDEX IF NOT EXISTS idx_viajes_suplidor ON viajes(suplidor_id);

CREATE INDEX IF NOT EXISTS idx_combustible_fecha ON combustible(fecha);
CREATE INDEX IF NOT EXISTS idx_combustible_camion ON combustible(camion_id);

-- ============================================================
-- 8. RLS
-- ============================================================

ALTER TABLE suplidores ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE camiones ENABLE ROW LEVEL SECURITY;
ALTER TABLE choferes ENABLE ROW LEVEL SECURITY;
ALTER TABLE rutas_distancia ENABLE ROW LEVEL SECURITY;
ALTER TABLE viajes ENABLE ROW LEVEL SECURITY;
ALTER TABLE combustible ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Helper: verifica si el usuario actual es admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper: verifica si el usuario está autenticado
CREATE OR REPLACE FUNCTION public.is_authenticated()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN auth.uid() IS NOT NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Perfiles
DROP POLICY IF EXISTS profiles_admin_all ON profiles;
CREATE POLICY profiles_admin_all ON profiles FOR ALL TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS profiles_own_read ON profiles;
CREATE POLICY profiles_own_read ON profiles FOR SELECT TO authenticated
    USING (id = auth.uid());

-- Maestros: admin tiene control total
DROP POLICY IF EXISTS suplidores_admin_all ON suplidores;
CREATE POLICY suplidores_admin_all ON suplidores FOR ALL TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS clientes_admin_all ON clientes;
CREATE POLICY clientes_admin_all ON clientes FOR ALL TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS camiones_admin_all ON camiones;
CREATE POLICY camiones_admin_all ON camiones FOR ALL TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS choferes_admin_all ON choferes;
CREATE POLICY choferes_admin_all ON choferes FOR ALL TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS rutas_admin_all ON rutas_distancia;
CREATE POLICY rutas_admin_all ON rutas_distancia FOR ALL TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Maestros: operador solo lectura
DROP POLICY IF EXISTS suplidores_operador_read ON suplidores;
CREATE POLICY suplidores_operador_read ON suplidores FOR SELECT TO authenticated
    USING (public.is_authenticated());

DROP POLICY IF EXISTS clientes_operador_read ON clientes;
CREATE POLICY clientes_operador_read ON clientes FOR SELECT TO authenticated
    USING (public.is_authenticated());

DROP POLICY IF EXISTS camiones_operador_read ON camiones;
CREATE POLICY camiones_operador_read ON camiones FOR SELECT TO authenticated
    USING (public.is_authenticated());

DROP POLICY IF EXISTS choferes_operador_read ON choferes;
CREATE POLICY choferes_operador_read ON choferes FOR SELECT TO authenticated
    USING (public.is_authenticated());

DROP POLICY IF EXISTS rutas_operador_read ON rutas_distancia;
CREATE POLICY rutas_operador_read ON rutas_distancia FOR SELECT TO authenticated
    USING (public.is_authenticated());

-- Viajes: admin y operador pueden operar
DROP POLICY IF EXISTS viajes_admin_all ON viajes;
CREATE POLICY viajes_admin_all ON viajes FOR ALL TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS viajes_operador_all ON viajes;
CREATE POLICY viajes_operador_all ON viajes FOR ALL TO authenticated
    USING (public.is_authenticated())
    WITH CHECK (public.is_authenticated());

-- Combustible: admin y operador pueden operar
DROP POLICY IF EXISTS combustible_admin_all ON combustible;
CREATE POLICY combustible_admin_all ON combustible FOR ALL TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS combustible_operador_all ON combustible;
CREATE POLICY combustible_operador_all ON combustible FOR ALL TO authenticated
    USING (public.is_authenticated())
    WITH CHECK (public.is_authenticated());
