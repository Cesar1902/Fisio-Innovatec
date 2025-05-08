/*
  # Create appointments table

  1. New Tables
    - `citas`
      - `id` (uuid, primary key)
      - `paciente_id` (uuid, foreign key)
      - `paciente_nombre` (text)
      - `fecha_hora` (timestamp)
      - `tipo` (text)
      - `motivo` (text)
      - `duracion` (integer)
      - `precio` (integer)
      - `metodo_pago` (text)
      - `fisioterapeuta_id` (uuid)
      - `estado` (text)
      - `creado_en` (timestamp)

  2. Security
    - Enable RLS on `citas` table
    - Add policies for authenticated users
*/

CREATE TABLE IF NOT EXISTS citas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  paciente_id uuid REFERENCES pacientes(id),
  paciente_nombre text,
  fecha_hora timestamp without time zone NOT NULL,
  tipo text NOT NULL,
  motivo text,
  duracion integer NOT NULL,
  precio integer NOT NULL,
  metodo_pago text NOT NULL,
  fisioterapeuta_id uuid NOT NULL,
  estado text DEFAULT 'confirmada',
  creado_en timestamp without time zone DEFAULT now(),
  CONSTRAINT citas_estado_check CHECK (estado IN ('confirmada', 'cancelada'))
);

ALTER TABLE citas ENABLE ROW LEVEL SECURITY;

-- Policy for physiotherapists to read their appointments
CREATE POLICY "Physiotherapists can read their appointments"
  ON citas
  FOR SELECT
  TO authenticated
  USING (auth.uid() = fisioterapeuta_id);

-- Policy for physiotherapists to create appointments
CREATE POLICY "Physiotherapists can create appointments"
  ON citas
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = fisioterapeuta_id);

-- Policy for physiotherapists to update their appointments
CREATE POLICY "Physiotherapists can update their appointments"
  ON citas
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = fisioterapeuta_id)
  WITH CHECK (auth.uid() = fisioterapeuta_id);