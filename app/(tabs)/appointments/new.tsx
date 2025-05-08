import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { router, useRouter } from 'expo-router';
import {
  Chrome as Home,
  Calendar,
  Clock,
  CreditCard,
  X,
  ChevronDown,
  ChevronLeft,
  User,
  Wallet,
  QrCode,
  Building2,
  MapPin,
  Video,
  CircleAlert as AlertCircle,
  Minus,
  Plus,
} from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { format } from 'date-fns';
import { useLocalSearchParams } from 'expo-router';
import { es } from 'date-fns/locale';
import { parse, isDate } from 'date-fns';

export default function NewAppointmentsScreen() {
  const [showNewAppointment, setShowNewAppointment] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showPatientList, setShowPatientList] = useState(false);
  const [isNewPatient, setIsNewPatient] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [existingPatients, setExistingPatients] = useState([]);
  const { date } = useLocalSearchParams();
  const initialDate = date ? new Date(date) : new Date();
  const [dateText, setDateText] = useState(format(initialDate, 'dd/MM/yyyy'));
  const [appointmentForm, setAppointmentForm] = useState({
    patientName: '',
    selectedPatient: null,
    dateText: '',
    time: '',
    type: '',
    reason: '',
    duration: '30',
    price: '50',
  });

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        Alert.alert('Error', 'Usuario no autenticado');
        return;
      }

      const { data: patients, error } = await supabase
        .from('pacientes')
        .select('id, nombre, citas(fecha_hora, estado)')
        .eq('creado_por', user.id);

      if (error) throw error;

      const processedPatients = patients.map((patient) => {
        const lastAppointment = patient.citas
          ?.filter((apt) => apt.estado !== 'cancelada')
          ?.sort((a, b) => new Date(b.fecha_hora) - new Date(a.fecha_hora))[0];

        return {
          id: patient.id,
          name: patient.nombre,
          lastVisit: lastAppointment
            ? format(new Date(lastAppointment.fecha_hora), 'dd MMM yyyy')
            : 'Sin citas previas',
          image:
            'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop',
        };
      });

      setExistingPatients(processedPatients);
    } catch (error) {
      console.error('Error fetching patients:', error);
      Alert.alert('Error', 'No se pudieron cargar los pacientes');
    }
  };

  const handleBookAppointment = () => {
    if (!appointmentForm.time || !appointmentForm.type) {
      Alert.alert('Error', 'Por favor completa todos los campos requeridos');
      return;
    }
    setShowPaymentModal(true);
  };

  const handleConfirmPayment = async () => {
    if (!selectedPaymentMethod) {
      Alert.alert('Error', 'Por favor selecciona un método de pago');
      return;
    }

    const duracion = parseInt(appointmentForm.duration, 10);
    const precio = parseInt(appointmentForm.price, 10);

    if (isNaN(duracion) || isNaN(precio)) {
      Alert.alert('Error', 'Duración o precio inválido');
      return;
    }

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        Alert.alert('Error', 'Usuario no autenticado');
        return;
      }

      // Usar la fecha seleccionada del calendario como base
      const [day, month, year] = dateText.split('/');
      const appointmentDate = new Date(`${year}-${month}-${day}T00:00:00`);
      const [hours, minutes] = appointmentForm.time.split(':');
      appointmentDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      const newAppointment = {
        paciente_id: isNewPatient ? null : appointmentForm.selectedPatient?.id,
        paciente_nombre: isNewPatient
          ? appointmentForm.patientName
          : appointmentForm.selectedPatient?.name,
        fecha_hora: appointmentDate.toISOString(),
        tipo: appointmentForm.type,
        motivo: appointmentForm.reason,
        duracion: parseInt(appointmentForm.duration),
        precio: parseInt(appointmentForm.price),
        metodo_pago: selectedPaymentMethod,
        fisioterapeuta_id: user.id,
        estado: 'confirmada',
      };
      if (
        (!isNewPatient && !appointmentForm.selectedPatient) ||
        (isNewPatient && appointmentForm.patientName.trim() === '')
      ) {
        Alert.alert(
          'Error',
          'Por favor selecciona o ingresa un nombre de paciente'
        );
        return;
      }
      const { error } = await supabase.from('citas').insert([newAppointment]);

      if (error) throw error;

      Alert.alert('Éxito', 'La cita ha sido agendada exitosamente');
      router.back();
    } catch (error) {
      console.error('Error saving appointment:', error);
      Alert.alert('Error', 'No se pudo guardar la cita');
    }
  };
  const availableTimeSlots = [
    '09:00',
    '09:30',
    '10:00',
    '10:30',
    '11:00',
    '11:30',
    '12:00',
    '12:30',
    '14:00',
    '14:30',
    '15:00',
    '15:30',
    '16:00',
    '16:30',
    '17:00',
    '17:30',
  ];

  const appointmentTypes = [
    'Consulta Inicial',
    'Seguimiento',
    'Terapia Física',
    'Rehabilitación',
    'Evaluación',
  ];

  const paymentMethods = [
    {
      id: 'card',
      name: 'Tarjeta de Crédito/Débito',
      icon: CreditCard,
    },
    {
      id: 'cash',
      name: 'Efectivo',
      icon: Wallet,
    },
    {
      id: 'transfer',
      name: 'Transferencia Bancaria',
      icon: Building2,
    },
  ];
  const duracion = parseInt(appointmentForm.duration, 10);
  const precio = parseInt(appointmentForm.price, 10);

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';

    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };
  console.log('appointmentForm.dateText:', dateText);
  const renderPatientListModal = () => (
    <Modal
      visible={showPatientList}
      transparent
      animationType="slide"
      onRequestClose={() => setShowPatientList(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Seleccionar Paciente</Text>
            <TouchableOpacity
              onPress={() => setShowPatientList(false)}
              style={styles.closeButton}
            >
              <X size={24} color="#64748B" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody}>
            {existingPatients.map((patient) => (
              <TouchableOpacity
                key={patient.id}
                style={styles.patientItem}
                onPress={() => {
                  setAppointmentForm({
                    ...appointmentForm,
                    selectedPatient: patient,
                  });
                  setShowPatientList(false);
                }}
              >
                <Image
                  source={{ uri: patient.image }}
                  style={styles.patientImage}
                />
                <View style={styles.patientDetails}>
                  <Text style={styles.patientName}>{patient.name}</Text>
                  <Text style={styles.lastVisit}>
                    Última visita: {patient.lastVisit}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderPaymentModal = () => (
    <Modal
      visible={showPaymentModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowPaymentModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Método de Pago</Text>
            <TouchableOpacity
              onPress={() => setShowPaymentModal(false)}
              style={styles.closeButton}
            >
              <X size={24} color="#64748B" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody}>
            <View style={styles.paymentSummary}>
              <Text style={styles.summaryTitle}>Resumen de la Cita</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Paciente:</Text>
                <Text style={styles.summaryValue}>
                  {isNewPatient
                    ? appointmentForm.patientName
                    : appointmentForm.selectedPatient?.name}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Fecha:</Text>
                <Text style={styles.summaryValue}>{dateText}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Hora:</Text>
                <Text style={styles.summaryValue}>{appointmentForm.time}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Tipo:</Text>
                <Text style={styles.summaryValue}>{appointmentForm.type}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Duración:</Text>
                <Text style={styles.summaryValue}>
                  {appointmentForm.duration} minutos
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total:</Text>
                <Text style={styles.summaryTotal}>
                  ${appointmentForm.price}
                </Text>
              </View>
            </View>

            <View style={styles.paymentMethods}>
              {paymentMethods.map((method) => (
                <TouchableOpacity
                  key={method.id}
                  style={[
                    styles.paymentMethod,
                    selectedPaymentMethod === method.id &&
                      styles.selectedPaymentMethod,
                  ]}
                  onPress={() => setSelectedPaymentMethod(method.id)}
                >
                  <method.icon
                    size={24}
                    color={
                      selectedPaymentMethod === method.id
                        ? '#0EA5E9'
                        : '#64748B'
                    }
                  />
                  <Text
                    style={[
                      styles.paymentMethodText,
                      selectedPaymentMethod === method.id &&
                        styles.selectedPaymentMethodText,
                    ]}
                  >
                    {method.name}
                  </Text>
                  <View
                    style={[
                      styles.paymentMethodCheck,
                      selectedPaymentMethod === method.id &&
                        styles.selectedPaymentMethodCheck,
                    ]}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <TouchableOpacity
            style={[
              styles.confirmButton,
              !selectedPaymentMethod && styles.disabledButton,
            ]}
            onPress={handleConfirmPayment}
            disabled={!selectedPaymentMethod}
          >
            <Text style={styles.confirmButtonText}>Confirmar Pago</Text>
          </TouchableOpacity>
        </View>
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
          <Text style={styles.title}>Nueva Cita</Text>
          <View style={{ width: 24 }} />
        </View>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Fecha de la cita</Text>
          <TextInput
            value={dateText}
            onChangeText={setDateText}
            placeholder="dd/mm/yyyy"
            style={{
              borderColor: 'gray',
              borderWidth: 1,
              padding: 10,
              borderRadius: 8,
              marginBottom: 10,
            }}
            keyboardType="numeric"
          />
          <Text style={styles.sectionTitle}>Paciente</Text>
          <View style={styles.patientSelection}>
            <TouchableOpacity
              style={[
                styles.patientOption,
                !isNewPatient && styles.selectedPatientOption,
              ]}
              onPress={() => setIsNewPatient(false)}
            >
              <Text
                style={[
                  styles.patientOptionText,
                  !isNewPatient && styles.selectedPatientOptionText,
                ]}
              >
                Paciente Existente
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.patientOption,
                isNewPatient && styles.selectedPatientOption,
              ]}
              onPress={() => setIsNewPatient(true)}
            >
              <Text
                style={[
                  styles.patientOptionText,
                  isNewPatient && styles.selectedPatientOptionText,
                ]}
              >
                Nuevo Paciente
              </Text>
            </TouchableOpacity>
          </View>

          {isNewPatient ? (
            <TextInput
              style={styles.input}
              placeholder="Nombre del paciente"
              value={appointmentForm.patientName}
              onChangeText={(text) =>
                setAppointmentForm({
                  ...appointmentForm,
                  patientName: text,
                })
              }
            />
          ) : (
            <View style={styles.existingPatientSection}>
              <TouchableOpacity
                style={styles.patientSelector}
                onPress={() => setShowPatientList(true)}
              >
                {appointmentForm.selectedPatient ? (
                  <View style={styles.selectedPatientInfo}>
                    <Image
                      source={{
                        uri: appointmentForm.selectedPatient.image,
                      }}
                      style={styles.patientImage}
                    />
                    <View style={styles.patientDetails}>
                      <Text style={styles.patientName}>
                        {appointmentForm.selectedPatient.name}
                      </Text>
                      <Text style={styles.lastVisit}>
                        Última visita:{' '}
                        {appointmentForm.selectedPatient.lastVisit}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <Text style={styles.placeholderText}>
                    Seleccionar paciente
                  </Text>
                )}
                <ChevronDown size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Horarios Disponibles</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.timeSlotContainer}
          >
            {availableTimeSlots.map((time) => (
              <TouchableOpacity
                key={time}
                style={[
                  styles.timeSlot,
                  appointmentForm.time === time && styles.selectedTimeSlot,
                ]}
                onPress={() => setAppointmentForm({ ...appointmentForm, time })}
              >
                <Text
                  style={[
                    styles.timeSlotText,
                    appointmentForm.time === time &&
                      styles.selectedTimeSlotText,
                  ]}
                >
                  {time}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Tipo de Consulta</Text>
          {appointmentTypes.map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.typeOption,
                appointmentForm.type === type && styles.selectedTypeOption,
              ]}
              onPress={() => setAppointmentForm({ ...appointmentForm, type })}
            >
              <Text
                style={[
                  styles.typeOptionText,
                  appointmentForm.type === type &&
                    styles.selectedTypeOptionText,
                ]}
              >
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>
            Motivo de la Consulta (Opcional)
          </Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe brevemente el motivo de la consulta"
            multiline
            numberOfLines={4}
            value={appointmentForm.reason}
            onChangeText={(text) =>
              setAppointmentForm({ ...appointmentForm, reason: text })
            }
            textAlignVertical="top"
          />
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>Detalles de la Cita</Text>
          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Duración (minutos)</Text>
              <View style={styles.counterContainer}>
                <TouchableOpacity
                  onPress={() => {
                    const currentValue = parseInt(appointmentForm.duration);
                    if (currentValue > 15) {
                      setAppointmentForm({
                        ...appointmentForm,
                        duration: (currentValue - 15).toString(),
                      });
                    }
                  }}
                >
                  <Minus size={20} color="#0EA5E9" />
                </TouchableOpacity>
                <TextInput
                  style={styles.counterInput}
                  value={appointmentForm.duration}
                  onChangeText={(text) =>
                    setAppointmentForm({ ...appointmentForm, duration: text })
                  }
                  keyboardType="numeric"
                />
                <TouchableOpacity
                  onPress={() => {
                    const currentValue = parseInt(appointmentForm.duration);
                    setAppointmentForm({
                      ...appointmentForm,
                      duration: (currentValue + 15).toString(),
                    });
                  }}
                >
                  <Plus size={20} color="#0EA5E9" />
                </TouchableOpacity>
              </View>
            </View>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.label}>Precio ($)</Text>
              <View style={styles.counterContainer}>
                <TouchableOpacity
                  onPress={() => {
                    const currentValue = parseInt(appointmentForm.price);
                    if (currentValue > 10) {
                      setAppointmentForm({
                        ...appointmentForm,
                        price: (currentValue - 10).toString(),
                      });
                    }
                  }}
                >
                  <Minus size={20} color="#0EA5E9" />
                </TouchableOpacity>
                <TextInput
                  style={styles.counterInput}
                  value={appointmentForm.price}
                  onChangeText={(text) =>
                    setAppointmentForm({ ...appointmentForm, price: text })
                  }
                  keyboardType="numeric"
                />
                <TouchableOpacity
                  onPress={() => {
                    const currentValue = parseInt(appointmentForm.price);
                    setAppointmentForm({
                      ...appointmentForm,
                      price: (currentValue + 10).toString(),
                    });
                  }}
                >
                  <Plus size={20} color="#0EA5E9" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      <TouchableOpacity
        style={styles.bookButton}
        onPress={handleBookAppointment}
      >
        <Text style={styles.bookButtonText}>Continuar al Pago</Text>
      </TouchableOpacity>

      {renderPatientListModal()}
      {renderPaymentModal()}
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
  formSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 12,
  },
  patientSelection: {
    flexDirection: 'row',
    marginBottom: 16,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
  },
  patientOption: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  selectedPatientOption: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  patientOptionText: {
    fontSize: 14,
    color: '#64748B',
  },
  selectedPatientOptionText: {
    color: '#0EA5E9',
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#0F172A',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  existingPatientSection: {
    marginBottom: 16,
  },
  patientSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 16,
    justifyContent: 'space-between',
  },
  selectedPatientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  patientImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  patientDetails: {
    flex: 1,
  },
  patientName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  lastVisit: {
    fontSize: 14,
    color: '#64748B',
  },
  placeholderText: {
    fontSize: 16,
    color: '#94A3B8',
  },
  timeSlotContainer: {
    marginBottom: 16,
  },
  timeSlot: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    marginRight: 8,
  },
  selectedTimeSlot: {
    backgroundColor: '#0EA5E9',
  },
  timeSlotText: {
    fontSize: 14,
    color: '#64748B',
  },
  selectedTimeSlotText: {
    color: '#FFFFFF',
  },
  typeOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    marginBottom: 8,
  },
  selectedTypeOption: {
    backgroundColor: '#0EA5E9',
  },
  typeOptionText: {
    fontSize: 16,
    color: '#64748B',
  },
  selectedTypeOptionText: {
    color: '#FFFFFF',
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 8,
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 8,
  },
  counterInput: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    color: '#0F172A',
  },
  bookButton: {
    backgroundColor: '#0EA5E9',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  bookButtonText: {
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
  modalBody: {
    padding: 20,
  },
  patientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  paymentSummary: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#64748B',
  },
  summaryValue: {
    fontSize: 14,
    color: '#0F172A',
  },
  summaryTotal: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0EA5E9',
  },
  paymentMethods: {
    gap: 12,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  selectedPaymentMethod: {
    backgroundColor: '#F0F9FF',
    borderColor: '#0EA5E9',
    borderWidth: 1,
  },
  paymentMethodText: {
    flex: 1,
    fontSize: 16,
    color: '#64748B',
  },
  selectedPaymentMethodText: {
    color: '#0F172A',
  },
  paymentMethodCheck: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#CBD5E1',
  },
  selectedPaymentMethodCheck: {
    backgroundColor: '#0EA5E9',
    borderColor: '#0EA5E9',
  },
  confirmButton: {
    backgroundColor: '#0EA5E9',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#CBD5E1',
  },
});
