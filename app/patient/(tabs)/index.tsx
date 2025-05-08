import { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image, Modal, TextInput } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { 
  Clock, 
  Bell, 
  ArrowRight, 
  CircleUser as UserCircle2, 
  X,
  Activity,
  Calendar,
  MessageSquare,
  ChartBar as BarChart2,
  Plus
} from 'lucide-react-native';
import { supabase } from '../../../lib/supabase';

export default function PatientHomeScreen() {
   const router = useRouter();
  const { unlinked } = useLocalSearchParams();
  const [showAddPhysio, setShowAddPhysio] = useState(false);
  const [accessCode, setAccessCode] = useState('');
  const [error, setError] = useState('');
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error) throw error;
        setUserProfile(profile);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const [myPhysiotherapist, setMyPhysiotherapist] = useState({
    id: '1',
    name: 'Gabriel Sánchez',
    specialization: 'Rehabilitación Deportiva',
    experience: '5 años de experiencia',
    rating: '4.9',
    totalPatients: '120',
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=200&auto=format&fit=crop',
  });

useEffect(() => {
  if (unlinked === '1') {
    // Aquí podrías borrar el fisioterapeuta del estado o del storage si lo tienes
    setMyPhysiotherapist(null); // Este sería tu estado del fisio asignado
  }
}, [unlinked]);
 
  // Mock data - In a real app, this would come from your backend

  const quickActions = [
    {
      icon: Calendar,
      title: 'Agendar Cita',
      route: '/patient/appointments/new',
      color: '#0EA5E9',
    },
    {
      icon: Activity,
      title: 'Registrar Dolor',
      route: '/patient/pain-log',
      color: '#EF4444',
    },
  ];

  const handleAddPhysio = () => {
    if (accessCode.trim().toUpperCase() === 'WEBIN') {
      setMyPhysiotherapist({
        id: '1',
        name: 'Dr. Gabriel Sánchez',
        specialization: 'Rehabilitación Deportiva',
        experience: '5 años de experiencia',
        rating: '4.9',
        totalPatients: '120',
        image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=200&auto=format&fit=crop',
      });
      setShowAddPhysio(false);
      setAccessCode('');
      setError('');
    } else {
      setError('Código inválido. Por favor intenta nuevamente.');
    }
  };

  const renderAddPhysioModal = () => (
    <Modal
      visible={showAddPhysio}
      transparent
      animationType="fade"
      onRequestClose={() => setShowAddPhysio(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Agregar Fisioterapeuta</Text>
            <TouchableOpacity
              onPress={() => setShowAddPhysio(false)}
              style={styles.closeButton}
            >
              <X size={24} color="#64748B" />
            </TouchableOpacity>
          </View>

          <Text style={styles.modalDescription}>
            Ingresa el código de acceso proporcionado por tu fisioterapeuta para vincularlo a tu cuenta.
          </Text>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Código de acceso"
              value={accessCode}
              onChangeText={(text) => {
                setAccessCode(text);
                setError('');
              }}
              autoCapitalize="characters"
              maxLength={6}
            />
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddPhysio}
          >
            <Text style={styles.addButtonText}>Agregar Fisioterapeuta</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>👋 ¡Hola, {userProfile?.full_name}!</Text>
            <Text style={styles.subGreeting}>¿Cómo te sientes hoy?</Text>
          </View>
          <TouchableOpacity 
            style={styles.notificationButton}
            onPress={() => router.push('/notifications')}
          >
            <Bell size={24} color="#06B6D4" />
            <View style={styles.notificationBadge} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.quickActionsContainer}>
        {quickActions.map((action, index) => (
          <TouchableOpacity
            key={index}
            style={styles.quickActionButton}
            onPress={() => router.push(action.route)}
          >
            <View style={[styles.actionIcon, { backgroundColor: `${action.color}15` }]}>
              <action.icon size={24} color={action.color} />
            </View>
            <Text style={styles.actionText}>{action.title}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.progressSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Tu progreso</Text>
          <TouchableOpacity onPress={() => router.push('/patient/progress')}>
            <Text style={styles.seeAllText}>Ver detalles</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.progressCard}>
          <View style={styles.progressItem}>
            <Activity size={24} color="#0EA5E9" />
            <Text style={styles.progressNumber}>85%</Text>
            <Text style={styles.progressLabel}>Progreso general</Text>
          </View>
          <View style={styles.progressDivider} />
          <View style={styles.progressItem}>
            <Calendar size={24} color="#0EA5E9" />
            <Text style={styles.progressNumber}>8</Text>
            <Text style={styles.progressLabel}>Citas completadas</Text>
          </View>
        </View>
      </View>

      <View style={styles.nextAppointment}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Próxima cita</Text>
          <TouchableOpacity onPress={() => router.push('/patient/appointments')}>
            <Text style={styles.seeAllText}>Ver todas</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity 
          style={styles.appointmentCard}
          onPress={() => router.push('/patient/appointments')}
        >
          <View style={styles.appointmentInfo}>
            <View style={styles.appointmentTimeContainer}>
              <Text style={styles.appointmentTime}>15:00</Text>
              <Text style={styles.appointmentDate}>Hoy</Text>
            </View>
            <View style={styles.appointmentDivider} />
            <View style={styles.appointmentDetails}>
              <Text style={styles.appointmentType}>Consulta de Seguimiento</Text>
              <View style={styles.therapistRow}>
                <Image 
                  source={{ uri: myPhysiotherapist?.image }}
                  style={styles.smallTherapistImage}
                />
                <Text style={styles.therapistName}>{myPhysiotherapist?.name}</Text>
              </View>
            </View>
          </View>
          <ArrowRight size={20} color="#94A3B8" />
        </TouchableOpacity>
      </View>

      <View style={styles.exerciseSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Ejercicios pendientes</Text>
          <TouchableOpacity onPress={() => router.push('/patient/exercises')}>
            <Text style={styles.seeAllText}>Ver todo</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {[
            {
              name: 'Estiramiento de hombros',
              time: '15 mins',
              progress: 0,
              image: 'https://images.unsplash.com/photo-1576678927484-cc907957088c?q=80&w=200&auto=format&fit=crop'
            },
            {
              name: 'Flexión de rodilla',
              time: '10 mins',
              progress: 30,
              image: 'https://images.unsplash.com/photo-1597452485669-2c7bb5fef90d?q=80&w=200&auto=format&fit=crop'
            }
          ].map((exercise, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.exerciseCard}
              onPress={() => router.push('/patient/exercises')}
            >
              <Image 
                source={{ uri: exercise.image }}
                style={styles.exerciseImage}
              />
              <View style={styles.exerciseInfo}>
                <Text style={styles.exerciseName}>{exercise.name}</Text>
                <Text style={styles.exerciseTime}>{exercise.time}</Text>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill,
                      { width: `${exercise.progress}%` }
                    ]} 
                  />
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {myPhysiotherapist ? (
        <View style={styles.physioSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Tu Fisioterapeuta</Text>
            <TouchableOpacity onPress={() => router.push('/patient/physio-details')}>
              <Text style={styles.seeAllText}>Ver perfil</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.physioCard}>
            <Image 
              source={{ uri: myPhysiotherapist.image }}
              style={styles.physioImage}
            />
            <View style={styles.physioInfo}>
              <Text style={styles.physioName}>{myPhysiotherapist.name}</Text>
              <Text style={styles.physioSpecialty}>{myPhysiotherapist.specialization}</Text>
              <Text style={styles.physioExperience}>{myPhysiotherapist.experience}</Text>
              <View style={styles.physioStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{myPhysiotherapist.rating}</Text>
                  <Text style={styles.statLabel}>Valoración</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{myPhysiotherapist.totalPatients}</Text>
                  <Text style={styles.statLabel}>Pacientes</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.noPhysioSection}>
          <UserCircle2 size={48} color="#94A3B8" />
          <Text style={styles.noPhysioTitle}>Sin fisioterapeuta asignado</Text>
          <Text style={styles.noPhysioDescription}>
            Agrega a tu fisioterapeuta usando el código de acceso que te proporcionó
          </Text>
          <TouchableOpacity
            style={styles.addPhysioButton}
            onPress={() => setShowAddPhysio(true)}
          >
            <Text style={styles.addPhysioButtonText}>Agregar Fisioterapeuta</Text>
          </TouchableOpacity>
        </View>
      )}
      
      {renderAddPhysioModal()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#0EA5E9',
    paddingTop: 60,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subGreeting: {
    fontSize: 16,
    color: '#E0F2FE',
  },
  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  quickActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 20,
    gap: 12,
    marginTop: -30,
  },
  quickActionButton: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
  },
  seeAllText: {
    fontSize: 14,
    color: '#0EA5E9',
    fontWeight: '500',
  },
  physioSection: {
    padding: 20,
  },
  physioCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    gap: 16,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  physioImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  physioInfo: {
    flex: 1,
  },
  physioName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  physioSpecialty: {
    fontSize: 14,
    color: '#0EA5E9',
    marginBottom: 4,
  },
  physioExperience: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 12,
  },
  physioStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  statDivider: {
    width: 1,
    height: '100%',
    backgroundColor: '#E2E8F0',
    marginHorizontal: 12,
  },
  noPhysioSection: {
    margin: 20,
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    alignItems: 'center',
    gap: 12,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  noPhysioTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
  },
  noPhysioDescription: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 8,
  },
  addPhysioButton: {
    backgroundColor: '#0EA5E9',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  addPhysioButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  nextAppointment: {
    padding: 20,
  },
  appointmentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  appointmentInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  appointmentTimeContainer: {
    alignItems: 'center',
    marginRight: 16,
  },
  appointmentTime: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0EA5E9',
  },
  appointmentDate: {
    fontSize: 14,
    color: '#64748B',
  },
  appointmentDivider: {
    width: 1,
    height: '100%',
    backgroundColor: '#E2E8F0',
    marginRight: 16,
  },
  appointmentDetails: {
    flex: 1,
  },
  appointmentType: {
    fontSize: 16,
    fontWeight: '500',
    color: '#0F172A',
    marginBottom: 8,
  },
  therapistRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  smallTherapistImage: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
  },
  therapistName: {
    fontSize: 14,
    color: '#64748B',
  },
  exerciseSection: {
    padding: 20,
  },
  exerciseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginRight: 16,
    width: 200,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
  },
  exerciseImage: {
    width: '100%',
    height: 120,
  },
  exerciseInfo: {
    padding: 16,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#0F172A',
    marginBottom: 4,
  },
  exerciseTime: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#0EA5E9',
    borderRadius: 2,
  },
  progressSection: {
    padding: 20,
    paddingBottom: 40,
  },
  progressCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  progressItem: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  progressDivider: {
    width: 1,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 20,
  },
  progressNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0EA5E9',
  },
  progressLabel: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '100%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0F172A',
  },
  closeButton: {
    padding: 4,
  },
  modalDescription: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 24,
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 24,
  },
  input: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#0F172A',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 14,
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: '#0EA5E9',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});