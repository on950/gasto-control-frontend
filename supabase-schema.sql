-- ============================================
-- GASTOCONTROL - SUPABASE SCHEMA COMPLETO
-- ============================================
-- Ejecutar en Supabase Dashboard → SQL Editor → New Query

-- ============================================
-- 1. TABLA PRINCIPAL: MOVIMIENTOS
-- ============================================
CREATE TABLE movimientos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  fecha DATE NOT NULL,
  concepto VARCHAR(255) NOT NULL,
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('ingreso', 'gasto')),
  categoria VARCHAR(50) NOT NULL,
  monto DECIMAL(12, 2) NOT NULL CHECK (monto > 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_movimientos_user_fecha ON movimientos(user_id, fecha DESC);
CREATE INDEX idx_movimientos_user_tipo ON movimientos(user_id, tipo);
CREATE INDEX idx_movimientos_user_categoria ON movimientos(user_id, categoria);

-- Trigger updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_movimientos_updated_at
  BEFORE UPDATE ON movimientos
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS)
ALTER TABLE movimientos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own movimientos"
  ON movimientos FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own movimientos"
  ON movimientos FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own movimientos"
  ON movimientos FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own movimientos"
  ON movimientos FOR DELETE
  USING (auth.uid() = user_id);

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE movimientos;

-- ============================================
-- 2. TABLA: PREFERENCIAS UI (dark mode, sidebar)
-- ============================================
CREATE TABLE ui_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  dark_mode BOOLEAN DEFAULT FALSE,
  sidebar_open BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER update_ui_preferences_updated_at
  BEFORE UPDATE ON ui_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE ui_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own ui_preferences"
  ON ui_preferences FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own ui_preferences"
  ON ui_preferences FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own ui_preferences"
  ON ui_preferences FOR UPDATE
  USING (auth.uid() = user_id);

-- Realtime para sync cross-device
ALTER PUBLICATION supabase_realtime ADD TABLE ui_preferences;

-- ============================================
-- 3. TABLA: CATEGORÍAS PERSONALIZADAS (Opcional - futuro)
-- ============================================
CREATE TABLE categorias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('ingreso', 'gasto')),
  categoria VARCHAR(50) NOT NULL,
  label VARCHAR(100) NOT NULL,
  icono VARCHAR(50),
  orden INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, tipo, categoria)
);

CREATE INDEX idx_categorias_user_tipo ON categorias(user_id, tipo);

ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own categorias"
  ON categorias FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own categorias"
  ON categorias FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own categorias"
  ON categorias FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own categorias"
  ON categorias FOR DELETE
  USING (auth.uid() = user_id);

ALTER PUBLICATION supabase_realtime ADD TABLE categorias;

-- ============================================
-- 4. FUNCIÓN: INICIALIZAR CATEGORÍAS POR DEFECTO
-- ============================================
CREATE OR REPLACE FUNCTION insert_default_categorias(p_user_id UUID)
RETURNS VOID AS $$
BEGIN
  -- Categorías de ingresos
  INSERT INTO categorias (user_id, tipo, categoria, label, icono, orden) VALUES
    (p_user_id, 'ingreso', 'negocio_servicios', 'Servicios (Corte, Peinado, etc.)', '✂️', 1),
    (p_user_id, 'ingreso', 'negocio_ventas', 'Venta de Productos', '🛍️', 2),
    (p_user_id, 'ingreso', 'negocio_otros_ing', 'Otros Ingresos', '💰', 3)
  ON CONFLICT (user_id, tipo, categoria) DO NOTHING;

  -- Categorías de gastos negocio
  INSERT INTO categorias (user_id, tipo, categoria, label, icono, orden) VALUES
    (p_user_id, 'gasto', 'negocio_renta', 'Renta Local', '🏠', 1),
    (p_user_id, 'gasto', 'negocio_material', 'Material y Herramienta', '🔧', 2),
    (p_user_id, 'gasto', 'negocio_gobierno', 'Pagos Gobierno (Impuestos)', '🏛️', 3),
    (p_user_id, 'gasto', 'negocio_nomina', 'Nómina Empleados', '👥', 4),
    (p_user_id, 'gasto', 'negocio_insumos', 'Insumos', '🧴', 5),
    (p_user_id, 'gasto', 'negocio_otros', 'Otros (Negocio)', '📦', 6)
  ON CONFLICT (user_id, tipo, categoria) DO NOTHING;

  -- Categorías de gastos vivienda
  INSERT INTO categorias (user_id, tipo, categoria, label, icono, orden) VALUES
    (p_user_id, 'gasto', 'vivienda_renta', 'Renta / Hipoteca', '🏠', 1),
    (p_user_id, 'gasto', 'vivienda_luz', 'Luz y Electricidad', '💡', 2),
    (p_user_id, 'gasto', 'vivienda_gas', 'Gas', '🔥', 3),
    (p_user_id, 'gasto', 'vivienda_agua', 'Agua', '💧', 4),
    (p_user_id, 'gasto', 'vivienda_comida', 'Comida y Despensa', '🍎', 5),
    (p_user_id, 'gasto', 'vivienda_otros', 'Otros (Vivienda)', '📦', 6)
  ON CONFLICT (user_id, tipo, categoria) DO NOTHING;
END;
$$ language 'plpgsql';

-- ============================================
-- 5. TRIGGER: INSERTAR CATEGORÍAS AL REGISTRAR USUARIO
-- ============================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO ui_preferences (user_id, dark_mode, sidebar_open)
  VALUES (NEW.id, FALSE, TRUE)
  ON CONFLICT (user_id) DO NOTHING;

  PERFORM insert_default_categorias(NEW.id);
  RETURN NEW;
END;
$$ language 'plpgsql' SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- 6. DATOS DE EJEMPLO (Usuario demo - opcional)
-- ============================================
-- Descomenta y ejecuta solo si quieres datos de prueba:
/*
INSERT INTO movimientos (user_id, fecha, concepto, tipo, categoria, monto)
VALUES
  ('00000000-0000-0000-0000-000000000000', '2026-06-15', 'Venta productos capilares', 'ingreso', 'negocio_servicios', 2500.00),
  ('00000000-0000-0000-0000-000000000000', '2026-06-16', 'Pago Renta Local', 'gasto', 'negocio_renta', 8500.00),
  ('00000000-0000-0000-0000-000000000000', '2026-06-17', 'Pago CFE', 'gasto', 'vivienda_luz', 850.00);
*/

-- ============================================
-- VERIFICACIÓN
-- ============================================
-- Ejecuta esto para confirmar que todo se creó:
/*
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('movimientos', 'ui_preferences', 'categorias');
*/