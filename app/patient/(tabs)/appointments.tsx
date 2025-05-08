import { useState, useCallback } from 'react';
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
import { format, addDays, startOfWeek } from 'date-fns';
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

type Appointment = {
  id: string;
  time: string;
  type: string;
  duration: string;
  price: number;
  status: 'confirmed' | 'pending' | 'cancelled';
  therapist: {
    name: string;
    image: string;
    specialty: string;
  };
  location: {
    name: string;
    address: string;
  };
  reason: string;
};

export default function PatientAppointmentsScreen() {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAppointmentDetails, setShowAppointmentDetails] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);

  const appointments: Appointment[] = [
    {
      id: '1',
      time: '09:00',
      type: 'Consulta Inicial',
      duration: '45 minutos',
      price: 80,
      status: 'confirmed',
      therapist: {
        name: 'Dr. Gabriel Sánchez',
        image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=200&auto=format&fit=crop',
        specialty: 'Rehabilitación Deportiva',
      },
      location: {
        name: 'Clínica San Rafael',
        address: 'Av. Principal #123, Ciudad',
      },
      reason: 'Evaluación inicial por lesión en rodilla derecha',
    },
    {
      id: '2',
      time: '11:30',
      type: 'Terapia Física',
      duration: '60 minutos',
      price: 60,
      status: 'pending',
      therapist: {
        name: 'Dra. María López',
        image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?q=80&w=200&auto=format&fit=crop',
        specialty: 'Fisioterapia Neurológica',
      },
      location: {
        name: 'Centro Médico Aurora',
        address: 'Calle Secundaria #456, Ciudad',
      },
      reason: 'Sesión de rehabilitación',
    },
  ];

  const generateWeekDays = () => {
    const start = startOfWeek(selectedDate, { locale: es });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  };

  const weekDays = generateWeekDays();

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return '#10B981';
      case 'pending':
        return '#F59E0B';
      case 'cancelled':
        return '#EF4444';
      default:
        return '#64748B';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'Confirmada';
      case 'pending':
        return 'Pendiente';
      case 'cancelled':
        return 'Cancelada';
      default:
        return status;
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
              <View style={styles.therapistSection}>
                <Image
                  source={{ uri: selectedAppointment.therapist.image }}
                  style={styles.therapistImage}
                />
                <View style={styles.therapistInfo}>
                  <Text style={styles.therapistName}>
                    {selectedAppointment.therapist.name}
                  </Text>
                  <Text style={styles.therapistSpecialty}>
                    {selectedAppointment.therapist.specialty}
                  </Text>
                </View>
              </View>

              <View style={styles.detailsSection}>
                <View style={styles.detailRow}>
                  <CalendarIcon size={20} color="#0EA5E9" />
                  <View style={styles.detailText}>
                    <Text style={styles.detailLabel}>Fecha y Hora</Text>
                    <Text style={styles.detailValue}>
                      {format(selectedDate, "EEEE d 'de' MMMM", { locale: es })} - {selectedAppointment.time}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <FileText size={20} color="#0EA5E9" />
                  <View style={styles.detailText}>
                    <Text style={styles.detailLabel}>Tipo de Consulta</Text>
                    <Text style={styles.detailValue}>{selectedAppointment.type}</Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <Clock4 size={20} color="#0EA5E9" />
                  <View style={styles.detailText}>
                    <Text style={styles.detailLabel}>Duración</Text>
                    <Text style={styles.detailValue}>{selectedAppointment.duration}</Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <CreditCard size={20} color="#0EA5E9" />
                  <View style={styles.detailText}>
                    <Text style={styles.detailLabel}>Precio</Text>
                    <Text style={styles.detailValue}>${selectedAppointment.price}</Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <Building2 size={20} color="#0EA5E9" />
                  <View style={styles.detailText}>
                    <Text style={styles.detailLabel}>Ubicación</Text>
                    <Text style={styles.detailValue}>{selectedAppointment.location.name}</Text>
                    <Text style={styles.detailSubtext}>{selectedAppointment.location.address}</Text>
                  </View>
                </View>

                <View style={styles.reasonSection}>
                  <Text style={styles.reasonTitle}>Motivo de la Consulta</Text>
                  <Text style={styles.reasonText}>{selectedAppointment.reason}</Text>
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[
                  styles.footerButton,
                  { backgroundColor: '#FEE2E2', marginRight: 8 },
                ]}
                onPress={() => setShowAppointmentDetails(false)}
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
                  Reprogramar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </Modal>
  );

  const handleNewAppointment = () => {
    router.push({
      pathname: '/patient/appointments/new',
      params: { selectedDate: selectedDate.toISOString() }
    });
  };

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
        {loading ? (
          <ActivityIndicator size="large" color="#0EA5E9" style={styles.loader} />
        ) : appointments.length > 0 ? (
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
                  <Text style={styles.appointmentTime}>{appointment.time}</Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: `${getStatusColor(appointment.status)}15` },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(appointment.status) },
                    ]}
                  >
                    {getStatusText(appointment.status)}
                  </Text>
                </View>
              </View>

              <View style={styles.appointmentBody}>
                <View style={styles.appointmentInfo}>
                  <Text style={styles.appointmentType}>{appointment.type}</Text>
                  <View style={styles.therapistRow}>
                    <Image
                      source={{ uri: appointment.therapist.image }}
                      style={styles.smallTherapistImage}
                    />
                    <Text style={styles.therapistName}>
                      {appointment.therapist.name}
                    </Text>
                  </View>
                  <View style={styles.locationRow}>
                    <MapPin size={16} color="#64748B" />
                    <Text style={styles.locationText}>
                      {appointment.location.name}
                    </Text>
                  </View>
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
        onPress={handleNewAppointment}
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
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  appointmentTime: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  appointmentBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  appointmentInfo: {
    flex: 1,
  },
  appointmentType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },
  therapistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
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
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 14,
    color: '#64748B',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#0EA5E9',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  floatingButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  closeButton: {
    marginRight: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0F172A',
  },
  modalBody: {
    padding: 20,
  },
  therapistSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  therapistImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginRight: 16,
  },
  therapistInfo: {
    flex: 1,
  },
  therapistSpecialty: {
    fontSize: 14,
    color: '#0EA5E9',
    marginTop: 4,
  },
  detailsSection: {
    gap: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  detailText: {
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
  reasonSection: {
    marginTop: 24,
  },
  reasonTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },
  reasonText: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  footerButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  footerButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  loader: {
    marginTop: 40,
  },
});