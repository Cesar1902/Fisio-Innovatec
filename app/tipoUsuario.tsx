import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  
} from 'react-native';
import { useRouter } from 'expo-router';
import { User, Stethoscope } from 'lucide-react-native';

export default function UserTypeScreen() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Image
          source={{
            uri: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=2070&auto=format&fit=crop',
            
          }}
          style={styles.headerImage}
          //blurRadius = {2}
            />
        <View style={styles.overlay} />
        <View style={styles.headerContent}>
          <Text style={styles.title}>Bienvenido a FisioVital</Text>
          <Text style={styles.subtitle}>¿Cómo deseas ingresar?</Text>
        </View>
      </View>

      <View style={styles.content}>
        <TouchableOpacity
          style={styles.userTypeButton}
          onPress={() => router.push('/auth/login?userType=patient')}
        >
          <User size={48} color="#0EA5E9" />
          <Text style={styles.userTypeTitle}>Soy Paciente</Text>
          <Text style={styles.userTypeDescription}>
            Recibe atención personalizada y seguimiento de tu progreso
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.userTypeButton}
          onPress={() => router.push('/auth/login?userType=physiotherapist')}
        >
          <Stethoscope size={48} color="#0EA5E9" />
          <Text style={styles.userTypeTitle}>Soy Fisioterapeuta</Text>
          <Text style={styles.userTypeDescription}>
            Gestiona tus pacientes y brinda atención profesional
          </Text>
        </TouchableOpacity>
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
    height: 300,
    position: 'relative',
  },
  headerImage: {
    width: '100%',
    height: '100%',
    marginTop: -20,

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
  content: {
    flex: 1,
    padding: 20,
    marginTop: -20,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    gap: 20,
  },
  userTypeButton: {
    backgroundColor: '#F0F9FF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0F2FE',
  },
  userTypeTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 16,
    marginBottom: 8,
  },
  userTypeDescription: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
});
