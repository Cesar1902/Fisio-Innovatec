import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Modal,
  TextInput,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Bell, ArrowRight, CircleUser as UserCircle2, X, Activity, Calendar, MessageSquare, ChartBar as BarChart2, Plus, UserPlus, ChartBar, Clock, ChevronRight } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';

export default function HomeScreen() {
  const router = useRouter();
  const [notes, setNotes] = useState([]);
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [showInput, setShowInput] = useState(false);
  const [newNote, setNewNote] = useState('');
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

  const nextAppointment = {
    time: '10:00',
    patient: 'Luis Mena',
    reason: 'Evaluación de tobillo',
    image:
      'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=200&auto=format&fit=crop',
  };

  const dailySummary = {
    total: 5,
    completed: 2,
    cancelled: 1,
  };

  const recentPatients = [
    {
      id: '1',
      name: 'Ana García',
      lastVisit: '2 días atrás',
      nextAppointment: 'Mañana 15:00',
      image:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop',
    },
    {
      id: '2',
      name: 'Carlos Ruiz',
      lastVisit: '3 días atrás',
      nextAppointment: 'Viernes 11:30',
      image:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
    },
    {
      id: '3',
      name: 'María Torres',
      lastVisit: '5 días atrás',
      nextAppointment: 'Lunes 09:00',
      image:
        'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&auto=format&fit=crop',
    },
  ];

  const quickActions = [
    {
      icon: Calendar,
      title: 'Nueva Cita',
      route: '/appointments/new',
      color: '#0EA5E9',
    },
    {
      icon: UserPlus,
      title: 'Nuevo Paciente',
      route: '/medical-history/details',
      color: '#10B981',
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>👋 ¡Hola, {userProfile?.full_name || 'Doctor'}!</Text>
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

      <View style={styles.content}>
        <TouchableOpacity
          style={styles.nextAppointmentCard}
          onPress={() => router.push('/appointments')}
        >
          <View style={styles.cardHeader}>
            <Clock size={20} color="#0EA5E9" />
            <Text style={styles.cardTitle}>Próxima cita</Text>
          </View>
          <View style={styles.appointmentInfo}>
            <Image
              source={{ uri: nextAppointment.image }}
              style={styles.patientImage}
            />
            <View style={styles.appointmentDetails}>
              <Text style={styles.appointmentTime}>{nextAppointment.time}</Text>
              <Text style={styles.patientName}>{nextAppointment.patient}</Text>
              <Text style={styles.appointmentReason}>
                {nextAppointment.reason}
              </Text>
            </View>
            <ChevronRight size={20} color="#94A3B8" />
          </View>
        </TouchableOpacity>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>📆 Resumen del día</Text>
          <View style={styles.summaryContent}>
            <Text style={styles.summaryText}>
              {dailySummary.total} citas programadas
            </Text>
            <Text style={styles.summaryText}>
              {dailySummary.completed} completadas | {dailySummary.cancelled}{' '}
              cancelada
            </Text>
          </View>
        </View>
        <View style={styles.quickActionsSection}>
          <Text style={styles.sectionTitle}>Acceso Rápido</Text>
          <View style={styles.quickActionsGrid}>
            {quickActions.map((action, index) => (
              <TouchableOpacity
                key={index}
                style={styles.quickActionButton}
                onPress={() => router.push(action.route)}
              >
                <View
                  style={[
                    styles.actionIcon,
                    { backgroundColor: `${action.color}15` },
                  ]}
                >
                  <action.icon size={24} color={action.color} />
                </View>
                <Text style={styles.actionText}>{action.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.notesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📌 Notas</Text>
            <TouchableOpacity onPress={() => setShowInput(true)}>
              <Plus size={20} color="#0EA5E9" />
            </TouchableOpacity>
          </View>
          {showInput && (
            <View style={styles.noteInputContainer}>
              <TextInput
                style={styles.noteInput}
                placeholder="Nueva nota"
                value={newNote}
                onChangeText={setNewNote}
                multiline
              />

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={() => {
                    if (newNote.trim() !== '') {
                      setNotes([...notes, newNote.trim()]);
                      setNewNote('');
                      setShowInput(false);
                      Keyboard.dismiss();
                    }
                  }}
                >
                  <Text style={styles.saveButtonText}>Guardar nota</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => {
                    setNewNote('');
                    setShowInput(false);
                    Keyboard.dismiss();
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          {notes.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginTop: 12 }}
              contentContainerStyle={{ paddingRight: 16 }}
            >
              {notes.map((note, index) => (
                <View
                  key={index}
                  style={[styles.noteCard, { marginRight: 12 }]}
                >
                  <Text style={styles.noteText}>{note}</Text>
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        <View style={styles.recentPatientsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🧑‍⚕️ Pacientes recientes</Text>
            <TouchableOpacity onPress={() => router.push('/patients')}>
              <Text style={styles.seeAllText}>Ver todos</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.patientsScrollView}
          >
            {recentPatients.map((patient) => (
              <TouchableOpacity
                key={patient.id}
                style={styles.patientCard}
                onPress={() => router.push(`/patients/${patient.id}`)}
              >
                <Image
                  source={{ uri: patient.image }}
                  style={styles.patientImage}
                />
                <View style={styles.patientInfo}>
                  <Text style={styles.patientName}>{patient.name}</Text>
                  <Text style={styles.patientLastVisit}>
                    Última visita: {patient.lastVisit}
                  </Text>
                  <Text style={styles.patientNextAppointment}>
                    Próxima cita: {patient.nextAppointment}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFFFFF',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  subGreeting: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 4,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#CFFAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  content: {
    padding: 20,
  },
  nextAppointmentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  appointmentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appointmentDetails: {
    flex: 1,
    marginLeft: 12,
  },
  appointmentTime: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0EA5E9',
    marginBottom: 4,
  },
  appointmentReason: {
    fontSize: 14,
    color: '#64748B',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 12,
  },
  summaryContent: {
    gap: 4,
  },
  summaryText: {
    fontSize: 14,
    color: '#64748B',
  },
  quickActionsSection: {
    marginBottom: 16,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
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
  notesSection: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  addNoteCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
  },
  addNoteText: {
    fontSize: 14,
    color: '#94A3B8',
  },
  recentPatientsSection: {
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    color: '#0EA5E9',
    fontWeight: '500',
  },
  patientsScrollView: {
    marginTop: 12,
  },
  patientCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginRight: 12,
    width: 280,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  patientImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginBottom: 12,
  },
  patientInfo: {
    gap: 4,
  },
  patientName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  patientLastVisit: {
    fontSize: 14,
    color: '#64748B',
  },
  patientNextAppointment: {
    fontSize: 14,
    color: '#0EA5E9',
  },
  saveNoteButton: {
    backgroundColor: '#0EA5E9',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveNoteButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  noteText: {
    fontSize: 14,
    color: '#334155',
  },
  noteInputContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginRight: 12,
    width: 220,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  notePrompt: {
    fontSize: 14,
    marginBottom: 4,
    color: '#64748B',
  },
  noteInput: {
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
    minHeight: 60,
    marginBottom: 8,
    textAlignVertical: 'top',
  },
  noteCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    width: 220,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  saveButton: {
    backgroundColor: '#0EA5E9',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  cancelButton: {
    backgroundColor: '#E5E7EB',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  cancelButtonText: {
    color: '#374151',
    fontWeight: 'bold',
  },
});