import RegisterScreen from './RegisterScreen';
import HomeScreen from './HomeScreen';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { auth } from './firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { signOut } from 'firebase/auth';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

export default function App() {
  const [showRegister, setShowRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
const [isLoggedIn, setIsLoggedIn] = useState(false);

const handleLogin = async () => {
  setErrorMessage('');

  if (!email.trim() || !password.trim()) {
    setErrorMessage('Lütfen tüm alanları doldurun.');
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email.trim())) {
    setErrorMessage('Geçerli bir e-posta giriniz.');
    return;
  }

  if (password.length < 6) {
    setErrorMessage('Şifre en az 6 karakter olmalıdır.');
    return;
  }

  try {
    await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

    setIsLoggedIn(true);
  } catch (error) {
    setErrorMessage('Giriş başarısız. E-posta, şifre veya internet bağlantınızı kontrol edin.');
  }
};
if (isLoggedIn) {
  return (
    <HomeScreen
      onLogout={async () => {
        try {
          await signOut(auth);
          setIsLoggedIn(false);
          setPassword('');
        } catch (error) {
          console.error(error);
        }
      }}
    />
  );
}
  if (showRegister) {
  return (
    <RegisterScreen
      onBack={() => setShowRegister(false)}
    />
  );
}

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar style="light" />

      <Text style={styles.logo}>CampusX</Text>

      <Text style={styles.subtitle}>
        Üniversite Takas Platformu
      </Text>

      <Text style={styles.title}>Giriş Yap</Text>

      <TextInput
        style={styles.input}
        placeholder="E-posta"
        placeholderTextColor="#94A3B8"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={styles.input}
        placeholder="Şifre"
        placeholderTextColor="#94A3B8"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
{errorMessage !== '' && (
  <Text style={{ color: '#EF4444', marginBottom: 12 }}>
    {errorMessage}
  </Text>
)}
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Giriş Yap</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setShowRegister(true)}>
  <Text style={styles.registerText}>
          Hesabın yok mu? Kayıt Ol
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  logo: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#38BDF8',
  },
  subtitle: {
    fontSize: 16,
    color: '#94A3B8',
    marginTop: 8,
    marginBottom: 40,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 24,
  },
  input: {
    width: '100%',
    height: 56,
    borderWidth: 1,
    borderColor: '#475569',
    borderRadius: 12,
    paddingHorizontal: 16,
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 16,
  },
  button: {
    width: '100%',
    backgroundColor: '#38BDF8',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#0F172A',
    fontSize: 17,
    fontWeight: 'bold',
  },
  registerText: {
    color: '#38BDF8',
    fontSize: 15,
    marginTop: 24,
  },
});