import { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
  ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Save, Check } from 'lucide-react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { supabase } from '../../lib/supabase';

type PathologyType = {
  name: string;
  value: boolean;
  details: string;
};

export default function MedicalHistoryScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [personalInfo, setPersonalInfo] = useState({
    name: '',
    age: '',
    sexo: '',
    occupation: '',
    address: '',
    phone: '',
    email: '',
    education: '',
    EstCivil: '',
    birthDate: ''
  });

  const [physicalExam, setPhysicalExam] = useState({
    weight: '',
    height: '',
    bmi: '',
    bloodPressure: '',
    heartRate: ''
  });

  const [physicalAssessment, setPhysicalAssessment] = useState('');
  const [extraDetails, setExtraDetails] = useState('');
  
  const [pathologies, setPathologies] = useState<PathologyType[]>([
    { name: 'Alergías', value: false, details: '' },
    { name: 'Hipertensión', value: false, details: '' },
    { name: 'Cáncer', value: false, details: '' },
    { name: 'Diabetes', value: false, details: '' },
    { name: 'Problemas Cardiacos', value: false, details: '' },
    { name: 'Problemas Respiratorios', value: false, details: '' }
  ]);

  const [healthHabits, setHealthHabits] = useState({
    smoking: false,
    alcohol: false,
    physicalActivity: false,
    medications: ''
  });

  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [errors, setErrors] = useState({
    name: '',
    age: '',
    phone: ''
  });

  const validateName = (name: string) => {
    const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    if (!nameRegex.test(name)) {
      setErrors(prev => ({
        ...prev,
        name: 'El nombre no debe contener números ni símbolos'
      }));
      return false;
    }
    setErrors(prev => ({ ...prev, name: '' }));
    return true;
  };

  const validateAge = (age: string) => {
    const ageNumber = parseInt(age);
    if (isNaN(ageNumber) || ageNumber < 0 || ageNumber > 120) {
      setErrors(prev => ({
        ...prev,
        age: 'La edad debe ser un número válido entre 0 y 120'
      }));
      return false;
    }
    setErrors(prev => ({ ...prev, age: '' }));
    return true;
  };

  const validatePhone = (phone: string) => {
    const phoneRegex = /^\+?[0-9]{1,4}[-\s]?[0-9]{6,14}$/;
    if (!phoneRegex.test(phone)) {
      setErrors(prev => ({
        ...prev,
        phone: 'Ingrese un número de teléfono válido con código de país'
      }));
      return false;
    }
    setErrors(prev => ({ ...prev, phone: '' }));
    return true;
  };

  const togglePathology = (index: number) => {
    const newPathologies = [...pathologies];
    newPathologies[index].value = !newPathologies[index].value;
    setPathologies(newPathologies);
  };

  const updatePathologyDetails = (index: number, details: string) => {
    const newPathologies = [...pathologies];
    newPathologies[index].details = details;
    setPathologies(newPathologies);
  };

  const showDatePicker = () => {
    setDatePickerVisibility(true);
  };

  const hideDatePicker = () => {
    setDatePickerVisibility(false);
  };

  const handleConfirm = (date: Date) => {
    setSelectedDate(date);
    const formattedDate = format(date, 'yyyy-MM-dd', { locale: es });
    setPersonalInfo({ ...personalInfo, birthDate: formattedDate });
    hideDatePicker();
  };

  const handleSave = async () => {
    if (loading) return;

    const isNameValid = validateName(personalInfo.name);
    const isAgeValid = validateAge(personalInfo.age);
    const isPhoneValid = validatePhone(personalInfo.phone);

    if (!isNameValid || !isAgeValid || !isPhoneValid) {
      Alert.alert('Error', 'Por favor corrija los errores antes de continuar');
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const patientData = {
        nombre: personalInfo.name,
        edad: parseInt(personalInfo.age),
        sexo: personalInfo.sexo,
        ocupacion: personalInfo.occupation,
        domicilio: personalInfo.address,
        telefono: personalInfo.phone,
        correo: personalInfo.email || null,
        escolaridad: personalInfo.education,
        estado_civil: personalInfo.EstCivil,
        fecha_nacimiento: personalInfo.birthDate,
        peso: physicalExam.weight ? parseFloat(physicalExam.weight) : null,
        altura: physicalExam.height ? parseFloat(physicalExam.height) : null,
        presion_sanguinea: physicalExam.bloodPressure,
        frecuencia_cardiaca: physicalExam.heartRate ? parseInt(physicalExam.heartRate) : null,
        alergias: pathologies[0].value,
        detalles_alergias: pathologies[0].details,
        hipertension: pathologies[1].value,
        detalles_hipertension: pathologies[1].details,
        cancer: pathologies[2].value,
        detalles_cancer: pathologies[2].details,
        diabetes: pathologies[3].value,
        detalles_diabetes: pathologies[3].details,
        problemas_cardiacos: pathologies[4].value,
        detalles_problemas_cardiacos: pathologies[4].details,
        problemas_respiratorios: pathologies[5].value,
        detalles_problemas_respiratorios: pathologies[5].details,
        fuma: healthHabits.smoking,
        alcohol: healthHabits.alcohol,
        actividad_fisica: healthHabits.physicalActivity,
        medicamentos: healthHabits.medications,
        evaluacion_fisica: physicalAssessment,
        detalles_adicionales: extraDetails,
        creado_en: new Date().toISOString(),
        creado_por: user?.id
      };

      const { error: insertError } = await supabase
        .from('pacientes')
        .insert([patientData]);

      if (insertError) {
        console.error('Error al guardar paciente:', insertError);
        Alert.alert('Error', 'No se pudo guardar el paciente');
        return;
      }

      Alert.alert('Éxito', 'Paciente registrado correctamente', [
        {
          text: 'OK',
          onPress: () => router.back()
        }
      ]);
    } catch (error) {
      console.error('Error inesperado:', error);
      Alert.alert('Error', 'Ocurrió un error inesperado');
    } finally {
      setLoading(false);
    }
  };

  const renderPersonalInfo = () => (
    <View style={styles.sectionContent}>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Nombre Completo</Text>
        <TextInput
          style={[styles.input, errors.name ? styles.inputError : null]}
          value={personalInfo.name}
          onChangeText={(text) => {
            setPersonalInfo({...personalInfo, name: text});
            validateName(text);
          }}
          placeholder="Ingresa tu nombre completo"
        />
        {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
      </View>

      <View style={styles.row}>
        <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.label}>Edad</Text>
          <TextInput
            style={[styles.input, errors.age ? styles.inputError : null]}
            value={personalInfo.age}
            onChangeText={(text) => {
              setPersonalInfo({...personalInfo, age: text});
              validateAge(text);
            }}
            placeholder="Edad"
            keyboardType="numeric"
          />
          {errors.age ? <Text style={styles.errorText}>{errors.age}</Text> : null}
        </View>
        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={styles.label}>Sexo</Text>
          <Picker
            selectedValue={personalInfo.sexo}
            style={[styles.input, { height: 50 }]}
            onValueChange={(itemValue) => 
              setPersonalInfo({...personalInfo, sexo: itemValue})
            }>
            <Picker.Item label="Seleccione su sexo" value="" />
            <Picker.Item label="Hombre" value="hombre" />
            <Picker.Item label="Mujer" value="mujer" />
            <Picker.Item label="Otro" value="no especificado" />
          </Picker>
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Domicilio</Text>
        <TextInput
          style={styles.input}
          value={personalInfo.address}
          onChangeText={(text) => setPersonalInfo({...personalInfo, address: text})}
          placeholder="Tu domicilio"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Correo Electrónico</Text>
        <TextInput
          style={styles.input}
          value={personalInfo.email}
          onChangeText={(text) => setPersonalInfo({...personalInfo, email: text})}
          placeholder="Tu correo electrónico"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {personalInfo.email.length > 0 && !personalInfo.email.includes('@') && (
          <Text style={styles.warningText}>Incluye un "@" en el correo</Text>
        )}
      </View>

      <View style={styles.row}>
        <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.label}>Teléfono</Text>
          <TextInput
            style={[styles.input, errors.phone ? styles.inputError : null]}
            value={personalInfo.phone}
            onChangeText={(text) => {
              setPersonalInfo({...personalInfo, phone: text});
              validatePhone(text);
            }}
            placeholder="+1 234567890"
            keyboardType="phone-pad"
          />
          {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}
        </View>

        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={styles.label}>Fecha de Nacimiento</Text>
          <TouchableOpacity onPress={showDatePicker}>
            <View style={styles.input}>
              <Text>{personalInfo.birthDate || 'DD/MM/AAAA'}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {Platform.OS === 'ios' && isDatePickerVisible && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="spinner"
          onChange={(event, date) => {
            if (date) handleConfirm(date);
          }}
        />
      )}

      {Platform.OS === 'android' && isDatePickerVisible && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          onChange={(event, date) => {
            hideDatePicker();
            if (date) handleConfirm(date);
          }}
        />
      )}

      <View style={styles.row}>
        <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.label}>Estado Civil</Text>
          <Picker
            selectedValue={personalInfo.EstCivil}
            style={[styles.input, { height: 50 }]}
            onValueChange={(itemValue) => 
              setPersonalInfo({...personalInfo, EstCivil: itemValue})
            }>
            <Picker.Item label="Seleccione su estado civil" value="" />
            <Picker.Item label="Soltero" value="soltero" />
            <Picker.Item label="Casado" value="casado" />
          </Picker>
        </View>

        <View style={[styles.inputGroup, { flex: 2 }]}>
          <Text style={styles.label}>Ocupación</Text>
          <TextInput
            style={styles.input}
            value={personalInfo.occupation}
            onChangeText={(text) => setPersonalInfo({...personalInfo, occupation: text})}
            placeholder="Tu ocupación"
          />
        </View>
      </View>
    </View>
  );

  const renderPhysicalExam = () => (
    <View style={styles.sectionContent}>
      <View style={styles.row}>
        <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.label}>Peso (kg)</Text>
          <TextInput
            style={styles.input}
            value={physicalExam.weight}
            onChangeText={(text) => setPhysicalExam({...physicalExam, weight: text})}
            placeholder="Ingresa tu peso"
            keyboardType="numeric"
          />
        </View>
        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={styles.label}>Altura (cm)</Text>
          <TextInput
            style={styles.input}
            value={physicalExam.height}
            onChangeText={(text) => setPhysicalExam({...physicalExam, height: text})}
            placeholder="Ingresa tu altura"
            keyboardType="numeric"
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.label}>Presión Sanguínea</Text>
          <TextInput
            style={styles.input}
            value={physicalExam.bloodPressure}
            onChangeText={(text) => setPhysicalExam({...physicalExam, bloodPressure: text})}
            placeholder="Ejemplo: 120/80"
          />
        </View>
        <View style={[styles.inputGroup, { flex: 1 }]}>
          <Text style={styles.label}>Frecuencia Cardíaca</Text>
          <TextInput
            style={styles.input}
            value={physicalExam.heartRate}
            onChangeText={(text) => setPhysicalExam({...physicalExam, heartRate: text})}
            placeholder="Latidos por minuto (BPM)"
            keyboardType="numeric"
          />
        </View>
      </View>
    </View>
  );

  const renderMedicalHistory = () => (
    <View style={styles.sectionContent}>
      {pathologies.map((pathology, index) => (
        <View key={index} style={styles.pathologyItem}>
          <TouchableOpacity
            style={styles.pathologyHeader}
            onPress={() => togglePathology(index)}
          >
            <View style={styles.checkboxContainer}>
              <View style={[
                styles.checkbox,
                pathology.value && styles.checkboxChecked
              ]}>
                {pathology.value && <Check size={16} color="#FFFFFF" />}
              </View>
            </View>
            <Text style={styles.pathologyName}>{pathology.name}</Text>
          </TouchableOpacity>
          
          {pathology.value && (
            <TextInput
              style={styles.pathologyDetails}
              value={pathology.details}
              onChangeText={(text) => updatePathologyDetails(index, text)}
              placeholder="Añadir detalles..."
              multiline
            />
          )}
        </View>
      ))}
    </View>
  );

  const renderHealthHabits = () => (
    <View style={styles.sectionContent}>
      <View style={styles.habitItem}>
        <TouchableOpacity
          style={styles.habitCheckbox}
          onPress={() => setHealthHabits({...healthHabits, smoking: !healthHabits.smoking})}
        >
          <View style={[
            styles.checkbox,
            healthHabits.smoking && styles.checkboxChecked
          ]}>
            {healthHabits.smoking && <Check size={16} color="#FFFFFF" />}
          </View>
          <Text style={styles.habitText}>Fumar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.habitItem}>
        <TouchableOpacity
          style={styles.habitCheckbox}
          onPress={() => setHealthHabits({...healthHabits, alcohol: !healthHabits.alcohol})}
        >
          <View style={[
            styles.checkbox,
            healthHabits.alcohol && styles.checkboxChecked
          ]}>
            {healthHabits.alcohol && <Check size={16} color="#FFFFFF" />}
          </View>
          <Text style={styles.habitText}>Consumo de Alcohol</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.habitItem}>
        <TouchableOpacity
          style={styles.habitCheckbox}
          onPress={() => setHealthHabits({...healthHabits, physicalActivity: !healthHabits.physicalActivity})}
        >
          <View style={[
            styles.checkbox,
            healthHabits.physicalActivity && styles.checkboxChecked
          ]}>
            {healthHabits.physicalActivity && <Check size={16} color="#FFFFFF" />}
          </View>
          <Text style={styles.habitText}>Actividad Física Regular</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Medicamentos Actuales</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={healthHabits.medications}
          onChangeText={(text) => setHealthHabits({...healthHabits, medications: text})}
          placeholder="Lista los medicamentos que estás tomando actualmente..."
          multiline
          numberOfLines={4}
        />
      </View>
    </View>
  );

  const renderExtraExam = () => (
    <View style={styles.sectionContent}>
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Evaluación Estado Físico</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={physicalAssessment}
          onChangeText={setPhysicalAssessment}
          placeholder="Describe la condición física del paciente..."
          multiline
          numberOfLines={4}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Agregar Detalles</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={extraDetails}
          onChangeText={setExtraDetails}
          placeholder="Notas adicionales o detalles importantes..."
          multiline
          numberOfLines={4}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft size={24} color="#0EA5E9" />
          </TouchableOpacity>
          <Text style={styles.title}>Registro Nuevo Paciente</Text>
          <TouchableOpacity onPress={handleSave} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#0EA5E9" />
            ) : (
              <Save size={24} color="#0EA5E9" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content}>
        {renderPersonalInfo()}
        {renderPhysicalExam()}
        {renderMedicalHistory()}
        {renderHealthHabits()}
        {renderExtraExam()}
      </ScrollView>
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
    paddingTop: Platform.OS === 'web' ? 20 : 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F9FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  saveButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F9FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  sectionContent: {
    padding: 20,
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
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#0F172A',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  inputError: {
    borderColor: '#EF4444',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 4,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  pathologyItem: {
    marginBottom: 16,
  },
  pathologyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxContainer: {
    marginRight: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#0EA5E9',
    borderColor: '#0EA5E9',
  },
  pathologyName: {
    fontSize: 16,
    color: '#0F172A',
  },
  pathologyDetails: {
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#0F172A',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  habitItem: {
    marginBottom: 16,
  },
  habitCheckbox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  habitText: {
    fontSize: 16,
    color: '#0F172A',
    marginLeft: 12,
  },
  warningText: {
    color: 'red',
    fontSize: 12,
    marginTop: 4,
  }
});