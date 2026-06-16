import React, { useEffect, useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator, 
  Alert, 
  Platform,
  FlatList
} from 'react-native';
import { useRouter } from 'expo-router';
import api from '../src/services/api';

interface CustomerData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  role: string;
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
}

export default function CustomerProfileScreen() {
  const router = useRouter();
  const [customer, setCustomer] = useState<CustomerData | null>(null);
  const [posts, setPosts] = useState<JobPostData[]>([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'web') {
      setIsAdmin(localStorage.getItem('userRole') === 'admin');
    }
  }, []);

  useEffect(() => {
    fetchProfile();
    fetchMyPosts();
  }, []);

  const fetchProfile = async () => {
    try {
      let storedEmail = '';
      if (Platform.OS === 'web') {
        storedEmail = localStorage.getItem('userEmail') || ''; 
      }

      if (!storedEmail) {
        setLoading(false);
        return;
      }

      const response = await api.post('/auth/worker-profile', { email: storedEmail });
      if (response.data && response.data.user) {
        setCustomer(response.data.user);
      }
    } catch (error) {
      console.error('Error fetching customer profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyPosts = async () => {
    try {
      setPostsLoading(true);
      const response = await api.get('/posts/my-posts');
      if (response.data) {
        setPosts(response.data);
      }
    } catch (error) {
      console.error('Error fetching my posts:', error);
    } finally {
      setPostsLoading(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this job posting?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/posts/${postId}`);
              Alert.alert('Success', 'Job post deleted successfully.');
              fetchMyPosts(); // Refresh posts
            } catch (error) {
              Alert.alert('Error', 'Failed to delete post.');
            }
          }
        }
      ]
    );
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      localStorage.clear();
    }
    router.replace('/login');
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#B85C38" />
      </View>
    );
  }

  if (!customer) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Profile data could not be loaded.</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchProfile}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View style={styles.profileCard}>
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarText}>
            {customer.firstName ? customer.firstName[0].toUpperCase() : 'C'}
          </Text>
        </View>
        <Text style={styles.name}>{customer.firstName} {customer.lastName}</Text>
        <Text style={styles.roleTag}>Customer / Care Seeker</Text>
      </View>

      {/* Account Info */}
      <View style={styles.detailsSection}>
        <Text style={styles.sectionTitle}>Contact & Location</Text>
        <Text style={styles.infoText}><Text style={styles.bold}>Email:</Text> {customer.email}</Text>
        <Text style={styles.infoText}><Text style={styles.bold}>Phone:</Text> {customer.phone}</Text>
        <Text style={styles.infoText}><Text style={styles.bold}>Location:</Text> {customer.location}</Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionRow}>
        <TouchableOpacity 
          style={styles.createPostBtn}
          onPress={() => router.push('/create-post')}
        >
          <Text style={styles.createPostBtnText}>+ Create Job Request</Text>
        </TouchableOpacity>
        
        {isAdmin && (
          <TouchableOpacity 
            style={styles.adminPanelBtn}
            onPress={() => router.push('/admin-panel')}
          >
            <Text style={styles.adminPanelBtnText}>Admin Panel</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Shared Job Posts */}
      <View style={styles.postsSection}>
        <Text style={styles.sectionTitle}>My Posts</Text>
        
        {postsLoading ? (
          <ActivityIndicator color="#B85C38" style={{ marginVertical: 20 }} />
        ) : posts.length === 0 ? (
          <View style={styles.noPostsContainer}>
            <Text style={styles.noPostsText}>You have not posted any job requests yet.</Text>
          </View>
        ) : (
          posts.map((post) => (
            <View key={post._id} style={styles.postCard}>
              <View style={styles.postHeader}>
                <Text style={styles.postTitle}>{post.title}</Text>
                <View style={[
                  styles.statusBadge, 
                  post.status === 'open' ? styles.statusOpen : styles.statusClosed
                ]}>
                  <Text style={styles.statusText}>{post.status}</Text>
                </View>
              </View>

              <Text style={styles.postCategory}>
                Category: {post.category === 'baby_sitter' ? 'Baby Sitter' : post.category === 'domestic_helper' ? 'Domestic Helper' : 'Other Care'}
              </Text>
              <Text style={styles.postDescription}>{post.description}</Text>
              <Text style={styles.postMeta}>📍 {post.location} | 📞 {post.phone}</Text>
              {post.salary ? <Text style={styles.postSalary}>💰 Salary: LKR {post.salary}</Text> : null}

              <TouchableOpacity 
                style={styles.deletePostBtn}
                onPress={() => handleDeletePost(post._id)}
              >
                <Text style={styles.deletePostBtnText}>Delete Post</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#FAFAFA', alignItems: 'center' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FAFAFA' },
  profileCard: { alignItems: 'center', marginBottom: 20, marginTop: 10 },
  avatarPlaceholder: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#B85C38', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText: { color: '#FFF', fontSize: 32, fontWeight: 'bold' },
  name: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  roleTag: { fontSize: 13, color: '#B85C38', fontWeight: '600', marginTop: 3 },
  detailsSection: { width: '100%', maxWidth: 400, backgroundColor: '#FFF', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#E0E0E0', marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#B85C38', marginBottom: 10 },
  infoText: { fontSize: 14, color: '#333', marginBottom: 6 },
  bold: { fontWeight: '600' },
  actionRow: { width: '100%', maxWidth: 400, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  createPostBtn: { flex: 1, backgroundColor: '#B85C38', height: 46, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  createPostBtnText: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  adminPanelBtn: { flex: 0.9, backgroundColor: '#333', height: 46, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  adminPanelBtnText: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  postsSection: { width: '100%', maxWidth: 400, marginBottom: 25 },
  noPostsContainer: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E0E0E0', padding: 20, borderRadius: 12, alignItems: 'center' },
  noPostsText: { color: '#777', fontSize: 14, textAlign: 'center' },
  postCard: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E0E0E0', padding: 16, borderRadius: 12, marginBottom: 15 },
  postHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  postTitle: { fontSize: 15, fontWeight: 'bold', color: '#333', flex: 0.75 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  statusOpen: { backgroundColor: '#E8F5E9' },
  statusClosed: { backgroundColor: '#FFEBEE' },
  statusText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  postCategory: { fontSize: 12, color: '#B85C38', fontWeight: '600', marginBottom: 6 },
  postDescription: { fontSize: 13, color: '#666', lineHeight: 18, marginBottom: 8 },
  postMeta: { fontSize: 12, color: '#888', marginBottom: 4 },
  postSalary: { fontSize: 13, fontWeight: '600', color: '#2E7D32', marginBottom: 10 },
  deletePostBtn: { alignSelf: 'flex-start', borderWidth: 1, borderColor: '#D32F2F', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 6 },
  deletePostBtnText: { color: '#D32F2F', fontSize: 12, fontWeight: '600' },
  logoutButton: { width: '100%', maxWidth: 400, height: 48, borderRadius: 12, borderWidth: 1.5, borderColor: '#B85C38', justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  logoutButtonText: { color: '#B85C38', fontSize: 15, fontWeight: 'bold' },
  errorText: { color: '#666', fontSize: 16, marginBottom: 15 },
  retryButton: { backgroundColor: '#B85C38', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  retryButtonText: { color: '#FFF', fontWeight: 'bold' }
});
