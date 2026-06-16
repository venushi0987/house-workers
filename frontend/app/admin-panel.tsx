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
  Modal,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import api from '../src/services/api';

interface UserData {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  role: 'customer' | 'worker' | 'admin';
  category: string;
  experiences: string;
  isVerified: 'unverified' | 'pending' | 'approved';
}

export default function AdminPanelScreen() {
  const router = useRouter();
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'workers' | 'customers'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal states
  const [addModalVisible, setAddModalVisible] = useState(false);
  
  // Form states (Add/Edit)
  const [formFirstName, setFormFirstName] = useState('');
  const [formLastName, setFormLastName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formRole, setFormRole] = useState<'customer' | 'worker' | 'admin'>('customer');
  const [formCategory, setFormCategory] = useState('baby_sitter');
  const [formExperiences, setFormExperiences] = useState('');
  const [formPassword, setFormPassword] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/users');
      if (response.data) {
        setUsers(response.data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      Alert.alert('Error', 'Failed to retrieve users. Make sure you are logged in as admin.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string, name: string) => {
    Alert.alert(
      'Remove User',
      `Are you sure you want to remove ${name}? This will delete their account permanently.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/admin/users/${userId}`);
              Alert.alert('Success', 'User deleted successfully.');
              fetchUsers();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete user.');
            }
          }
        }
      ]
    );
  };

  const handleQuickVerify = async (userId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'approved' ? 'unverified' : 'approved';
    try {
      await api.put(`/admin/users/${userId}`, { isVerified: nextStatus });
      Alert.alert('Success', `Verification status updated to: ${nextStatus}`);
      fetchUsers();
    } catch (error) {
      Alert.alert('Error', 'Failed to update verification status.');
    }
  };



  const openAddModal = () => {
    setFormFirstName('');
    setFormLastName('');
    setFormEmail('');
    setFormPhone('');
    setFormLocation('');
    setFormRole('customer');
    setFormCategory('baby_sitter');
    setFormExperiences('');
    setFormPassword('');
    setAddModalVisible(true);
  };

  const handleCreateUser = async () => {
    if (!formFirstName || !formLastName || !formEmail || !formPhone || !formLocation || !formPassword) {
      Alert.alert('Required Fields', 'Please fill in all details.');
      return;
    }

    try {
      await api.post('/admin/users', {
        firstName: formFirstName,
        lastName: formLastName,
        email: formEmail,
        phone: formPhone,
        location: formLocation,
        role: formRole,
        category: formRole === 'worker' ? formCategory : 'other',
        experiences: formRole === 'worker' ? formExperiences : '',
        password: formPassword
      });

      Alert.alert('Success', 'New user added successfully.');
      setAddModalVisible(false);
      fetchUsers();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to add user.');
    }
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      localStorage.clear();
    }
    router.replace('/login');
  };

  // Filter and Search
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) || 
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.location.toLowerCase().includes(searchQuery.toLowerCase());
      
    if (activeTab === 'all') return matchesSearch;
    if (activeTab === 'workers') return matchesSearch && user.role === 'worker';
    if (activeTab === 'customers') return matchesSearch && user.role === 'customer';
    return matchesSearch;
  });

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>සුවCare Admin Panel</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutBtnText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Stats Summary */}
      <View style={styles.statsCard}>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>{users.length}</Text>
          <Text style={styles.statLabel}>Total Users</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>{users.filter(u => u.role === 'worker').length}</Text>
          <Text style={styles.statLabel}>Workers</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statVal}>{users.filter(u => u.role === 'customer').length}</Text>
          <Text style={styles.statLabel}>Customers</Text>
        </View>
      </View>

      {/* Control Actions */}
      <View style={styles.controlsRow}>
        <TouchableOpacity style={styles.addUserBtn} onPress={openAddModal}>
          <Text style={styles.addUserBtnText}>+ Add New User</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.refreshBtn} onPress={fetchUsers}>
          <Text style={styles.refreshBtnText}>🔄 Refresh</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, email, or location..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'all' && styles.tabActive]}
          onPress={() => setActiveTab('all')}
        >
          <Text style={[styles.tabText, activeTab === 'all' && styles.tabTextActive]}>All Users</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'workers' && styles.tabActive]}
          onPress={() => setActiveTab('workers')}
        >
          <Text style={[styles.tabText, activeTab === 'workers' && styles.tabTextActive]}>Workers</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'customers' && styles.tabActive]}
          onPress={() => setActiveTab('customers')}
        >
          <Text style={[styles.tabText, activeTab === 'customers' && styles.tabTextActive]}>Customers</Text>
        </TouchableOpacity>
      </View>

      {/* Users List */}
      <View style={styles.listContainer}>
        {loading ? (
          <ActivityIndicator size="large" color="#B85C38" style={{ marginVertical: 30 }} />
        ) : filteredUsers.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No users match search criteria.</Text>
          </View>
        ) : (
          filteredUsers.map((user) => (
            <View key={user._id} style={styles.userCard}>
              <View style={styles.userCardHeader}>
                <View>
                  <Text style={styles.userName}>{user.firstName} {user.lastName}</Text>
                  <Text style={styles.userEmail}>{user.email} | 📞 {user.phone}</Text>
                </View>
                <View style={[
                  styles.roleBadge,
                  user.role === 'worker' ? styles.roleWorker : user.role === 'admin' ? styles.roleAdmin : styles.roleCustomer
                ]}>
                  <Text style={styles.roleText}>{user.role}</Text>
                </View>
              </View>

              <Text style={styles.userLocation}>📍 Location: {user.location}</Text>
              
              {user.role === 'worker' && (
                <View style={styles.workerDetailsBox}>
                  <Text style={styles.workerDetailText}><Text style={styles.bold}>Category:</Text> {user.category === 'baby_sitter' ? 'Baby Sitter' : user.category === 'domestic_helper' ? 'Domestic Helper' : 'Other'}</Text>
                  <Text style={styles.workerDetailText}><Text style={styles.bold}>Experience:</Text> {user.experiences || 'None added'}</Text>
                  
                  {/* Verification Status */}
                  <View style={styles.verificationStatusRow}>
                    <Text style={styles.workerDetailText}><Text style={styles.bold}>Verification:</Text> </Text>
                    <View style={[
                      styles.verifyBadge,
                      user.isVerified === 'approved' ? styles.verifyApproved : user.isVerified === 'pending' ? styles.verifyPending : styles.verifyUnverified
                    ]}>
                      <Text style={styles.verifyText}>{user.isVerified}</Text>
                    </View>
                  </View>
                </View>
              )}

              {/* Action Buttons */}
              <View style={styles.userActions}>

                {user.role === 'worker' && (
                  <TouchableOpacity 
                    style={[styles.verifyActionBtn, user.isVerified === 'approved' ? styles.btnReject : styles.btnApprove]}
                    onPress={() => handleQuickVerify(user._id, user.isVerified)}
                  >
                    <Text style={styles.verifyActionBtnText}>
                      {user.isVerified === 'approved' ? '❌ Revoke Verify' : '✅ Verify'}
                    </Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity 
                  style={styles.deleteBtn}
                  onPress={() => handleDeleteUser(user._id, `${user.firstName} ${user.lastName}`)}
                >
                  <Text style={[styles.actionBtnText, { color: '#FFF' }]}>🗑️ Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>



      {/* Add User Modal */}
      <Modal visible={addModalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New User</Text>
            
            <ScrollView style={styles.modalForm} showsVerticalScrollIndicator={false}>
              <Text style={styles.modalLabel}>First Name</Text>
              <TextInput style={styles.modalInput} placeholder="First name" value={formFirstName} onChangeText={setFormFirstName}/>

              <Text style={styles.modalLabel}>Last Name</Text>
              <TextInput style={styles.modalInput} placeholder="Last name" value={formLastName} onChangeText={setFormLastName}/>

              <Text style={styles.modalLabel}>Email</Text>
              <TextInput style={styles.modalInput} keyboardType="email-address" placeholder="Email address" value={formEmail} onChangeText={setFormEmail}/>

              <Text style={styles.modalLabel}>Phone Number</Text>
              <TextInput style={styles.modalInput} keyboardType="phone-pad" placeholder="Phone number" value={formPhone} onChangeText={setFormPhone}/>

              <Text style={styles.modalLabel}>Location</Text>
              <TextInput style={styles.modalInput} placeholder="e.g. Kandy" value={formLocation} onChangeText={setFormLocation}/>

              <Text style={styles.modalLabel}>Password</Text>
              <TextInput style={styles.modalInput} secureTextEntry placeholder="Password (Min 6 chars)" value={formPassword} onChangeText={setFormPassword}/>

              <Text style={styles.modalLabel}>Role</Text>
              <View style={styles.modalSelectRow}>
                {['customer', 'worker', 'admin'].map((r) => (
                  <TouchableOpacity 
                    key={r} 
                    style={[styles.modalSelectBtn, formRole === r && styles.modalSelectBtnActive]}
                    onPress={() => setFormRole(r as any)}
                  >
                    <Text style={[styles.modalSelectText, formRole === r && styles.modalSelectTextActive]}>{r}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {formRole === 'worker' && (
                <>
                  <Text style={styles.modalLabel}>Category</Text>
                  <View style={styles.modalSelectRow}>
                    {['baby_sitter', 'domestic_helper', 'other'].map((c) => (
                      <TouchableOpacity 
                        key={c} 
                        style={[styles.modalSelectBtn, formCategory === c && styles.modalSelectBtnActive]}
                        onPress={() => setFormCategory(c)}
                      >
                        <Text style={[styles.modalSelectText, formCategory === c && styles.modalSelectTextActive]}>
                          {c === 'baby_sitter' ? 'Baby Sitter' : c === 'domestic_helper' ? 'Domestic' : 'Other'}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.modalLabel}>Experiences</Text>
                  <TextInput style={[styles.modalInput, { height: 80 }]} multiline placeholder="Work experiences / bio..." value={formExperiences} onChangeText={setFormExperiences}/>
                </>
              )}

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setAddModalVisible(false)}>
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalSaveBtn} onPress={handleCreateUser}>
                  <Text style={styles.modalSaveText}>Create Account</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#FAFAFA', alignItems: 'center' },
  headerRow: { width: '100%', maxWidth: 500, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#333' },
  logoutBtn: { borderWidth: 1.5, borderColor: '#B85C38', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8 },
  logoutBtnText: { color: '#B85C38', fontSize: 13, fontWeight: 'bold' },
  statsCard: { width: '100%', maxWidth: 500, backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: '#E0E0E0', padding: 15, flexDirection: 'row', justifyContent: 'space-around', marginBottom: 15 },
  statBox: { alignItems: 'center' },
  statVal: { fontSize: 22, fontWeight: 'bold', color: '#B85C38' },
  statLabel: { fontSize: 12, color: '#666', marginTop: 3 },
  controlsRow: { width: '100%', maxWidth: 500, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  addUserBtn: { flex: 0.65, backgroundColor: '#B85C38', height: 44, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  addUserBtnText: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  refreshBtn: { flex: 0.3, backgroundColor: '#333', height: 44, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  refreshBtnText: { color: '#FFF', fontSize: 13, fontWeight: 'bold' },
  searchContainer: { width: '100%', maxWidth: 500, marginBottom: 15 },
  searchInput: { width: '100%', height: 44, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 10, paddingHorizontal: 15, fontSize: 14, color: '#333' },
  tabsContainer: { width: '100%', maxWidth: 500, flexDirection: 'row', backgroundColor: '#EEE', borderRadius: 10, padding: 3, marginBottom: 20 },
  tab: { flex: 1, height: 36, justifyContent: 'center', alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: '#FFF' },
  tabText: { fontSize: 13, color: '#666', fontWeight: '600' },
  tabTextActive: { color: '#B85C38', fontWeight: 'bold' },
  listContainer: { width: '100%', maxWidth: 500 },
  emptyCard: { backgroundColor: '#FFF', padding: 25, borderRadius: 12, borderWidth: 1, borderColor: '#E0E0E0', alignItems: 'center' },
  emptyText: { color: '#777', fontSize: 14 },
  userCard: { backgroundColor: '#FFF', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#E0E0E0', marginBottom: 15 },
  userCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  userName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  userEmail: { fontSize: 12, color: '#666', marginTop: 2 },
  roleBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  roleWorker: { backgroundColor: '#E1F5FE' },
  roleCustomer: { backgroundColor: '#E8F5E9' },
  roleAdmin: { backgroundColor: '#ECEFF1' },
  roleText: { fontSize: 10, fontWeight: '700', color: '#37474F', textTransform: 'uppercase' },
  userLocation: { fontSize: 13, color: '#555', marginBottom: 10 },
  workerDetailsBox: { backgroundColor: '#FAFAFA', padding: 10, borderRadius: 8, borderLeftWidth: 3, borderLeftColor: '#B85C38', marginBottom: 12 },
  workerDetailText: { fontSize: 12, color: '#555', marginBottom: 4 },
  bold: { fontWeight: '600' },
  verificationStatusRow: { flexDirection: 'row', alignItems: 'center' },
  verifyBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 },
  verifyApproved: { backgroundColor: '#E8F5E9' },
  verifyPending: { backgroundColor: '#FFF9C4' },
  verifyUnverified: { backgroundColor: '#FFEBEE' },
  verifyText: { fontSize: 10, fontWeight: '700', color: '#333', textTransform: 'uppercase' },
  userActions: { flexDirection: 'row', justifyContent: 'flex-end' },
  editBtn: { backgroundColor: '#F0F0F0', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 6, marginLeft: 8 },
  verifyActionBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 6, marginLeft: 8 },
  btnApprove: { backgroundColor: '#2E7D32' },
  btnReject: { backgroundColor: '#D84315' },
  verifyActionBtnText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
  deleteBtn: { backgroundColor: '#C62828', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 6, marginLeft: 8 },
  actionBtnText: { color: '#333', fontSize: 12, fontWeight: 'bold' },
  
  // Modal Styles
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { width: '100%', maxWidth: 450, maxHeight: '85%', backgroundColor: '#FFF', borderRadius: 16, padding: 20, overflow: 'hidden' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 15, textAlign: 'center' },
  modalForm: { flex: 1 },
  modalLabel: { fontSize: 13, fontWeight: '600', color: '#555', marginTop: 10, marginBottom: 5 },
  modalInput: { backgroundColor: '#F9F9F9', borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, padding: 10, fontSize: 14, color: '#333' },
  modalSelectRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 5, marginBottom: 5 },
  modalSelectBtn: { flex: 1, height: 38, borderWidth: 1, borderColor: '#B85C38', borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 6 },
  modalSelectBtnActive: { backgroundColor: '#B85C38' },
  modalSelectText: { color: '#B85C38', fontSize: 11, fontWeight: 'bold' },
  modalSelectTextActive: { color: '#FFF' },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 25, marginBottom: 10 },
  modalCancelBtn: { flex: 0.45, height: 44, borderRadius: 8, borderWidth: 1, borderColor: '#999', justifyContent: 'center', alignItems: 'center' },
  modalCancelText: { color: '#666', fontSize: 14, fontWeight: 'bold' },
  modalSaveBtn: { flex: 0.45, height: 44, borderRadius: 8, backgroundColor: '#B85C38', justifyContent: 'center', alignItems: 'center' },
  modalSaveText: { color: '#FFF', fontSize: 14, fontWeight: 'bold' }
});
