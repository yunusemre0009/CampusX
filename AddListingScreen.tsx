import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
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
  const [photo, setPhoto] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const pickImage = async () => {
    setError('');

    try {
      if (Platform.OS !== 'web') {
        const permission =
          await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permission.granted) {
          setError('Galeri erişim izni vermelisiniz.');
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.3,
        base64: true,
      });

      if (!result.canceled) {
        const asset = result.assets[0];

        if (!asset.base64) {
          setError('Fotoğraf okunamadı.');
          return;
        }

        const imageData =
          `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`;

        if (imageData.length > 700000) {
          setError('Fotoğraf çok büyük. Daha küçük bir fotoğraf seçin.');
          return;
        }

        setPhoto(imageData);
      }
    } catch (err) {
      console.error(err);
      setError('Fotoğraf seçilemedi.');
    }
  };

  const handleAddListing = async () => {
    setError('');
    setSuccess('');

    if (
      !title.trim() ||
      !description.trim() ||
      !category.trim() ||
      !price.trim()
    ) {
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
        thumbnail: photo,
        userId: user.uid,
        createdAt: serverTimestamp(),
      });

      setSuccess('İlan başarıyla yayınlandı!');
      setTitle('');
      setDescription('');
      setCategory('');
      setPrice('');
      setPhoto('');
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

      <TouchableOpacity
        style={styles.photoButton}
        onPress={pickImage}
        disabled={loading}
      >
        <Text style={styles.photoText}>
          {photo ? 'Fotoğrafı Değiştir' : '+ Fotoğraf Seç'}
        </Text>
      </TouchableOpacity>

      {photo ? (
        <>
          <Image
            source={{ uri: photo }}
            style={styles.preview}
            resizeMode="contain"
          />

          <TouchableOpacity
            onPress={() => setPhoto('')}
            disabled={loading}
          >
            <Text style={styles.removePhoto}>
              Fotoğrafı Kaldır
            </Text>
          </TouchableOpacity>
        </>
      ) : null}

      <TextInput
        style={styles.input}
        placeholder="İlan başlığı"
        placeholderTextColor="#94A3B8"
        value={title}
        onChangeText={setTitle}
        maxLength={150}
      />

      <TextInput
        style={[styles.input, styles.description]}
        placeholder="İlan açıklaması"
        placeholderTextColor="#94A3B8"
        value={description}
        onChangeText={setDescription}
        maxLength={2000}
        multiline
      />

      <TextInput
        style={styles.input}
        placeholder="Kategori"
        placeholderTextColor="#94A3B8"
        value={category}
        onChangeText={setCategory}
        maxLength={100}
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

      <TouchableOpacity
        onPress={onBack}
        disabled={loading}
      >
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
  photoButton: {
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#38BDF8',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 25,
    alignItems: 'center',
    marginBottom: 15,
  },
  photoText: {
    color: '#38BDF8',
    fontSize: 16,
    fontWeight: 'bold',
  },
  preview: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    backgroundColor: '#1E293B',
    marginBottom: 10,
  },
  removePhoto: {
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 15,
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