import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { format, addDays, startOfWeek, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import React from 'react';
import { supabase } from '@/lib/supabase';
import {
  X,
  Clock,
  User,
  MapPin,
  Video,
  AlertCircle as AlertCircleIcon,
  CalendarX,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function AppointmentsScreen() {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAppointmentDetails, setShowAppointmentDetails] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const startRange = addDays(startOfWeek(selectedDate, { locale: es }), -7);
  const endRange = addDays(startRange, 20);

  const fetchAppointments = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        Alert.alert('Error', 'Usuario no  autenticado');
        return;
      }

      const { data, error } = await supabase
        .from('citas')
        .select('*')
        .eq('fisioterapeuta_id', user.id)
        .gte('fecha_hora', startRange.toISOString())
        .lte('fecha_hora', endRange.toISOString())
        .order('fecha_hora', { ascending: true });

      if (error) throw error;

      
      const groupedAppointments = data.reduce((groups, appointment) => {
        const date = format(parseISO(appointment.fecha_hora), 'yyyy-MM-dd');
        if (!groups[date]) {
          groups[date] = [];
        }
        groups[date].push({
          ...appointment,
          time: format(parseISO(appointment.fecha_hora), 'HH:mm'),
        });
        return groups;
      }, {});

      setAppointments(groupedAppointments);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      Alert.alert('Error', 'No se pudieron cargar las citas');
    }
  };
  useFocusEffect(
    useCallback(() => {
      const fetchIfNeeded = async () => {
        const dateKey = format(selectedDate, 'yyyy-MM-dd');
        if (!appointments[dateKey]) {
          await fetchAppointments();
        }
      };

      fetchIfNeeded();
    }, [selectedDate, appointments, fetchAppointments])
  );
  const generateWeekDays = () => {
    const start = addDays(startOfWeek(selectedDate, { locale: es }), -7); //  semana antes
    return Array.from({ length: 21 }, (_, i) => addDays(start, i)); // 21 días
  };

  const weekDays = generateWeekDays();

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAppointments();
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const handleCancelAppointment = () => {
    Alert.alert(
      'Cancelar Cita',
      '¿Estás seguro que deseas cancelar esta cita?',
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Sí, Cancelar',
          style: 'destructive',
          onPress: () => {
            setShowAppointmentDetails(false);
            Alert.alert(
              'Cita cancelada',
              'La cita ha sido cancelada exitosamente'
            );
          },
        },
      ]
    );
  };

  const handleRescheduleAppointment = () => {
    Alert.alert(
      'Próximamente',
      'La funcionalidad de reprogramación estará disponible pronto'
    );
  };

  const renderAppointmentDetailsModal = () => {
    if (!selectedAppointment) return null;

    return (
      <Modal
        visible={showAppointmentDetails}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAppointmentDetails(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.detailsModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detalles de la Cita</Text>
              <TouchableOpacity
                onPress={() => setShowAppointmentDetails(false)}
                style={styles.closeButton}
              >
                <X size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.detailsContent}
              contentContainerStyle={{ paddingBottom: 40 }}
            >
              <View style={styles.detailSection}>
                <Text style={styles.detailSectionTitle}>
                  Información General
                </Text>
                <View style={styles.detailRow}>
                  <Clock size={20} color="#0EA5E9" />
                  <View style={styles.detailInfo}>
                    <Text style={styles.detailLabel}>Fecha y Hora</Text>
                    <Text style={styles.detailValue}>
                      {format(selectedAppointment.fecha_hora, "d 'de' MMMM", {
                        locale: es,
                      })}{' '}
                      - {selectedAppointment.fecha_hora}
                    </Text>
                  </View>
                </View>
                <View style={styles.detailRow}>
                  <User size={20} color="#0EA5E9" />
                  <View style={styles.detailInfo}>
                    <Text style={styles.detailLabel}>Paciente</Text>
                    <Text style={styles.detailValue}>
                      {selectedAppointment.paciente_nombre}
                    </Text>
                  </View>
                </View>
                <View style={styles.detailRow}>
                  <Clock size={20} color="#0EA5E9" />
                  <View style={styles.detailInfo}>
                    <Text style={styles.detailLabel}>Duración</Text>
                    <Text style={styles.detailValue}>
                      {selectedAppointment.duracion} min
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailSectionTitle}>
                  Detalles de la Consulta
                </Text>
                <View style={styles.detailRow}>
                  {selectedAppointment.modality === 'Virtual' ? (
                    <Video size={20} color="#0EA5E9" />
                  ) : (
                    <MapPin size={20} color="#0EA5E9" />
                  )}
                  <View style={styles.detailInfo}>
                    <Text style={styles.detailLabel}>Modalidad</Text>
                    <Text style={styles.detailValue}>
                      {selectedAppointment.modalidad}
                    </Text>
                    <Text style={styles.detailSubtext}>
                      {selectedAppointment.modalidad === 'Virtual'
                        ? selectedAppointment.meetingLink
                        : selectedAppointment.direccion}
                    </Text>
                  </View>
                </View>
                <View style={styles.detailRow}>
                  <AlertCircleIcon size={20} color="#0EA5E9" />
                  <View style={styles.detailInfo}>
                    <Text style={styles.detailLabel}>Estado</Text>
                    <View
                      style={[
                        styles.statusBadge,
                        selectedAppointment.estado === 'Confirmada'
                          ? styles.confirmedStatus
                          : styles.pendingStatus,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          selectedAppointment.estado === 'Confirmada'
                            ? styles.confirmedStatusText
                            : styles.pendingStatusText,
                        ]}
                      >
                        {selectedAppointment.estado}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {selectedAppointment.notas && (
                <View style={styles.detailSection}>
                  <Text style={styles.detailSectionTitle}>Notas</Text>
                  <Text style={styles.notes}>{selectedAppointment.notas}</Text>
                </View>
              )}

              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={styles.rescheduleButton}
                  onPress={handleRescheduleAppointment}
                >
                  <Text style={styles.rescheduleButtonText}>Reprogramar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={handleCancelAppointment}
                >
                  <Text style={styles.cancelButtonText}>Cancelar Cita</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mis Citas</Text>
        <Text style={styles.subtitle}>
          {format(selectedDate, 'MMMM yyyy', { locale: es })}
        </Text>
      </View>

      <View style={styles.calendarContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20 }}
        >
          {weekDays.map((date, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.dateCard,
                selectedDate.toDateString() === date.toDateString() &&
                  styles.selectedDate,
              ]}
              onPress={() => setSelectedDate(date)}
            >
              <Text
                style={[
                  styles.dayName,
                  selectedDate.toDateString() === date.toDateString() &&
                    styles.selectedText,
                ]}
              >
                {format(date, 'EEE', { locale: es })}
              </Text>
              <Text
                style={[
                  styles.dayNumber,
                  selectedDate.toDateString() === date.toDateString() &&
                    styles.selectedText,
                ]}
              >
                {format(date, 'd')}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={styles.appointmentList}>
        {appointments[format(selectedDate, 'yyyy-MM-dd')] ? (
          <>
            <Text style={styles.selectedDateTitle}>
              {format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}
            </Text>
            {appointments[format(selectedDate, 'yyyy-MM-dd')].map(
              (appointment) => (
                <TouchableOpacity
                  key={appointment.id}
                  style={styles.appointmentCard}
                  onPress={() => {
                    setSelectedAppointment(appointment);
                    setShowAppointmentDetails(true);
                  }}
                >
                  <View style={styles.timeContainer}>
                    <Text style={styles.time}>{appointment.time}</Text>
                    <Text style={styles.duration}>
                      {appointment.duracion} min
                    </Text>
                  </View>
                  <View style={styles.appointmentDetails}>
                    <Text style={styles.patientName}>
                      {appointment.paciente_nombre}
                    </Text>
                    <Text style={styles.appointmentType}>
                      {appointment.tipo}
                    </Text>
                  </View>
                </TouchableOpacity>
              )
            )}
          </>
        ) : (
          <View style={styles.noAppointmentsContainer}>
            <CalendarX
              color="#CBD5E1"
              size={48}
              style={styles.noAppointmentsIcon}
            />
            <Text style={styles.noAppointmentsText}>
              No hay citas programadas para este día.
            </Text>
          </View>
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.addButton}
        onPress={() =>
          router.push({
            pathname: '/appointments/new',
            params: {
              date: selectedDate.toISOString(),
            },
          })
        }
      >
        <Text style={styles.addButtonText}>+ Nueva Cita</Text>
      </TouchableOpacity>

      {renderAppointmentDetailsModal()}
    </View>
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
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 4,
  },
  calendarContainer: {
    backgroundColor: '#FFFFFF',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  weekDayLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  dateCard: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
  },
  selectedDate: {
    backgroundColor: '#0EA5E9',
  },
  dayName: {
    fontSize: 12,
    color: '#64748B',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  selectedText: {
    color: '#FFFFFF',
  },
  appointmentList: {
    flex: 1,
    padding: 20,
  },
  appointmentCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  timeContainer: {
    marginRight: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: '#e2e8f0',
    paddingRight: 16,
  },
  time: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  duration: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
  },
  appointmentDetails: {
    flex: 1,
  },
  patientName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#0f172a',
  },
  appointmentType: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 4,
  },
  location: {
    fontSize: 14,
    color: '#0EA5E9',
  },
  addButton: {
    backgroundColor: '#0EA5E9',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  detailsModalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0F172A',
  },
  closeButton: {
    padding: 4,
  },
  detailsContent: {
    padding: 20,
    paddingBottom: 40,
  },
  detailSection: {
    marginBottom: 24,
  },
  detailSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  detailInfo: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    color: '#0F172A',
  },
  detailSubtext: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  confirmedStatus: {
    backgroundColor: '#F0FDF4',
  },
  pendingStatus: {
    backgroundColor: '#F0F9FF',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  confirmedStatusText: {
    color: '#10B981',
  },
  pendingStatusText: {
    color: '#0EA5E9',
  },
  notes: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
  },
  actionButtons: {
    marginTop: 24,
    gap: 12,
  },
  rescheduleButton: {
    backgroundColor: '#F0F9FF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  rescheduleButtonText: {
    color: '#0EA5E9',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#FEE2E2',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
  },
  noAppointmentsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    paddingHorizontal: 20,
  },
  noAppointmentsIcon: {
    marginBottom: 12,
  },
  noAppointmentsText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#64748B',
    textAlign: 'center',
  },
  selectedDateTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginHorizontal: 20,
    marginTop: 5,
    marginBottom: 5,
  },
});
