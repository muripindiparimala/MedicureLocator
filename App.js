import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Button,
  Alert,
} from 'react-native';
import * as Location from 'expo-location';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();

// --- SCREEN 1: HOME (API Fetch + GPS Location) ---
function HomeScreen({ navigation }) {
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locationText, setLocationText] = useState('Location not fetched yet');

  // REST API fetch using useEffect
  useEffect(() => {
    fetch('https://jsonplaceholder.typicode.com/users')
      .then((res) => res.json())
      .then((data) => {
        // Mapping sample API data to Medicure pharmacy entries
        const mapped = data.slice(0, 6).map((item) => ({
          id: String(item.id),
          name: `Medicure - ${item.company.name}`,
          address: `${item.address.street}, ${item.address.city}`,
          phone: item.phone,
          website: item.website,
        }));
        setPharmacies(mapped);
        setLoading(false);
      })
      .catch(() => {
        Alert.alert('Error', 'Failed to fetch pharmacy data');
        setLoading(false);
      });
  }, []);

  // GPS Location handler
  const getGPSLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Allow location access to use GPS.');
      return;
    }
    setLocationText('Fetching GPS...');
    const loc = await Location.getCurrentPositionAsync({});
    setLocationText(
      `Lat: ${loc.coords.latitude.toFixed(4)}, Lng: ${loc.coords.longitude.toFixed(4)}`
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.gpsBox}>
        <Text style={styles.gpsLabel}>Your Current GPS:</Text>
        <Text style={styles.gpsValue}>{locationText}</Text>
        <Button title="Get My GPS Location" onPress={getGPSLocation} color="#0a7ea4" />
      </View>

      <Text style={styles.heading}>Nearby Medicure Centers (REST API)</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#0a7ea4" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={pharmacies}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('Details', { pharmacy: item })}
            >
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardSub}>{item.address}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

// --- SCREEN 2: DETAILS (Navigation Params) ---
function DetailsScreen({ route }) {
  const { pharmacy } = route.params;

  return (
    <View style={styles.container}>
      <View style={styles.detailCard}>
        <Text style={styles.detailTitle}>{pharmacy.name}</Text>
        <Text style={styles.detailText}>Address: {pharmacy.address}</Text>
        <Text style={styles.detailText}>Phone: {pharmacy.phone}</Text>
        <Text style={styles.detailText}>Website: {pharmacy.website}</Text>
      </View>
    </View>
  );
}

// --- MAIN APP (Stack Navigator) ---
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'Medicure Locator' }}
        />
        <Stack.Screen
          name="Details"
          component={DetailsScreen}
          options={{ title: 'Pharmacy Details' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7f9', padding: 16 },
  gpsBox: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 16,
    elevation: 2,
  },
  gpsLabel: { fontSize: 13, color: '#666' },
  gpsValue: { fontSize: 15, fontWeight: '600', marginVertical: 6, color: '#111' },
  heading: { fontSize: 17, fontWeight: '700', marginBottom: 10, color: '#111' },
  card: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
  },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#0a7ea4' },
  cardSub: { fontSize: 13, color: '#555', marginTop: 4 },
  detailCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    elevation: 3,
  },
  detailTitle: { fontSize: 20, fontWeight: '700', color: '#0a7ea4', marginBottom: 12 },
  detailText: { fontSize: 15, color: '#333', marginBottom: 8 },
});