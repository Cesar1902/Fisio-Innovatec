import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react-native';

export default function HelpScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const faqs = [
    {
      id: '1',
      question: '¿Cómo puedo cancelar una cita?',
      answer: 'Para cancelar una cita, dirígete a la sección de "Citas" en el menú inferior, selecciona la cita que deseas cancelar y presiona el botón "Cancelar cita". Recuerda que debes cancelar con al menos 24 horas de anticipación.'
    },
    {
      id: '2',
      question: '¿Cómo puedo ver mis ejercicios asignados?',
      answer: 'Tus ejercicios asignados se encuentran en la sección "Ejercicios" del menú inferior. Allí podrás ver todos los ejercicios que tu fisioterapeuta te ha asignado, junto con instrucciones detalladas y videos demostrativos.'
    },
    {
      id: '3',
      question: '¿Cómo actualizo mi información personal?',
      answer: 'Para actualizar tu información personal, ve a la sección "Perfil" en el menú inferior y presiona el botón de configuración (ícono de engranaje) en la esquina superior derecha. Allí podrás modificar tus datos personales.'
    },
    {
      id: '4',
      question: '¿Qué hago si olvidé mi contraseña?',
      answer: 'Si olvidaste tu contraseña, en la pantalla de inicio de sesión encontrarás un enlace que dice "¿Olvidaste tu contraseña?". Al hacer clic allí, podrás seguir el proceso de recuperación de contraseña a través de tu correo electrónico registrado.'
    }
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()}>
            <ChevronLeft size={24} color="#0EA5E9" />
          </TouchableOpacity>
          <Text style={styles.title}>Ayuda y Soporte</Text>
          <View style={{ width: 24 }} />
        </View>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.subtitle}>Preguntas Frecuentes</Text>
        
        {faqs.map((faq) => (
          <TouchableOpacity
            key={faq.id}
            style={styles.faqItem}
            onPress={() => router.push({
              pathname: '/help/answer',
              params: { id: faq.id, question: faq.question, answer: faq.answer }
            })}
          >
            <View style={styles.faqContent}>
              <Text style={styles.faqQuestion}>{faq.question}</Text>
            </View>
            <ChevronRight size={20} color="#94A3B8" />
          </TouchableOpacity>
        ))}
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
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 16,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  faqItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  faqContent: {
    flex: 1,
    marginRight: 12,
  },
  faqQuestion: {
    fontSize: 16,
    color: '#0F172A',
    fontWeight: '500',
  },
});