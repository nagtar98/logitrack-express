-- ==============================================================================
-- LogiTrack Express - Esquema de Base de Datos para Supabase (PostgreSQL 16)
-- Actividad 2: Desarrollo de Interfaces (0488) - Universidad Nebrija
-- ==============================================================================

-- 1. Creación de la tabla principal de paquetes de almacén
CREATE TABLE IF NOT EXISTS warehouse_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_code TEXT NOT NULL UNIQUE,
  destination_hub TEXT NOT NULL,
  weight_kg NUMERIC NOT NULL CHECK (weight_kg > 0),
  priority TEXT NOT NULL CHECK (priority IN ('CRITICAL', 'STANDARD', 'LOW')),
  status TEXT NOT NULL CHECK (status IN ('IN_TRANSIT', 'INSPECTED', 'REJECTED')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Habilitación de Row Level Security (RLS)
ALTER TABLE warehouse_packages ENABLE ROW LEVEL SECURITY;

-- 3. Políticas de acceso para la demo (Lectura, Inserción, Actualización y Borrado)
DROP POLICY IF EXISTS "Permitir lectura publica" ON warehouse_packages;
CREATE POLICY "Permitir lectura publica" ON warehouse_packages
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Permitir insercion publica" ON warehouse_packages;
CREATE POLICY "Permitir insercion publica" ON warehouse_packages
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Permitir actualizacion publica" ON warehouse_packages;
CREATE POLICY "Permitir actualizacion publica" ON warehouse_packages
  FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Permitir borrado publico" ON warehouse_packages;
CREATE POLICY "Permitir borrado publico" ON warehouse_packages
  FOR DELETE USING (true);

-- 4. Inserción de datos semilla iniciales para LogiTrack Express
INSERT INTO warehouse_packages (tracking_code, destination_hub, weight_kg, priority, status)
VALUES
  ('LTK-1042-ES', 'Hub Central Madrid (MAD-01)', 4.25, 'CRITICAL', 'IN_TRANSIT'),
  ('LTK-2089-ES', 'Hub Logístico Barcelona (BCN-02)', 12.80, 'STANDARD', 'IN_TRANSIT'),
  ('LTK-3105-ES', 'Terminal Carga Valencia (VLC-01)', 1.50, 'LOW', 'INSPECTED'),
  ('LTK-4412-ES', 'Centro Distribución Sevilla (SVQ-03)', 8.10, 'STANDARD', 'IN_TRANSIT'),
  ('LTK-5520-ES', 'Hub Norte Bilbao (BIO-01)', 15.30, 'CRITICAL', 'REJECTED'),
  ('LTK-6671-ES', 'Plataforma Zaragoza (ZAZ-02)', 3.40, 'LOW', 'IN_TRANSIT'),
  ('LTK-7814-ES', 'Hub Central Madrid (MAD-01)', 22.00, 'CRITICAL', 'IN_TRANSIT'),
  ('LTK-8930-ES', 'Terminal Carga Málaga (AGP-01)', 6.75, 'STANDARD', 'INSPECTED')
ON CONFLICT (tracking_code) DO NOTHING;
