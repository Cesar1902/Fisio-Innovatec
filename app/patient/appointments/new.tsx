import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  ChevronLeft,
  Clock,
  MapPin,
  CreditCard,
  Wallet,
  Building2,
  Calendar as CalendarIcon,
  Check,
  X,
} from 'lucide-react-native';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { supabase } from '../../../lib/supabase';

export default function NewAppointmentScreen() {
  const router = useRouter();
  const { selectedDate } = useLocalSearchParams<{ selectedDate: string }>();
  const [loading, setLoading] = useState(false);
  const [selectedTherapist, setSelectedTherapist] = useState<any>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<any>(null);
  const [reason, setReason] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');

  const appointmentDate = selectedDate ? parseISO(selectedDate) : new Date();

  // Mock data
  const therapists = [
    {
      id: '1',
      name: 'Dr. Gabriel Sánchez',
      specialty: 'Rehabilitación Deportiva',
      experience: '15 años de experiencia en lesiones deportivas y rehabilitación post-quirúrgica',
      image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=200&auto=format&fit=crop',
      location: {
        name: 'Clínica San Rafael',
        address: 'Av. Principal #123, Ciudad',
      },
    },
    {
      id: '2',
      name: 'Dra. María López',
      specialty: 'Fisioterapia Neurológica',
      experience: '12 años especializada en rehabilitación neurológica y tratamiento del dolor crónico',
      image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?q=80&w=200&auto=format&fit=crop',
      location: {
        name: 'Centro Médico Aurora',
        address: 'Calle Secundaria #456, Ciudad',
      },
    },
  ];

  const consultationTypes = [
    { id: '1', name: 'Consulta Inicial', duration: '45 min', price: 80 },
    { id: '2', name: 'Seguimiento', duration: '30 min', price: 60 },
    { id: '3', name: 'Terapia Física', duration: '60 min', price: 90 },
    { id: '4', name: 'Rehabilitación', duration: '45 min', price: 85 },
    { id: '5', name: 'Evaluación', duration: '30 min', price: 70 },
  ];

  const availableTimeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '14:00', '14:30', '15:00', '15:30',
    '16:00', '16:30', '17:00', '17:30'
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

  const handleContinue = () => {
    if (!selectedTherapist || !selectedTime || !selectedType) {
      Alert.alert('Error', 'Por favor complete todos los campos requeridos');
      return;
    }
    setShowConfirmation(true);
  };

  const handleConfirmAppointment = () => {
    setShowConfirmation(false);
    setShowPayment(true);
  };

  const handlePayment = async () => {
    if (!selectedPaymentMethod) {
      Alert.alert('Error', 'Por favor seleccione un método de pago');
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      // Get patient info
      const { data: patientData, error: patientError } = await supabase
        .from('pacientes')
        .select('id, nombre')
        .eq('creado_por', user.id)
        .single();

      if (patientError) throw patientError;

      // Create appointment date by combining the selected date and time
      const appointmentDateTime = new Date(appointmentDate);
      const [hours, minutes] = selectedTime!.split(':');
      appointmentDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      const appointmentData = {
        paciente_id: patientData.id,
        paciente_nombre: patientData.nombre,
        fecha_hora: appointmentDateTime.toISOString(),
        tipo: selectedType.name,
        motivo: reason,
        duracion: parseInt(selectedType.duration),
        precio: selectedType.price,
        metodo_pago: selectedPaymentMethod,
        fisioterapeuta_id: selectedTherapist.id,
        estado: 'confirmada',
        creado_en: new Date().toISOString()
      };

      const { error: insertError } = await supabase
        .from('citas')
        .insert([appointmentData]);

      if (insertError) throw insertError;

      Alert.alert('Éxito', 'Cita agendada correctamente', [
        {
          text: 'OK',
          onPress: () => router.replace('/patient/appointments')
        }
      ]);
    } catch (error) {
      console.error('Error scheduling appointment:', error);
      Alert.alert('Error', 'No se pudo agendar la cita');
    } finally {
      setLoading(false);
      setShowPayment(false);
    }
  };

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
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fecha Seleccionada</Text>
          <View style={styles.selectedDateContainer}>
            <CalendarIcon size={24} color="#0EA5E9" />
            <Text style={styles.selectedDateText}>
              {format(appointmentDate, "EEEE d 'de' MMMM 'de' yyyy", { locale: es })}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Selecciona un Fisioterapeuta</Text>
          {therapists.map((therapist) => (
            <TouchableOpacity
              key={therapist.id}
              style={[
                styles.therapistCard,
                selectedTherapist?.id === therapist.id && styles.selectedCard,
              ]}
              onPress={() => setSelectedTherapist(therapist)}
            >
              <Image source={{ uri: therapist.image }} style={styles.therapistImage} />
              <View style={styles.therapistInfo}>
                <Text style={styles.therapistName}>{therapist.name}</Text>
                <Text style={styles.therapistSpecialty}>{therapist.specialty}</Text>
                <Text style={styles.therapistExperience}>{therapist.experience}</Text>
              </View>
              <View
                style={[
                  styles.checkmark,
                  selectedTherapist?.id === therapist.id && styles.selectedCheckmark,
                ]}
              >
                {selectedTherapist?.id === therapist.id && (
                  <Check size={16} color="#FFFFFF" />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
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
                  selectedTime === time && styles.selectedTimeSlot,
                ]}
                onPress={() => setSelectedTime(time)}
              >
                <Text
                  style={[
                    styles.timeSlotText,
                    selectedTime === time && styles.selectedTimeSlotText,
                  ]}
                >
                  {time}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tipo de Consulta</Text>
          {consultationTypes.map((type) => (
            <TouchableOpacity
              key={type.id}
              style={[
                styles.consultationType,
                selectedType?.id === type.id && styles.selectedConsultationType,
              ]}
              onPress={() => setSelectedType(type)}
            >
              <View style={styles.consultationTypeInfo}>
                <Text
                  style={[
                    styles.consultationTypeName,
                    selectedType?.id === type.id &&
                      styles.selectedConsultationTypeName,
                  ]}
                >
                  {type.name}
                </Text>
                <Text
                  style={[
                    styles.consultationTypeDetails,
                    selectedType?.id === type.id &&
                      styles.selectedConsultationTypeDetails,
                  ]}
                >
                  {type.duration}
                </Text>
              </View>
              <Text
                style={[
                  styles.consultationTypePrice,
                  selectedType?.id === type.id &&
                    styles.selectedConsultationTypePrice,
                ]}
              >
                ${type.price}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Motivo de la Consulta</Text>
          <TextInput
            style={styles.reasonInput}
            placeholder="Describe brevemente el motivo de la consulta"
            value={reason}
            onChangeText={setReason}
            multiline
            maxLength={200}
            textAlignVertical="top"
          />
          <Text style={styles.characterCount}>{reason.length}/200</Text>
        </View>
      </ScrollView>

      <TouchableOpacity
        style={[
          styles.continueButton,
          (!selectedTherapist || !selectedTime || !selectedType) &&
            styles.disabledButton,
        ]}
        onPress={handleContinue}
        disabled={!selectedTherapist || !selectedTime || !selectedType}
      >
        <Text style={styles.continueButtonText}>Continuar</Text>
      </TouchableOpacity>

      {/* Confirmation Modal */}
      <Modal
        visible={showConfirmation}
        transparent
        animationType="slide"
        onRequestClose={() => setShowConfirmation(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Confirmar Cita</Text>
              <TouchableOpacity
                onPress={() => setShowConfirmation(false)}
                style={styles.closeButton}
              >
                <X size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.summarySection}>
                <View style={styles.therapistSection}>
                  <Image
                    source={{ uri: selectedTherapist?.image }}
                    style={styles.therapistImage}
                  />
                  <View style={styles.therapistInfo}>
                    <Text style={styles.therapistName}>{selectedTherapist?.name}</Text>
                    <Text style={styles.therapistSpecialty}>
                      {selectedTherapist?.specialty}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailsSection}>
                  <View style={styles.detailRow}>
                    <CalendarIcon size={20} color="#0EA5E9" />
                    <View style={styles.detailText}>
                      <Text style={styles.detailLabel}>Fecha y Hora</Text>
                      <Text style={styles.detailValue}>
                        {format(appointmentDate, "EEEE d 'de' MMMM", { locale: es })} - {selectedTime}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.detailRow}>
                    <Clock size={20} color="#0EA5E9" />
                    <View style={styles.detailText}>
                      <Text style={styles.detailLabel}>Tipo de Consulta</Text>
                      <Text style={styles.detailValue}>{selectedType?.name}</Text>
                      <Text style={styles.detailSubtext}>
                        Duración: {selectedType?.duration}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.detailRow}>
                    <MapPin size={20} color="#0EA5E9" />
                    <View style={styles.detailText}>
                      <Text style={styles.detailLabel}>Ubicación</Text>
                      <Text style={styles.detailValue}>
                        {selectedTherapist?.location.name}
                      </Text>
                      <Text style={styles.detailSubtext}>
                        {selectedTherapist?.location.address}
                      </Text>
                    </View>
                  </View>

                  {reason && (
                    <View style={styles.reasonSection}>
                      <Text style={styles.reasonTitle}>Motivo de la Consulta</Text>
                      <Text style={styles.reasonText}>{reason}</Text>
                    </View>
                  )}

                  <View style={styles.priceSection}>
                    <Text style={styles.priceLabel}>Total a pagar</Text>
                    <Text style={styles.priceValue}>${selectedType?.price}</Text>
                  </View>
                </View>
              </View>
            </ScrollView>

            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleConfirmAppointment}
            >
              <Text style={styles.confirmButtonText}>Continuar al Pago</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Payment Modal */}
      <Modal
        visible={showPayment}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPayment(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Método de Pago</Text>
              <TouchableOpacity
                onPress={() => setShowPayment(false)}
                style={styles.closeButton}
              >
                <X size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.paymentMethods}>
                {paymentMethods.map((method) => (
                  <TouchableOpacity
                    key={method.id}
                    style={[
                      styles.paymentMethod,
                      selectedPaymentMethod === method.id && styles.selectedPaymentMethod,
                    ]}
                    onPress={() => setSelectedPaymentMethod(method.id)}
                  >
                    <method.icon
                      size={24}
                      color={selectedPaymentMethod === method.id ? '#0EA5E9' : '#64748B'}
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

              <View style={styles.paymentSummary}>
                <Text style={styles.summaryTitle}>Resumen del Pago</Text>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Consulta</Text>
                  <Text style={styles.summaryValue}>{selectedType?.name}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Duración</Text>
                  <Text style={styles.summaryValue}>{selectedType?.duration}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Total</Text>
                  <Text style={styles.summaryTotal}>${selectedType?.price}</Text>
                </View>
              </View>
            </ScrollView>

            <TouchableOpacity
              style={[styles.confirmButton, !selectedPaymentMethod && styles.disabledButton]}
              onPress={handlePayment}
              disabled={!selectedPaymentMethod || loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.confirmButtonText}>Confirmar Pago</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 16,
  },
  therapistCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedCard: {
    backgroundColor: '#F0F9FF',
    borderColor: '#0EA5E9',
    borderWidth: 1,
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
  therapistName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  therapistSpecialty: {
    fontSize: 14,
    color: '#0EA5E9',
    marginBottom: 4,
  },
  therapistExperience: {
    fontSize: 14,
    color: '#64748B',
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedCheckmark: {
    backgroundColor: '#0EA5E9',
    borderColor: '#0EA5E9',
  },
  timeSlotContainer: {
    flexDirection: 'row',
  },
  timeSlot: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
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
  consultationType: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedConsultationType: {
    backgroundColor: '#0EA5E9',
  },
  consultationTypeInfo: {
    flex: 1,
  },
  consultationTypeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  selectedConsultationTypeName: {
    color: '#FFFFFF',
  },
  consultationTypeDetails: {
    fontSize: 14,
    color: '#64748B',
  },
  selectedConsultationTypeDetails: {
    color: '#E0F2FE',
  },
  consultationTypePrice: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0EA5E9',
  },
  selectedConsultationTypePrice: {
    color: '#FFFFFF',
  },
  reasonInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    height: 120,
    fontSize: 16,
    color: '#0F172A',
    textAlignVertical: 'top',
  },
  characterCount: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'right',
    marginTop: 8,
  },
  continueButton: {
    backgroundColor: '#0EA5E9',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#CBD5E1',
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
  summarySection: {
    gap: 24,
  },
  therapistSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailsSection: {
    gap: 16,
  },
  detailRow: {
    flexDirection: 'row',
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
    marginTop: 16,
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
  priceSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  priceLabel: {
    fontSize: 16,
    color: '#64748B',
  },
  priceValue: {
    fontSize: 24,
    fontWeight: '600',
    color: '#0EA5E9',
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
  paymentMethods: {
    gap: 12,
    marginBottom: 24,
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
  paymentSummary: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 16,
  },
  summaryTitle: {
    fontSize: 16,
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
  selectedDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  selectedDateText: {
    fontSize: 16,
    color: '#0F172A',
    fontWeight: '500',
  },
});