import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  User,
  Mail,
  Lock,
  Phone,
  Calendar,
  Weight,
  Weight as Height,
  ChevronLeft,
  Stethoscope,
  Building2,
  GraduationCap,
  Award,
} from 'lucide-react-native';
import { supabase } from '../../lib/supabase';
import { Alert } from 'react-native';

/*interface FormData {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  dateOfBirth: string;
  // Patient specific fields
  weight?: string;
  height?: string;
  // Physiotherapist specific fields
  specialization?: string;
  licenseNumber?: string;
  clinic?: string;
  experience?: string;
}*/

export default function RegisterScreen() {
  const router = useRouter();
  const { userType } = useLocalSearchParams<{ userType: string }>();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    dateOfBirth: '',
    weight: '',
    height: '',
    specialization: '',
    licenseNumber: '',
    clinic: '',
    experience: '',
  });

  const updateForm = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRegister = async () => {
    const { email, password } = formData;

    // 1. Crear usuario en auth
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (signUpError) {
      Alert.alert('Error al registrarse', signUpError.message);
      return;
    }

    const userId = data.user?.id;
    if (!userId) {
      Alert.alert('Error', 'No se pudo obtener el ID del usuario.');
      return;
    }

    // 2. Crear perfil en tabla profiles
    const profile = {
      id: userId,
      email: formData.email,
      full_name: formData.fullName,
      phone: formData.phone,
      date_of_birth: formData.dateOfBirth,
      user_type: userType,
      ...(userType === 'patient'
        ? {
            weight: formData.weight,
            height: formData.height,
          }
        : {
            specialization: formData.specialization,
            license_number: formData.licenseNumber,
            clinic: formData.clinic,
            experience: formData.experience,
          }),
    };

    const { error: insertError } = await supabase
      .from('profiles')
      .insert([profile]);

    if (insertError) {
      Alert.alert('Error al guardar perfil', insertError.message);
      return;
    }

    Alert.alert(
      'Registro exitoso',
      'Revisa tu correo para confirmar tu cuenta.'
    );
    router.replace(`/auth/login?userType=${userType}`);
  };

  const renderBasicInfo = () => (
    <>
      <Text style={styles.stepTitle}>Información Básica</Text>
      <View style={styles.inputGroup}>
        <User size={20} color="#94A3B8" />
        <TextInput
          style={styles.input}
          placeholder="Nombre Completo"
          value={formData.fullName}
          onChangeText={(value) => updateForm('fullName', value)}
        />
      </View>

      <View style={styles.inputGroup}>
        <Mail size={20} color="#94A3B8" />
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={formData.email}
          onChangeText={(value) => updateForm('email', value)}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <View style={styles.inputGroup}>
        <Lock size={20} color="#94A3B8" />
        <TextInput
          style={styles.input}
          placeholder="Contraseña"
          value={formData.password}
          onChangeText={(value) => updateForm('password', value)}
          secureTextEntry
        />
      </View>

      <TouchableOpacity style={styles.nextButton} onPress={() => setStep(2)}>
        <Text style={styles.buttonText}>Siguiente</Text>
      </TouchableOpacity>
    </>
  );

  const renderPatientDetails = () => (
    <>
      <Text style={styles.stepTitle}>Detalles personales</Text>
      <View style={styles.inputGroup}>
        <Phone size={20} color="#94A3B8" />
        <TextInput
          style={styles.input}
          placeholder="Número de teléfono"
          value={formData.phone}
          onChangeText={(value) => updateForm('phone', value)}
          keyboardType="phone-pad"
        />
      </View>

      <View style={styles.inputGroup}>
        <Calendar size={20} color="#94A3B8" />
        <TextInput
          style={styles.input}
          placeholder="Fecha de Nacimiento (DD/MM/YYYY)"
          value={formData.dateOfBirth}
          onChangeText={(value) => updateForm('dateOfBirth', value)}
        />
      </View>

      <View style={styles.row}>
        <View style={[styles.inputGroup, styles.halfInput]}>
          <Weight size={20} color="#94A3B8" />
          <TextInput
            style={styles.input}
            placeholder="Peso (kg)"
            value={formData.weight}
            onChangeText={(value) => updateForm('weight', value)}
            keyboardType="numeric"
          />
        </View>

        <View style={[styles.inputGroup, styles.halfInput]}>
          <Height size={20} color="#94A3B8" />
          <TextInput
            style={styles.input}
            placeholder="Altura (cm)"
            value={formData.height}
            onChangeText={(value) => updateForm('height', value)}
            keyboardType="numeric"
          />
        </View>
      </View>

      <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
        <Text style={styles.buttonText}>Crear cuenta</Text>
      </TouchableOpacity>
    </>
  );

  const renderPhysiotherapistDetails = () => (
    <>
      <Text style={styles.stepTitle}>Información Profesional</Text>
      <View style={styles.inputGroup}>
        <Phone size={20} color="#94A3B8" />
        <TextInput
          style={styles.input}
          placeholder="Número de teléfono"
          value={formData.phone}
          onChangeText={(value) => updateForm('phone', value)}
          keyboardType="phone-pad"
        />
      </View>

      <View style={styles.inputGroup}>
        <Award size={20} color="#94A3B8" />
        <TextInput
          style={styles.input}
          placeholder="Número de Licencia Profesional"
          value={formData.licenseNumber}
          onChangeText={(value) => updateForm('licenseNumber', value)}
        />
      </View>

      <View style={styles.inputGroup}>
        <GraduationCap size={20} color="#94A3B8" />
        <TextInput
          style={styles.input}
          placeholder="Especialización"
          value={formData.specialization}
          onChangeText={(value) => updateForm('specialization', value)}
        />
      </View>

      <View style={styles.inputGroup}>
        <Building2 size={20} color="#94A3B8" />
        <TextInput
          style={styles.input}
          placeholder="Clínica o Lugar de Trabajo"
          value={formData.clinic}
          onChangeText={(value) => updateForm('clinic', value)}
        />
      </View>

      <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
        <Text style={styles.buttonText}>Crear cuenta</Text>
      </TouchableOpacity>
    </>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => (step === 1 ? router.back() : setStep(step - 1))}
        >
          <ChevronLeft size={24} color="#0EA5E9" />
        </TouchableOpacity>
        <Text style={styles.title}>Crear Cuenta</Text>
        <Text style={styles.subtitle}>
          {userType === 'physiotherapist'
            ? 'Únete a nuestra red de profesionales'
            : 'Comienza tu camino hacia la recuperación'}
        </Text>
      </View>

      <View style={styles.stepsContainer}>
        <View style={[styles.step, step >= 1 && styles.activeStep]} />
        <View style={[styles.step, step >= 2 && styles.activeStep]} />
      </View>

      <View style={styles.form}>
        {step === 1 && renderBasicInfo()}
        {step === 2 && userType === 'patient' && renderPatientDetails()}
        {step === 2 &&
          userType === 'physiotherapist' &&
          renderPhysiotherapistDetails()}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F9FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#64748B',
  },
  stepsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 24,
  },
  step: {
    width: 32,
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
  },
  activeStep: {
    backgroundColor: '#0EA5E9',
  },
  form: {
    padding: 20,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 24,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    marginLeft: 12,
    fontSize: 16,
    color: '#0F172A',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  nextButton: {
    backgroundColor: '#0EA5E9',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  registerButton: {
    backgroundColor: '#0EA5E9',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
