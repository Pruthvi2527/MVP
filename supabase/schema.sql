-- MindCare Clinic Management - Supabase Schema
-- Run this in the Supabase SQL Editor

-- Custom types
CREATE TYPE user_role AS ENUM ('admin', 'doctor', 'patient');
CREATE TYPE appointment_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled');

-- Profiles (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'patient',
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Doctors
CREATE TABLE doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  specialization TEXT NOT NULL,
  bio TEXT,
  license_number TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Doctor availability
CREATE TABLE doctor_availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  day_of_week INT NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL
);

-- Appointments
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  status appointment_status NOT NULL DEFAULT 'pending',
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Consultations
CREATE TABLE consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id UUID NOT NULL UNIQUE REFERENCES appointments(id) ON DELETE CASCADE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Prescriptions
CREATE TABLE prescriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id UUID NOT NULL REFERENCES consultations(id) ON DELETE CASCADE,
  medication TEXT NOT NULL,
  dosage TEXT NOT NULL,
  duration TEXT NOT NULL,
  instructions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_appointments_patient ON appointments(patient_id);
CREATE INDEX idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX idx_appointments_date ON appointments(appointment_date);
CREATE INDEX idx_doctor_availability_doctor ON doctor_availability(doctor_id);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;

-- Helper: get current user role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS user_role AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON profiles FOR SELECT USING (get_user_role() = 'admin');
CREATE POLICY "Doctors can view patient profiles" ON profiles FOR SELECT
  USING (get_user_role() = 'doctor' AND role = 'patient');
CREATE POLICY "Patients can view doctor profiles" ON profiles FOR SELECT
  USING (get_user_role() = 'patient' AND role = 'doctor');
CREATE POLICY "Anyone authenticated can insert own profile" ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);
CREATE POLICY "Admins can insert profiles" ON profiles FOR INSERT
  WITH CHECK (get_user_role() = 'admin');

-- Doctors policies
CREATE POLICY "Anyone authenticated can view doctors" ON doctors FOR SELECT TO authenticated USING (true);
CREATE POLICY "Doctors can update own record" ON doctors FOR UPDATE
  USING (user_id = auth.uid());
CREATE POLICY "Admins can manage doctors" ON doctors FOR ALL
  USING (get_user_role() = 'admin');

-- Availability policies
CREATE POLICY "Anyone can view availability" ON doctor_availability FOR SELECT TO authenticated USING (true);
CREATE POLICY "Doctors manage own availability" ON doctor_availability FOR ALL
  USING (doctor_id IN (SELECT id FROM doctors WHERE user_id = auth.uid()));

-- Appointments policies
CREATE POLICY "Patients view own appointments" ON appointments FOR SELECT
  USING (patient_id = auth.uid());
CREATE POLICY "Doctors view own appointments" ON appointments FOR SELECT
  USING (doctor_id IN (SELECT id FROM doctors WHERE user_id = auth.uid()));
CREATE POLICY "Admins view all appointments" ON appointments FOR SELECT
  USING (get_user_role() = 'admin');
CREATE POLICY "Patients create appointments" ON appointments FOR INSERT
  WITH CHECK (patient_id = auth.uid() AND get_user_role() = 'patient');
CREATE POLICY "Patients cancel own appointments" ON appointments FOR UPDATE
  USING (patient_id = auth.uid());
CREATE POLICY "Doctors update own appointments" ON appointments FOR UPDATE
  USING (doctor_id IN (SELECT id FROM doctors WHERE user_id = auth.uid()));
CREATE POLICY "Admins manage appointments" ON appointments FOR ALL
  USING (get_user_role() = 'admin');

-- Consultations policies
CREATE POLICY "View consultations for involved parties" ON consultations FOR SELECT
  USING (
    appointment_id IN (
      SELECT a.id FROM appointments a
      LEFT JOIN doctors d ON a.doctor_id = d.id
      WHERE a.patient_id = auth.uid() OR d.user_id = auth.uid()
    ) OR get_user_role() = 'admin'
  );
CREATE POLICY "Doctors manage consultations" ON consultations FOR ALL
  USING (
    appointment_id IN (
      SELECT a.id FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      WHERE d.user_id = auth.uid()
    )
  );

-- Prescriptions policies
CREATE POLICY "View prescriptions for involved parties" ON prescriptions FOR SELECT
  USING (
    consultation_id IN (
      SELECT c.id FROM consultations c
      JOIN appointments a ON c.appointment_id = a.id
      LEFT JOIN doctors d ON a.doctor_id = d.id
      WHERE a.patient_id = auth.uid() OR d.user_id = auth.uid()
    ) OR get_user_role() = 'admin'
  );
CREATE POLICY "Doctors manage prescriptions" ON prescriptions FOR ALL
  USING (
    consultation_id IN (
      SELECT c.id FROM consultations c
      JOIN appointments a ON c.appointment_id = a.id
      JOIN doctors d ON a.doctor_id = d.id
      WHERE d.user_id = auth.uid()
    )
  );

-- Storage bucket for avatars
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Avatar images are publicly accessible" ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');
CREATE POLICY "Users can upload own avatar" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can update own avatar" ON storage.objects FOR UPDATE
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Auto-create profile trigger (for auth signups)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_role_value user_role;
  meta_role TEXT;
BEGIN
  meta_role := NULLIF(TRIM(NEW.raw_user_meta_data->>'role'), '');

  IF meta_role IS NOT NULL AND meta_role IN ('admin', 'doctor', 'patient') THEN
    user_role_value := meta_role::user_role;
  ELSE
    user_role_value := 'patient';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, role, phone)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''), 'User'),
    user_role_value,
    NULLIF(TRIM(NEW.raw_user_meta_data->>'phone'), '')
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Seed admin user (create via Supabase Auth first, then run):
-- UPDATE profiles SET role = 'admin' WHERE email = 'admin@mindcare.com';
