import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Image,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ChevronLeft,
  Bell,
  Shield,
  Moon,
  Globe,
  Clock,
  Building2,
  Calendar,
  MessageSquare,
  Users,
  X,
  Camera,
  Fingerprint,
  LogOut,
  Trash2,
} from 'lucide-react-native';
import PasswordChangeModal from '../components/PasswordChangeModal';

export default function PhysioSettingsScreen() {
  const router = useRouter();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [appointmentReminders, setAppointmentReminders] = useState(false);
  const [patientUpdates, setPatientUpdates] = useState(false);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);
  const [biometricsEnabled, setBiometricsEnabled] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
   const [showDeleteAccount, setShowDeleteAccount] = useState(false);
  const [profileData, setProfileData] = useState({
    name: 'Dr. Gabriel Sánchez',
    specialty: 'Rehabilitación Deportiva',
    email: 'gabriel.sanchez@clinica.com',
    phone: '+1234567890',
    clinic: 'Clínica San Rafael',
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=200&auto=format&fit=crop'
  });

const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que deseas cerrar sesión?',
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: () => router.replace('/')
        }
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Eliminar Cuenta',
      '¿Estás seguro que deseas eliminar tu cuenta? Esta acción no se puede deshacer.',
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            setShowDeleteAccount(false);
            router.replace('/');
          }
        }
      ]
    );
  };
  
  const renderEditProfileModal = () => (
    <Modal
      visible={showEditProfile}
      animationType="slide"
      onRequestClose={() => setShowEditProfile(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowEditProfile(false)}>
            <X size={24} color="#64748B" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Editar Perfil Profesional</Text>
          <TouchableOpacity onPress={() => setShowEditProfile(false)}>
            <Text style={styles.saveButton}>Guardar</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: profileData.image }}
              style={styles.profileImage}
            />
            <TouchableOpacity style={styles.cameraButton}>
              <Camera size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nombre completo</Text>
            <TextInput
              style={styles.input}
              value={profileData.name}
              onChangeText={(text) => setProfileData({ ...profileData, name: text })}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Especialidad</Text>
            <TextInput
              style={styles.input}
              value={profileData.specialty}
              onChangeText={(text) => setProfileData({ ...profileData, specialty: text })}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Clínica o Centro Médico</Text>
            <TextInput
              style={styles.input}
              value={profileData.clinic}
              onChangeText={(text) => setProfileData({ ...profileData, clinic: text })}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Correo electrónico</Text>
            <TextInput
              style={styles.input}
              value={profileData.email}
              onChangeText={(text) => setProfileData({ ...profileData, email: text })}
              keyboardType="email-address"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Teléfono</Text>
            <TextInput
              style={styles.input}
              value={profileData.phone}
              onChangeText={(text) => setProfileData({ ...profileData, phone: text })}
              keyboardType="phone-pad"
            />
          </View>
        </ScrollView>
      </View>
    </Modal>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft size={24} color="#0EA5E9" />
          </TouchableOpacity>
          <Text style={styles.title}>Configuración</Text>
          <View style={{ width: 24 }} />
        </View>
      </View>

      <ScrollView style={styles.content}>
        <TouchableOpacity
          style={styles.profileSection}
          onPress={() => setShowEditProfile(true)}
        >
          <Image
            source={{ uri: profileData.image }}
            style={styles.profileImage}
          />
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{profileData.name}</Text>
            <Text style={styles.profileSpecialty}>{profileData.specialty}</Text>
            <Text style={styles.profileClinic}>{profileData.clinic}</Text>
          </View>
          <ChevronLeft size={20} color="#94A3B8" style={{ transform: [{ rotate: '180deg' }] }} />
        </TouchableOpacity>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notificaciones</Text>
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Bell size={24} color="#0EA5E9" />
              <Text style={styles.settingText}>Notificaciones generales</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#CBD5E1', true: '#0EA5E9' }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Calendar size={24} color="#0EA5E9" />
              <Text style={styles.settingText}>Recordatorios de citas</Text>
            </View>
            <Switch
              value={appointmentReminders}
              onValueChange={setAppointmentReminders}
              trackColor={{ false: '#CBD5E1', true: '#0EA5E9' }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Users size={24} color="#0EA5E9" />
              <Text style={styles.settingText}>Actualizaciones de pacientes</Text>
            </View>
            <Switch
              value={patientUpdates}
              onValueChange={setPatientUpdates}
              trackColor={{ false: '#CBD5E1', true: '#0EA5E9' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Configuración de la Consulta</Text>
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Clock size={24} color="#0EA5E9" />
              <Text style={styles.settingText}>Horarios de atención</Text>
            </View>
            <ChevronLeft size={20} color="#94A3B8" style={{ transform: [{ rotate: '180deg' }] }} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Building2 size={24} color="#0EA5E9" />
              <Text style={styles.settingText}>Información de la clínica</Text>
            </View>
            <ChevronLeft size={20} color="#94A3B8" style={{ transform: [{ rotate: '180deg' }] }} />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Apariencia</Text>
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Moon size={24} color="#0EA5E9" />
              <Text style={styles.settingText}>Modo oscuro</Text>
            </View>
            <Switch
              value={darkModeEnabled}
              onValueChange={setDarkModeEnabled}
              trackColor={{ false: '#CBD5E1', true: '#0EA5E9' }}
              thumbColor="#FFFFFF"
            />
          </View>
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Globe size={24} color="#0EA5E9" />
              <Text style={styles.settingText}>Idioma</Text>
            </View>
            <View style={styles.settingValue}>
              <Text style={styles.settingValueText}>Español</Text>
              <ChevronLeft size={20} color="#94A3B8" style={{ transform: [{ rotate: '180deg' }] }} />
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacidad y Seguridad</Text>
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => setShowPasswordChange(true)}
          >
            <View style={styles.settingInfo}>
              <Shield size={24} color="#0EA5E9" />
              <Text style={styles.settingText}>Cambiar contraseña</Text>
            </View>
            <ChevronLeft size={20} color="#94A3B8" style={{ transform: [{ rotate: '180deg' }] }} />
          </TouchableOpacity>
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Fingerprint size={24} color="#0EA5E9" />
              <Text style={styles.settingText}>Autenticación biométrica</Text>
            </View>
            <Switch
              value={biometricsEnabled}
              onValueChange={setBiometricsEnabled}
              trackColor={{ false: '#CBD5E1', true: '#0EA5E9' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>
         <View style={styles.dangerSection}>
          <TouchableOpacity
            style={styles.logoutButton}
              onPress={handleLogout}

          >
            <LogOut size={24} color="#EF4444" />
            <Text style={styles.logoutText}>Cerrar Sesión</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.deleteAccountButton}
            onPress={handleDeleteAccount}
          >
            <Trash2 size={24} color="#EF4444" />
            <Text style={styles.deleteAccountText}>Eliminar cuenta</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {renderEditProfileModal()}
      <PasswordChangeModal 
        visible={showPasswordChange}
        onClose={() => setShowPasswordChange(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  content: {
    flex: 1,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginBottom: 20,
  },
  profileImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  profileSpecialty: {
    fontSize: 14,
    color: '#0EA5E9',
    marginBottom: 2,
  },
  profileClinic: {
    fontSize: 14,
    color: '#64748B',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingText: {
    fontSize: 16,
    color: '#0F172A',
  },
  settingValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingValueText: {
    fontSize: 16,
    color: '#64748B',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0F172A',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0EA5E9',
  },
  modalContent: {
    padding: 20,
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: '35%',
    backgroundColor: '#0EA5E9',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#0F172A',
  },
  dangerSection: {
    padding: 20,
    gap: 12,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
  },
  deleteAccountButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  deleteAccountText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
  },
});