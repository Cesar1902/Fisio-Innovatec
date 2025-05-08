import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
} from 'react-native';
import { Link, useRouter, useLocalSearchParams } from 'expo-router';
import {
  Mail,
  Lock,
  ArrowRight,
  CircleUser as UserCircle2,
  Stethoscope,
} from 'lucide-react-native';
import { supabase } from '../../lib/supabase'; // Ajusta el path si es necesario

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();
  const { userType } = useLocalSearchParams<{ userType: string }>();

  const handleLogin = async () => {
    try {
      const { data: authData, error: loginError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (loginError) {
        console.error('Error al iniciar sesión:', loginError.message);
        return;
      }

      const userId = authData.user?.id;

      if (!userId) {
        console.error('No se obtuvo el ID del usuario');
        return;
      }

      // Traer datos del perfil
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileError) {
        console.error('Error al obtener perfil:', profileError.message);
        return;
      }

      // Redirigir según tipo de usuario
      if (profile.user_type === 'physiotherapist') {
        router.replace('/(tabs)');
      } else {
        router.replace('/patient');
      }
    } catch (err) {
      console.error('Error inesperado al iniciar sesión:', err);
    }
  };

  const getHeaderImage = () => {
    if (userType === 'physiotherapist') {
      return 'https://i.postimg.cc/V6Q5PZ6v/Whats-App-Image-2025-05-06-at-10-05-10-PM.jpg';
    }
    return 'https://i.postimg.cc/xCx4Fr8W/Chat-GPT-Image-6-may-2025-21-47-47.png';
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.header}>
        <Image source={{ uri: getHeaderImage() }} style={styles.headerImage} />
        <View style={styles.overlay} />
        <View style={styles.headerContent}>
          <Text style={styles.title}>Bienvenido de vuelta</Text>
          <Text style={styles.subtitle}>
            {userType === 'physiotherapist'
              ? 'Continúa ayudando a tus pacientes'
              : 'Continua con tu recuperación, un paso a la vez'}
          </Text>
        </View>
      </View>

      <View style={styles.form}>
        <View style={styles.userTypeIndicator}>
          {userType === 'physiotherapist' ? (
            <Stethoscope size={32} color="#0EA5E9" />
          ) : (
            <UserCircle2 size={32} color="#0EA5E9" />
          )}
          <Text style={styles.userTypeText}>
            {userType === 'physiotherapist' ? 'Fisioterapeuta' : 'Paciente'}
          </Text>
        </View>

        <View style={styles.inputContainer}>
          <Mail size={20} color="#94A3B8" />
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputContainer}>
          <Lock size={20} color="#94A3B8" />
          <TextInput
            style={styles.input}
            placeholder="Contraseña"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <Link href="/auth/forgot-password" style={styles.forgotPassword}>
          ¿Olvidaste tu contraseña?
        </Link>

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>Iniciar Sesión</Text>
          <ArrowRight size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.registerContainer}>
          <Text style={styles.registerText}>¿No tienes una cuenta? </Text>
          <Link
            href={`/auth/register?userType=${userType}`}
            style={styles.registerLink}
          >
            Registrarse
          </Link>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  contentContainer: {
    flexGrow: 1,
  },
  header: {
    height: 300,
    position: 'relative',
  },
  headerImage: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(14, 165, 233, 0.7)',
  },
  headerContent: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  form: {
    flex: 1,
    padding: 20,
    marginTop: -20,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  userTypeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 24,
    backgroundColor: '#F0F9FF',
    padding: 16,
    borderRadius: 12,
  },
  userTypeText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0EA5E9',
  },
  inputContainer: {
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
  forgotPassword: {
    alignSelf: 'flex-end',
    color: '#0EA5E9',
    fontSize: 14,
    marginBottom: 24,
  },
  loginButton: {
    backgroundColor: '#0EA5E9',
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  registerText: {
    color: '#64748B',
    fontSize: 14,
  },
  registerLink: {
    color: '#0EA5E9',
    fontSize: 14,
    fontWeight: '600',
  },
});
