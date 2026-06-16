import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  SafeAreaView, 
  ActivityIndicator, 
  Alert,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import api from '../src/services/api';

export default function CreatePostScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('baby_sitter'); // baby_sitter, domestic_helper, other
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [salary, setSalary] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingUser, setFetchingUser] = useState(true);

  useEffect(() => {
    fetchUserDetails();
  }, []);

  const fetchUserDetails = async () => {
    try {
      let storedEmail = '';
      if (Platform.OS === 'web') {
        storedEmail = localStorage.getItem('userEmail') || ''; 
      }

      if (!storedEmail) {
        setFetchingUser(false);
        return;
      }

      const response = await api.post('/auth/worker-profile', { email: storedEmail });
      if (response.data && response.data.user) {
        setLocation(response.data.user.location || '');
        setPhone(response.data.user.phone || '');
      }
    } catch (error) {
      console.error('Error fetching user details:', error);
    } finally {
      setFetchingUser(false);
    }
  };

  const handleSubmit = async () => {
    if (!title || !description || !category || !location || !phone) {
      Alert.alert('Required Fields', 'Please fill in all fields (Title, Description, Category, Location, Phone)');
      return;
    }

    setLoading(true);
    try {
      await api.post('/posts', {
        title,
        description,
        category,
        location,
        phone,
        salary
      });

      Alert.alert('Success', 'Job post shared successfully!');
      router.replace('/customer-profile');
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to create job post';
      Alert.alert('Error', errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (fetchingUser) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#B85C38" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.mainContainer}>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View style={styles.headerContainer}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Share Job Request</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Text style={styles.label}>Job Title / Brief Need</Text>
          <TextInput 
            style={styles.input} 
            value={title} 
            onChangeText={setTitle} 
            placeholder="e.g. Need baby sitter for 2 year old baby"
            placeholderTextColor="#A0A0A0"
          />

          <Text style={styles.label}>Category</Text>
          <View style={styles.categoryContainer}>
            <TouchableOpacity 
              style={[styles.catBtn, category === 'baby_sitter' && styles.catBtnActive]}
              onPress={() => setCategory('baby_sitter')}
            >
              <Text style={[styles.catText, category === 'baby_sitter' && styles.catTextActive]}>Baby Sitter</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.catBtn, category === 'domestic_helper' && styles.catBtnActive]}
              onPress={() => setCategory('domestic_helper')}
            >
              <Text style={[styles.catText, category === 'domestic_helper' && styles.catTextActive]}>Domestic Helper</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.catBtn, category === 'other' && styles.catBtnActive]}
              onPress={() => setCategory('other')}
            >
              <Text style={[styles.catText, category === 'other' && styles.catTextActive]}>Other Care</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Job Description</Text>
          <TextInput 
            style={[styles.input, { height: 120, textAlignVertical: 'top' }]} 
            multiline 
            numberOfLines={5}
            value={description} 
            onChangeText={setDescription} 
            placeholder="Describe what tasks are needed, working hours, and requirements..."
            placeholderTextColor="#A0A0A0"
          />

          <Text style={styles.label}>Location (City / Area)</Text>
          <TextInput 
            style={styles.input} 
            value={location} 
            onChangeText={setLocation} 
            placeholder="e.g. Kandy, Peradeniya"
            placeholderTextColor="#A0A0A0"
          />

          <Text style={styles.label}>Contact Phone Number</Text>
          <TextInput 
            style={styles.input} 
            keyboardType="phone-pad" 
            value={phone} 
            onChangeText={setPhone} 
            placeholder="Phone number"
            placeholderTextColor="#A0A0A0"
          />

          <Text style={styles.label}>Offered Salary (LKR / Optional)</Text>
          <TextInput 
            style={styles.input} 
            keyboardType="numeric" 
            value={salary} 
            onChangeText={setSalary} 
            placeholder="e.g. 40000 or 1500/day"
            placeholderTextColor="#A0A0A0"
          />

          {/* Submit Button */}
          <TouchableOpacity 
            style={[styles.submitBtn, loading && { opacity: 0.7 }]} 
            onPress={handleSubmit} 
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff"/>
            ) : (
              <Text style={styles.submitBtnText}>Post Request</Text>
            )}
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#FAFAFA' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAFAFA' },
  scrollContainer: { padding: 20, alignItems: 'center' },
  headerContainer: { width: '100%', maxWidth: 400, flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  backBtn: { paddingVertical: 5, paddingHorizontal: 10 },
  backBtnText: { color: '#B85C38', fontSize: 15, fontWeight: 'bold' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginLeft: 20 },
  form: { width: '100%', maxWidth: 400 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginTop: 12, marginBottom: 5 },
  input: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 10, padding: 12, fontSize: 14, color: '#333' },
  categoryContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5, marginTop: 5 },
  catBtn: { flex: 0.31, height: 42, borderWidth: 1, borderColor: '#B85C38', borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  catBtnActive: { backgroundColor: '#B85C38' },
  catText: { fontSize: 11, color: '#B85C38', fontWeight: 'bold' },
  catTextActive: { color: '#FFF' },
  submitBtn: { backgroundColor: '#B85C38', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 25 },
  submitBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});
