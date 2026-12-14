import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';

type Props = {
  onBack: () => void;
};

export default function AddListingScreen({ onBack }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleAddListing = async () => {
    setError('');
    setSuccess('');

    if (!title.trim() || !description.trim() ||
        !category.trim() || !price.trim()) {
      setError('Lütfen tüm alanları doldurun.');
      return;
    }

    const numericPrice = Number(price.replace(',', '.'));

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Geçerli bir fiyat girin.');
      return;
    }

    const user = auth.currentUser;

    if (!user) {
      setError('İlan eklemek için giriş yapmalısınız.');
      return;
    }

    setLoading(true);

    try {
      await addDoc(collection(db, 'ilanlar'), {
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        price: numericPrice,
        userId: user.uid,
        createdAt: serverTimestamp(),
      });

      setSuccess('İlan başarıyla yayınlandı!');
      setTitle('');
      setDescription('');
      setCategory('');
      setPrice('');
    } catch (err) {
      console.error(err);
      setError('İlan eklenemedi. Tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar style="light" />

      <Text style={styles.logo}>CampusX</Text>
      <Text style={styles.title}>Yeni İlan Ekle</Text>

      <TextInput
        style={styles.input}
        placeholder="İlan başlığı"
        placeholderTextColor="#94A3B8"
        value={title}
        onChangeText={setTitle}
      />

      <TextInput
        style={[styles.input, styles.description]}
        placeholder="İlan açıklaması"
        placeholderTextColor="#94A3B8"
        value={description}
        onChangeText={setDescription}
        multiline
      />

      <TextInput
        style={styles.input}
        placeholder="Kategori"
        placeholderTextColor="#94A3B8"
        value={category}
        onChangeText={setCategory}
      />

      <TextInput
        style={styles.input}
        placeholder="Fiyat (TL)"
        placeholderTextColor="#94A3B8"
        keyboardType="decimal-pad"
        value={price}
        onChangeText={setPrice}
      />

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : null}

      {success ? (
        <Text style={styles.success}>{success}</Text>
      ) : null}

      <TouchableOpacity
        style={styles.button}
        onPress={handleAddListing}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#0F172A" />
        ) : (
          <Text style={styles.buttonText}>
            İlanı Yayınla
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={onBack}>
        <Text style={styles.back}>
          Ana Sayfaya Dön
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
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  logo: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#38BDF8',
    textAlign: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 25,
  },
  input: {
    backgroundColor: '#1E293B',
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  description: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#38BDF8',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: 'bold',
  },
  back: {
    color: '#38BDF8',
    textAlign: 'center',
    marginTop: 25,
  },
  error: {
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 10,
  },
  success: {
    color: '#22C55E',
    textAlign: 'center',
    marginBottom: 10,
  },
});