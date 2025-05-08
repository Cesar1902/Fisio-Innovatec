import {
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Settings,
  FileText,
  Bell,
  Shield,
  CircleHelp,
  ChevronRight,
  LogOut,
} from 'lucide-react-native';
import { supabase } from '../../lib/supabase';

export default function ProfileScreen() {
  const router = useRouter();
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

  const elementosMenu = [
    {
      icono: FileText,
      titulo: 'Historial Médico',
      subtitulo: 'Consulta tu historial de salud',
      color: '#0EA5E9',
      route: '/medical-history/details'
    },
    {
      icono: Bell,
      titulo: 'Notificaciones',
      subtitulo: 'Administra tus alertas',
      color: '#14B8A6',
      route: '/notifications'
    },
    {
      icono: Shield,
      titulo: 'Privacidad y Seguridad',
      subtitulo: 'Administra la seguridad de tu cuenta',
      color: '#6366F1',
      route: '/settings/physio'
    },
    {
      icono: CircleHelp,
      titulo: 'Ayuda y Soporte',
      subtitulo: 'Obtén ayuda con la aplicación',
      color: '#8B5CF6',
      route: '/help'
    },
  ];

  return (
    <ScrollView style={estilos.contenedor}>
      <View style={estilos.encabezado}>
        <View style={estilos.encabezadoSuperior}>
          <Text style={estilos.titulo}>Perfil</Text>
          <TouchableOpacity 
            style={estilos.botonConfiguracion}
            onPress={() => router.push('/settings/physio')}
          >
            <Settings size={24} color="#0EA5E9" />
          </TouchableOpacity>
        </View>

        <View style={estilos.infoPerfil}>
          <Image
            source={{ uri: userProfile?.image || 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=200&auto=format&fit=crop' }}
            style={estilos.imagenPerfil}
          />
          <View style={estilos.textoPerfil}>
            <Text style={estilos.nombrePerfil}>{userProfile?.full_name || 'Usuario'}</Text>
            <Text style={estilos.correoPerfil}>{userProfile?.email}</Text>
            {userProfile?.specialization && (
              <Text style={estilos.especialidad}>{userProfile.specialization}</Text>
            )}
            {userProfile?.clinic && (
              <Text style={estilos.clinica}>{userProfile.clinic}</Text>
            )}
          </View>
        </View>

        <View style={estilos.contenedorEstadisticas}>
          <View style={estilos.itemEstadistica}>
            <Text style={estilos.numeroEstadistica}>24</Text>
            <Text style={estilos.etiquetaEstadistica}>
              Sesiones Completadas
            </Text>
          </View>
          <View style={estilos.divisorEstadistica} />
          <View style={estilos.itemEstadistica}>
            <Text style={estilos.numeroEstadistica}>3</Text>
            <Text style={estilos.etiquetaEstadistica}>Sesiones Próximas</Text>
          </View>
        </View>
      </View>

      <View style={estilos.seccionMenu}>
        {elementosMenu.map((item, index) => (
          <TouchableOpacity 
            key={index} 
            style={estilos.itemMenu}
            onPress={() => router.push(item.route)}
          >
            <View style={estilos.itemMenuIzquierda}>
              <View
                style={[
                  estilos.iconoItemMenu,
                  { backgroundColor: `${item.color}15` },
                ]}
              >
                <item.icono size={24} color={item.color} />
              </View>
              <View style={estilos.textoItemMenu}>
                <Text style={estilos.tituloItemMenu}>{item.titulo}</Text>
                <Text style={estilos.subtituloItemMenu}>{item.subtitulo}</Text>
              </View>
            </View>
            <ChevronRight size={20} color="#94A3B8" />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={estilos.botonCerrarSesion}
        onPress={() => router.push('/tipoUsuario/')}
      >
        <LogOut size={24} color="#EF4444" />
        <Text style={estilos.textoCerrarSesion}>Cerrar Sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  encabezado: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  encabezadoSuperior: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  botonConfiguracion: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F0F9FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoPerfil: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  imagenPerfil: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
  },
  textoPerfil: {
    flex: 1,
  },
  nombrePerfil: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  correoPerfil: {
    fontSize: 14,
    color: '#64748B',
  },
  contenedorEstadisticas: {
    flexDirection: 'row',
    backgroundColor: '#F0F9FF',
    borderRadius: 16,
    padding: 16,
  },
  itemEstadistica: {
    flex: 1,
    alignItems: 'center',
  },
  divisorEstadistica: {
    width: 1,
    backgroundColor: '#CBD5E1',
  },
  numeroEstadistica: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0EA5E9',
    marginBottom: 4,
  },
  etiquetaEstadistica: {
    fontSize: 14,
    color: '#64748B',
  },
  seccionMenu: {
    padding: 20,
  },
  itemMenu: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  itemMenuIzquierda: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconoItemMenu: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  textoItemMenu: {
    flex: 1,
  },
  tituloItemMenu: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  subtituloItemMenu: {
    fontSize: 14,
    color: '#64748B',
  },
  botonCerrarSesion: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    margin: 20,
    padding: 16,
    borderRadius: 16,
    gap: 8,
  },
  textoCerrarSesion: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
  },
  especialidad: {
    fontSize: 14,
    color: '#0EA5E9',
    marginTop: 2,
  },
  clinica: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
});