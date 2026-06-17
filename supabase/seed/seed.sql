-- Seed de datos de ejemplo - Hispaap
-- Ejecutar después de aplicar la migración 0001_initial_schema.sql

-- ============================================================
-- Maestros
-- ============================================================

INSERT INTO suplidores (nombre, rnc, contacto, telefono, direccion, notas) VALUES
('Cantera Norte SRL', '101-1234567-8', 'José Méndez', '809-555-0101', 'Cruce de Blanco, Haina', 'Material: arena y grava'),
('Cantera Sur SRL', '102-2345678-9', 'María Peña', '809-555-0202', 'Carr. Sánchez km 18', 'Material: arena lavada'),
('Triturado El Valle', '103-3456789-0', 'Luisito González', '809-555-0303', 'Valle Nuevo, San Cristóbal', 'Piedra triturada 3/4 y 3/8');

INSERT INTO clientes (nombre, rnc, contacto, telefono, direccion, notas) VALUES
('Constructora ABC', '201-4567890-1', 'Ing. Ana Ruiz', '809-555-1001', 'Av. Winston Churchill, Santo Domingo', 'Proyecto Torres del Este'),
('Proyectos Beta SRL', '202-5678901-2', 'Carlos Pimentel', '809-555-1002', 'Calle Principal, Los Alcarrizos', 'Residencial Beta'),
('Obras Gamma', '203-6789012-3', 'Dra. Patricia Luna', '809-555-1003', 'Av. 27 de Febrero, Santiago', 'Carretera norte'),
('Constructora Delta', '204-7890123-4', 'Roberto Vásquez', '809-555-1004', 'Carr. Mella, San Pedro', 'Zona franca');

INSERT INTO camiones (ficha, marca, modelo, chasis, placa, tipo_propiedad, cama_largo, cama_ancho, cama_profundidad) VALUES
('HT-101', 'Freightliner', 'M2-106', '1FUYDCYB9PLB12345', 'A123456', 'propio', 6.50, 2.40, 1.20),
('HT-102', 'International', 'DuraStar', '3HSDJAPR9PN654321', 'B654321', 'propio', 6.40, 2.45, 1.15),
('HT-103', 'Mack', 'Granite', '1M2AX09C7NM987654', 'C987654', 'tercero', 6.60, 2.50, 1.25),
('HT-104', 'Kenworth', 'T370', '2NKHHM6X8KM147258', 'D147258', 'propio', 6.30, 2.35, 1.10);

INSERT INTO choferes (nombre, apellido, cedula, licencia_numero, licencia_categoria, licencia_vencimiento) VALUES
('Pedro', 'Santana', '001-1234567-8', 'L-100001', 'E', CURRENT_DATE + INTERVAL '8 months'),
('Juan', 'Almonte', '002-2345678-9', 'L-100002', 'E', CURRENT_DATE + INTERVAL '15 days'),
('Miguel', 'De León', '003-3456789-0', 'L-100003', 'E', CURRENT_DATE - INTERVAL '10 days'),
('Rafael', 'Fernández', '004-4567890-1', 'L-100004', 'E', CURRENT_DATE + INTERVAL '3 months');

-- ============================================================
-- Rutas / Distancias (km)
-- ============================================================

INSERT INTO rutas_distancia (suplidor_id, cliente_id, distancia_km)
SELECT s.id, c.id, 42.0
FROM suplidores s, clientes c
WHERE s.nombre = 'Cantera Norte SRL' AND c.nombre = 'Constructora ABC';

INSERT INTO rutas_distancia (suplidor_id, cliente_id, distancia_km)
SELECT s.id, c.id, 55.5
FROM suplidores s, clientes c
WHERE s.nombre = 'Cantera Norte SRL' AND c.nombre = 'Proyectos Beta SRL';

INSERT INTO rutas_distancia (suplidor_id, cliente_id, distancia_km)
SELECT s.id, c.id, 78.0
FROM suplidores s, clientes c
WHERE s.nombre = 'Cantera Norte SRL' AND c.nombre = 'Obras Gamma';

INSERT INTO rutas_distancia (suplidor_id, cliente_id, distancia_km)
SELECT s.id, c.id, 61.5
FROM suplidores s, clientes c
WHERE s.nombre = 'Cantera Norte SRL' AND c.nombre = 'Constructora Delta';

INSERT INTO rutas_distancia (suplidor_id, cliente_id, distancia_km)
SELECT s.id, c.id, 38.0
FROM suplidores s, clientes c
WHERE s.nombre = 'Cantera Sur SRL' AND c.nombre = 'Constructora ABC';

INSERT INTO rutas_distancia (suplidor_id, cliente_id, distancia_km)
SELECT s.id, c.id, 29.5
FROM suplidores s, clientes c
WHERE s.nombre = 'Cantera Sur SRL' AND c.nombre = 'Proyectos Beta SRL';

INSERT INTO rutas_distancia (suplidor_id, cliente_id, distancia_km)
SELECT s.id, c.id, 95.0
FROM suplidores s, clientes c
WHERE s.nombre = 'Cantera Sur SRL' AND c.nombre = 'Obras Gamma';

INSERT INTO rutas_distancia (suplidor_id, cliente_id, distancia_km)
SELECT s.id, c.id, 72.0
FROM suplidores s, clientes c
WHERE s.nombre = 'Cantera Sur SRL' AND c.nombre = 'Constructora Delta';

INSERT INTO rutas_distancia (suplidor_id, cliente_id, distancia_km)
SELECT s.id, c.id, 51.0
FROM suplidores s, clientes c
WHERE s.nombre = 'Triturado El Valle' AND c.nombre = 'Constructora ABC';

INSERT INTO rutas_distancia (suplidor_id, cliente_id, distancia_km)
SELECT s.id, c.id, 63.0
FROM suplidores s, clientes c
WHERE s.nombre = 'Triturado El Valle' AND c.nombre = 'Proyectos Beta SRL';

INSERT INTO rutas_distancia (suplidor_id, cliente_id, distancia_km)
SELECT s.id, c.id, 88.0
FROM suplidores s, clientes c
WHERE s.nombre = 'Triturado El Valle' AND c.nombre = 'Obras Gamma';

INSERT INTO rutas_distancia (suplidor_id, cliente_id, distancia_km)
SELECT s.id, c.id, 35.0
FROM suplidores s, clientes c
WHERE s.nombre = 'Triturado El Valle' AND c.nombre = 'Constructora Delta';

-- ============================================================
-- Viajes (varios días del mes actual y anterior)
-- ============================================================

INSERT INTO viajes (fecha, suplidor_id, cliente_id, camion_id, chofer_id, volumen_despachado_m3, tarifa_chofer, tarifa_cliente, notas)
SELECT CURRENT_DATE - INTERVAL '1 day', s.id, c.id, cam.id, ch.id, 18.72, 1200.00, 2500.00, 'Viaje de prueba 1'
FROM suplidores s, clientes c, camiones cam, choferes ch
WHERE s.nombre = 'Cantera Norte SRL'
  AND c.nombre = 'Constructora ABC'
  AND cam.ficha = 'HT-101'
  AND ch.cedula = '001-1234567-8';

INSERT INTO viajes (fecha, suplidor_id, cliente_id, camion_id, chofer_id, volumen_despachado_m3, tarifa_chofer, tarifa_cliente, notas)
SELECT CURRENT_DATE - INTERVAL '2 days', s.id, c.id, cam.id, ch.id, 17.85, 1150.00, 2450.00, 'Viaje de prueba 2'
FROM suplidores s, clientes c, camiones cam, choferes ch
WHERE s.nombre = 'Cantera Sur SRL'
  AND c.nombre = 'Proyectos Beta SRL'
  AND cam.ficha = 'HT-102'
  AND ch.cedula = '002-2345678-9';

INSERT INTO viajes (fecha, suplidor_id, cliente_id, camion_id, chofer_id, volumen_despachado_m3, tarifa_chofer, tarifa_cliente, notas)
SELECT CURRENT_DATE - INTERVAL '3 days', s.id, c.id, cam.id, ch.id, 20.63, 1300.00, 2700.00, 'Viaje de prueba 3'
FROM suplidores s, clientes c, camiones cam, choferes ch
WHERE s.nombre = 'Triturado El Valle'
  AND c.nombre = 'Constructora Delta'
  AND cam.ficha = 'HT-103'
  AND ch.cedula = '003-3456789-0';

INSERT INTO viajes (fecha, suplidor_id, cliente_id, camion_id, chofer_id, volumen_despachado_m3, tarifa_chofer, tarifa_cliente, notas)
SELECT CURRENT_DATE - INTERVAL '5 days', s.id, c.id, cam.id, ch.id, 16.38, 1100.00, 2300.00, 'Viaje de prueba 4'
FROM suplidores s, clientes c, camiones cam, choferes ch
WHERE s.nombre = 'Cantera Norte SRL'
  AND c.nombre = 'Obras Gamma'
  AND cam.ficha = 'HT-104'
  AND ch.cedula = '004-4567890-1';

INSERT INTO viajes (fecha, suplidor_id, cliente_id, camion_id, chofer_id, volumen_despachado_m3, tarifa_chofer, tarifa_cliente, notas)
SELECT CURRENT_DATE - INTERVAL '8 days', s.id, c.id, cam.id, ch.id, 18.72, 1200.00, 2500.00, 'Viaje de prueba 5'
FROM suplidores s, clientes c, camiones cam, choferes ch
WHERE s.nombre = 'Cantera Norte SRL'
  AND c.nombre = 'Constructora ABC'
  AND cam.ficha = 'HT-101'
  AND ch.cedula = '001-1234567-8';

INSERT INTO viajes (fecha, suplidor_id, cliente_id, camion_id, chofer_id, volumen_despachado_m3, tarifa_chofer, tarifa_cliente, notas)
SELECT CURRENT_DATE - INTERVAL '12 days', s.id, c.id, cam.id, ch.id, 19.80, 1250.00, 2600.00, 'Viaje de prueba 6'
FROM suplidores s, clientes c, camiones cam, choferes ch
WHERE s.nombre = 'Triturado El Valle'
  AND c.nombre = 'Constructora ABC'
  AND cam.ficha = 'HT-103'
  AND ch.cedula = '003-3456789-0';

INSERT INTO viajes (fecha, suplidor_id, cliente_id, camion_id, chofer_id, volumen_despachado_m3, tarifa_chofer, tarifa_cliente, notas)
SELECT CURRENT_DATE - INTERVAL '15 days', s.id, c.id, cam.id, ch.id, 17.85, 1150.00, 2450.00, 'Viaje de prueba 7'
FROM suplidores s, clientes c, camiones cam, choferes ch
WHERE s.nombre = 'Cantera Sur SRL'
  AND c.nombre = 'Proyectos Beta SRL'
  AND cam.ficha = 'HT-102'
  AND ch.cedula = '002-2345678-9';

INSERT INTO viajes (fecha, suplidor_id, cliente_id, camion_id, chofer_id, volumen_despachado_m3, tarifa_chofer, tarifa_cliente, notas)
SELECT CURRENT_DATE - INTERVAL '18 days', s.id, c.id, cam.id, ch.id, 15.96, 1050.00, 2200.00, 'Viaje de prueba 8'
FROM suplidores s, clientes c, camiones cam, choferes ch
WHERE s.nombre = 'Cantera Norte SRL'
  AND c.nombre = 'Constructora Delta'
  AND cam.ficha = 'HT-104'
  AND ch.cedula = '004-4567890-1';

INSERT INTO viajes (fecha, suplidor_id, cliente_id, camion_id, chofer_id, volumen_despachado_m3, tarifa_chofer, tarifa_cliente, notas)
SELECT CURRENT_DATE - INTERVAL '22 days', s.id, c.id, cam.id, ch.id, 20.63, 1300.00, 2700.00, 'Viaje de prueba 9'
FROM suplidores s, clientes c, camiones cam, choferes ch
WHERE s.nombre = 'Triturado El Valle'
  AND c.nombre = 'Constructora Delta'
  AND cam.ficha = 'HT-103'
  AND ch.cedula = '003-3456789-0';

INSERT INTO viajes (fecha, suplidor_id, cliente_id, camion_id, chofer_id, volumen_despachado_m3, tarifa_chofer, tarifa_cliente, notas)
SELECT CURRENT_DATE - INTERVAL '25 days', s.id, c.id, cam.id, ch.id, 18.72, 1200.00, 2500.00, 'Viaje de prueba 10'
FROM suplidores s, clientes c, camiones cam, choferes ch
WHERE s.nombre = 'Cantera Norte SRL'
  AND c.nombre = 'Constructora ABC'
  AND cam.ficha = 'HT-101'
  AND ch.cedula = '001-1234567-8';

-- ============================================================
-- Combustible
-- ============================================================

INSERT INTO combustible (fecha, camion_id, galones)
SELECT CURRENT_DATE - INTERVAL '1 day', id, 42.50 FROM camiones WHERE ficha = 'HT-101';

INSERT INTO combustible (fecha, camion_id, galones)
SELECT CURRENT_DATE - INTERVAL '2 days', id, 38.20 FROM camiones WHERE ficha = 'HT-102';

INSERT INTO combustible (fecha, camion_id, galones)
SELECT CURRENT_DATE - INTERVAL '3 days', id, 45.00 FROM camiones WHERE ficha = 'HT-103';

INSERT INTO combustible (fecha, camion_id, galones)
SELECT CURRENT_DATE - INTERVAL '5 days', id, 36.75 FROM camiones WHERE ficha = 'HT-104';

INSERT INTO combustible (fecha, camion_id, galones)
SELECT CURRENT_DATE - INTERVAL '8 days', id, 41.00 FROM camiones WHERE ficha = 'HT-101';

INSERT INTO combustible (fecha, camion_id, galones)
SELECT CURRENT_DATE - INTERVAL '12 days', id, 44.50 FROM camiones WHERE ficha = 'HT-103';

INSERT INTO combustible (fecha, camion_id, galones)
SELECT CURRENT_DATE - INTERVAL '15 days', id, 39.00 FROM camiones WHERE ficha = 'HT-102';

INSERT INTO combustible (fecha, camion_id, galones)
SELECT CURRENT_DATE - INTERVAL '18 days', id, 35.50 FROM camiones WHERE ficha = 'HT-104';

INSERT INTO combustible (fecha, camion_id, galones)
SELECT CURRENT_DATE - INTERVAL '22 days', id, 46.00 FROM camiones WHERE ficha = 'HT-103';

INSERT INTO combustible (fecha, camion_id, galones)
SELECT CURRENT_DATE - INTERVAL '25 days', id, 40.00 FROM camiones WHERE ficha = 'HT-101';
