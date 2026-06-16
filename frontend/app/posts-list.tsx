import React, { useEffect, useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator, 
  Alert, 
  TextInput,
  Linking,
  Platform,
  SafeAreaView
} from 'react-native';
import { useRouter } from 'expo-router';
import api from '../src/services/api';

interface CustomerInfo {
  firstName: string;
  lastName: string;
  email: string;
}

interface JobPostData {
  _id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  phone: string;
  salary?: string;
  status: string;
  createdAt: string;
  customer: CustomerInfo;
}

export default function PostsListScreen() {
  const router = useRouter();
  const [posts, setPosts] = useState<JobPostData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchLocation, setSearchLocation] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    fetchPosts();
  }, [selectedCategory]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      let url = '/posts';
      const params: string[] = [];
      
      if (selectedCategory) {
        params.push(`category=${selectedCategory}`);
      }
      if (searchLocation) {
        params.push(`location=${searchLocation}`);
      }

      if (params.length > 0) {
        url += '?' + params.join('&');
      }

      const response = await api.get(url);
      if (response.data) {
        setPosts(response.data);
      }
    } catch (error) {
      console.error('Error fetching job postings:', error);
      Alert.alert('Error', 'Failed to load job requests.');
    } finally {
      setLoading(false);
    }
  };

  const handleCall = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`).catch(() => {
      Alert.alert('Error', `Cannot open dialer. Call directly at: ${phoneNumber}`);
    });
  };

  const handleEmail = (email: string, subject: string) => {
    Linking.openURL(`mailto:${email}?subject=${encodeURIComponent(subject)}`).catch(() => {
      Alert.alert('Error', `Cannot open mail client. Email directly at: ${email}`);
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FAFAFA' }}>
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Job Opportunities</Text>
      </View>

      {/* Search & Filters */}
      <View style={styles.filterCard}>
        <Text style={styles.filterTitle}>Search job requests in your city</Text>
        
        {/* Search by location */}
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by city (e.g. Colombo)"
            placeholderTextColor="#A0A0A0"
            value={searchLocation}
            onChangeText={setSearchLocation}
          />
          <TouchableOpacity style={styles.searchBtn} onPress={fetchPosts}>
            <Text style={styles.searchBtnText}>Search</Text>
          </TouchableOpacity>
        </View>

        {/* Category Buttons */}
        <View style={styles.categoryRow}>
          <TouchableOpacity 
            style={[styles.catBtn, selectedCategory === null && styles.catBtnActive]}
            onPress={() => setSelectedCategory(null)}
          >
            <Text style={[styles.catText, selectedCategory === null && styles.catTextActive]}>All</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.catBtn, selectedCategory === 'baby_sitter' && styles.catBtnActive]}
            onPress={() => setSelectedCategory('baby_sitter')}
          >
            <Text style={[styles.catText, selectedCategory === 'baby_sitter' && styles.catTextActive]}>Baby Sitter</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.catBtn, selectedCategory === 'domestic_helper' && styles.catBtnActive]}
            onPress={() => setSelectedCategory('domestic_helper')}
          >
            <Text style={[styles.catText, selectedCategory === 'domestic_helper' && styles.catTextActive]}>Domestic</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Listings */}
      <View style={styles.listingsContainer}>
        {loading ? (
          <ActivityIndicator size="large" color="#B85C38" style={{ marginVertical: 40 }} />
        ) : posts.length === 0 ? (
          <View style={styles.noPostsCard}>
            <Text style={styles.noPostsText}>No matching care requests found.</Text>
          </View>
        ) : (
          posts.map((post) => (
            <View key={post._id} style={styles.postCard}>
              <Text style={styles.postTitle}>{post.title}</Text>
              
              <View style={styles.badgeRow}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>
                    {post.category === 'baby_sitter' ? '👶 Baby Sitter' : post.category === 'domestic_helper' ? '🧹 Domestic Helper' : '👤 Other Care'}
                  </Text>
                </View>
                <View style={styles.locationBadge}>
                  <Text style={styles.locationBadgeText}>📍 {post.location}</Text>
                </View>
              </View>

              <Text style={styles.postDesc}>{post.description}</Text>

              {post.salary ? (
                <Text style={styles.postSalary}>💰 Salary Offered: <Text style={{fontWeight: '700'}}>LKR {post.salary}</Text></Text>
              ) : null}

              <View style={styles.divider} />

              {/* Client Info */}
              <View style={styles.clientInfo}>
                <Text style={styles.postedByText}>
                  Posted by: <Text style={styles.clientName}>{post.customer?.firstName} {post.customer?.lastName}</Text>
                </Text>
                
                <View style={styles.contactButtons}>
                  <TouchableOpacity 
                    style={styles.callBtn}
                    onPress={() => handleCall(post.phone)}
                  >
                    <Text style={styles.callBtnText}>📞 Call {post.phone}</Text>
                  </TouchableOpacity>

                  {post.customer?.email ? (
                    <TouchableOpacity 
                      style={styles.emailBtn}
                      onPress={() => handleEmail(post.customer.email, `සුවCare Job Request: ${post.title}`)}
                    >
                      <Text style={styles.emailBtnText}>✉️ Email</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#FAFAFA', alignItems: 'center' },
  headerRow: { width: '100%', maxWidth: 400, flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  backBtn: { paddingVertical: 5 },
  backBtnText: { color: '#B85C38', fontSize: 15, fontWeight: 'bold' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginLeft: 20 },
  filterCard: { width: '100%', maxWidth: 400, backgroundColor: '#FFF', padding: 15, borderRadius: 12, borderWidth: 1, borderColor: '#E0E0E0', marginBottom: 20 },
  filterTitle: { fontSize: 14, fontWeight: '700', color: '#333', marginBottom: 10 },
  searchRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  searchInput: { flex: 0.72, height: 40, backgroundColor: '#FAFAFA', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, paddingHorizontal: 12, fontSize: 13, color: '#333' },
  searchBtn: { flex: 0.25, backgroundColor: '#B85C38', borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  searchBtnText: { color: '#FFF', fontSize: 13, fontWeight: 'bold' },
  categoryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  catBtn: { flex: 0.31, height: 34, borderWidth: 1, borderColor: '#B85C38', borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
  catBtnActive: { backgroundColor: '#B85C38' },
  catText: { fontSize: 11, color: '#B85C38', fontWeight: 'bold' },
  catTextActive: { color: '#FFF' },
  listingsContainer: { width: '100%', maxWidth: 400 },
  noPostsCard: { backgroundColor: '#FFF', padding: 25, borderRadius: 12, borderWidth: 1, borderColor: '#E0E0E0', alignItems: 'center' },
  noPostsText: { color: '#777', fontSize: 14 },
  postCard: { backgroundColor: '#FFF', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#E0E0E0', marginBottom: 15 },
  postTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  badgeRow: { flexDirection: 'row', marginBottom: 10 },
  categoryBadge: { backgroundColor: '#FBE9E7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginRight: 8 },
  categoryBadgeText: { fontSize: 11, color: '#B85C38', fontWeight: '600' },
  locationBadge: { backgroundColor: '#ECEFF1', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  locationBadgeText: { fontSize: 11, color: '#455A64', fontWeight: '600' },
  postDesc: { fontSize: 13, color: '#555', lineHeight: 18, marginBottom: 10 },
  postSalary: { fontSize: 13, color: '#2E7D32', fontWeight: '600', marginBottom: 5 },
  divider: { height: 1, backgroundColor: '#E0E0E0', marginVertical: 12 },
  clientInfo: { marginTop: 4 },
  postedByText: { fontSize: 12, color: '#777', marginBottom: 8 },
  clientName: { fontWeight: '600', color: '#333' },
  contactButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  callBtn: { flex: 1, height: 38, backgroundColor: '#2E7D32', borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  callBtnText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
  emailBtn: { width: 80, height: 38, borderWidth: 1, borderColor: '#B85C38', borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  emailBtnText: { color: '#B85C38', fontSize: 12, fontWeight: 'bold' }
});
