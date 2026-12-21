import { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
  FlatList,
  SectionList,
  TextInput,
} from 'react-native';

import { StatusBar } from 'expo-status-bar';
import { getProducts, Product } from './api';
import AddListingScreen from './AddListingScreen';
import { collection, getDocs, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from './firebase';

export default function HomeScreen(
  { onLogout }: { onLogout: () => Promise<void> }
) {
  const [showAddListing, setShowAddListing] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
const [selectedCategory, setSelectedCategory] = useState('all');
const [groupedView, setGroupedView] = useState(false);

const categories = [
  'all',
  ...new Set(products.map((item) => item.category)),
];
const filteredProducts = products.filter(
  (item) =>
    item.title.toLowerCase().includes(
      search.trim().toLowerCase()
    ) &&
    (selectedCategory === 'all' ||
      item.category === selectedCategory)
);
const sections = categories
  .filter((category) => category !== 'all')
  .map((category) => ({
    title: category,
    data: filteredProducts.filter(
      (item) => item.category === category
    ),
  }))
  .filter((section) => section.data.length > 0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProducts = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getProducts();

const snapshot = await getDocs(
  collection(db, 'ilanlar')
);

const firebaseProducts: Product[] = snapshot.docs.map((doc) => ({
  id: doc.id,
  title: doc.data().title,
  description: doc.data().description,
  price: doc.data().price,
  category: doc.data().category,
  thumbnail: doc.data().thumbnail || '',
  source: 'firebase',
  userId: doc.data().userId,
}));

setProducts([...firebaseProducts, ...data]);
    } catch {
      setError('Ürünler yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };
const handleDelete = async (item: Product) => {
  if (
    item.source !== 'firebase' ||
    !auth.currentUser ||
    item.userId !== auth.currentUser.uid
  ) {
    return;
  }

  try {
    await deleteDoc(doc(db, 'ilanlar', String(item.id)));

    setProducts((prev) =>
      prev.filter((product) =>
        !(product.source === 'firebase' && product.id === item.id)
      )
    );
  } catch (error) {
    console.error('İlan silinemedi:', error);
    setError('İlan silinemedi. Lütfen tekrar deneyin.');
  }
};const handleUpdate = async (item: Product) => {
  if (
    item.source !== 'firebase' ||
    !auth.currentUser ||
    item.userId !== auth.currentUser.uid
  ) return;

  try {
    await updateDoc(doc(db, 'ilanlar', String(item.id)), {
      title: item.title,
      description: item.description,
      category: item.category,
      price: item.price,
    });

    setEditingProduct(null);
    await loadProducts();
  } catch (error) {
    console.error('İlan güncellenemedi:', error);
    setError('İlan güncellenemedi. Lütfen tekrar deneyin.');
setEditingProduct(null);
  }
};
  useEffect(() => {
    loadProducts();
  }, []);
  if (selectedProduct) {
  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity
        onPress={() => setSelectedProduct(null)}
      >
        <Text style={styles.price}>← Geri Dön</Text>
      </TouchableOpacity>

      {selectedProduct.thumbnail ? (
        <Image
          source={{ uri: selectedProduct.thumbnail }}
          style={{
            width: '100%',
            height: 250,
            borderRadius: 15,
            marginTop: 20,
          }}
          resizeMode="contain"
        />
      ) : null}

      <Text style={styles.welcome}>
        {selectedProduct.title}
      </Text>

      <Text style={styles.price}>
        {selectedProduct.price.toFixed(2)}
        {selectedProduct.source === 'firebase' ? ' TL' : ' $'}
      </Text>

      <Text style={styles.category}>
        Kategori: {selectedProduct.category}
      </Text>

      <Text style={styles.sectionTitle}>
        Ürün Açıklaması
      </Text>

      <Text style={styles.cardText}>
        {selectedProduct.description || 'Açıklama bulunmuyor.'}
      </Text>
    </ScrollView>
  );
}
  if (editingProduct) {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>İlanı Düzenle</Text>

      <TextInput
        style={{ color: 'white', padding: 15, backgroundColor: '#1E293B', marginBottom: 15 }}
        value={editingProduct.title}
        onChangeText={(title) =>
          setEditingProduct({ ...editingProduct, title })
        }
      />

      <TextInput
        style={{ color: 'white', padding: 15, backgroundColor: '#1E293B', marginBottom: 15 }}
        value={String(editingProduct.price)}
        keyboardType="numeric"
        onChangeText={(price) =>
          setEditingProduct({ ...editingProduct, price: Number(price) })
        }
      />

      <TouchableOpacity
        style={{ backgroundColor: '#38BDF8', padding: 15, borderRadius: 10 }}
        onPress={() => {
          if (!editingProduct.title.trim() || !Number.isFinite(editingProduct.price) || editingProduct.price <= 0) return;
          handleUpdate(editingProduct);
        }}
      >
        <Text>Değişiklikleri Kaydet</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setEditingProduct(null)}>
        <Text style={{ color: 'white', padding: 15 }}>İptal</Text>
      </TouchableOpacity>
    </View>
  );
}
  if (showAddListing) {
  return (
    <AddListingScreen
      onBack={() => {
  setShowAddListing(false);
  loadProducts();
}}
    />
  );
}
 
const listHeader = (
  <View>
    <Text style={styles.logo}>CampusX</Text>
    <TouchableOpacity
  onPress={onLogout}
  style={{
    backgroundColor: '#DC2626',
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
  }}
>
  <Text style={{
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: 'bold',
  }}>
    Çıkış Yap
  </Text>
</TouchableOpacity>

    <Text style={styles.welcome}>
      Hoş Geldiniz!
    </Text>

    <Text style={styles.subtitle}>
      Keşfet. Sat. Takas et.
    </Text>

    <View style={styles.card}>
      <Text style={styles.cardTitle}>
        Üniversite Takas Platformu
      </Text>
      <Text style={styles.cardText}>
        Kampüs içerisindeki ürünleri keşfet,
        satın al veya takas et.
      </Text>
    </View>
<TouchableOpacity
  onPress={() => setShowAddListing(true)}
  style={{
    backgroundColor: '#38BDF8',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: 'center',
  }}
>
  <Text style={{
    color: '#0F172A',
    fontSize: 16,
    fontWeight: 'bold',
  }}>
    + İlan Ekle
  </Text>
</TouchableOpacity>
    <TextInput
      placeholder="İlanlarda ara..."
      placeholderTextColor="#94A3B8"
      value={search}
      onChangeText={setSearch}
      style={{
        backgroundColor: '#1E293B',
        color: '#FFFFFF',
        borderRadius: 12,
        padding: 15,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#334155',
      }}
    />

    <View style={{
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginBottom: 20,
      gap: 8,
    }}>
      {categories.map((category) => (
        <TouchableOpacity
          key={category}
          onPress={() => setSelectedCategory(category)}
          style={{
            backgroundColor:
              selectedCategory === category
                ? '#38BDF8'
                : '#1E293B',
            padding: 10,
            borderRadius: 10,
          }}
        >
          <Text style={{
            color:
              selectedCategory === category
                ? '#0F172A'
                : '#FFFFFF',
            fontWeight: 'bold',
          }}>
            {category === 'all' ? 'Tümü' : category}
          </Text>
        </TouchableOpacity>
      ))}
    </View>

    <TouchableOpacity
      onPress={() => setGroupedView(!groupedView)}
      style={{
        backgroundColor: '#38BDF8',
        padding: 12,
        borderRadius: 10,
        marginBottom: 20,
      }}
    >
      <Text style={{
        color: '#0F172A',
        textAlign: 'center',
        fontWeight: 'bold',
      }}>
        {groupedView
          ? 'Normal Liste'
          : 'Kategorilere Göre Listele'}
      </Text>
    </TouchableOpacity>

    <Text style={styles.sectionTitle}>
      Son İlanlar
    </Text>
  </View>
);
const renderProduct = ({ item }: { item: Product }) => (
  <View style={styles.productCard}>
    <Image
      source={{ uri: item.thumbnail }}
      style={styles.productImage}
    />
    <View style={styles.productInfo}>
      <TouchableOpacity onPress={() => setSelectedProduct(item)}>
  <Text style={styles.productTitle}>{item.title}</Text>
  <Text style={{ color: '#38BDF8', marginTop: 5 }}>
    İlan Detaylarını Gör →
  </Text>
</TouchableOpacity>
      <Text style={styles.category}>{item.category}</Text>
     <Text style={styles.price}>
  {item.source === 'firebase'
    ? `${item.price.toFixed(2)} TL`
    : `$${item.price.toFixed(2)}`}
</Text>
{item.source === 'firebase' &&
  auth.currentUser &&
  item.userId === auth.currentUser.uid && (
    <TouchableOpacity
      onPress={() => handleDelete(item)}
      style={{
        backgroundColor: '#DC2626',
        padding: 10,
        borderRadius: 8,
        marginTop: 10,
        alignSelf: 'flex-start',
      }}
    >
      <Text style={{
        color: '#FFFFFF',
        fontWeight: 'bold',
      }}>
        İlanı Sil
      </Text>
    </TouchableOpacity>
)}
{item.source === 'firebase' &&
  auth.currentUser &&
  item.userId === auth.currentUser.uid && (
    <TouchableOpacity
      onPress={() => setEditingProduct(item)}
      style={{
        backgroundColor: '#38BDF8',
        padding: 8,
        borderRadius: 8,
        marginTop: 8,
        alignSelf: 'flex-start',
      }}
    >
      <Text style={{ color: '#0F172A', fontWeight: 'bold' }}>
        İlanı Düzenle
      </Text>
    </TouchableOpacity>
)}
    </View>
  </View>
);
    return (
    <View style={styles.container}>
      <StatusBar style="light" />
{groupedView ? (
  <SectionList
    sections={loading || error ? [] : sections}
    keyExtractor={(item) => item.id.toString()}
    ListHeaderComponent={listHeader}
    renderItem={renderProduct}
    ListEmptyComponent={
  loading ? (
    <ActivityIndicator
      size="large"
      color="#38BDF8"
      style={{ marginTop: 30 }}
    />
  ) : error ? (
    <View>
      <Text style={styles.error}>{error}</Text>
      <TouchableOpacity
        style={styles.retryButton}
        onPress={loadProducts}
      >
        <Text style={styles.retryText}>
          Tekrar Dene
        </Text>
      </TouchableOpacity>
    </View>
  ) : (
    <Text style={styles.emptyText}>
      {search.trim() || selectedCategory !== 'all'
        ? 'Filtrelerinize uygun ilan bulunamadı.'
        : 'Henüz ilan bulunmuyor.'}
    </Text>
  )
}
    stickySectionHeadersEnabled={false}
    contentContainerStyle={{ paddingBottom: 40 }}
    refreshing={loading}
    onRefresh={loadProducts}
    renderSectionHeader={({ section }) => (
      <Text style={{
        color: '#38BDF8',
        fontSize: 20,
        fontWeight: 'bold',
        marginVertical: 15,
      }}>
        {section.title.toUpperCase()}
      </Text>
    )}
  />
) : (
      <FlatList
      data={
  loading || error
    ? []
    : products.filter((item) =>
        item.title.toLowerCase().includes(
          search.trim().toLowerCase()
        ) &&
        (selectedCategory === 'all' ||
          item.category === selectedCategory)
      )
}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 40 }}

        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={loadProducts}
            colors={['#38BDF8']}
            progressBackgroundColor="#1E293B"
          />
        }

        ListHeaderComponent={listHeader}

        renderItem={renderProduct}

        ListEmptyComponent={
          loading ? (
            <ActivityIndicator
              size="large"
              color="#38BDF8"
              style={{ marginTop: 30 }}
            />
          ) : error ? (
            <View>
              <Text style={styles.error}>
                {error}
              </Text>

              <TouchableOpacity
                style={styles.retryButton}
                onPress={loadProducts}
              >
                <Text style={styles.retryText}>
                  Tekrar Dene
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.emptyText}>
              {search.trim() || selectedCategory !== 'all'
  ? 'Filtrelerinize uygun ilan bulunamadı.'
  : 'Henüz ilan bulunmuyor.'}
            </Text>
          )
        }
      />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    padding: 24,
    paddingTop: 60,
  },
  logo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#38BDF8',
  },
  welcome: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 30,
  },
  subtitle: {
    fontSize: 16,
    color: '#94A3B8',
    marginTop: 8,
  },
  card: {
    backgroundColor: '#1E293B',
    padding: 20,
    borderRadius: 16,
    marginTop: 30,
  },
  cardTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#38BDF8',
  },
  cardText: {
    color: '#CBD5E1',
    fontSize: 15,
    marginTop: 12,
    lineHeight: 23,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 30,
    marginBottom: 15,
  },
  productCard: {
    flexDirection: 'row',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  productImage: {
    width: 85,
    height: 85,
    borderRadius: 10,
    backgroundColor: '#334155',
  },
  productInfo: {
    flex: 1,
    marginLeft: 15,
  },
  productTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  category: {
    color: '#94A3B8',
    marginTop: 5,
  },
  price: {
    color: '#38BDF8',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 8,
  },
  error: {
    color: '#EF4444',
    textAlign: 'center',
    marginTop: 20,
  },
  retryButton: {
    backgroundColor: '#38BDF8',
    padding: 12,
    borderRadius: 10,
    marginTop: 15,
  },
  retryText: {
    color: '#0F172A',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  emptyText: {
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 30,
  },
});