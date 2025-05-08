import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { format, addDays, startOfWeek, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  MapPin,
  Clock,
  Plus,
  ChevronLeft,
  ChevronRight,
  X,
  Calendar as CalendarIcon,
  Building2,
  Clock4,
  CreditCard,
  FileText,
} from 'lucide-react-native';
import { supabase } from '../../../lib/supabase';

export default function PatientAppointmentsScreen() {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAppointmentDetails, setShowAppointmentDetails] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);

  const fetchAppointments = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get patient info
      const { data: patientData } = await supabase
        .from('pacientes')
        .select('id')
        .eq('creado_por', user.id)
        .single();

      if (!patientData) return;

      const { data, error } = await supabase
        .from('citas')
        .select('*')
        .eq('paciente_id', patientData.id)
        .order('fecha_hora', { ascending: true });

      if (error) throw error;
      setAppointments(data || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const generateWeekDays = () => {
    const start = startOfWeek(selectedDate, { locale: es });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  };

  const weekDays = generateWeekDays();

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAppointments().finally(() => setRefreshing(false));
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmada':
        return '#10B981';
      case 'pendiente':
        return '#F59E0B';
      case 'cancelada':
        return '#EF4444';
      default:
        return '#64748B';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmada':
        return 'Confirmada';
      case 'pendiente':
        return 'Pendiente';
      case 'cancelada':
        return 'Cancelada';
      default:
        return status;
    }
  };

  const handleCancelAppointment = async (appointmentId: string) => {
    try {
      const { error } = await supabase
        .from('citas')
        .update({ estado: 'cancelada' })
        .eq('id', appointmentId);

      if (error) throw error;

      Alert.alert('Éxito', 'La cita ha sido cancelada');
      setShowAppointmentDetails(false);
      fetchAppointments();
    } catch (error) {
      console.error('Error canceling appointment:', error);
      Alert.alert('Error', 'No se pudo cancelar la cita');
    }
  };

  const renderAppointmentDetails = () => (
    <Modal
      visible={showAppointmentDetails}
      transparent
      animationType="slide"
      onRequestClose={() => setShowAppointmentDetails(false)}
    >
      {selectedAppointment && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                onPress={() => setShowAppointmentDetails(false)}
                style={styles.closeButton}
              >
                <X size={24} color="#64748B" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Detalles de la Cita</Text>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.detailsSection}>
                <View style={styles.detailRow}>
                  <CalendarIcon size={20} color="#0EA5E9" />
                  <View style={styles.detailText}>
                    <Text style={styles.detailLabel}>Fecha y Hora</Text>
                    <Text style={styles.detailValue}>
                      {format(parseISO(selectedAppointment.fecha_hora), "EEEE d 'de' MMMM", { locale: es })} - {format(parseISO(selectedAppointment.fecha_hora), 'HH:mm')}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <FileText size={20} color="#0EA5E9" />
                  <View style={styles.detailText}>
                    <Text style={styles.detailLabel}>Tipo de Consulta</Text>
                    <Text style={styles.detailValue}>{selectedAppointment.tipo}</Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <Clock4 size={20} color="#0EA5E9" />
                  <View style={styles.detailText}>
                    <Text style={styles.detailLabel}>Duración</Text>
                    <Text style={styles.detailValue}>{selectedAppointment.duracion} minutos</Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <CreditCard size={20} color="#0EA5E9" />
                  <View style={styles.detailText}>
                    <Text style={styles.detailLabel}>Precio</Text>
                    <Text style={styles.detailValue}>${selectedAppointment.precio}</Text>
                  </View>
                </View>

                {selectedAppointment.motivo && (
                  <View style={styles.reasonSection}>
                    <Text style={styles.reasonTitle}>Motivo de la Consulta</Text>
                    <Text style={styles.reasonText}>{selectedAppointment.motivo}</Text>
                  </View>
                )}
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[
                  styles.footerButton,
                  { backgroundColor: '#FEE2E2', marginRight: 8 },
                ]}
                onPress={() => handleCancelAppointment(selectedAppointment.id)}
              >
                <Text style={[styles.footerButtonText, { color: '#EF4444' }]}>
                  Cancelar Cita
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.footerButton,
                  { backgroundColor: '#F0F9FF', marginLeft: 8 },
                ]}
                onPress={() => setShowAppointmentDetails(false)}
              >
                <Text style={[styles.footerButtonText, { color: '#0EA5E9' }]}>
                  Cerrar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </Modal>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#0EA5E9" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mis Citas</Text>
        <Text style={styles.subtitle}>
          {format(selectedDate, "MMMM yyyy", { locale: es })}
        </Text>
      </View>

      <View style={styles.calendarContainer}>
        <View style={styles.weekDayLabels}>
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
        </View>
      </View>

      <ScrollView
        style={styles.appointmentList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {appointments.length > 0 ? (
          appointments.map((appointment) => (
            <TouchableOpacity
              key={appointment.id}
              style={styles.appointmentCard}
              onPress={() => {
                setSelectedAppointment(appointment);
                setShowAppointmentDetails(true);
              }}
            >
              <View style={styles.appointmentHeader}>
                <View style={styles.timeContainer}>
                  <Clock size={16} color="#64748B" />
                  <Text style={styles.appointmentTime}>
                    {format(parseISO(appointment.fecha_hora), 'HH:mm')}
                  </Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: `${getStatusColor(appointment.estado)}15` },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(appointment.estado) },
                    ]}
                  >
                    {getStatusText(appointment.estado)}
                  </Text>
                </View>
              </View>

              <View style={styles.appointmentBody}>
                <View style={styles.appointmentInfo}>
                  <Text style={styles.appointmentType}>{appointment.tipo}</Text>
                  <Text style={styles.appointmentDuration}>
                    Duración: {appointment.duracion} minutos
                  </Text>
                  <Text style={styles.appointmentPrice}>
                    Precio: ${appointment.precio}
                  </Text>
                </View>
                <ChevronRight size={20} color="#94A3B8" />
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <CalendarIcon size={48} color="#94A3B8" />
            <Text style={styles.emptyStateTitle}>No hay citas programadas</Text>
            <Text style={styles.emptyStateText}>
              Programa una nueva cita con tu fisioterapeuta
            </Text>
          </View>
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => router.push({
          pathname: '/patient/appointments/new',
          params: { selectedDate: selectedDate.toISOString() }
        })}
      >
        <Plus size={24} color="#FFFFFF" />
        <Text style={styles.floatingButtonText}>Agendar Nueva Cita</Text>
      </TouchableOpacity>

      {renderAppointmentDetails()}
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
    maxHeight: '90%', // 👈 podrías probar cambiar esto por flex: 1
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
});
